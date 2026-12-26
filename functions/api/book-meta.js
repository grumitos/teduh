// Cloudflare Pages Function: /api/book-meta
// Multi-source book metadata & hi-res cover lookup (Goodreads + Open Library + Apple Books + Amazon ISBN)

const ALLOWED_IMAGE_HOSTS = new Set([
  "i.gr-assets.com",
  "images-na.ssl-images-amazon.com",
  "m.media-amazon.com",
  "covers.openlibrary.org"
]);
const isAllowedImageHost = host => ALLOWED_IMAGE_HOSTS.has(host) || /^is\d+-ssl\.mzstatic\.com$/.test(host);

const SUMMARY_RE = /\b(summary|summaries|resumen|ringkasan|study\s+guide|workbook|analysis\s+of|trivia|quiz)\b/i;

const normWords = s => String(s || "")
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9\s]/g, " ")
  .split(/\s+/)
  .filter(w => w.length > 1);

function isbn13to10(isbn13) {
  const clean = String(isbn13 || "").replace(/[^0-9]/g, "");
  if (clean.length !== 13 || !clean.startsWith("978")) return "";
  const core = clean.slice(3, 12);
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += (10 - i) * (+core[i]);
  const rem = (11 - (sum % 11)) % 11;
  return core + (rem === 10 ? "X" : String(rem));
}

function bytesToBase64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function scoreCandidate(candTitle, candAuthor, targetTitle, targetAuthor, relax) {
  if (!candTitle) return 0;
  const tw = normWords(targetTitle), cw = normWords(candTitle);
  if (!tw.length || !cw.length) return 0;
  // Penalize third-party study guides / summaries unless user explicitly searched for one
  if (SUMMARY_RE.test(candTitle) && !SUMMARY_RE.test(targetTitle)) return 0;

  const titleHits = tw.filter(w => cw.includes(w)).length;
  const recall = titleHits / tw.length;
  const prec = titleHits / cw.length;

  const aw = normWords(targetAuthor), caw = normWords(candAuthor);
  let authorScore = 0;
  if (aw.length && caw.length) {
    const aHits = aw.filter(w => caw.includes(w)).length;
    authorScore = aHits / aw.length;
    // Reject obvious wrong author when both sides specify an author and overlap is zero
    if (!relax && authorScore === 0 && prec < 0.9) return 0;
  }

  if (relax) return (titleHits > 0 ? recall + 0.6 * prec : 0) + authorScore * 1.1;
  if (recall >= 0.7 && prec >= 0.45) return recall + prec + authorScore * 1.2;
  return 0;
}

async function fetchCoverAsDataUrl(urls, signal) {
  for (const rawUrl of urls) {
    if (!rawUrl) continue;
    let parsed;
    try { parsed = new URL(rawUrl); } catch { continue; }
    if (parsed.protocol !== "https:" || !isAllowedImageHost(parsed.hostname)) continue;
    try {
      const r = await fetch(parsed.href, { signal, headers: { "User-Agent": "Mozilla/5.0" } });
      if (!r.ok) continue;
      const ct = (r.headers.get("content-type") || "").toLowerCase();
      if (!ct.startsWith("image/") || ct.includes("gif")) continue;
      const buf = new Uint8Array(await r.arrayBuffer());
      if (buf.byteLength < 2500 || buf.byteLength > 1_500_000) continue;
      const mime = ct.split(";")[0];
      return `data:${mime};base64,${bytesToBase64(buf)}`;
    } catch {}
  }
  return "";
}

async function lookupBook({ q, title, author, isbn, lang, relax }) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 5500);
  const candidates = [];
  const country = lang === "es" ? "es" : lang === "id" ? "id" : "us";
  const targetTitle = title || q;

  try {
    const tasks = [];

    // 1. Goodreads auto-complete (strongest multi-language edition & Spanish/Indonesian cover catalog)
    tasks.push(
      fetch(`https://www.goodreads.com/book/auto_complete?format=json&q=${encodeURIComponent(q)}`, {
        signal: ctrl.signal,
        headers: { "User-Agent": "Mozilla/5.0" }
      }).then(r => (r.ok ? r.json() : [])).then(arr => {
        for (const item of Array.isArray(arr) ? arr.slice(0, 6) : []) {
          const ct = item.bookTitleBare || item.title || "";
          const ca = item.author?.name || "";
          const score = scoreCandidate(ct, ca, targetTitle, author, relax);
          if (score <= 0) continue;
          const img = item.imageUrl && !item.imageUrl.includes("nophoto")
            ? item.imageUrl.replace(/\._S[XY]\d+_/, "")
            : "";
          candidates.push({
            score: score + (img ? 0.85 : 0),
            title: ct, author: ca, source: "goodreads",
            covers: img ? [img] : []
          });
        }
      }).catch(() => {})
    );

    // 2. Open Library (ISBN exact + broad international catalog)
    const olUrl = isbn
      ? `https://openlibrary.org/search.json?q=${encodeURIComponent(isbn)}&limit=3&fields=title,author_name,cover_i,isbn`
      : `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=5&fields=title,author_name,cover_i,isbn`;
    tasks.push(
      fetch(olUrl, { signal: ctrl.signal }).then(r => (r.ok ? r.json() : null)).then(j => {
        for (const d of j?.docs || []) {
          const ct = d.title || "";
          const ca = d.author_name?.[0] || "";
          const score = isbn ? 3.2 : scoreCandidate(ct, ca, targetTitle, author, relax);
          if (score <= 0) continue;
          const covers = [];
          if (d.cover_i) covers.push(`https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg?default=false`);
          const i10 = (d.isbn || []).find(x => /^[0-9]{9}[0-9X]$/i.test(x)) || isbn13to10((d.isbn || []).find(x => /^978\d{10}$/.test(x)));
          if (i10) covers.push(`https://images-na.ssl-images-amazon.com/images/P/${i10}.01.LZZZZZZZ.jpg`);
          candidates.push({
            score: score + (covers.length ? 0.55 : 0),
            title: ct, author: ca, source: "openlibrary", covers
          });
        }
      }).catch(() => {})
    );

    // 3. Apple Books / iTunes (regional store matched to UI language + sharp 600x600 covers)
    tasks.push(
      fetch(`https://itunes.apple.com/search?media=ebook&country=${country}&limit=5&term=${encodeURIComponent(q)}`, {
        signal: ctrl.signal
      }).then(r => (r.ok ? r.json() : null)).then(j => {
        for (const item of j?.results || []) {
          const ct = item.trackName || "";
          const ca = item.artistName || "";
          const score = scoreCandidate(ct, ca, targetTitle, author, relax);
          if (score <= 0) continue;
          const img = item.artworkUrl100 ? item.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb.") : "";
          candidates.push({
            score: score + (img ? 0.75 : 0),
            title: ct, author: ca, source: "apple",
            covers: img ? [img] : []
          });
        }
      }).catch(() => {})
    );

    await Promise.all(tasks);
    candidates.sort((a, b) => b.score - a.score);

    const best = candidates[0];
    const coverPool = [];
    if (isbn) {
      const i10 = isbn.length === 10 ? isbn : isbn13to10(isbn);
      if (i10) coverPool.push(`https://images-na.ssl-images-amazon.com/images/P/${i10}.01.LZZZZZZZ.jpg`);
    }
    for (const c of candidates.slice(0, 4)) {
      if (best && c.score >= best.score - 0.5) coverPool.push(...c.covers);
    }

    if (!best && !coverPool.length) return { ok: false };
    const coverDataUrl = await fetchCoverAsDataUrl([...new Set(coverPool)], ctrl.signal);
    if (!best && !coverDataUrl) return { ok: false };

    return {
      ok: true,
      title: best?.title || "",
      author: best?.author || "",
      coverDataUrl,
      source: best?.source || "isbn"
    };
  } finally {
    clearTimeout(timer);
  }
}

export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const q = (url.searchParams.get("q") || "").trim().slice(0, 160);
  const title = (url.searchParams.get("title") || "").trim().slice(0, 140);
  const author = (url.searchParams.get("author") || "").trim().slice(0, 100);
  const isbn = (url.searchParams.get("isbn") || "").replace(/[^0-9X]/gi, "").slice(0, 13);
  const lang = /^(es|id|en)$/.test(url.searchParams.get("lang") || "") ? url.searchParams.get("lang") : "es";
  const relax = url.searchParams.get("relax") === "1";

  if (!q && !title && !isbn) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const data = await lookupBook({ q: q || [title, author].filter(Boolean).join(" "), title, author, isbn, lang, relax });
  return Response.json(data, {
    headers: { "Cache-Control": data.ok ? "public, max-age=86400" : "no-store" }
  });
}

export { lookupBook };
