// Teduh Offline PDF Engine — Liquid Reflow & Original Dark Page Renderer
let pdfjsPromise = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("./vendor/pdf.min.mjs").then(lib => {
      lib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
      return lib;
    }).catch(err => {
      pdfjsPromise = null;
      throw err;
    });
  }
  return pdfjsPromise;
}

export const esc = s => String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function detectStyle(fontName, styles) {
  const txt = ((fontName || "") + " " + ((styles && styles[fontName] && styles[fontName].fontFamily) || "")).toLowerCase();
  return {
    italic: /italic|oblique|slant|cursiv|\b[a-z]+it\b/.test(txt),
    bold: /bold|black|heavy|semibold|demi/.test(txt)
  };
}

function extractOrderedLines(items, styles, pageW, pageH, pageNum) {
  const clean = [];
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue;
    const tx = it.transform;
    const fs = Math.hypot(tx[0], tx[1]) || it.height || 12;
    clean.push({
      x: tx[4], y: pageH - tx[5], w: Math.max(0, it.width || 0), fs,
      str: it.str.replace(/\u00a0/g, " "), ...detectStyle(it.fontName, styles)
    });
  }
  if (!clean.length) return [];

  // Detect 2-column layout in the main body band (12%..88% height)
  const body = clean.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88);
  const midX = pageW * 0.5;
  let cross = 0, left = 0, right = 0;
  for (const it of body) {
    const endX = it.x + it.w;
    if (it.x < midX - 8 && endX > midX + 8 && it.w > pageW * 0.18) cross++;
    else if (endX <= midX + 10) left++;
    else if (it.x >= midX - 10) right++;
  }
  const twoCol = body.length >= 24 && left >= 10 && right >= 10 && (cross / body.length) < 0.08;
  const buckets = twoCol
    ? [
        clean.filter(i => i.y <= pageH * 0.12),
        clean.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88 && (i.x + i.w * 0.5) <= midX),
        clean.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88 && (i.x + i.w * 0.5) > midX),
        clean.filter(i => i.y >= pageH * 0.88)
      ]
    : [clean];

  const out = [];
  buckets.forEach((bucket, colIdx) => {
    const groups = [];
    for (const it of bucket) {
      let g = groups.find(x => Math.abs(x.y - it.y) < Math.max(it.fs, x.fs) * 0.48);
      if (!g) { g = { y: it.y, fs: it.fs, items: [] }; groups.push(g); }
      g.items.push(it);
    }
    groups.sort((a, b) => a.y - b.y);

    for (const g of groups) {
      g.items.sort((a, b) => a.x - b.x);
      let plain = "", rich = "", prevEnd = null;
      for (const it of g.items) {
        if (prevEnd !== null && it.x - prevEnd > it.fs * 0.19 && !plain.endsWith(" ") && !it.str.startsWith(" ")) {
          if (!/^[.,;:?!—»)\]]/.test(it.str) && !/[(\[«¿¡]$/.test(plain)) { plain += " "; rich += " "; }
        }
        plain += it.str;
        let seg = esc(it.str);
        if (it.italic) seg = `<em>${seg}</em>`;
        if (it.bold) seg = `<strong>${seg}</strong>`;
        rich += seg;
        prevEnd = it.x + it.w;
      }
      plain = plain.replace(/\s+/g, " ").trim();
      rich = rich.replace(/<\/(em|strong)> ?<\1>/g, (m, tag) => (m.includes(" ") ? " " : "")).replace(/ {2,}/g, " ").trim();
      if (!plain) continue;
      out.push({
        page: pageNum, y: g.y, x: g.items[0].x,
        endX: Math.max(...g.items.map(i => i.x + i.w)),
        fs: Math.max(...g.items.map(i => i.fs)),
        bold: g.items.every(i => i.bold || !i.str.trim()),
        plain, rich, pageW, pageH,
        colRight: twoCol && colIdx === 1 ? midX - 8 : pageW,
        colIdx
      });
    }
  });
  return out;
}

async function resolveOutline(pdf) {
  try {
    const raw = await pdf.getOutline();
    if (!raw || !raw.length) return [];
    const flat = [];
    async function walk(nodes, depth) {
      for (const n of nodes) {
        let p = null;
        try {
          let dest = typeof n.dest === "string" ? await pdf.getDestination(n.dest) : n.dest;
          if (Array.isArray(dest) && dest[0]) p = (await pdf.getPageIndex(dest[0])) + 1;
        } catch {}
        if (n.title && p) flat.push({ id: `toc-p-${p}-${flat.length}`, title: (depth ? "· " : "") + n.title.trim(), page: p });
        if (n.items && n.items.length && depth < 1) await walk(n.items, depth + 1);
      }
    }
    await walk(raw, 0);
    return flat;
  } catch { return []; }
}

async function extractEmbeddedCover(page, pdfjs) {
  try {
    const ops = await page.getOperatorList();
    let best = null;
    for (let i = 0; i < ops.fnArray.length; i++) {
      if (ops.fnArray[i] !== pdfjs.OPS.paintImageXObject) continue;
      const name = ops.argsArray[i]?.[0];
      if (!name || name.startsWith("g_")) continue;
      const obj = await new Promise(res => {
        const timer = setTimeout(() => res(null), 600);
        try { page.objs.get(name, val => { clearTimeout(timer); res(val); }); }
        catch { clearTimeout(timer); res(null); }
      });
      if (!obj || !obj.width || !obj.height) continue;
      const ratio = obj.width / obj.height;
      if (obj.width >= 90 && obj.height >= 110 && ratio >= 0.42 && ratio <= 1.25) {
        if (!best || obj.width * obj.height > best.width * best.height) best = obj;
      }
    }
    if (!best) return "";
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 360 / Math.max(best.width, best.height));
    const w = Math.max(1, Math.round(best.width * scale));
    const h = Math.max(1, Math.round(best.height * scale));
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (best.bitmap) {
      ctx.drawImage(best.bitmap, 0, 0, w, h);
    } else if (best.data) {
      const tmp = document.createElement("canvas");
      tmp.width = best.width; tmp.height = best.height;
      const tctx = tmp.getContext("2d");
      const imgData = tctx.createImageData(best.width, best.height);
      const dst = imgData.data, src = best.data, px = best.width * best.height;
      if (best.kind === pdfjs.ImageKind.RGBA_32BPP || src.length === px * 4) {
        dst.set(src.subarray(0, px * 4));
      } else if (best.kind === pdfjs.ImageKind.RGB_24BPP || src.length === px * 3) {
        for (let s = 0, d = 0; s < px * 3; s += 3, d += 4) {
          dst[d] = src[s]; dst[d + 1] = src[s + 1]; dst[d + 2] = src[s + 2]; dst[d + 3] = 255;
        }
      } else {
        return "";
      }
      tctx.putImageData(imgData, 0, 0);
      ctx.drawImage(tmp, 0, 0, w, h);
    } else {
      return "";
    }
    return { dataUrl: canvas.toDataURL("image/jpeg", 0.84), width: best.width };
  } catch { return null; }
}

async function renderCoverThumb(pdf, pdfjs) {
  let page = null;
  try {
    page = await pdf.getPage(1);
    const embedded = await extractEmbeddedCover(page, pdfjs);
    if (embedded?.dataUrl) return { cover: embedded.dataUrl, hasEmbeddedCover: true, coverWidth: embedded.width };
    const vp1 = page.getViewport({ scale: 1 });
    const vp = page.getViewport({ scale: Math.min(1.6, 260 / vp1.width) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return { cover: canvas.toDataURL("image/jpeg", 0.78), hasEmbeddedCover: false, coverWidth: 0 };
  } catch { return { cover: "", hasEmbeddedCover: false, coverWidth: 0 }; } finally { try { page?.cleanup(); } catch {} }
}

const JUNK_TITLE_RE = /^(microsoft word|untitled|document|scribd|calibre|chrome|chromium|skia|print|page\s*\d+|slide\s*\d+|\d+|.+\.(pdf|docx?|epub))$/i;

function parseFileNameMeta(fileName) {
  const base = fileName.replace(/\.pdf$/i, "").replace(/-[a-z0-9]{5,8}$/i, "").replace(/_/g, " ").trim();
  const sep = base.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  return sep ? { author: sep[1].trim(), title: sep[2].trim() } : { author: "", title: base.replace(/-/g, " ").trim() };
}

const HEADING_KW_RE = /^(cap[ií]tulo|chapter|bab|bagian|part[e]?|pr[oó]logo?|prologue|ep[ií]logo?|epilogue|introducci[oó]n|introduction|pendahuluan|kata\s+pengantar|penutup|prefacio|preface|book\s+\w+|libro\s+\w+)(\s+[\dIVXLCDM]+.*)?$/i;
const HEADING_ROMAN_RE = /^[IVXLCDM]{1,6}(\s+.*)?$/;
const isHeadingLine = text => HEADING_KW_RE.test(text) || HEADING_ROMAN_RE.test(text);

export async function parsePdfFile(arrayBuffer, fileName, onProgress) {
  const pdfjs = await getPdfJs();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer.slice(0) }).promise;
  try {
    const total = pdf.numPages;

    if (onProgress) onProgress(0, total, "cover");
    const { cover, hasEmbeddedCover, coverWidth } = await renderCoverThumb(pdf, pdfjs);
    const embeddedOutline = await resolveOutline(pdf);

    let metaTitle = "", metaAuthor = "";
    try {
      const info = (await pdf.getMetadata())?.info || {};
      if (info.Title && info.Title.trim().length > 1 && !JUNK_TITLE_RE.test(info.Title.trim())) metaTitle = info.Title.trim();
      if (info.Author && info.Author.trim().length > 1 && !JUNK_TITLE_RE.test(info.Author.trim())) metaAuthor = info.Author.trim();
    } catch {}

    const fnMeta = parseFileNameMeta(fileName);
    let title = metaTitle || fnMeta.title;
    let author = metaAuthor || fnMeta.author;

    const allPages = [], topRep = new Map(), botRep = new Map();
    let totalChars = 0;

    for (let p = 1; p <= total; p++) {
      if (onProgress && (p === 1 || p % 4 === 0 || p === total)) onProgress(p, total, "parse");
      const page = await pdf.getPage(p);
      try {
        const vp = page.getViewport({ scale: 1 });
        const tc = await page.getTextContent();
        const lines = extractOrderedLines(tc.items, tc.styles, vp.width, vp.height, p);
        totalChars += lines.reduce((s, l) => s + l.plain.length, 0);
        if (lines.length) {
          if (lines[0].y < vp.height * 0.13) {
            const k = lines[0].plain.replace(/\d+/g, "#");
            topRep.set(k, (topRep.get(k) || 0) + 1);
          }
          const last = lines[lines.length - 1];
          if (last.y > vp.height * 0.87) {
            const k = last.plain.replace(/\d+/g, "#");
            botRep.set(k, (botRep.get(k) || 0) + 1);
          }
        }
        allPages.push(lines);
      } finally {
        try { page.cleanup(); } catch {}
      }
    }

    const isScanned = (totalChars / Math.max(1, total)) < 45;
    const sizes = [], fills = [], steps = [];
    allPages.forEach(ls => {
      for (let i = 0; i < ls.length; i++) {
        const l = ls[i];
        sizes.push(Math.round(l.fs * 2) / 2);
        if (l.plain.length > 35) fills.push(l.endX / l.colRight);
        if (i > 0 && ls[i - 1].colIdx === l.colIdx) {
          const dy = l.y - ls[i - 1].y;
          if (dy > 4 && dy < 60) steps.push(Math.round(dy * 2) / 2);
        }
      }
    });
    sizes.sort((a, b) => a - b);
    fills.sort((a, b) => a - b);
    const bodyFs = sizes[Math.floor(sizes.length * 0.5)] || 12;
    const bodySteps = steps.filter(d => d >= bodyFs * 0.9 && d <= bodyFs * 2.4).sort((a, b) => a - b);
    const bodyStep = bodySteps.length >= 12
      ? Math.max(bodyFs * 1.12, Math.min(bodyFs * 2.15, bodySteps[Math.floor(bodySteps.length * 0.4)]))
      : bodyFs * 1.32;
    const rightRatio = fills[Math.floor(fills.length * 0.78)] || 0.86;
    const repMin = Math.max(3, Math.floor(total * 0.24));

    const normStr = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    const CONNECTOR_END_RE = /(?:\b(?:de|del|la|el|los|las|y|e|o|a|en|con|por|para|of|the|and|in|on|to|for|with|dan|di|yang|dari)|[:,;—–\-])$/i;
    const NON_NAME_START_RE = /^(?:de|del|la|el|los|las|un|una|the|of|and|in|on|to|for|with|a|an|dan|di|yang|dari|cap[ií]tulo|chapter|pr[oó]logo|prologue|ep[ií]logo|epilogue|parte|part|libro|book|novela|novel|edici[oó]n|edition|volumen|volume)\b/i;
    const isPersonNameLine = s => {
      if (NON_NAME_START_RE.test(s)) return false;
      const words = s.trim().split(/\s+/);
      if (words.length < 2 || words.length > 3) return false;
      return words.every(w => /^[A-ZÁÉÍÓÚÑ][a-zà-ÿ'-]{1,}$/.test(w) || /^[A-ZÁÉÍÓÚÑ]\.$/.test(w));
    };

    // Infer real title & author from large display text on Page 1 when PDF metadata is missing/junk
    const p1Display = (allPages[0] || []).filter((l, idx, arr) => {
      if (idx === 0 && l.y < l.pageH * 0.13 && (topRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin) return false;
      if (idx === arr.length - 1 && l.y > l.pageH * 0.87 && (botRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin) return false;
      return l.fs >= bodyFs * 1.4 && l.plain.length >= 2 && l.plain.length <= 80;
    });
    const skipP1Set = new Set();
    if (!metaTitle && p1Display.length >= 1) {
      const titleLines = [p1Display[0]];
      skipP1Set.add(p1Display[0]);
      for (let i = 1; i < p1Display.length; i++) {
        const prev = titleLines[titleLines.length - 1], cur = p1Display[i];
        const joinedSoFar = titleLines.map(x => x.plain).join(" ");
        const matchesKnownAuthor = (metaAuthor && normStr(cur.plain) === normStr(metaAuthor)) ||
          (fnMeta.author && normStr(cur.plain) === normStr(fnMeta.author));
        const looksLikeSeparateAuthor = !CONNECTOR_END_RE.test(prev.plain) &&
          isPersonNameLine(cur.plain) &&
          i === p1Display.length - 1 &&
          prev.plain.length <= 28;
        if (!matchesKnownAuthor && !looksLikeSeparateAuthor &&
            Math.abs(cur.fs - titleLines[0].fs) <= 1.2 &&
            (cur.y - prev.y) < cur.fs * 2.2 &&
            (joinedSoFar.length + cur.plain.length) <= 140) {
          titleLines.push(cur);
          skipP1Set.add(cur);
        } else break;
      }
      title = titleLines.map(x => x.plain).join(" ");
      const nextCand = p1Display.find(l => !skipP1Set.has(l));
      const plausibleAuthor = s => /^[A-ZÁÉÍÓÚÑ]/.test(s) && s.length >= 3 && s.length <= 48 && s.split(/\s+/).length <= 6 && !/[\d:/@]/.test(s);
      if (!metaAuthor && nextCand && nextCand.plain.toLowerCase() !== title.toLowerCase() && plausibleAuthor(nextCand.plain)) {
        author = nextCand.plain;
        skipP1Set.add(nextCand);
      }
    }

    const blocks = [{ type: "cover", id: "sec-cover", title, author, img: cover, page: 1 }];
    const autoToc = [{ id: "sec-cover", title, page: 1 }];
    const normTitle = normStr(title);
    let openP = null, lastHeadingY = -1, lastHeadingFs = 0;
    const flushP = () => { if (openP) { blocks.push({ type: "p", html: openP.html, page: openP.page, cls: openP.cls }); openP = null; } };
    const ORNAMENT_RE = /^[*·•~—–\-§◊◆\s]{3,}$/;

    for (let pi = 0; pi < allPages.length; pi++) {
      const pnum = pi + 1;
      const lines = allPages[pi].filter((l, idx, arr) => {
        if (pi === 0 && skipP1Set.has(l)) return false;
        const numOnly = /^[-–—]?\s*\d{1,4}\s*[-–—]?$/.test(l.plain);
        if (idx === 0 && l.y < l.pageH * 0.13 && (numOnly || (topRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin)) return false;
        if (idx === arr.length - 1 && l.y > l.pageH * 0.87 && (numOnly || (botRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin)) return false;
        return true;
      });

      if (!lines.length) { flushP(); blocks.push({ type: "page_marker", html: "", page: pnum }); continue; }

      let anchored = false;
      for (const ln of lines) {
        if (ORNAMENT_RE.test(ln.plain) && ln.plain.replace(/\s+/g, "").length >= 2) {
          flushP();
          if (blocks[blocks.length - 1]?.type === "p") blocks.push({ type: "scene_break", html: "", page: pnum });
          continue;
        }

        const centered = ln.x > ln.pageW * 0.22 && (ln.pageW - ln.endX) > ln.pageW * 0.18;
        const okHeadLen = ln.plain.length >= 2 || /^[IVXLCDM\d]$/.test(ln.plain);
        if ((okHeadLen && ln.fs >= bodyFs * 1.24 && ln.plain.length <= 95) ||
            (isHeadingLine(ln.plain) && ln.plain.length <= 65 && (centered || ln.bold || ln.fs >= bodyFs * 1.05))) {
          flushP();
          const prevBlk = blocks[blocks.length - 1];
          // Merge consecutive multi-line headings on the same page into one unified chapter heading
          if (prevBlk?.type === "chapter" && prevBlk.page === pnum && lastHeadingY >= 0 && (ln.y - lastHeadingY) < Math.max(ln.fs, lastHeadingFs) * 3.2 && (prevBlk.label.length + ln.plain.length) <= 130) {
            prevBlk.label = `${prevBlk.label} ${ln.plain}`;
            prevBlk.html = prevBlk.label;
            if (autoToc.length && autoToc[autoToc.length - 1].id === prevBlk.id) autoToc[autoToc.length - 1].title = prevBlk.label;
            lastHeadingY = ln.y;
            lastHeadingFs = ln.fs;
          } else {
            const cid = `sec-h-${pnum}-${autoToc.length}`;
            autoToc.push({ id: cid, title: ln.plain, page: pnum });
            blocks.push({ type: "chapter", id: cid, label: ln.plain, html: ln.plain, page: pnum });
            lastHeadingY = ln.y;
            lastHeadingFs = ln.fs;
          }
          anchored = true;
          continue;
        }
        lastHeadingY = -1;

        let newPara = !openP, sceneBreak = false;
        if (openP) {
          const sameCol = openP.lastPage === pnum && openP.lastCol === ln.colIdx;
          const dy = sameCol ? (ln.y - openP.lastY) : 0;
          if (sameCol && dy > bodyStep * 3.1) { newPara = true; sceneBreak = true; }
          else if ((sameCol && dy > bodyStep * 1.32) || /^[—–«]/.test(ln.plain) || /^-[A-ZÁÉÍÓÚÑ¡¿"']/.test(ln.plain) || (sameCol && ln.x > openP.baseX + bodyFs * 0.9)) {
            newPara = true;
          } else if (/[.?!…»:\"]$/.test(openP.lastPlain) && ((openP.lastEndX / openP.lastColRight) < rightRatio - 0.08 || (openP.lastPage !== pnum && openP.lastY < openP.lastPageH * 0.78))) {
            newPara = true;
          }
        }

        if (newPara) {
          flushP();
          if (sceneBreak && blocks[blocks.length - 1]?.type === "p") blocks.push({ type: "scene_break", html: "", page: pnum });
          anchored = true;
          openP = {
            html: ln.rich, page: pnum, cls: /^[—–]/.test(ln.plain) ? "dialogue" : "",
            lastPage: pnum, lastCol: ln.colIdx, lastY: ln.y, lastEndX: ln.endX,
            lastColRight: ln.colRight, lastPageH: ln.pageH, lastPlain: ln.plain, baseX: ln.x
          };
        } else {
          const anchor = (!anchored && openP.lastPage !== pnum) ? `<span class="page-anchor" data-page="${pnum}"></span>` : "";
          if (anchor) anchored = true;
          const dehyph = /[a-z\u00c0-\u024f][\-\u00ad]$/i.test(openP.lastPlain) && /[\-\u00ad](?:<\/(?:em|strong)>)*$/.test(openP.html) && !openP.html.endsWith("—");
          openP.html = dehyph
            ? openP.html.replace(/[\-\u00ad]((?:<\/(?:em|strong)>)*)$/, "$1") + anchor + ln.rich
            : openP.html + " " + anchor + ln.rich;
          Object.assign(openP, {
            lastPage: pnum, lastCol: ln.colIdx, lastY: ln.y, lastEndX: ln.endX,
            lastColRight: ln.colRight, lastPageH: ln.pageH, lastPlain: ln.plain,
            baseX: Math.min(openP.baseX, ln.x)
          });
        }
      }
    }
    flushP();

    // Remove redundant cover-title headings duplicated on pages 1-3 right after our Cover section
    const dupTitles = new Set([normTitle, normStr(`${author} ${title}`), normStr(`${title} ${author}`)].filter(s => s.length >= 4));
    for (let i = blocks.length - 1; i >= 1; i--) {
      const b = blocks[i];
      if (b.page <= 3 && b.type === "chapter" && dupTitles.has(normStr(b.label))) {
        blocks.splice(i, 1);
        const ti = autoToc.findIndex(x => x.id === b.id);
        if (ti > 0) autoToc.splice(ti, 1);
      }
    }

    // Scan first 4 & last 3 pages for ISBN-13 and any distinct halftitle (helps match translated editions)
    let isbn = "", altTitle = "";
    const scanPages = [...allPages.slice(0, 4), ...allPages.slice(-3)];
    for (const ls of scanPages) {
      const m = ls.map(l => l.plain).join(" ").match(/\b(97[89][-\s]?(?:\d[-\s]?){9}\d)\b/);
      if (m) { isbn = m[1].replace(/[^0-9]/g, ""); break; }
    }
    for (let pi = 1; pi < Math.min(4, allPages.length) && !altTitle; pi++) {
      const ls = allPages[pi].filter((l, idx, arr) => {
        if (idx === 0 && l.y < l.pageH * 0.13 && (topRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin) return false;
        if (idx === arr.length - 1 && l.y > l.pageH * 0.87 && (botRep.get(l.plain.replace(/\d+/g, "#")) || 0) >= repMin) return false;
        return true;
      });
      if (ls.length >= 2 && ls.length <= 10) {
        const cand = ls.find(l => (l.fs >= bodyFs * 1.1 || /^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ\s]{2,30}$/.test(l.plain)) &&
          l.plain.length >= 3 && l.plain.length <= 40 && l.plain.toLowerCase() !== title.toLowerCase() && !isHeadingLine(l.plain) && !/^\d+$/.test(l.plain));
        if (cand) altTitle = cand.plain;
      }
    }

    const totalWords = blocks.reduce((acc, b) => acc + (b.html ? b.html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length : 0), 0);
    return { title, author, isbn, altTitle, totalPages: total, totalWords, cover, hasEmbeddedCover, coverWidth, isScanned, toc: embeddedOutline.length >= 2 ? embeddedOutline : autoToc, footnotes: {}, blocks };
  } finally {
    try { await pdf.destroy(); } catch {}
  }
}

export async function openPdfDocument(arrayBuffer) {
  return (await getPdfJs()).getDocument({ data: arrayBuffer.slice(0) }).promise;
}

function extractImageRects(ops, vp, pdfjs) {
  const stack = [], rects = [];
  let ctm = vp.transform.slice();
  for (let i = 0; i < ops.fnArray.length; i++) {
    const fn = ops.fnArray[i], args = ops.argsArray[i];
    if (fn === pdfjs.OPS.save) stack.push(ctm.slice());
    else if (fn === pdfjs.OPS.restore) ctm = stack.pop() || vp.transform.slice();
    else if (fn === pdfjs.OPS.transform) ctm = pdfjs.Util.transform(ctm, args);
    else if (fn === pdfjs.OPS.paintImageXObject || fn === pdfjs.OPS.paintInlineImageXObject) {
      const pts = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([x, y]) => [ctm[0] * x + ctm[2] * y + ctm[4], ctm[1] * x + ctm[3] * y + ctm[5]]);
      const x0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[0]))));
      const y0 = Math.max(0, Math.floor(Math.min(...pts.map(p => p[1]))));
      const x1 = Math.min(Math.round(vp.width), Math.ceil(Math.max(...pts.map(p => p[0]))));
      const y1 = Math.min(Math.round(vp.height), Math.ceil(Math.max(...pts.map(p => p[1]))));
      if (x1 - x0 >= 24 && y1 - y0 >= 24) rects.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
    }
  }
  return rects;
}

function isColorPhotoPatch(data) {
  const step = Math.max(4, Math.floor(data.length / 4 / 450) * 4);
  let samples = 0, colorful = 0;
  for (let i = 0; i < data.length; i += step) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const spread = Math.max(r, g, b) - Math.min(r, g, b);
    if (spread > 26) colorful++;
    samples++;
  }
  return samples > 0 && (colorful / samples) >= 0.08;
}

async function adaptOffscreenDark(bctx, page, vp, pdfjs, w, h, darkTheme, offsetX = 0, offsetY = 0, isStale = null) {
  // Save true-color photographic/cover patches before inverting paper & text
  const photoPatches = [];
  try {
    const ops = await page.getOperatorList();
    for (const r of extractImageRects(ops, vp, pdfjs)) {
      const x0 = Math.max(0, r.x - offsetX);
      const y0 = Math.max(0, r.y - offsetY);
      const x1 = Math.min(w, r.x + r.w - offsetX);
      const y1 = Math.min(h, r.y + r.h - offsetY);
      if (x1 - x0 < 16 || y1 - y0 < 16) continue;
      const patch = bctx.getImageData(x0, y0, x1 - x0, y1 - y0);
      if (isColorPhotoPatch(patch.data)) {
        const pd = patch.data;
        for (let i = 0; i < pd.length; i += 4) {
          pd[i] = (pd[i] * 0.88) | 0;
          pd[i + 1] = (pd[i + 1] * 0.88) | 0;
          pd[i + 2] = (pd[i + 2] * 0.88) | 0;
        }
        photoPatches.push({ x0, y0, patch });
      }
    }
  } catch {}
  if (isStale?.()) return false;

  // Adapt white paper -> active dark theme bg, black text -> active ink (preserving B&W diagrams as light-on-dark)
  const [br, bg, bb] = darkTheme.bgRgb;
  const [ir, ig, ib] = darkTheme.inkRgb;
  const full = bctx.getImageData(0, 0, w, h);
  const d = full.data;
  for (let i = 0; i < d.length; i += 4) {
    const inv = 1 - (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
    d[i] = (br + (ir - br) * inv) | 0;
    d[i + 1] = (bg + (ig - bg) * inv) | 0;
    d[i + 2] = (bb + (ib - bb) * inv) | 0;
  }
  bctx.putImageData(full, 0, 0);
  for (const { x0, y0, patch } of photoPatches) bctx.putImageData(patch, x0, y0);
  return true;
}

export async function renderOriginalPageToCanvas(pdfDoc, pageNum, canvas, containerWidth, darkTheme = null, zoomBoost = 1, isStale = null) {
  const pdfjs = await getPdfJs();
  const page = await pdfDoc.getPage(pageNum);
  try {
    if (isStale?.()) return false;
    const vp1 = page.getViewport({ scale: 1 });
    // Supersample (>=2x on 1x desktop, full native DPR on phones) while staying within safe GPU budget
    const baseDpr = Math.max(window.devicePixelRatio || 1, 2);
    let scale = (containerWidth / vp1.width) * Math.min(baseDpr * Math.max(1, zoomBoost), 4.5);
    const maxPixels = 12_000_000;
    const estPixels = (vp1.width * scale) * (vp1.height * scale);
    if (estPixels > maxPixels) scale *= Math.sqrt(maxPixels / estPixels);

    const vp = page.getViewport({ scale });
    const w = Math.max(1, Math.round(vp.width));
    const h = Math.max(1, Math.round(vp.height));

    // Double-buffer offscreen so white PDF paper NEVER flashes on screen in dark themes
    const buf = document.createElement("canvas");
    buf.width = w;
    buf.height = h;
    const bctx = buf.getContext("2d", { willReadFrequently: !!darkTheme });
    bctx.fillStyle = "#ffffff";
    bctx.fillRect(0, 0, w, h);
    await page.render({ canvasContext: bctx, viewport: vp }).promise;
    if (isStale?.()) { buf.width = 0; buf.height = 0; return false; }

    if (darkTheme && !(await adaptOffscreenDark(bctx, page, vp, pdfjs, w, h, darkTheme, 0, 0, isStale))) {
      buf.width = 0; buf.height = 0; return false;
    }

    if (isStale?.() || !canvas.isConnected) { buf.width = 0; buf.height = 0; return false; }
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(buf, 0, 0);
    buf.width = 0; buf.height = 0;
    return true;
  } finally {
    try { page.cleanup(); } catch {}
  }
}

// Viewport-tiled native-DPI render for razor-sharp 2x..5x pinch zoom without full-page GPU blowup
export async function renderOriginalTileToCanvas(pdfDoc, pageNum, canvas, slotWidth, crop, zoomScale, darkTheme = null, isStale = null) {
  const pdfjs = await getPdfJs();
  const page = await pdfDoc.getPage(pageNum);
  try {
    if (isStale?.()) return false;
    const vp1 = page.getViewport({ scale: 1 });
    const dpr = Math.max(window.devicePixelRatio || 1, 1.5);
    const pixelRatio = dpr * Math.max(1, zoomScale);
    let pxW = Math.max(1, Math.round(crop.w * pixelRatio));
    let pxH = Math.max(1, Math.round(crop.h * pixelRatio));
    let adj = 1;
    const maxTilePx = 6_500_000;
    if (pxW * pxH > maxTilePx) {
      adj = Math.sqrt(maxTilePx / (pxW * pxH));
      pxW = Math.max(1, Math.round(pxW * adj));
      pxH = Math.max(1, Math.round(pxH * adj));
    }
    const effRatio = pixelRatio * adj;
    const scale = (slotWidth / vp1.width) * effRatio;
    const offsetX = Math.round(crop.x * effRatio);
    const offsetY = Math.round(crop.y * effRatio);
    const vp = page.getViewport({ scale });

    const buf = document.createElement("canvas");
    buf.width = pxW;
    buf.height = pxH;
    const bctx = buf.getContext("2d", { willReadFrequently: !!darkTheme });
    bctx.fillStyle = "#ffffff";
    bctx.fillRect(0, 0, pxW, pxH);
    await page.render({ canvasContext: bctx, viewport: vp, transform: [1, 0, 0, 1, -offsetX, -offsetY] }).promise;
    if (isStale?.()) { buf.width = 0; buf.height = 0; return false; }

    if (darkTheme && !(await adaptOffscreenDark(bctx, page, vp, pdfjs, pxW, pxH, darkTheme, offsetX, offsetY, isStale))) {
      buf.width = 0; buf.height = 0; return false;
    }

    if (isStale?.() || !canvas.isConnected) { buf.width = 0; buf.height = 0; return false; }
    canvas.width = pxW;
    canvas.height = pxH;
    canvas.getContext("2d").drawImage(buf, 0, 0);
    buf.width = 0; buf.height = 0;
    return true;
  } finally {
    try { page.cleanup(); } catch {}
  }
}
