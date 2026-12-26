// NoxRead Offline PDF Engine — Liquid Reflow v2 + Original Dark Page Renderer
// Uses bundled ./vendor/pdf.min.mjs and ./vendor/pdf.worker.min.mjs (100% offline)

let pdfjsPromise = null;

export async function getPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import("./vendor/pdf.min.mjs").then(lib => {
      lib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
      return lib;
    });
  }
  return pdfjsPromise;
}

function escapeHtml(s) {
  return String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function detectFontStyle(fontName, styles) {
  const st = (styles && styles[fontName]) || {};
  const combined = ((fontName || "") + " " + (st.fontFamily || "")).toLowerCase();
  const italic = /italic|oblique|slant|cursiv|\b[a-z]+it\b/.test(combined);
  const bold = /bold|black|heavy|semibold|demi/.test(combined);
  return { italic, bold };
}

// Group text items into visual lines (supports automatic 2-column detection)
function extractOrderedLines(items, styles, pageW, pageH, pageNum) {
  const cleanItems = [];
  for (const it of items) {
    if (!it.str || !it.str.trim()) continue;
    const tx = it.transform;
    const x = tx[4];
    const y = pageH - tx[5]; // top-down
    const fs = Math.hypot(tx[0], tx[1]) || it.height || 12;
    const w = Math.max(0, it.width || 0);
    const { italic, bold } = detectFontStyle(it.fontName, styles);
    cleanItems.push({ x, y, w, fs, str: it.str.replace(/\u00a0/g, " "), italic, bold });
  }

  if (!cleanItems.length) return [];

  // Detect 2-column layout in body region (12%..88% vertically)
  const body = cleanItems.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88);
  const midX = pageW * 0.5;
  let crossingMid = 0, leftCount = 0, rightCount = 0;
  for (const it of body) {
    const endX = it.x + it.w;
    if (it.x < midX - 8 && endX > midX + 8 && it.w > pageW * 0.18) {
      crossingMid++;
    } else if (endX <= midX + 10) {
      leftCount++;
    } else if (it.x >= midX - 10) {
      rightCount++;
    }
  }
  const isTwoCol = body.length >= 24 && leftCount >= 10 && rightCount >= 10 && (crossingMid / body.length) < 0.08;

  const buckets = isTwoCol
    ? [
        cleanItems.filter(i => i.y <= pageH * 0.12),
        cleanItems.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88 && (i.x + i.w * 0.5) <= midX),
        cleanItems.filter(i => i.y > pageH * 0.12 && i.y < pageH * 0.88 && (i.x + i.w * 0.5) > midX),
        cleanItems.filter(i => i.y >= pageH * 0.88)
      ]
    : [cleanItems];

  const allLines = [];
  for (let bIdx = 0; bIdx < buckets.length; bIdx++) {
    const bucket = buckets[bIdx];
    if (!bucket.length) continue;
    const lineGroups = [];
    for (const it of bucket) {
      let grp = lineGroups.find(g => Math.abs(g.y - it.y) < Math.max(it.fs, g.fs) * 0.48);
      if (!grp) {
        grp = { y: it.y, fs: it.fs, items: [] };
        lineGroups.push(grp);
      }
      grp.items.push(it);
    }
    lineGroups.sort((a, b) => a.y - b.y);

    for (const grp of lineGroups) {
      grp.items.sort((a, b) => a.x - b.x);
      let plain = "";
      let rich = "";
      let prevEnd = null;

      for (const it of grp.items) {
        if (prevEnd !== null && it.x - prevEnd > it.fs * 0.19 && !plain.endsWith(" ") && !it.str.startsWith(" ")) {
          if (!/^[.,;:?!—»)\]]/.test(it.str) && !/[(\[«¿¡]$/.test(plain)) {
            plain += " ";
            rich += " ";
          }
        }
        plain += it.str;
        let seg = escapeHtml(it.str);
        if (it.italic) seg = `<em>${seg}</em>`;
        if (it.bold) seg = `<strong>${seg}</strong>`;
        rich += seg;
        prevEnd = it.x + it.w;
      }

      plain = plain.replace(/\s+/g, " ").trim();
      rich = rich
        .replace(/<\/em><em>/g, "")
        .replace(/<\/em> <em>/g, " ")
        .replace(/<\/strong><strong>/g, "")
        .replace(/<\/strong> <strong>/g, " ")
        .replace(/ {2,}/g, " ")
        .trim();

      if (!plain) continue;
      const minX = grp.items[0].x;
      const maxX = Math.max(...grp.items.map(i => i.x + i.w));
      const colW = isTwoCol && (bIdx === 1 || bIdx === 2) ? pageW * 0.48 : pageW;
      const colRight = isTwoCol && bIdx === 1 ? midX - 8 : pageW;
      const domFs = Math.max(...grp.items.map(i => i.fs));
      const allBold = grp.items.every(i => i.bold || !i.str.trim());

      allLines.push({
        page: pageNum,
        y: grp.y,
        x: minX,
        endX: maxX,
        fs: domFs,
        bold: allBold,
        plain,
        rich,
        pageW,
        pageH,
        colW,
        colRight,
        colIdx: bIdx
      });
    }
  }
  return allLines;
}

async function resolveOutline(pdf) {
  try {
    const raw = await pdf.getOutline();
    if (!raw || !raw.length) return [];
    const flat = [];
    async function walk(nodes, depth) {
      for (const n of nodes) {
        let pageNum = null;
        try {
          let dest = n.dest;
          if (typeof dest === "string") dest = await pdf.getDestination(dest);
          if (Array.isArray(dest) && dest[0]) {
            const idx = await pdf.getPageIndex(dest[0]);
            pageNum = idx + 1;
          }
        } catch {}
        if (n.title && pageNum) {
          flat.push({
            id: `toc-p-${pageNum}-${flat.length}`,
            title: (depth > 0 ? "· " : "") + n.title.trim(),
            page: pageNum
          });
        }
        if (n.items && n.items.length && depth < 1) {
          await walk(n.items, depth + 1);
        }
      }
    }
    await walk(raw, 0);
    return flat;
  } catch {
    return [];
  }
}

async function renderCoverThumbnail(pdf) {
  try {
    const page = await pdf.getPage(1);
    const vp1 = page.getViewport({ scale: 1 });
    const targetW = 260;
    const scale = Math.min(1.6, targetW / vp1.width);
    const vp = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(vp.width);
    canvas.height = Math.round(vp.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    return canvas.toDataURL("image/jpeg", 0.78);
  } catch {
    return "";
  }
}

export async function parsePdfFile(arrayBuffer, fileName, onProgress) {
  const pdfjs = await getPdfJs();
  // Clone buffer because PDF.js worker transfers/detaches the ArrayBuffer
  const workCopy = arrayBuffer.slice(0);
  const pdf = await pdfjs.getDocument({ data: workCopy }).promise;
  const total = pdf.numPages;

  if (onProgress) onProgress(1, total, "cover");
  const coverThumb = await renderCoverThumbnail(pdf);
  const embeddedOutline = await resolveOutline(pdf);

  let metaTitle = "";
  let metaAuthor = "";
  try {
    const meta = await pdf.getMetadata();
    if (meta && meta.info) {
      if (meta.info.Title && meta.info.Title.trim().length > 1) metaTitle = meta.info.Title.trim();
      if (meta.info.Author && meta.info.Author.trim().length > 1) metaAuthor = meta.info.Author.trim();
    }
  } catch {}

  const cleanFileName = fileName.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").trim();
  const title = (metaTitle && !/^microsoft word|^untitled|^document/i.test(metaTitle)) ? metaTitle : cleanFileName;

  // Step 1: extract visual lines from every page
  const allPageLines = [];
  const topRepeat = new Map();
  const botRepeat = new Map();
  let totalChars = 0;

  for (let p = 1; p <= total; p++) {
    if (onProgress && (p === 1 || p % 4 === 0 || p === total)) {
      onProgress(p, total, "parse");
    }
    const page = await pdf.getPage(p);
    const vp = page.getViewport({ scale: 1 });
    const tc = await page.getTextContent();
    const lines = extractOrderedLines(tc.items, tc.styles, vp.width, vp.height, p);
    totalChars += lines.reduce((sum, l) => sum + l.plain.length, 0);

    if (lines.length) {
      const first = lines[0];
      if (first.y < vp.height * 0.13) {
        const k = first.plain.replace(/\d+/g, "#");
        topRepeat.set(k, (topRepeat.get(k) || 0) + 1);
      }
      const last = lines[lines.length - 1];
      if (last.y > vp.height * 0.87) {
        const k = last.plain.replace(/\d+/g, "#");
        botRepeat.set(k, (botRepeat.get(k) || 0) + 1);
      }
    }
    allPageLines.push(lines);
  }

  const avgCharsPerPage = totalChars / Math.max(1, total);
  const isScanned = avgCharsPerPage < 45;

  // Compute median body font size & typical right margin
  const fontSizes = [];
  const fillRatios = [];
  allPageLines.forEach(ls => ls.forEach(l => {
    fontSizes.push(Math.round(l.fs * 2) / 2);
    if (l.plain.length > 35) fillRatios.push(l.endX / l.colRight);
  }));
  fontSizes.sort((a, b) => a - b);
  fillRatios.sort((a, b) => a - b);
  const bodyFs = fontSizes[Math.floor(fontSizes.length * 0.5)] || 12;
  const typicalRightRatio = fillRatios[Math.floor(fillRatios.length * 0.78)] || 0.86;
  const repeatThreshold = Math.max(3, Math.floor(total * 0.24));

  // Step 2: Reflow into clean continuous Liquid Mode blocks
  const blocks = [];
  const autoToc = [];
  blocks.push({
    type: "cover",
    id: "sec-cover",
    title,
    author: metaAuthor || `${total} págs.`,
    img: coverThumb,
    page: 1
  });
  autoToc.push({ id: "sec-cover", title, page: 1 });

  let openP = null;
  const flushP = () => {
    if (openP) {
      blocks.push({ type: "p", html: openP.html, page: openP.page, cls: openP.cls });
      openP = null;
    }
  };

  const HEADING_RE = /^(cap[ií]tulo|chapter|bab|bagian|part[e]?|pr[oó]logo?|prologue|ep[ií]logo?|epilogue|introducci[oó]n|introduction|pendahuluan|kata\s+pengantar|prefacio|preface|book\s+\w+|libro\s+\w+|[IVXLCDM]{1,6})(\s+[\dIVXLCDM]+.*)?$/i;

  for (let pi = 0; pi < allPageLines.length; pi++) {
    const pnum = pi + 1;
    const rawLines = allPageLines[pi];

    const lines = rawLines.filter((l, idx, arr) => {
      if (idx === 0 && l.y < l.pageH * 0.13) {
        const k = l.plain.replace(/\d+/g, "#");
        if ((topRepeat.get(k) || 0) >= repeatThreshold) return false;
      }
      if (idx === arr.length - 1 && l.y > l.pageH * 0.87) {
        if (/^[-–—]?\s*\d{1,4}\s*[-–—]?$/.test(l.plain)) return false;
        const k = l.plain.replace(/\d+/g, "#");
        if ((botRepeat.get(k) || 0) >= repeatThreshold) return false;
      }
      if (idx === 0 && l.y < l.pageH * 0.12 && /^[-–—]?\s*\d{1,4}\s*[-–—]?$/.test(l.plain)) {
        return false;
      }
      return true;
    });

    if (!lines.length) {
      flushP();
      blocks.push({ type: "page_marker", html: "", page: pnum });
      continue;
    }

    let pageAnchored = false;
    for (const ln of lines) {
      const isCentered = ln.x > ln.pageW * 0.22 && (ln.pageW - ln.endX) > ln.pageW * 0.18;
      const isHeading = (
        (ln.fs >= bodyFs * 1.24 && ln.plain.length <= 95) ||
        (HEADING_RE.test(ln.plain) && ln.plain.length <= 65 && (isCentered || ln.bold || ln.fs >= bodyFs * 1.05))
      );

      if (isHeading) {
        flushP();
        const cid = `sec-h-${pnum}-${autoToc.length}`;
        autoToc.push({ id: cid, title: ln.plain, page: pnum });
        blocks.push({ type: "chapter", id: cid, label: ln.plain, html: ln.plain, page: pnum });
        pageAnchored = true;
        continue;
      }

      let isNewPara = false;
      let isSceneBreak = false;

      if (!openP) {
        isNewPara = true;
      } else {
        const samePage = openP.lastPage === pnum;
        const sameCol = samePage && openP.lastCol === ln.colIdx;
        const dy = sameCol ? (ln.y - openP.lastY) : 0;

        if (sameCol && dy > bodyFs * 2.15) {
          isNewPara = true;
          isSceneBreak = true;
        } else if (sameCol && dy > bodyFs * 1.62) {
          isNewPara = true;
        } else if (/^[—–«]/.test(ln.plain) || /^-[A-ZÁÉÍÓÚÑ¡¿"']/.test(ln.plain)) {
          isNewPara = true;
        } else if (sameCol && ln.x > openP.baseX + bodyFs * 0.9) {
          // Classic first-line paragraph indentation!
          isNewPara = true;
        } else if (/[.?!…»:\"]$/.test(openP.lastPlain)) {
          const prevFill = openP.lastEndX / openP.lastColRight;
          if (prevFill < typicalRightRatio - 0.08) {
            isNewPara = true;
          } else if (!samePage && openP.lastY < openP.lastPageH * 0.78) {
            isNewPara = true;
          }
        }
      }

      if (isNewPara) {
        flushP();
        if (isSceneBreak) blocks.push({ type: "scene_break", html: "", page: pnum });
        pageAnchored = true;
        openP = {
          html: ln.rich,
          page: pnum,
          cls: /^[—–]/.test(ln.plain) ? "dialogue" : "",
          lastPage: pnum,
          lastCol: ln.colIdx,
          lastY: ln.y,
          lastEndX: ln.endX,
          lastColRight: ln.colRight,
          lastPageH: ln.pageH,
          lastPlain: ln.plain,
          baseX: ln.x
        };
      } else {
        const anchor = (!pageAnchored && openP.lastPage !== pnum)
          ? `<span class="page-anchor" data-page="${pnum}"></span>`
          : "";
        if (anchor) pageAnchored = true;

        // De-hyphenate line-end soft word breaks cleanly
        if (/[a-záéíóúñ]-$/i.test(openP.lastPlain) && openP.html.endsWith("-") && !openP.html.endsWith("—")) {
          openP.html = openP.html.slice(0, -1) + anchor + ln.rich;
        } else {
          openP.html += " " + anchor + ln.rich;
        }
        openP.lastPage = pnum;
        openP.lastCol = ln.colIdx;
        openP.lastY = ln.y;
        openP.lastEndX = ln.endX;
        openP.lastColRight = ln.colRight;
        openP.lastPageH = ln.pageH;
        openP.lastPlain = ln.plain;
        openP.baseX = Math.min(openP.baseX, ln.x);
      }
    }
  }
  flushP();

  const toc = embeddedOutline.length >= 2 ? embeddedOutline : autoToc;
  const totalWords = blocks.reduce((acc, b) => {
    if (!b.html) return acc;
    const w = b.html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
    return acc + w;
  }, 0);

  await pdf.destroy();

  return {
    title,
    author: metaAuthor,
    totalPages: total,
    totalWords,
    cover: coverThumb,
    isScanned,
    toc,
    footnotes: {},
    blocks
  };
}

// Render a single PDF page cleanly onto a canvas for "Original Dark Mode"
export async function openPdfDocument(arrayBuffer) {
  const pdfjs = await getPdfJs();
  return pdfjs.getDocument({ data: arrayBuffer.slice(0) }).promise;
}

export async function renderOriginalPageToCanvas(pdfDoc, pageNum, canvas, containerWidth) {
  const page = await pdfDoc.getPage(pageNum);
  const vp1 = page.getViewport({ scale: 1 });
  const dpr = Math.min(window.devicePixelRatio || 1, 2.2);
  const scale = (containerWidth / vp1.width) * dpr;
  const vp = page.getViewport({ scale });
  canvas.width = Math.round(vp.width);
  canvas.height = Math.round(vp.height);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
}
