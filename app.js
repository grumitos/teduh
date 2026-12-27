import { esc, parsePdfFile, openPdfDocument, renderOriginalPageToCanvas, renderOriginalTileToCanvas } from "./pdf-engine.js";

/* ================= TRILINGUAL I18N (ES / ID / EN) ================= */
const fmtTimeLeft = (m, hUnit, mUnit, suffix) => {
  if (m < 60) return `~${m}${mUnit}${suffix}`;
  const h = Math.floor(m / 60), rem = m % 60;
  return rem ? `~${h}${hUnit} ${rem}${mUnit}${suffix}` : `~${h}${hUnit}${suffix}`;
};

const I18N = {
  es: {
    yourLibrary: "Biblioteca", installApp: "Instalar", addPdfBtn: "Abrir PDF", resumeTag: "Continuar leyendo",
    settingsTitle: "Ajustes", resetDefaults: "Restablecer",
    booksCount: n => (n === 1 ? "1 libro" : `${n} libros`),
    pagesShort: n => (n === 1 ? "1 pág." : `${n} págs.`), pageShort: p => `Pág. ${p}`, pageOf: (p, t) => `Pág. ${p} / ${t}`,
    timeLeft: m => fmtTimeLeft(m, " h", " min", " restantes"),
    chapterLeft: m => fmtTimeLeft(m, " h", " min", " en el capítulo"),
    quote: s => `«${s}»`,
    outline: "Índice", tabChapters: "Capítulos", tabBookmarks: "Marcadores", searchPlaceholder: "Buscar...",
    ariaBack: "Volver", ariaSearch: "Buscar", ariaFullscreen: "Pantalla completa",
    ariaPrev: "Anterior", ariaNext: "Siguiente", ariaAutoScroll: "Desplazamiento automático", ariaOptions: "Opciones",
    ariaPause: "Pausar", ariaResume: "Reanudar", ariaSlower: "Más lento", ariaFaster: "Más rápido",
    secDisplay: "Lectura", secTypography: "Confort visual y diseño", secGeneral: "General",
    colorMode: "Tema", thDark: "Oscuro", thSlate: "Pizarra", thRoseDay: "Rose día", thSerenityDay: "Serenity día", thPaper: "Papel", thLight: "Claro",
    themeLabels: { dark: "Oscuro", oled: "OLED puro", rose: "Rose Quartz", serenity: "Serenity", slate: "Pizarra LCD", "rose-light": "Rose Quartz día", "serenity-light": "Serenity día", sepia: "Papel Kindle", light: "Claro" },
    textContrast: "Contraste de letra", textContrastHint: "Reduce el brillo de las letras respecto al fondo para evitar deslumbramiento en OLED y LCD.",
    blackLift: "Nivel de fondo oscuro", blackLiftHint: "Eleva ligeramente el negro puro para evitar estelas al desplazar en OLED y suavizar el contraste.",
    strokeWeight: "Grosor óptico del texto", wLight: "Ligero", wRegular: "Normal", wMedium: "Medio",
    letterSpacing: "Espaciado entre letras", letterSpacingHint: "Separa ligeramente los caracteres para evitar que el halo de luz se solape entre letras.",
    optFocusMode: "Modo enfoque", optFocusModeSub: "Atenúa el texto fuera del área central",
    nightDimmer: "Atenuador nocturno", fontSize: "Tamaño de fuente", typography: "Fuente",
    fClassic: "Clásica", fBook: "Libro", fSans: "Sans", fLegible: "Legible",
    lineSpacing: "Interlineado", marginsAlign: "Márgenes y alineación", mNarrow: "Estrecho", mNormal: "Normal", mWide: "Amplio", aLeft: "Izq.", aJustify: "Justif.",
    interfaceLang: "Idioma", optRest20: "Descanso visual (20-20-20)", optRest20Sub: "Aviso cada 20 min para relajar la vista",
    rest20Msg: "20 min leyendo · Descansa la vista 20 s mirando lejos",
    optPagePill: "Mostrar conteo breve al pasar de página", optProgressBar: "Barra de progreso inferior sutil", optWakeLock: "Mantener pantalla encendida",
    selHighlight: "Resaltar", selBookmark: "Marcar", selCopy: "Copiar", selDefine: "Definir", selTranslate: "Traducir",
    bookEndTitle: "Fin del libro", bookEndTime: m => fmtTimeLeft(m, " h", " min", " de lectura").replace(/^~/, ""),
    noChapters: "No se detectaron capítulos en este PDF.", noBookmarks: "Sin marcadores guardados.",
    delete: "Eliminar", rename: "Renombrar", markRead: "Marcar como leído", markUnread: "Marcar como no leído", badgeRead: "Leído", pctRead: p => `${p}% leído`, readMins: m => `${m} min leídos`, fetchMeta: "Buscar portada y datos", fetchMetaPlaceholder: "Título y autor (ej. Century Sarah Singleton)", metaSearching: "Buscando portada...", metaUpdated: "Portada y datos actualizados", metaNotFound: "Sin coincidencias en línea", exportNotes: "Copiar marcadores", cancel: "Cancelar", save: "Guardar", close: "Cerrar",
    viewOriginal: "Ver original", adaptDark: "Adaptar a oscuro", modeLiquid: "Líquido", modeOriginal: "Original",
    bookmarkSaved: p => `Marcador guardado (Pág. ${p})`, quoteCopied: "Cita copiada", notesCopied: "Marcadores copiados",
    noNotesToExport: "No hay marcadores ni resaltados", sameParaOnly: "Selecciona texto dentro de un solo párrafo",
    removeHighlightTitle: "Quitar resaltado",
    previewSample: "Abrió el libro despacio y pasó las páginas con detenimiento. Las letras reposaban serenas sobre la página, sin fatigar la vista.",
    backToPage: p => `Volver a pág. ${p}`, jumpedToPage: p => `Página ${p}`,
    parsingPage: (p, t) => `Procesando página ${p} de ${t}...`, preparingCover: "Preparando...",
    importError: "No se pudo abrir este PDF.", deleteConfirm: title => `¿Eliminar «${title}» de este dispositivo?`,
    emptyLibrary: "Sin libros aún. Toca «Abrir PDF» para añadir uno.",
    fsUnsupported: "Instala la app desde Chrome para pantalla completa permanente",
    footnoteLabel: id => `Nota ${id}`, tapToZoom: "Toca para ampliar", scannedBadge: "Original"
  },
  id: {
    yourLibrary: "Perpustakaan", installApp: "Instal", addPdfBtn: "Buka PDF", resumeTag: "Lanjutkan membaca",
    settingsTitle: "Pengaturan", resetDefaults: "Atur ulang",
    booksCount: n => `${n} buku`,
    pagesShort: n => `${n} hal.`, pageShort: p => `Hal. ${p}`, pageOf: (p, t) => `Hal. ${p} / ${t}`,
    timeLeft: m => fmtTimeLeft(m, " jam", " mnt", " lagi"),
    chapterLeft: m => fmtTimeLeft(m, " jam", " mnt", " di bab ini"),
    quote: s => `“${s}”`,
    outline: "Daftar Isi", tabChapters: "Bab", tabBookmarks: "Penanda", searchPlaceholder: "Cari...",
    ariaBack: "Kembali", ariaSearch: "Cari", ariaFullscreen: "Layar penuh",
    ariaPrev: "Sebelumnya", ariaNext: "Berikutnya", ariaAutoScroll: "Gulir otomatis", ariaOptions: "Opsi",
    ariaPause: "Jeda", ariaResume: "Lanjutkan", ariaSlower: "Lebih lambat", ariaFaster: "Lebih cepat",
    secDisplay: "Bacaan", secTypography: "Kenyamanan mata & tata letak", secGeneral: "Umum",
    colorMode: "Tema", thDark: "Gelap", thSlate: "Abu Gelap", thRoseDay: "Rose Terang", thSerenityDay: "Serenity Terang", thPaper: "Kertas", thLight: "Terang",
    themeLabels: { dark: "Gelap", oled: "OLED Pekat", rose: "Rose Quartz", serenity: "Serenity", slate: "Abu Gelap (LCD)", "rose-light": "Rose Quartz Terang", "serenity-light": "Serenity Terang", sepia: "Kertas Kindle", light: "Terang" },
    textContrast: "Kontras teks", textContrastHint: "Mengurangi silau huruf terhadap latar agar mata tetap nyaman di layar OLED dan LCD.",
    blackLift: "Tingkat latar gelap", blackLiftHint: "Sedikit mencerahkan latar hitam pekat untuk mengurangi jejak bayangan saat menggulir di OLED.",
    strokeWeight: "Ketebalan teks", wLight: "Tipis", wRegular: "Normal", wMedium: "Sedang",
    letterSpacing: "Jarak antar huruf", letterSpacingHint: "Memberi sedikit ruang antar huruf agar pendaran cahaya tidak saling bertumpuk.",
    optFocusMode: "Mode fokus", optFocusModeSub: "Redupkan baris di luar area baca tengah",
    nightDimmer: "Peredup malam", fontSize: "Ukuran huruf", typography: "Font",
    fClassic: "Klasik", fBook: "Buku", fSans: "Sans", fLegible: "Jelas",
    lineSpacing: "Spasi baris", marginsAlign: "Margin & perataan", mNarrow: "Sempit", mNormal: "Normal", mWide: "Lebar", aLeft: "Kiri", aJustify: "Rata",
    interfaceLang: "Bahasa", optRest20: "Pengingat istirahat (20-20-20)", optRest20Sub: "Ingatkan tiap 20 mnt untuk rehat mata",
    rest20Msg: "20 menit membaca · Istirahatkan mata 20 detik, lihat ke kejauhan",
    optPagePill: "Tampilkan nomor halaman singkat saat menggulir", optProgressBar: "Garis progres tipis di bawah", optWakeLock: "Biarkan layar tetap menyala",
    selHighlight: "Sorot", selBookmark: "Tandai", selCopy: "Salin", selDefine: "Arti", selTranslate: "Terjemahkan",
    bookEndTitle: "Akhir buku", bookEndTime: m => fmtTimeLeft(m, " jam", " mnt", " membaca").replace(/^~/, ""),
    noChapters: "Daftar bab tidak ditemukan di PDF ini.", noBookmarks: "Belum ada penanda.",
    delete: "Hapus", rename: "Ubah nama", markRead: "Tandai sudah dibaca", markUnread: "Tandai belum dibaca", badgeRead: "Selesai", pctRead: p => `${p}% dibaca`, readMins: m => `${m} mnt dibaca`, fetchMeta: "Cari sampul & info", fetchMetaPlaceholder: "Judul dan penulis", metaSearching: "Mencari sampul...", metaUpdated: "Sampul & info diperbarui", metaNotFound: "Tidak ditemukan hasil cocok", exportNotes: "Salin penanda", cancel: "Batal", save: "Simpan", close: "Tutup",
    viewOriginal: "Lihat asli", adaptDark: "Sesuaikan gelap", modeLiquid: "Teks", modeOriginal: "Asli",
    bookmarkSaved: p => `Penanda disimpan (Hal. ${p})`, quoteCopied: "Kutipan disalin", notesCopied: "Penanda disalin",
    noNotesToExport: "Belum ada penanda atau sorotan", sameParaOnly: "Pilih teks dalam satu paragraf",
    removeHighlightTitle: "Hapus sorotan",
    previewSample: "Ia membuka buku itu perlahan dan membaca setiap baris dengan tenang. Huruf-hurufnya tampak lembut di halaman, nyaman di mata meski dibaca lama.",
    backToPage: p => `Kembali ke hal. ${p}`, jumpedToPage: p => `Halaman ${p}`,
    parsingPage: (p, t) => `Memproses halaman ${p} dari ${t}...`, preparingCover: "Menyiapkan...",
    importError: "PDF ini tidak dapat dibuka.", deleteConfirm: title => `Hapus “${title}” dari perangkat ini?`,
    emptyLibrary: "Belum ada buku. Ketuk “Buka PDF” untuk menambah.",
    fsUnsupported: "Instal aplikasi dari Chrome untuk layar penuh permanen",
    footnoteLabel: id => `Catatan ${id}`, tapToZoom: "Ketuk untuk memperbesar", scannedBadge: "Asli"
  },
  en: {
    yourLibrary: "Library", installApp: "Install", addPdfBtn: "Open PDF", resumeTag: "Continue reading",
    settingsTitle: "Settings", resetDefaults: "Reset",
    booksCount: n => (n === 1 ? "1 book" : `${n} books`),
    pagesShort: n => (n === 1 ? "1 pg" : `${n} pgs`), pageShort: p => `Pg. ${p}`, pageOf: (p, t) => `Pg. ${p} / ${t}`,
    timeLeft: m => fmtTimeLeft(m, "h", "m", " left"),
    chapterLeft: m => fmtTimeLeft(m, "h", "m", " in chapter"),
    quote: s => `“${s}”`,
    outline: "Outline", tabChapters: "Chapters", tabBookmarks: "Bookmarks", searchPlaceholder: "Search...",
    ariaBack: "Back", ariaSearch: "Search", ariaFullscreen: "Fullscreen",
    ariaPrev: "Previous", ariaNext: "Next", ariaAutoScroll: "Auto-scroll", ariaOptions: "Options",
    ariaPause: "Pause", ariaResume: "Resume", ariaSlower: "Slower", ariaFaster: "Faster",
    secDisplay: "Reading", secTypography: "Visual comfort & layout", secGeneral: "General",
    colorMode: "Theme", thDark: "Dark", thSlate: "Slate", thRoseDay: "Rose day", thSerenityDay: "Serenity day", thPaper: "Paper", thLight: "Light",
    themeLabels: { dark: "Dark", oled: "Pure OLED", rose: "Rose Quartz", serenity: "Serenity", slate: "LCD Slate", "rose-light": "Rose Quartz day", "serenity-light": "Serenity day", sepia: "Kindle Paper", light: "Light" },
    textContrast: "Text contrast", textContrastHint: "Lowers letter luminance against the background to prevent OLED/LCD halation glare.",
    blackLift: "Dark background lift", blackLiftHint: "Gently lifts pure black to eliminate OLED scroll smearing and soften contrast.",
    strokeWeight: "Optical text weight", wLight: "Light", wRegular: "Regular", wMedium: "Medium",
    letterSpacing: "Letter spacing", letterSpacingHint: "Slightly widens spacing between characters so ocular halation does not merge.",
    optFocusMode: "Focus mode", optFocusModeSub: "Dims lines outside the center band",
    nightDimmer: "Night dimmer", fontSize: "Font size", typography: "Font",
    fClassic: "Classic", fBook: "Book", fSans: "Sans", fLegible: "Legible",
    lineSpacing: "Line spacing", marginsAlign: "Margins & alignment", mNarrow: "Narrow", mNormal: "Normal", mWide: "Wide", aLeft: "Left", aJustify: "Justify",
    interfaceLang: "Language", optRest20: "Rest reminder (20-20-20)", optRest20Sub: "Reminder every 20 min to rest your eyes",
    rest20Msg: "20 min reading · Rest your eyes 20s looking far away",
    optPagePill: "Show brief page count when scrolling", optProgressBar: "Subtle bottom progress line", optWakeLock: "Keep screen awake",
    selHighlight: "Highlight", selBookmark: "Bookmark", selCopy: "Copy", selDefine: "Define", selTranslate: "Translate",
    bookEndTitle: "End of book", bookEndTime: m => fmtTimeLeft(m, "h", "m", " read").replace(/^~/, ""),
    noChapters: "No chapters detected in this PDF.", noBookmarks: "No saved bookmarks.",
    delete: "Delete", rename: "Rename", markRead: "Mark as read", markUnread: "Mark as unread", badgeRead: "Read", pctRead: p => `${p}% read`, readMins: m => `${m} min read`, fetchMeta: "Fetch cover & info", fetchMetaPlaceholder: "Title and author", metaSearching: "Searching cover...", metaUpdated: "Cover & info updated", metaNotFound: "No online match found", exportNotes: "Copy bookmarks", cancel: "Cancel", save: "Save", close: "Close",
    viewOriginal: "Show original", adaptDark: "Adapt to dark", modeLiquid: "Liquid", modeOriginal: "Original",
    bookmarkSaved: p => `Bookmark saved (Pg. ${p})`, quoteCopied: "Quote copied", notesCopied: "Bookmarks copied",
    noNotesToExport: "No bookmarks or highlights yet", sameParaOnly: "Select text within one paragraph",
    removeHighlightTitle: "Remove highlight",
    previewSample: "He opened the book slowly and lingered over the lines. Each word rested calmly on the page, easy on the eyes through the quiet evening.",
    backToPage: p => `Back to pg. ${p}`, jumpedToPage: p => `Page ${p}`,
    parsingPage: (p, t) => `Processing page ${p} of ${t}...`, preparingCover: "Preparing...",
    importError: "Could not open this PDF.", deleteConfirm: title => `Delete “${title}” from this device?`,
    emptyLibrary: "No books yet. Tap “Open PDF” to add one.",
    fsUnsupported: "Install the app from Chrome for permanent fullscreen",
    footnoteLabel: id => `Footnote ${id}`, tapToZoom: "Tap to zoom", scannedBadge: "Original"
  }
};

/* ================= OPTICAL CONTRAST ENGINE (OLED, LCD & KINDLE PAPER) ================= */
const THEME_OPTICS = {
  dark:             { dark: true,  bg: [17, 19, 24],    liftMax: [31, 34, 41],    inkMin: [122, 125, 134], inkMax: [226, 226, 233] },
  oled:             { dark: true,  bg: [0, 0, 0],       liftMax: [22, 24, 30],    inkMin: [112, 115, 124], inkMax: [220, 221, 228] },
  rose:             { dark: true,  bg: [24, 20, 20],    liftMax: [40, 33, 33],    inkMin: [145, 131, 131], inkMax: [244, 229, 229] },
  serenity:         { dark: true,  bg: [19, 22, 31],    liftMax: [33, 38, 51],    inkMin: [128, 136, 152], inkMax: [228, 234, 246] },
  slate:            { dark: true,  bg: [29, 33, 39],    liftMax: [44, 49, 57],    inkMin: [134, 138, 146], inkMax: [224, 226, 232] },
  "rose-light":     { dark: false, bg: [250, 242, 242], liftMax: [250, 242, 242], inkMin: [100, 84, 84],   inkMax: [35, 25, 25] },
  "serenity-light": { dark: false, bg: [240, 244, 250], liftMax: [240, 244, 250], inkMin: [80, 92, 112],   inkMax: [22, 31, 46] },
  sepia:            { dark: false, bg: [237, 234, 226], liftMax: [237, 234, 226], inkMin: [92, 90, 86],    inkMax: [31, 30, 28] },
  light:            { dark: false, bg: [249, 249, 255], liftMax: [249, 249, 255], inkMin: [94, 97, 106],   inkMax: [22, 25, 30] }
};

const lerpRgb = (a, b, f) => a.map((v, i) => Math.round(v + (b[i] - v) * f));
const rgbHex = rgb => "#" + rgb.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
const relLum = rgb => rgb.reduce((s, v, i) => {
  const c = v / 255;
  return s + [0.2126, 0.7152, 0.0722][i] * (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
}, 0);
const contrastRatio = (a, b) => { const [l1, l2] = [relLum(a), relLum(b)]; return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); };

/* ================= ATOMIC INDEXEDDB LAYER ================= */
let dbPromise = null;
const getDB = () => dbPromise || (dbPromise = new Promise((res, rej) => {
  const req = indexedDB.open("teduh_db_v1", 1);
  req.onupgradeneeded = () => {
    ["books", "blobs"].forEach(s => { if (!req.result.objectStoreNames.contains(s)) req.result.createObjectStore(s, { keyPath: "id" }); });
  };
  req.onsuccess = () => res(req.result);
  req.onerror = () => { dbPromise = null; rej(req.error); };
}));

async function dbOp(stores, mode, fn) {
  const db = await getDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(stores, mode);
    let result;
    const out = fn(tx);
    if (out && "onsuccess" in out) out.onsuccess = () => { result = out.result; };
    tx.oncomplete = () => res(result);
    tx.onerror = () => rej(tx.error || out?.error);
    tx.onabort = () => rej(tx.error || new Error("IndexedDB transaction aborted"));
  });
}

const dbGetAllBooks = () => dbOp("books", "readonly", tx => tx.objectStore("books").getAll()).then(r => r || []);
const dbGetBook = id => dbOp("books", "readonly", tx => tx.objectStore("books").get(id));
const dbPutBook = rec => dbOp("books", "readwrite", tx => tx.objectStore("books").put(rec));
const dbPutBookWithBlob = (rec, data) => dbOp(["books", "blobs"], "readwrite", tx => {
  tx.objectStore("books").put(rec);
  tx.objectStore("blobs").put({ id: rec.id, data });
});
const dbGetBlob = id => dbOp("blobs", "readonly", tx => tx.objectStore("blobs").get(id)).then(r => r?.data || null);
const dbDeleteBook = id => dbOp(["books", "blobs"], "readwrite", tx => { tx.objectStore("books").delete(id); tx.objectStore("blobs").delete(id); });

/* ================= STATE & PREFS ================= */
const $ = id => document.getElementById(id);
const escAttr = s => esc(s).replace(/'/g, "&#39;");

const FONT_MAP = {
  classic: '"Newsreader", Georgia, "Liberation Serif", "Times New Roman", serif',
  literata: '"Literata", "Palatino Linotype", "Book Antiqua", Georgia, serif',
  sans: '"Roboto", system-ui, -apple-system, sans-serif',
  legible: 'Verdana, "Segoe UI", system-ui, sans-serif'
};

function detectBrowserLang() {
  const list = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
  for (const raw of list) {
    const code = String(raw || "").toLowerCase();
    if (code.startsWith("es")) return "es";
    if (code.startsWith("id") || code.startsWith("in")) return "id";
    if (code.startsWith("en")) return "en";
  }
  return "en";
}

const DEFAULT_PREFS = {
  lang: detectBrowserLang(), langManual: false,
  theme: "dark", contrast: 68, blackLift: 0, strokeWeight: 400, letterSpacing: 15,
  focusMode: false, dimmer: 100, fontSize: 20, fontFamily: "classic",
  lineHeight: 162, margin: 22, align: "left", statMode: "book", rest20: false, showPill: true, showProgress: true, wakeLock: false
};

let prefs = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem("teduh_prefs_v1") || "{}");
    const merged = { ...DEFAULT_PREFS, ...saved };
    if (!merged.langManual) merged.lang = detectBrowserLang();
    return merged;
  } catch { return { ...DEFAULT_PREFS }; }
})();
const savePrefs = () => { try { localStorage.setItem("teduh_prefs_v1", JSON.stringify(prefs)); } catch {} };
window.addEventListener("languagechange", () => {
  if (!prefs.langManual) { prefs.lang = detectBrowserLang(); applyPrefs(); applyLanguage(); }
});
const t = (key, ...args) => { const v = (I18N[prefs.lang] || I18N.es)[key]; return typeof v === "function" ? v(...args) : (v ?? key); };

let libraryBooks = [], libraryLoaded = false, activeRecord = null, activeViewMode = "liquid", activePdfDoc = null, origObserver = null, origZoom = 1, mountToken = 0;
let pageAnchors = [], chapterBlockIdx = [], blockCumWords = [], currentPage = 1, lastKnownPage = 1, currentChapterTitle = "", activeDrawerTab = "toc", isReflowing = false;
let dwellTimer = null, dwellPage = 0, readTickId = null, lastReadActivityTs = Date.now();
const SPEED_KEY = "teduh_speed_v1";
let readingPace = (() => {
  try {
    const s = JSON.parse(localStorage.getItem(SPEED_KEY) || "{}");
    const wpm = Number(s.wpm), samples = Number(s.samples);
    if (Number.isFinite(wpm) && wpm >= 90 && wpm <= 550) return { wpm: Math.round(wpm), samples: Math.max(0, Math.round(samples || 0)) };
  } catch {}
  return { wpm: 230, samples: 0 };
})();
let paceAnchorRatio = null, paceActiveSec = 0;
let hudOpen = false, hudOpenedAtY = 0, hudAutoHideTimer = null, hudHoverOpened = false, hudHoverHideTimer = null, pillTimer = null, toastTimer = null, undoScrollY = null;
let wakeLockSentinel = null, restTimerId = null, searchHits = [], searchIndex = -1, deferredInstallPrompt = null;
let autoScrollActive = false, autoScrollPaused = false, autoScrollTouchHold = false, autoScrollSpeed = 1.0, autoScrollRaf = null, lastFrameTs = 0, touchResumeTimer = null;

const syncSlider = el => {
  const min = +el.min || 0, max = +el.max || 100;
  el.style.setProperty("--slider-pct", (max > min ? ((+el.value - min) / (max - min)) * 100 : 0).toFixed(1) + "%");
};

/* ================= PRESERVE EXACT READING PARAGRAPH ON REFLOW ================= */
function preserveReadingAnchor(mutateFn) {
  if (document.body.dataset.view !== "reader" || activeViewMode !== "liquid") { mutateFn(); return; }
  let anchorEl = null, anchorTop = 0;
  for (const el of $("reader-wrap").children) {
    const r = el.getBoundingClientRect();
    if (r.bottom > 70) { anchorEl = el; anchorTop = r.top; break; }
  }
  isReflowing = true;
  mutateFn();
  if (anchorEl) {
    const delta = anchorEl.getBoundingClientRect().top - anchorTop;
    if (Math.abs(delta) > 1) window.scrollBy(0, delta);
  }
  requestAnimationFrame(() => { isReflowing = false; });
}

/* ================= APPLY PREFS, OPTICS & I18N (DECOUPLED FOR 60FPS SLIDERS) ================= */
function applyLanguage() {
  document.documentElement.lang = prefs.lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const v = I18N[prefs.lang][el.dataset.i18n];
    if (typeof v === "string") el.textContent = v;
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(el => {
    const v = I18N[prefs.lang][el.dataset.i18nAria];
    if (typeof v === "string") el.setAttribute("aria-label", v);
  });
  $("search-input").placeholder = t("searchPlaceholder");
  $("btn-lang-toggle").textContent = prefs.lang.toUpperCase();
  $("val-theme").textContent = (I18N[prefs.lang] || I18N.es).themeLabels[prefs.theme] || "";
  $("as-toggle").setAttribute("aria-label", t(autoScrollPaused ? "ariaResume" : "ariaPause"));
  document.querySelectorAll("#lang-seg button").forEach(b => b.classList.toggle("active", b.dataset.lang === prefs.lang));

  // Refresh dynamic rendered chrome in Reader if open
  if (activeRecord) {
    $("reader-wrap").querySelectorAll("[data-dyn-pages]").forEach(el => { el.textContent = t("pagesShort", +el.dataset.dynPages); });
    $("reader-wrap").querySelectorAll("[data-dyn-zoom]").forEach(el => { el.textContent = t("tapToZoom"); });
    $("original-wrap").querySelectorAll(".orig-page-loading").forEach(el => { el.textContent = t("pageShort", +el.closest(".orig-page-slot")?.dataset.page || 1); });
    refreshBookEndCard();
  }

  if (document.body.dataset.view === "library" && libraryLoaded) renderLibrary();
  else if (activeRecord) { updateReadingTelemetry(false); updateModeChip(); }
  if ($("settings-sheet").classList.contains("open")) updateSettingsPreview();
}

let activeDarkOptics = null, origThemeRefreshTimer = null, origTileTimer = null;

function getActiveDarkOptics() { return activeDarkOptics; }

function getOrigTargetWidth() {
  const wrapW = $("original-wrap")?.clientWidth || window.innerWidth;
  return Math.max(280, Math.round(Math.min(Math.max(280, wrapW - 16), 844) * origZoom));
}

function clearOrigTile(slot) {
  const tile = slot?.querySelector("canvas.orig-tile");
  if (!tile) return;
  tile.dataset.gen = String((+tile.dataset.gen || 0) + 1);
  tile.classList.remove("ready");
  tile.width = 0; tile.height = 0;
}

function renderOrigSlot(slot, token = mountToken) {
  if (!activePdfDoc || !slot) return;
  const canvas = slot.querySelector("canvas.orig-base");
  const gen = (+slot.dataset.gen || 0) + 1;
  slot.dataset.gen = String(gen);
  slot.dataset.rendered = "1";
  const isStale = () => token !== mountToken || !activePdfDoc || +slot.dataset.gen !== gen;
  renderOriginalPageToCanvas(activePdfDoc, +slot.dataset.page, canvas, getOrigTargetWidth(), getActiveDarkOptics(), 1, isStale)
    .then(ok => {
      if (!ok || isStale()) return;
      canvas.classList.add("ready");
      slot.querySelector(".orig-page-loading")?.classList.add("hidden");
      slot.style.minHeight = "auto";
      if ((window.visualViewport?.scale || 1) > 1.18) scheduleOrigTileRefresh(60);
    })
    .catch(() => { if (!isStale()) slot.dataset.rendered = "0"; });
}

function scheduleOrigTileRefresh(delay = 140) {
  if (document.body.dataset.view !== "reader" || activeViewMode !== "original" || !activePdfDoc) return;
  clearTimeout(origTileTimer);
  origTileTimer = setTimeout(() => {
    if (document.body.dataset.view !== "reader" || activeViewMode !== "original" || !activePdfDoc) return;
    const vv = window.visualViewport;
    const scale = vv ? (vv.scale || 1) : 1;
    const slots = $("original-wrap").querySelectorAll(".orig-page-slot");
    if (!vv || scale <= 1.18) {
      slots.forEach(clearOrigTile);
      return;
    }
    const padX = vv.width * 0.18, padY = vv.height * 0.18;
    const visL = vv.offsetLeft - padX, visT = vv.offsetTop - padY;
    const visR = vv.offsetLeft + vv.width + padX, visB = vv.offsetTop + vv.height + padY;
    const token = mountToken;

    slots.forEach(slot => {
      const r = slot.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) { clearOrigTile(slot); return; }
      const x0 = Math.max(0, Math.floor(visL - r.left));
      const y0 = Math.max(0, Math.floor(visT - r.top));
      const x1 = Math.min(r.width, Math.ceil(visR - r.left));
      const y1 = Math.min(r.height, Math.ceil(visB - r.top));
      const cw = x1 - x0, ch = y1 - y0;
      if (cw < 24 || ch < 24) { clearOrigTile(slot); return; }
      const tile = slot.querySelector("canvas.orig-tile");
      if (!tile) return;
      const gen = (+tile.dataset.gen || 0) + 1;
      tile.dataset.gen = String(gen);
      const isStale = () => token !== mountToken || !activePdfDoc || +tile.dataset.gen !== gen;
      renderOriginalTileToCanvas(activePdfDoc, +slot.dataset.page, tile, r.width, { x: x0, y: y0, w: cw, h: ch }, scale, getActiveDarkOptics(), isStale)
        .then(ok => {
          if (!ok || isStale()) return;
          tile.style.left = x0 + "px";
          tile.style.top = y0 + "px";
          tile.style.width = cw + "px";
          tile.style.height = ch + "px";
          tile.classList.add("ready");
        })
        .catch(() => {});
    });
  }, delay);
}

function refreshVisibleOriginalPages(delay = 120) {
  if (document.body.dataset.view !== "reader" || activeViewMode !== "original" || !activePdfDoc) return;
  clearTimeout(origThemeRefreshTimer);
  origThemeRefreshTimer = setTimeout(() => {
    if (document.body.dataset.view !== "reader" || activeViewMode !== "original" || !activePdfDoc) return;
    $("original-wrap").querySelectorAll(".orig-page-slot").forEach(s => {
      clearOrigTile(s);
      if (s.dataset.rendered !== "1") return;
      const r = s.getBoundingClientRect();
      if (r.bottom > -400 && r.top < window.innerHeight + 400) {
        renderOrigSlot(s);
      } else {
        const c = s.querySelector("canvas.orig-base");
        c.width = 0; c.height = 0; c.classList.remove("ready");
        s.dataset.rendered = "0";
        s.querySelector(".orig-page-loading")?.classList.remove("hidden");
      }
    });
    if ((window.visualViewport?.scale || 1) > 1.18) scheduleOrigTileRefresh(80);
  }, delay);
}
const scheduleOriginalThemeRefresh = () => refreshVisibleOriginalPages(120);

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", () => scheduleOrigTileRefresh(140));
  window.visualViewport.addEventListener("scroll", () => {
    if ((window.visualViewport?.scale || 1) > 1.18) scheduleOrigTileRefresh(160);
  });
}

function syncMetaThemeColor() {
  const opt = THEME_OPTICS[prefs.theme] || THEME_OPTICS.dark;
  const inReader = document.body.dataset.view === "reader";
  const bgRgb = lerpRgb(opt.bg, opt.liftMax, (opt.dark && inReader) ? prefs.blackLift / 100 : 0);
  $("meta-theme-color").setAttribute("content", rgbHex(bgRgb));
}

function syncSettingsModeAvailability() {
  const orig = document.body.dataset.view === "reader" && activeViewMode === "original";
  const ids = ["weight-seg", "range-ls", "range-size", "font-seg", "range-lh", "margin-seg"];
  ids.forEach(id => {
    const grp = $(id)?.closest(".setting-group");
    if (!grp) return;
    grp.classList.toggle("is-disabled", orig);
    grp.querySelectorAll("input, button").forEach(el => { el.disabled = orig; });
  });
}

function syncInertStates() {
  $("settings-sheet").inert = !$("settings-sheet").classList.contains("open");
  $("outline-drawer").inert = !$("outline-drawer").classList.contains("open");
  $("hud-top").inert = !hudOpen;
  $("hud-bottom").inert = !hudOpen;
  $("autoscroll-pill").inert = !$("autoscroll-pill").classList.contains("open");
  $("selection-bar").inert = !$("selection-bar").classList.contains("show");
}

function applyPrefs() {
  const root = document.documentElement;
  root.setAttribute("data-theme", prefs.theme);
  root.style.backgroundColor = "";

  const opt = THEME_OPTICS[prefs.theme] || THEME_OPTICS.dark;
  const bgRgb = lerpRgb(opt.bg, opt.liftMax, opt.dark ? prefs.blackLift / 100 : 0);
  const inkRgb = lerpRgb(opt.inkMin, opt.inkMax, (prefs.contrast - 35) / 65);
  const bgHex = rgbHex(bgRgb);
  activeDarkOptics = opt.dark ? { bgRgb, inkRgb } : null;
  scheduleOriginalThemeRefresh();

  root.style.setProperty("--reader-bg", bgHex);
  root.style.setProperty("--reader-bg-rgb", bgRgb.join(", "));
  root.style.setProperty("--reader-ink", rgbHex(inkRgb));
  root.style.setProperty("--reader-heading", rgbHex(lerpRgb(inkRgb, opt.inkMax, 0.35)));
  root.style.setProperty("--reader-muted", rgbHex(lerpRgb(bgRgb, inkRgb, 0.65)));
  root.style.setProperty("--reader-weight", String(prefs.strokeWeight));
  root.style.setProperty("--letter-spacing", (prefs.letterSpacing / 1000).toFixed(3) + "em");
  root.style.setProperty("--dimmer", ((100 - prefs.dimmer) / 100).toFixed(2));
  root.style.setProperty("--font-size", prefs.fontSize + "px");
  root.style.setProperty("--font-family", FONT_MAP[prefs.fontFamily] || FONT_MAP.classic);
  root.style.setProperty("--line-height", (prefs.lineHeight / 100).toFixed(2));
  root.style.setProperty("--pad-x", prefs.margin + "px");
  root.style.setProperty("--text-align", prefs.align);
  root.style.setProperty("--hyphens", prefs.align === "justify" ? "auto" : "none");
  syncMetaThemeColor();

  document.body.classList.toggle("hide-progress", !prefs.showProgress);
  document.body.classList.toggle("focus-mode", !!prefs.focusMode);
  $("btn-focus-quick").classList.toggle("active", !!prefs.focusMode);
  $("black-lift-group").classList.toggle("is-disabled", !opt.dark);
  $("range-black-lift").disabled = !opt.dark;

  $("val-theme").textContent = (I18N[prefs.lang] || I18N.es).themeLabels[prefs.theme] || "";
  $("val-contrast").textContent = `${contrastRatio(bgRgb, inkRgb).toFixed(1)}:1`;
  $("val-black-lift").textContent = `${prefs.blackLift}%`;
  $("val-ls").textContent = prefs.letterSpacing ? `+${(prefs.letterSpacing / 1000).toFixed(3)} em` : "0 em";
  $("val-dimmer").textContent = `${prefs.dimmer}%`;
  $("val-size").textContent = `${prefs.fontSize} px`;
  $("val-lh").textContent = (prefs.lineHeight / 100).toFixed(2);

  [["range-contrast", prefs.contrast], ["range-black-lift", prefs.blackLift], ["range-ls", prefs.letterSpacing],
   ["range-dimmer", prefs.dimmer], ["range-size", prefs.fontSize], ["range-lh", prefs.lineHeight]]
    .forEach(([id, v]) => { $(id).value = v; syncSlider($(id)); });

  document.querySelectorAll("#theme-grid .theme-swatch").forEach(b => b.classList.toggle("active", b.dataset.theme === prefs.theme));
  document.querySelectorAll("#weight-seg button").forEach(b => b.classList.toggle("active", +b.dataset.weight === prefs.strokeWeight));
  document.querySelectorAll("#font-seg button").forEach(b => b.classList.toggle("active", b.dataset.font === prefs.fontFamily));
  document.querySelectorAll("#margin-seg button").forEach(b => b.classList.toggle("active", +b.dataset.margin === prefs.margin));
  document.querySelectorAll("#align-seg button").forEach(b => b.classList.toggle("active", b.dataset.align === prefs.align));

  $("chk-focus").checked = !!prefs.focusMode;
  $("chk-rest20").checked = !!prefs.rest20;
  $("chk-pill").checked = !!prefs.showPill;
  $("chk-progress").checked = !!prefs.showProgress;
  $("chk-wakelock").checked = !!prefs.wakeLock;
}

function syncRestTimer() {
  clearInterval(restTimerId);
  restTimerId = prefs.rest20 ? setInterval(() => {
    if (document.body.dataset.view === "reader" && document.visibilityState === "visible") showToast(t("rest20Msg"), t("close"), () => {});
  }, 20 * 60 * 1000) : null;
}

async function syncWakeLock() {
  if (!("wakeLock" in navigator)) return;
  try {
    if (prefs.wakeLock && !wakeLockSentinel && document.visibilityState === "visible") {
      wakeLockSentinel = await navigator.wakeLock.request("screen");
      wakeLockSentinel.addEventListener("release", () => { wakeLockSentinel = null; });
    } else if (!prefs.wakeLock && wakeLockSentinel) {
      await wakeLockSentinel.release();
      wakeLockSentinel = null;
    }
  } catch {}
}
document.addEventListener("visibilitychange", syncWakeLock);

/* ================= FULLSCREEN ================= */
const isFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function exitFullscreen() {
  try {
    if (document.exitFullscreen) await document.exitFullscreen();
    else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
  } catch {}
}
function syncFullscreenIcon() {
  const fs = isFullscreen();
  $("icon-fs-enter").classList.toggle("hidden", fs);
  $("icon-fs-exit").classList.toggle("hidden", !fs);
  $("btn-fullscreen").classList.toggle("active", fs);
}
$("btn-fullscreen").addEventListener("click", async () => {
  try {
    if (!isFullscreen()) {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else showToast(t("fsUnsupported"));
    } else await exitFullscreen();
  } catch { showToast(t("fsUnsupported")); }
  syncFullscreenIcon();
});
document.addEventListener("fullscreenchange", syncFullscreenIcon);
document.addEventListener("webkitfullscreenchange", syncFullscreenIcon);

/* ================= MODAL / SHEET / DRAWER + REAL SWIPE GESTURES & AIRTIGHT SCROLL LOCK ================= */
function syncBodyLock() {
  const locked = $("outline-drawer").classList.contains("open") || $("settings-sheet").classList.contains("open") || $("modal-overlay").classList.contains("open");
  document.documentElement.classList.toggle("scroll-locked", locked);
  document.body.classList.toggle("scroll-locked", locked);
  syncInertStates();
}

function clearSelectionBar() {
  window.getSelection()?.removeAllRanges();
  $("selection-bar").classList.remove("show");
  syncInertStates();
}

function pushOverlayHistoryIfLibrary() {
  if (document.body.dataset.view === "library" && !history.state?.overlay) {
    history.pushState({ view: "library", overlay: true }, "");
  }
}

function updateSettingsPreview() {
  const box = $("preview-text");
  box.innerHTML = "";
  if (document.body.dataset.view === "reader" && activeViewMode === "liquid") {
    const frag = document.createDocumentFragment();
    let count = 0;
    for (const el of $("reader-wrap").children) {
      if (!/^(P|BLOCKQUOTE|DIV)$/.test(el.tagName) || el.classList.contains("scene-break") || el.classList.contains("chapter-heading")) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom > 85 && r.top < window.innerHeight * 0.8 && el.textContent.trim().length >= 16) {
        const clone = el.cloneNode(true);
        clone.removeAttribute("id");
        clone.querySelectorAll("[id]").forEach(n => n.removeAttribute("id"));
        clone.querySelectorAll("button, a, [tabindex]").forEach(n => { n.setAttribute("tabindex", "-1"); n.setAttribute("disabled", ""); });
        frag.appendChild(clone);
        if (++count >= 2) break;
      }
    }
    if (count > 0) { box.appendChild(frag); return; }
  }
  const p = document.createElement("p");
  p.textContent = t("previewSample");
  box.appendChild(p);
}

function closeModal() {
  $("modal-overlay").classList.remove("open");
  syncBodyLock();
}

function closeAllOverlays() {
  $("outline-drawer").classList.remove("open");
  $("settings-sheet").classList.remove("open");
  $("backdrop").classList.remove("open");
  document.body.classList.remove("settings-open");
  $("btn-settings")?.classList.remove("active");
  $("btn-lib-settings")?.classList.remove("active");
  $("outline-drawer").style.transform = "";
  $("settings-sheet").style.transform = "";
  syncBodyLock();
}

function closeTopmostOverlay() {
  if ($("modal-overlay").classList.contains("open")) { closeModal(); return true; }
  if ($("outline-drawer").classList.contains("open") || $("settings-sheet").classList.contains("open")) { closeAllOverlays(); return true; }
  if ($("search-bar").classList.contains("open")) { closeSearch(); return true; }
  return false;
}

function openOutline() {
  clearSelectionBar();
  $("settings-sheet").classList.remove("open");
  document.body.classList.remove("settings-open");
  $("btn-settings")?.classList.remove("active");
  $("btn-lib-settings")?.classList.remove("active");
  renderDrawerContent();
  $("outline-drawer").classList.add("open");
  $("backdrop").classList.remove("reader-scrim");
  $("backdrop").classList.add("open");
  syncBodyLock();
  requestAnimationFrame(() => $("drawer-body").querySelector(".toc-item.active")?.scrollIntoView({ block: "center" }));
}

function openSettings() {
  clearSelectionBar();
  cancelHudAutoHide();
  hudHoverOpened = false;
  pushOverlayHistoryIfLibrary();
  $("outline-drawer").classList.remove("open");
  syncSettingsModeAvailability();
  updateSettingsPreview();
  $("settings-sheet").classList.add("open");
  document.body.classList.add("settings-open");
  $("btn-settings")?.classList.add("active");
  $("btn-lib-settings")?.classList.add("active");
  $("backdrop").classList.toggle("reader-scrim", document.body.dataset.view === "reader");
  $("backdrop").classList.add("open");
  syncBodyLock();
  if (window.matchMedia("(max-width: 919px)").matches) {
    requestAnimationFrame(() => $("theme-grid").querySelector(".theme-swatch.active")?.scrollIntoView({ inline: "nearest", block: "nearest" }));
  }
}

function toggleSettings() {
  if ($("settings-sheet").classList.contains("open")) closeAllOverlays();
  else openSettings();
}

$("backdrop").addEventListener("click", closeAllOverlays);
$("backdrop").addEventListener("touchmove", e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
$("btn-close-settings").addEventListener("click", closeAllOverlays);

// Allow desktop mouse wheel to scroll horizontal theme swatch rail smoothly
$("theme-grid").addEventListener("wheel", e => {
  const rail = $("theme-grid");
  if (rail.scrollWidth <= rail.clientWidth) return;
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
    e.preventDefault();
    rail.scrollLeft += e.deltaY;
  }
}, { passive: false });

// Strict touch boundary lock for modal overlay (iOS Safari + Android Chrome)
(function bindModalScrollLock() {
  const overlay = $("modal-overlay"), card = $("modal-card");
  let lastY = 0;
  overlay.addEventListener("touchstart", e => { if (e.touches.length === 1) lastY = e.touches[0].clientY; }, { passive: true });
  overlay.addEventListener("touchmove", e => {
    if (!overlay.classList.contains("open") || e.touches.length !== 1) return;
    if (!e.target.closest("#modal-card")) { if (e.cancelable) e.preventDefault(); return; }
    const stepY = e.touches[0].clientY - lastY;
    lastY = e.touches[0].clientY;
    const atTop = card.scrollTop <= 0;
    const atBottom = card.scrollTop + card.clientHeight >= card.scrollHeight - 1;
    if ((atTop && stepY > 0) || (atBottom && stepY < 0) || card.scrollHeight <= card.clientHeight) {
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });
})();

// Swipe-down to dismiss Settings Bottom Sheet + strict boundary lock so background never scrolls
(function bindSheetSwipe() {
  const sheet = $("settings-sheet"), scrollBox = $("sheet-scroll");
  let startX = 0, startY = 0, lastY = 0, startT = 0, dy = 0, tracking = false, dragging = false, onHandle = false, startedAtTop = false;

  sheet.addEventListener("touchstart", e => {
    if (!sheet.classList.contains("open") || e.touches.length !== 1 || window.matchMedia("(min-width: 920px)").matches) return;
    if (e.target.closest("input[type='range'], button, a, label")) return;
    onHandle = !!e.target.closest("#sheet-drag-zone");
    startedAtTop = scrollBox.scrollTop <= 0;
    startX = e.touches[0].clientX;
    startY = lastY = e.touches[0].clientY;
    startT = Date.now();
    dy = 0; dragging = false; tracking = true;
  }, { passive: true });

  sheet.addEventListener("touchmove", e => {
    if (!tracking || e.touches.length !== 1) return;
    const curX = e.touches[0].clientX - startX;
    const curY = e.touches[0].clientY - startY;
    const stepY = e.touches[0].clientY - lastY;
    lastY = e.touches[0].clientY;

    // Allow horizontal scroll inside theme-rail without triggering sheet drag
    if (!dragging && !onHandle && Math.abs(curX) > Math.abs(curY) && Math.abs(curX) > 6) {
      tracking = false;
      return;
    }

    const atTop = scrollBox.scrollTop <= 0;
    const atBottom = scrollBox.scrollTop + scrollBox.clientHeight >= scrollBox.scrollHeight - 1;

    if (dragging) {
      dy = Math.max(0, curY);
      if (e.cancelable) e.preventDefault();
      sheet.style.transform = `translateY(${dy}px)`;
      return;
    }

    if (onHandle || (startedAtTop && atTop)) {
      if (curY > 6) {
        dy = curY;
        dragging = true;
        if (e.cancelable) e.preventDefault();
        sheet.classList.add("is-dragging");
        sheet.style.transform = `translateY(${dy}px)`;
      } else if (onHandle && e.cancelable) {
        e.preventDefault();
      } else if (curY < -4) {
        startedAtTop = false;
      }
    } else if ((atTop && stepY > 0) || (atBottom && stepY < 0)) {
      if (e.cancelable) e.preventDefault();
    }
  }, { passive: false });

  const endDrag = () => {
    if (!tracking) return;
    tracking = false;
    if (!dragging) return;
    dragging = false;
    sheet.classList.remove("is-dragging");
    const velocity = dy / Math.max(1, Date.now() - startT);
    if (dy > 85 || (dy > 30 && velocity > 0.45)) closeAllOverlays();
    else sheet.style.transform = "";
  };
  sheet.addEventListener("touchend", endDrag);
  sheet.addEventListener("touchcancel", endDrag);
})();

// Swipe-left to dismiss Outline Navigation Drawer + vertical scroll boundary lock
(function bindDrawerSwipe() {
  const drawer = $("outline-drawer"), body = $("drawer-body");
  let startX = 0, startY = 0, lastY = 0, startT = 0, dx = 0, tracking = false, locked = false;

  drawer.addEventListener("touchstart", e => {
    if (!drawer.classList.contains("open") || e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = lastY = e.touches[0].clientY;
    startT = Date.now();
    dx = 0; tracking = true; locked = false;
  }, { passive: true });

  drawer.addEventListener("touchmove", e => {
    if (!tracking || e.touches.length !== 1) return;
    const curX = e.touches[0].clientX - startX;
    const curY = Math.abs(e.touches[0].clientY - startY);
    const stepY = e.touches[0].clientY - lastY;
    lastY = e.touches[0].clientY;

    if (!locked) {
      if (curY > Math.abs(curX) && curY > 8) {
        const inBody = !!e.target.closest("#drawer-body");
        if (!inBody) { if (e.cancelable) e.preventDefault(); return; }
        const atTop = body.scrollTop <= 0;
        const atBottom = body.scrollTop + body.clientHeight >= body.scrollHeight - 1;
        if ((atTop && stepY > 0) || (atBottom && stepY < 0) || body.scrollHeight <= body.clientHeight) {
          if (e.cancelable) e.preventDefault();
        }
        return;
      }
      if (curX < -8) locked = true;
    }
    if (locked) {
      dx = Math.min(0, curX);
      if (e.cancelable) e.preventDefault();
      drawer.classList.add("is-dragging");
      drawer.style.transform = `translateX(${dx}px)`;
    }
  }, { passive: false });

  const endDrag = () => {
    if (!tracking) return;
    tracking = false;
    if (!locked) return;
    locked = false;
    drawer.classList.remove("is-dragging");
    const velocity = -dx / Math.max(1, Date.now() - startT);
    if (dx < -75 || (dx < -28 && velocity > 0.45)) closeAllOverlays();
    else drawer.style.transform = "";
  };
  drawer.addEventListener("touchend", endDrag);
  drawer.addEventListener("touchcancel", endDrag);
})();

// Axis-intent guard for Settings sliders on touch: vertical swipes & scroll-stop taps never nudge sliders
(function bindSafeSheetSliders() {
  const scroller = $("sheet-scroll");
  let lastScrollTs = 0;
  scroller.addEventListener("scroll", () => { lastScrollTs = Date.now(); }, { passive: true });

  const valueFromClientX = (slider, clientX) => {
    const r = slider.getBoundingClientRect();
    if (r.width <= 0) return +slider.value;
    const min = +slider.min || 0, max = +slider.max || 100, step = +slider.step || 1;
    const ratio = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const snapped = Math.round(((min + ratio * (max - min)) - min) / step) * step + min;
    return Math.min(max, Math.max(min, Number(snapped.toFixed(6))));
  };

  scroller.querySelectorAll('input[type="range"].m3-slider').forEach(slider => {
    let active = false, mode = "idle", startX = 0, startY = 0, startTop = 0, origVal = "", wasScrolling = false, blockedUntil = 0;

    slider.addEventListener("input", e => {
      if ((active && mode !== "drag") || Date.now() < blockedUntil) {
        slider.value = origVal;
        syncSlider(slider);
        e.stopImmediatePropagation();
      }
    }, true);

    slider.addEventListener("touchstart", e => {
      if (slider.disabled || e.touches.length !== 1) return;
      const t0 = e.touches[0];
      active = true; mode = "pending";
      startX = t0.clientX; startY = t0.clientY;
      startTop = scroller.scrollTop;
      origVal = slider.value;
      wasScrolling = (Date.now() - lastScrollTs) < 160;
    }, { passive: true });

    slider.addEventListener("touchmove", e => {
      if (!active || e.touches.length !== 1) return;
      const t0 = e.touches[0];
      const dx = Math.abs(t0.clientX - startX), dy = Math.abs(t0.clientY - startY);
      const scrolled = Math.abs(scroller.scrollTop - startTop);

      if (mode === "pending") {
        if (scrolled > 2 || (dy > 7 && dy > dx * 1.15)) {
          mode = "scroll";
          blockedUntil = Date.now() + 120;
          if (slider.value !== origVal) { slider.value = origVal; syncSlider(slider); }
          return;
        }
        if (dx > 8 && dx > dy * 1.25) mode = "drag";
        else return;
      }

      if (mode === "drag") {
        if (e.cancelable) e.preventDefault();
        const nextVal = String(valueFromClientX(slider, t0.clientX));
        if (slider.value !== nextVal) {
          slider.value = nextVal;
          slider.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }
    }, { passive: false });

    const finish = (e, isCancel) => {
      if (!active) return;
      const wasMode = mode;
      const endT = e.changedTouches?.[0];
      const endX = endT ? endT.clientX : startX;
      const endY = endT ? endT.clientY : startY;
      const moved = Math.hypot(endX - startX, endY - startY);
      const scrolled = Math.abs(scroller.scrollTop - startTop);

      if (wasMode === "pending" && !isCancel && !wasScrolling && moved <= 6 && scrolled <= 2) {
        mode = "drag";
        const nextVal = String(valueFromClientX(slider, endX));
        if (slider.value !== nextVal) {
          slider.value = nextVal;
          slider.dispatchEvent(new Event("input", { bubbles: true }));
        }
      } else if (wasMode !== "drag") {
        blockedUntil = Date.now() + 120;
        if (slider.value !== origVal) { slider.value = origVal; syncSlider(slider); }
      }
      active = false; mode = "idle";
    };

    slider.addEventListener("touchend", e => finish(e, false), { passive: true });
    slider.addEventListener("touchcancel", e => finish(e, true), { passive: true });
  });
})();

/* ================= LIBRARY ================= */
async function seedStarterBookIfFirstRun() {
  try {
    if (!localStorage.getItem("teduh_seeded_v1")) {
      if ((await dbGetAllBooks()).length === 0) {
        const resp = await fetch("./book_data.json");
        if (!resp.ok) return;
        const data = await resp.json();
        await dbPutBook({
          id: "starter-hechizo", title: data.title || "Hechizo", author: data.author || "Sarah Singleton",
          totalPages: data.totalPages || 106, totalWords: data.totalWords || 56651,
          cover: (data.blocks || []).find(b => b.type === "cover")?.img || "",
          isScanned: false, hasBlob: false, addedAt: Date.now(), lastReadAt: 0,
          scrollRatio: 0, currentPage: 1, viewMode: "liquid", bookmarks: [], highlights: [], bookData: data
        });
      }
      localStorage.setItem("teduh_seeded_v1", "1");
      localStorage.setItem("teduh_starter_cov_v4", "1");
      return;
    }
    // Refresh demo cover once to hi-res Spanish edition cover for existing installations
    if (!localStorage.getItem("teduh_starter_cov_v4")) {
      const rec = await dbGetBook("starter-hechizo");
      if (rec) {
        const resp = await fetch("./book_data.json", { cache: "no-cache" });
        if (resp.ok) {
          const data = await resp.json();
          const hiCov = (data.blocks || []).find(b => b.type === "cover")?.img || "";
          if (hiCov) {
            rec.cover = hiCov;
            const cb = rec.bookData?.blocks?.find(b => b.type === "cover");
            if (cb) cb.img = hiCov;
            await dbPutBook(rec);
          }
        }
      }
      localStorage.setItem("teduh_starter_cov_v4", "1");
    }
  } catch {}
}

async function refreshLibrary() {
  libraryBooks = (await dbGetAllBooks()).sort((a, b) => (b.lastReadAt || b.addedAt || 0) - (a.lastReadAt || a.addedAt || 0));
  libraryLoaded = true;
  renderLibrary();
}

function animateViewEnter(el) {
  if (!el) return;
  if (el.classList.contains("view-enter")) {
    el.classList.remove("view-enter");
    void el.offsetWidth;
  }
  el.classList.add("view-enter");
  el.addEventListener("animationend", () => el.classList.remove("view-enter"), { once: true });
}

function bookReadPct(b) {
  if (b.completed) return 100;
  if (Array.isArray(b.readPages)) return Math.min(99, Math.round((b.readPages.length / Math.max(1, b.totalPages)) * 100));
  return Math.round((b.scrollRatio || 0) * 100);
}

function renderLibrary() {
  $("lib-count").textContent = libraryBooks.length ? t("booksCount", libraryBooks.length) : "";
  const recent = libraryBooks.find(b => (b.lastReadAt || 0) > 0 && !b.completed);
  $("resume-container").innerHTML = recent ? (() => {
    const pct = bookReadPct(recent);
    const mins = Math.floor((recent.readSeconds || 0) / 60);
    const subParts = [
      t("pageOf", recent.currentPage || 1, recent.totalPages),
      ...(pct > 0 ? [t("pctRead", pct)] : []),
      ...(mins >= 1 ? [t("readMins", mins)] : [])
    ];
    return `<div class="resume-card" id="resume-card-btn" data-book-id="${escAttr(recent.id)}">
      ${recent.cover ? `<img class="resume-cover" src="${escAttr(recent.cover)}" alt="" decoding="sync" />` : `<div class="resume-cover-placeholder">${esc((recent.title || "P")[0].toUpperCase())}</div>`}
      <div class="resume-meta">
        <div class="resume-tag">${esc(t("resumeTag"))}</div>
        <div class="resume-title">${esc(recent.title)}</div>
        <div class="resume-sub">${esc(subParts.join(" · "))}</div>
        <div class="m3-linear-track"><div class="m3-linear-fill" style="width:${pct}%;"></div></div>
      </div>
    </div>`;
  })() : "";

  if (!libraryBooks.length) {
    $("books-grid").innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${esc(t("emptyLibrary"))}</div>`;
    return;
  }

  $("books-grid").innerHTML = libraryBooks.map(b => {
    const pct = bookReadPct(b);
    return `<article class="book-card" data-book-id="${escAttr(b.id)}">
      <div class="book-thumb-wrap">
        ${b.cover ? `<img src="${escAttr(b.cover)}" alt="${escAttr(b.title)}" decoding="sync" />` : `<div class="book-thumb-fallback">${esc(b.title)}</div>`}
        ${b.isScanned ? `<span class="book-mode-badge">${esc(t("scannedBadge"))}</span>` : ""}
        ${b.completed ? `<span class="book-pct-badge">${esc(t("badgeRead"))}</span>` : (pct > 0 ? `<span class="book-pct-badge">${pct}%</span>` : "")}
      </div>
      <div class="book-card-head">
        <div class="book-card-info">
          <div class="book-card-title">${esc(b.title)}</div>
          ${b.author ? `<div class="book-card-author">${esc(b.author)}</div>` : ""}
        </div>
        <button class="book-menu-btn" data-menu-id="${escAttr(b.id)}" aria-label="${escAttr(t("ariaOptions"))}"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg></button>
      </div>
    </article>`;
  }).join("");
}

// Delegated clicks + long-press / right-click for Library cards
$("resume-container").addEventListener("click", e => {
  const card = e.target.closest("[data-book-id]");
  if (card) openBookFromLibrary(card.dataset.bookId);
});
let cardLongPressTimer = null, cardLongPressed = false, lpX = 0, lpY = 0;
$("books-grid").addEventListener("pointerdown", e => {
  cardLongPressed = false;
  if (e.pointerType === "mouse") return;
  const card = e.target.closest(".book-card");
  if (!card || e.target.closest(".book-menu-btn")) return;
  lpX = e.clientX; lpY = e.clientY;
  clearTimeout(cardLongPressTimer);
  cardLongPressTimer = setTimeout(() => { cardLongPressed = true; openBookMenuModal(card.dataset.bookId); setTimeout(() => { cardLongPressed = false; }, 350); }, 480);
});
$("books-grid").addEventListener("pointermove", e => {
  if (cardLongPressTimer && (Math.abs(e.clientX - lpX) > 8 || Math.abs(e.clientY - lpY) > 8)) clearTimeout(cardLongPressTimer);
});
["pointerup", "pointercancel"].forEach(ev => $("books-grid").addEventListener(ev, () => clearTimeout(cardLongPressTimer)));
$("books-grid").addEventListener("contextmenu", e => {
  const card = e.target.closest(".book-card");
  if (card) { e.preventDefault(); openBookMenuModal(card.dataset.bookId); }
});
$("books-grid").addEventListener("click", e => {
  if (cardLongPressed) { cardLongPressed = false; return; }
  const menu = e.target.closest(".book-menu-btn");
  if (menu) { e.stopPropagation(); openBookMenuModal(menu.dataset.menuId); return; }
  const card = e.target.closest(".book-card");
  if (card) openBookFromLibrary(card.dataset.bookId);
});

function showDialog(html, onReady, opts = {}) {
  pushOverlayHistoryIfLibrary();
  const overlay = $("modal-overlay"), card = $("modal-card");
  const alreadyOpen = overlay.classList.contains("open");
  overlay.classList.toggle("lightbox-mode", !!opts.lightbox);
  card.innerHTML = html;
  if (alreadyOpen) {
    card.classList.remove("swap");
    void card.offsetWidth;
    card.classList.add("swap");
  } else {
    card.classList.remove("swap");
    overlay.classList.add("open");
  }
  syncBodyLock();
  if (onReady) onReady();
}

function openBookMenuModal(bookId) {
  const rec = libraryBooks.find(b => b.id === bookId);
  if (!rec) return;
  const metaLine = [rec.author, t("pagesShort", rec.totalPages)].filter(Boolean).join(" · ");
  showDialog(`
    <h4>${esc(rec.title)}</h4>
    <p class="modal-sub">${esc(metaLine)}</p>
    <div class="dialog-list">
      <button id="bm-act-read"><svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg><span>${esc(t(rec.completed ? "markUnread" : "markRead"))}</span></button>
      <button id="bm-act-rename"><svg viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg><span>${esc(t("rename"))}</span></button>
      <button id="bm-act-meta"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>${esc(t("fetchMeta"))}</span></button>
      <button id="bm-act-export"><svg viewBox="0 0 24 24"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4.5L5 21V5a1 1 0 0 1 1-1z"/></svg><span>${esc(t("exportNotes"))}</span></button>
      <div class="dialog-divider" aria-hidden="true"></div>
      <button class="danger" id="bm-act-delete"><svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg><span>${esc(t("delete"))}</span></button>
    </div>
    <div class="dialog-actions"><button class="m3-text-btn" id="bm-act-close">${esc(t("cancel"))}</button></div>
  `, () => {
    $("bm-act-close").onclick = closeModal;
    $("bm-act-read").onclick = async () => {
      const full = await dbGetBook(rec.id);
      if (full) { full.completed = !full.completed; await dbPutBook(full); await refreshLibrary(); }
      closeModal();
    };
    $("bm-act-rename").onclick = () => showDialog(`
      <h4>${esc(t("rename"))}</h4>
      <input type="text" id="rename-input" value="${escAttr(rec.title)}" />
      <div class="dialog-actions">
        <button class="m3-text-btn" id="ren-cancel">${esc(t("cancel"))}</button>
        <button class="m3-filled-btn" id="ren-save">${esc(t("save"))}</button>
      </div>
    `, () => {
      const inp = $("rename-input");
      inp.focus(); inp.select();
      const submit = async () => {
        const val = inp.value.trim();
        if (val) {
          const full = await dbGetBook(rec.id);
          if (full) {
            full.title = val;
            full.customMeta = true;
            if (full.bookData) {
              full.bookData.title = val;
              const cb = full.bookData.blocks?.[0];
              if (cb?.type === "cover") cb.title = val;
              if (full.bookData.toc?.[0]?.id === "sec-cover") full.bookData.toc[0].title = val;
            }
            await dbPutBook(full);
            if (renderedLiquidBookId === rec.id) renderedLiquidBookId = null;
            await refreshLibrary();
          }
        }
        closeModal();
      };
      $("ren-cancel").onclick = closeModal;
      $("ren-save").onclick = submit;
      inp.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
    });

    $("bm-act-meta").onclick = () => showDialog(`
      <h4>${esc(t("fetchMeta"))}</h4>
      <input type="text" id="meta-query-input" value="${escAttr([rec.title, rec.author].filter(Boolean).join(" "))}" placeholder="${escAttr(t("fetchMetaPlaceholder"))}" />
      <div class="dialog-actions">
        <button class="m3-text-btn" id="meta-cancel">${esc(t("cancel"))}</button>
        <button class="m3-filled-btn" id="meta-search">${esc(t("ariaSearch"))}</button>
      </div>
    `, () => {
      const inp = $("meta-query-input");
      inp.focus(); inp.select();
      const submit = async () => {
        const q = inp.value.trim();
        closeModal();
        if (!q) return;
        showToast(t("metaSearching"));
        const ok = await enrichBookMetadataOnline(rec.id, { force: true, customQuery: q });
        showToast(t(ok ? "metaUpdated" : "metaNotFound"));
      };
      $("meta-cancel").onclick = closeModal;
      $("meta-search").onclick = submit;
      inp.addEventListener("keydown", e => { if (e.key === "Enter") submit(); });
    });

    $("bm-act-export").onclick = async () => {
      const full = await dbGetBook(rec.id);
      const lines = [
        ...((full?.bookmarks || []).map(bm => `[${t("pageShort", bm.page)}] ${bm.snippet}`)),
        ...((full?.highlights || []).map(hl => t("quote", hl.text)))
      ];
      closeModal();
      if (!lines.length) { showToast(t("noNotesToExport")); return; }
      try { await navigator.clipboard.writeText(`${rec.title}\n${"—".repeat(24)}\n` + lines.join("\n\n")); } catch {}
      showToast(t("notesCopied"));
    };

    $("bm-act-delete").onclick = () => showDialog(`
      <h4>${esc(t("delete"))}</h4>
      <p>${esc(t("deleteConfirm", rec.title))}</p>
      <div class="dialog-actions">
        <button class="m3-text-btn" id="del-cancel">${esc(t("cancel"))}</button>
        <button class="m3-danger-btn" id="del-confirm">${esc(t("delete"))}</button>
      </div>
    `, () => {
      $("del-cancel").onclick = closeModal;
      $("del-confirm").onclick = async () => {
        closeModal();
        const nodes = document.querySelectorAll(`[data-book-id="${CSS.escape(rec.id)}"]`);
        nodes.forEach(n => n.classList.add("is-removing"));
        if (renderedLiquidBookId === rec.id) renderedLiquidBookId = null;
        await Promise.all([dbDeleteBook(rec.id), new Promise(r => setTimeout(r, 200))]);
        await refreshLibrary();
      };
    });
  });
}

/* ================= MULTI-SOURCE ONLINE BOOK METADATA & HI-RES COVER (ITUNES + OPEN LIBRARY + PDF FALLBACK) ================= */
const normWords = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(w => w.length > 1);

async function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result || ""));
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });
}

function scoreCandidate(candTitle, candAuthor, targetTitle, targetAuthor, relax) {
  const tw = normWords(targetTitle), cw = normWords(candTitle);
  if (!tw.length || !cw.length) return 0;
  const titleHits = tw.filter(w => cw.includes(w)).length;
  const titleRecall = titleHits / tw.length;
  const titlePrec = titleHits / cw.length;
  const aw = normWords(targetAuthor), caw = normWords(candAuthor);
  const authorMatch = aw.length && caw.length ? aw.filter(w => caw.includes(w)).length / aw.length : 0;
  if (relax) return (titleHits > 0 ? titleRecall + 0.5 * titlePrec : 0) + authorMatch;
  if (titleRecall >= 0.7 && titlePrec >= 0.45) return titleRecall + titlePrec + authorMatch;
  return 0;
}

async function queryOnlineBookSources(q, targetTitle, targetAuthor, isbn, relax, signal) {
  const candidates = [];
  const tasks = [];

  // 1. Open Library (ISBN exact match when available, else free-text search)
  const olUrl = isbn
    ? `https://openlibrary.org/search.json?q=${encodeURIComponent(isbn)}&limit=2&fields=title,author_name,cover_i`
    : `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=4&fields=title,author_name,cover_i`;
  tasks.push(fetch(olUrl, { signal }).then(r => r.ok ? r.json() : null).then(j => {
    for (const d of j?.docs || []) {
      const score = isbn ? 3 : scoreCandidate(d.title, d.author_name?.[0], targetTitle, targetAuthor, relax);
      if (score > 0) candidates.push({
        score: score + (d.cover_i ? 0.4 : 0),
        title: d.title || "", author: d.author_name?.[0] || "",
        coverUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg?default=false` : ""
      });
    }
  }).catch(() => {}));

  // 2. Apple iTunes Books API (hi-res 600x600 retail covers, strong ES/EN/global catalog)
  tasks.push(fetch(`https://itunes.apple.com/search?media=ebook&limit=4&term=${encodeURIComponent(q)}`, { signal }).then(r => r.ok ? r.json() : null).then(j => {
    for (const item of j?.results || []) {
      const score = scoreCandidate(item.trackName, item.artistName, targetTitle, targetAuthor, relax);
      if (score > 0) candidates.push({
        score: score + (item.artworkUrl100 ? 0.65 : 0),
        title: item.trackName || "", author: item.artistName || "",
        coverUrl: item.artworkUrl100 ? item.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb.") : ""
      });
    }
  }).catch(() => {}));

  await Promise.all(tasks);
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0] || null;
}

async function queryEdgeBookMeta(q, title, author, isbn, relax, signal) {
  try {
    const params = new URLSearchParams({ q, title: title || "", author: author || "", isbn: isbn || "", lang: prefs.lang });
    if (relax) params.set("relax", "1");
    const r = await fetch(`./api/book-meta?${params}`, { signal });
    if (!r.ok) return null;
    const j = await r.json();
    return j?.ok ? j : null;
  } catch { return null; }
}

async function enrichBookMetadataOnline(bookId, opts = {}) {
  const { hasEmbeddedCover = false, coverWidth = 0, force = false, customQuery = "" } = opts;
  if (!navigator.onLine) return false;
  const rec = await dbGetBook(bookId);
  if (!rec || (!rec.title && !customQuery)) return false;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 7000);
  try {
    const q = (customQuery || [rec.title, rec.author].filter(Boolean).join(" ")).trim();
    const isbn = customQuery ? "" : (rec.bookData?.isbn || "");
    const targetTitle = customQuery || rec.title;

    // 1. Primary: Cloudflare Edge /api/book-meta (Goodreads + Open Library + Apple regional + Amazon ISBN)
    let best = await queryEdgeBookMeta(q, targetTitle, rec.author, isbn, force, ctrl.signal);
    if (!best && !customQuery && rec.bookData?.altTitle) {
      const altQ = [rec.bookData.altTitle, rec.author].filter(Boolean).join(" ").trim();
      best = await queryEdgeBookMeta(altQ, rec.bookData.altTitle, rec.author, "", false, ctrl.signal);
    }

    // 2. Fallback: direct browser Open Library + Apple Books (if edge function unavailable)
    if (!best) {
      best = await queryOnlineBookSources(q, targetTitle, rec.author, isbn, force, ctrl.signal);
      if (!best && !customQuery && rec.bookData?.altTitle) {
        const altQ = [rec.bookData.altTitle, rec.author].filter(Boolean).join(" ").trim();
        best = await queryOnlineBookSources(altQ, rec.bookData.altTitle, rec.author, "", false, ctrl.signal);
      }
    }
    if (!best) return false;

    let changed = false;
    if (best.title && (rec.title.length > best.title.length + 12 || (force && !rec.title))) {
      rec.title = best.title;
      changed = true;
    }
    if (best.author && (force || !rec.author || normWords(rec.author).sort().join(" ") === normWords(best.author).sort().join(" "))) {
      rec.author = best.author;
      changed = true;
    }
    // Upgrade cover whenever forced, missing embedded cover, or PDF cover is low-res (<320px wide)
    if (force || !hasEmbeddedCover || coverWidth < 320) {
      if (best.coverDataUrl && best.coverDataUrl.startsWith("data:image/")) {
        rec.cover = best.coverDataUrl;
        changed = true;
      } else if (best.coverUrl) {
        const cResp = await fetch(best.coverUrl, { signal: ctrl.signal });
        if (cResp.ok) {
          const dataUrl = await blobToDataUrl(await cResp.blob());
          if (dataUrl.startsWith("data:image/") && dataUrl.length > 1200) {
            rec.cover = dataUrl;
            changed = true;
          }
        }
      }
    }
    if (!changed) return false;

    const latest = (await dbGetBook(rec.id)) || rec;
    latest.title = rec.title; latest.author = rec.author; latest.cover = rec.cover;
    if (latest.bookData) {
      latest.bookData.title = rec.title; latest.bookData.author = rec.author;
      const cb = latest.bookData.blocks?.[0];
      if (cb?.type === "cover") { cb.title = rec.title; cb.author = rec.author; cb.img = rec.cover; }
      if (latest.bookData.toc?.[0]?.id === "sec-cover") latest.bookData.toc[0].title = rec.title;
    }
    await dbPutBook(latest);
    if (renderedLiquidBookId === latest.id && activeRecord?.id !== latest.id) renderedLiquidBookId = null;

    if (activeRecord?.id === latest.id) {
      activeRecord.title = latest.title; activeRecord.author = latest.author; activeRecord.cover = latest.cover;
      if (activeRecord.bookData) {
        activeRecord.bookData.title = latest.title; activeRecord.bookData.author = latest.author;
        if (activeRecord.bookData.toc?.[0]?.id === "sec-cover") activeRecord.bookData.toc[0].title = latest.title;
      }
      $("hud-book-title").textContent = latest.title;
      document.title = latest.title;
      updateReadingTelemetry(false);
      const covEl = $("reader-wrap").querySelector(".book-cover");
      if (covEl) {
        const img = covEl.querySelector("img") || Object.assign(document.createElement("img"), { dataset: { zoom: "cover" } });
        if (latest.cover) { img.src = latest.cover; img.alt = latest.title; img.dataset.zoom = "cover"; if (!img.parentNode) covEl.prepend(img); }
        const ct = covEl.querySelector(".cover-title"); if (ct) ct.textContent = latest.title;
        const ca = covEl.querySelector(".cover-author"); if (ca && latest.author) { ca.removeAttribute("data-dyn-pages"); ca.textContent = latest.author; }
      }
    }
    if (document.body.dataset.view === "library") await refreshLibrary();
    return true;
  } catch { return false; } finally { clearTimeout(timer); }
}

const PARSER_VERSION = 2;

/* ================= IMPORT PDFS (ATOMIC STORAGE + M3 PROGRESS BAR) ================= */
async function importPdfFiles(fileList) {
  const files = Array.from(fileList || []).filter(f => f && f.name.toLowerCase().endsWith(".pdf"));
  if (!files.length) return;
  $("pdf-loader").classList.add("open");
  $("pdf-loader-fill").style.width = "0%";
  let lastOpenedId = null;

  for (const file of files) {
    try {
      $("pdf-loader-text").textContent = t("preparingCover");
      const buffer = await file.arrayBuffer();
      const parsed = await parsePdfFile(buffer, file.name, (p, total, stage) => {
        $("pdf-loader-text").textContent = stage === "cover" ? t("preparingCover") : t("parsingPage", p, total);
        $("pdf-loader-fill").style.width = stage === "cover" ? "8%" : `${Math.round((p / Math.max(1, total)) * 100)}%`;
      });
      const id = "pdf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      await dbPutBookWithBlob({
        id, title: parsed.title, author: parsed.author, totalPages: parsed.totalPages,
        totalWords: parsed.totalWords, cover: parsed.cover, isScanned: parsed.isScanned,
        hasBlob: true, parserVersion: PARSER_VERSION, addedAt: Date.now(), lastReadAt: 0, scrollRatio: 0, currentPage: 1,
        viewMode: parsed.isScanned ? "original" : "liquid", bookmarks: [], highlights: [], bookData: parsed
      }, buffer);
      lastOpenedId = id;
      enrichBookMetadataOnline(id, { hasEmbeddedCover: parsed.hasEmbeddedCover, coverWidth: parsed.coverWidth });
    } catch (err) {
      console.error(err);
      showToast(t("importError"));
    }
  }
  $("pdf-loader").classList.remove("open");
  await refreshLibrary();
  if (files.length === 1 && lastOpenedId) openBookFromLibrary(lastOpenedId);
}

$("btn-lib-add-pdf").addEventListener("click", () => { $("pdf-file-input").value = ""; $("pdf-file-input").click(); });
$("pdf-file-input").addEventListener("change", e => { if (e.target.files?.length) importPdfFiles(e.target.files); });
window.addEventListener("dragover", e => e.preventDefault());
window.addEventListener("drop", e => { e.preventDefault(); if (e.dataTransfer?.files?.length) importPdfFiles(e.dataTransfer.files); });
if ("launchQueue" in window) {
  window.launchQueue.setConsumer(async lp => {
    const fs = [];
    for (const h of lp.files || []) { try { fs.push(await h.getFile()); } catch {} }
    if (fs.length) importPdfFiles(fs);
  });
}

/* ================= REALISTIC READING DWELL TRACKER ================= */
function markReadActivity() { lastReadActivityTs = Date.now(); }
["pointerdown", "keydown", "wheel"].forEach(ev => window.addEventListener(ev, markReadActivity, { passive: true }));

function schedulePageDwell(page) {
  if (!activeRecord || page === dwellPage) return;
  dwellPage = page;
  clearTimeout(dwellTimer);
  // Count a page as genuinely read only after >=6s of visible dwell (ignores rapid flicks/scrubbing)
  dwellTimer = setTimeout(() => {
    if (!activeRecord || document.body.dataset.view !== "reader" || document.visibilityState !== "visible" || document.body.classList.contains("scroll-locked")) return;
    if (!autoScrollActive && Date.now() - lastReadActivityTs > 65000) return;
    if (!Array.isArray(activeRecord.readPages)) activeRecord.readPages = [];
    if (!activeRecord.readPages.includes(page)) {
      activeRecord.readPages.push(page);
      if (activeRecord.readPages.length >= Math.max(1, activeRecord.totalPages)) activeRecord.completed = true;
      dbPutBook(activeRecord).catch(() => {});
    }
  }, 6000);
}

/* ================= ADAPTIVE READING SPEED (REAL-TIME + CROSS-SESSION EMA) ================= */
const saveReadingPace = () => { try { localStorage.setItem(SPEED_KEY, JSON.stringify(readingPace)); } catch {} };

function currentScrollRatio() {
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  return Math.min(1, Math.max(0, window.scrollY / docH));
}

function resetPaceAnchor(ratio = currentScrollRatio()) {
  paceAnchorRatio = ratio;
  paceActiveSec = 0;
}

function sampleReadingPace(isSessionEnd = false) {
  if (!activeRecord || activeViewMode !== "liquid") return;
  const words = activeRecord.totalWords || 0;
  if (words < 200 || paceAnchorRatio === null) return;
  const ratio = currentScrollRatio();
  const deltaRatio = ratio - paceAnchorRatio;
  if (deltaRatio < -0.002) { resetPaceAnchor(ratio); return; }
  const deltaWords = deltaRatio * words;
  const minSec = isSessionEnd ? 15 : 25;
  const minWords = isSessionEnd ? 60 : 120;
  if (paceActiveSec < minSec || deltaWords < minWords) {
    if (paceActiveSec > 0 && (deltaWords / (paceActiveSec / 60)) > 900) resetPaceAnchor(ratio);
    return;
  }
  const sampleWpm = deltaWords / (paceActiveSec / 60);
  resetPaceAnchor(ratio);
  // Ignore idle distractions (<80 WPM) and rapid skimming (>600 WPM)
  if (sampleWpm < 80 || sampleWpm > 600) return;
  const alpha = readingPace.samples < 6 ? (1 / (readingPace.samples + 2.5)) : 0.14;
  readingPace.wpm = Math.round(Math.max(90, Math.min(550, readingPace.wpm * (1 - alpha) + sampleWpm * alpha)));
  readingPace.samples += 1;
  saveReadingPace();
}

function startReadingSessionClock() {
  clearInterval(readTickId);
  lastReadActivityTs = Date.now();
  readTickId = setInterval(() => {
    if (!activeRecord || document.body.dataset.view !== "reader" || document.visibilityState !== "visible" || document.body.classList.contains("scroll-locked")) return;
    if (!autoScrollActive && Date.now() - lastReadActivityTs > 65000) return;
    activeRecord.readSeconds = (activeRecord.readSeconds || 0) + 10;
    paceActiveSec += 10;
    const prevWpm = readingPace.wpm;
    sampleReadingPace(false);
    if (readingPace.wpm !== prevWpm) updateReadingTelemetry(false);
    dbPutBook(activeRecord).catch(() => {});
  }, 10000);
}

function stopReadingSessionClock() {
  sampleReadingPace(true);
  paceAnchorRatio = null;
  paceActiveSec = 0;
  clearTimeout(dwellTimer); dwellTimer = null; dwellPage = 0;
  clearInterval(readTickId); readTickId = null;
}

/* ================= SESSION STATE PERSISTENCE ACROSS RELOADS / SW UPDATES ================= */
function saveSessionState() {
  try {
    if (document.body.dataset.view === "reader" && activeRecord) {
      sampleReadingPace(true);
      sessionStorage.setItem("teduh_active_book", activeRecord.id);
      sessionStorage.setItem("teduh_scroll_y", String(Math.round(window.scrollY)));
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      Object.assign(activeRecord, { scrollRatio: Math.min(1, Math.max(0, window.scrollY / docH)), currentPage, lastReadAt: Date.now() });
      dbPutBook(activeRecord).catch(() => {});
    } else {
      sessionStorage.removeItem("teduh_active_book");
      sessionStorage.setItem("teduh_lib_scroll_y", String(Math.round(window.scrollY)));
    }
  } catch {}
}
window.addEventListener("pagehide", saveSessionState);
document.addEventListener("visibilitychange", () => {
  if (document.body.dataset.view !== "reader" || !activeRecord) return;
  if (document.visibilityState === "hidden") sampleReadingPace(true);
  else { lastReadActivityTs = Date.now(); resetPaceAnchor(); }
});

/* ================= READER VIEW & DUAL MODE ================= */
let closingReader = false, renderedLiquidBookId = null;

async function upgradeBookIfNeeded(rec) {
  if (!rec?.hasBlob || (rec.parserVersion || 0) >= PARSER_VERSION) return rec;
  const blob = await dbGetBlob(rec.id);
  if (!blob) { rec.parserVersion = PARSER_VERSION; dbPutBook(rec).catch(() => {}); return rec; }
  $("pdf-loader").classList.add("open");
  $("pdf-loader-fill").style.width = "8%";
  $("pdf-loader-text").textContent = t("parsingPage", 1, rec.totalPages || 1);
  try {
    const parsed = await parsePdfFile(blob, `${rec.title || "book"}.pdf`, (p, total, stage) => {
      $("pdf-loader-text").textContent = stage === "cover" ? t("preparingCover") : t("parsingPage", p, total);
      $("pdf-loader-fill").style.width = stage === "cover" ? "8%" : `${Math.round((p / Math.max(1, total)) * 100)}%`;
    });
    const keepCover = rec.cover || parsed.cover;
    const oldCoverToc = rec.bookData?.toc?.[0]?.id === "sec-cover" ? rec.bookData.toc[0].title : "";
    const hadMergedOldTitle = !rec.customMeta && oldCoverToc && parsed.author &&
      normWords(oldCoverToc).length >= normWords(parsed.title).length + normWords(parsed.author).length &&
      normWords(parsed.author).every(w => normWords(oldCoverToc).includes(w));
    if (hadMergedOldTitle) {
      rec.title = parsed.title;
      rec.author = parsed.author;
    } else if (!rec.author && parsed.author) {
      rec.author = parsed.author;
    }
    parsed.title = rec.title;
    parsed.author = rec.author;
    parsed.cover = keepCover;
    if (parsed.blocks?.[0]?.type === "cover") {
      parsed.blocks[0].title = rec.title;
      parsed.blocks[0].author = rec.author;
      parsed.blocks[0].img = keepCover;
    }
    if (parsed.toc?.[0]?.id === "sec-cover") parsed.toc[0].title = rec.title;
    rec.bookData = parsed;
    rec.totalPages = parsed.totalPages;
    rec.totalWords = parsed.totalWords;
    rec.isScanned = parsed.isScanned;
    rec.parserVersion = PARSER_VERSION;
    await dbPutBook(rec);
    if (renderedLiquidBookId === rec.id) renderedLiquidBookId = null;
    const idx = libraryBooks.findIndex(b => b.id === rec.id);
    if (idx >= 0) libraryBooks[idx] = rec;
    if (hadMergedOldTitle) {
      enrichBookMetadataOnline(rec.id, { hasEmbeddedCover: parsed.hasEmbeddedCover, coverWidth: parsed.coverWidth });
    }
  } catch (err) {
    console.error("Re-parse upgrade failed:", err);
  } finally {
    $("pdf-loader").classList.remove("open");
  }
  return rec;
}

async function openBookFromLibrary(bookId, opts = {}) {
  const { silent = false, restoreY = null } = opts;
  // Use already-hydrated in-memory record immediately (zero IndexedDB read stall!)
  const rec = libraryBooks.find(b => b.id === bookId) || await dbGetBook(bookId);
  if (!rec) return;
  await upgradeBookIfNeeded(rec);
  const alreadyInReader = document.body.dataset.view === "reader";
  stopAutoScroll();
  stopReadingSessionClock();
  setHudOpen(false);
  closeAllOverlays();
  closeModal();

  activeRecord = rec;
  if (!Array.isArray(activeRecord.readPages)) activeRecord.readPages = [];
  activeRecord.lastReadAt = Date.now();
  // Persist lastReadAt in background so IndexedDB fsync never stalls opening
  dbPutBook(activeRecord).catch(() => {});
  try { sessionStorage.setItem("teduh_active_book", bookId); } catch {}

  activeViewMode = (rec.viewMode === "original" && rec.hasBlob) ? "original" : "liquid";
  origZoom = 1;
  $("hud-book-title").textContent = rec.title;
  document.title = rec.title;
  $("page-scrubber").max = rec.totalPages;
  $("scrub-total").textContent = rec.totalPages;
  updateModeChip();
  await mountActiveReadingMode(null, restoreY);

  document.body.setAttribute("data-view", "reader");
  syncMetaThemeColor();
  syncSettingsModeAvailability();
  if (!alreadyInReader && !silent) history.pushState({ view: "reader", id: bookId }, "");
  else history.replaceState({ view: "reader", id: bookId }, "");
  if (!silent) animateViewEnter(activeViewMode === "original" ? $("original-wrap") : $("reader-wrap"));
  startReadingSessionClock();
  if (!silent) requestAnimationFrame(() => requestAnimationFrame(() => { if (document.body.dataset.view === "reader") peekHudOnOpen(); }));
}

async function closeReaderToLibrary(fromPopState = false) {
  if (closingReader || document.body.dataset.view !== "reader") return;
  closingReader = true;
  try {
    mountToken++;
    clearTimeout(savePosTimer);
    if (activeRecord) {
      Object.assign(activeRecord, { scrollRatio: currentScrollRatio(), currentPage, lastReadAt: Date.now() });
      await dbPutBook(activeRecord).catch(() => {});
    }
    stopAutoScroll();
    stopReadingSessionClock();
    setHudOpen(false);
    closeAllOverlays();
    closeModal();
    if (isFullscreen()) await exitFullscreen();
    await cleanupOriginalPdf();
    try { sessionStorage.removeItem("teduh_active_book"); sessionStorage.removeItem("teduh_scroll_y"); } catch {}
    activeRecord = null;
    // Hydrate Library DOM completely BEFORE switching view so cards never paint stale -> flash -> re-animate
    await refreshLibrary();
    document.body.setAttribute("data-view", "library");
    syncMetaThemeColor();
    syncSettingsModeAvailability();
    document.title = "Teduh";
    window.scrollTo(0, 0);
    animateViewEnter($("resume-container"));
    animateViewEnter($("books-grid"));
    if (!fromPopState && history.state?.view === "reader") history.back();
  } finally {
    closingReader = false;
  }
}

$("btn-back-lib").addEventListener("click", () => closeReaderToLibrary(false));

window.addEventListener("popstate", () => {
  if (closeTopmostOverlay()) {
    if (document.body.dataset.view === "reader") history.pushState({ view: "reader", id: activeRecord?.id }, "");
    return;
  }
  if (document.body.dataset.view === "reader") closeReaderToLibrary(true);
});

window.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeTopmostOverlay(); return; }
  if (e.target.closest("input, textarea")) return;
  if (document.body.dataset.view !== "reader") return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f" && activeViewMode === "liquid") {
    e.preventDefault();
    setHudOpen(true);
    $("search-bar").classList.add("open");
    $("search-input").focus();
  } else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k === "f") updatePref("focusMode", !prefs.focusMode, false);
    else if (k === "s") { if ($("settings-sheet").classList.contains("open")) closeAllOverlays(); else openSettings(); }
    else if (k === "o") { if ($("outline-drawer").classList.contains("open")) closeAllOverlays(); else openOutline(); }
  }
});

function updateModeChip() {
  const show = !!(activeRecord && activeRecord.hasBlob);
  $("btn-view-mode").classList.toggle("hidden", !show);
  $("btn-orig-zoom").classList.toggle("hidden", !(show && activeViewMode === "original"));
  if (!show) return;
  const isOrig = activeViewMode === "original";
  const label = isOrig ? t("modeLiquid") : t("modeOriginal");
  $("btn-view-mode").classList.toggle("active", isOrig);
  $("btn-view-mode").setAttribute("aria-pressed", String(isOrig));
  $("btn-view-mode").setAttribute("aria-label", label);
  $("btn-view-mode").setAttribute("title", label);
  $("btn-orig-zoom").textContent = `${Math.round(origZoom * 100)}%`;
}

$("btn-view-mode").addEventListener("click", async () => {
  if (!activeRecord?.hasBlob) return;
  const savedPage = currentPage;
  activeViewMode = activeViewMode === "liquid" ? "original" : "liquid";
  activeRecord.viewMode = activeViewMode;
  activeRecord.currentPage = savedPage;
  await dbPutBook(activeRecord);
  updateModeChip();
  await mountActiveReadingMode(savedPage);
});

$("btn-orig-zoom").addEventListener("click", () => {
  const levels = [1, 1.4, 1.85];
  origZoom = levels[(levels.indexOf(origZoom) + 1) % levels.length];
  $("original-wrap").querySelectorAll(".orig-page-slot").forEach(s => {
    clearOrigTile(s);
    s.style.width = `${origZoom * 100}%`;
    if (s.dataset.rendered !== "1") {
      const baseH = +s.dataset.estH || 420;
      s.style.minHeight = Math.round(baseH * origZoom) + "px";
      return;
    }
    const r = s.getBoundingClientRect();
    if (r.bottom > -400 && r.top < window.innerHeight + 400) {
      renderOrigSlot(s);
    } else {
      const c = s.querySelector("canvas.orig-base");
      clearOrigTile(s);
      c.width = 0; c.height = 0; c.classList.remove("ready");
      s.dataset.rendered = "0";
      s.querySelector(".orig-page-loading")?.classList.remove("hidden");
    }
  });
  updateModeChip();
});

async function cleanupOriginalPdf() {
  clearTimeout(origTileTimer);
  if (origObserver) { origObserver.disconnect(); origObserver = null; }
  if (activePdfDoc) { try { await activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
  $("original-wrap").innerHTML = "";
}

async function mountActiveReadingMode(forcePage = null, restoreY = null) {
  const token = ++mountToken;
  if (activePdfDoc || origObserver || $("original-wrap").childElementCount) await cleanupOriginalPdf();
  if (token !== mountToken || !activeRecord) return;
  closeSearch();
  const isOrig = activeViewMode === "original" && activeRecord.hasBlob;
  $("reader-wrap").classList.toggle("hidden", isOrig);
  $("original-wrap").classList.toggle("hidden", !isOrig);
  $("btn-search").classList.toggle("hidden", isOrig);
  updateModeChip();
  syncSettingsModeAvailability();
  if (isOrig) await renderOriginalDarkStream(forcePage, token, restoreY);
  else renderLiquidContent(forcePage, restoreY);
}

function refreshBookEndCard() {
  const card = $("book-end-card");
  if (!card || !activeRecord) return;
  card.querySelector(".book-end-title").textContent = t("bookEndTitle");
  const mins = Math.floor((activeRecord.readSeconds || 0) / 60);
  const meta = card.querySelector(".book-end-meta");
  meta.textContent = mins >= 1 ? t("bookEndTime", mins) : t("pagesShort", activeRecord.totalPages);
  const doneBtn = $("btn-end-complete");
  if (doneBtn) {
    doneBtn.innerHTML = activeRecord.completed
      ? `<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg><span>${esc(t("badgeRead"))}</span>`
      : esc(t("markRead"));
  }
  const libBtn = $("btn-end-lib");
  if (libBtn) libBtn.textContent = t("yourLibrary");
}

function indexChapterWordsAsync(blocks, bookId) {
  const run = () => {
    if (!activeRecord || activeRecord.id !== bookId) return;
    chapterBlockIdx = [];
    blockCumWords = new Array(blocks.length);
    let cumW = 0;
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.type === "chapter") chapterBlockIdx.push(i);
      const raw = b.html ? b.html.replace(/<[^>]+>/g, " ") : (b.paragraphs ? b.paragraphs.join(" ") : "");
      if (raw) {
        const m = raw.match(/\S+/g);
        if (m) cumW += m.length;
      }
      blockCumWords[i] = cumW;
    }
    if (document.body.dataset.view === "reader" && prefs.statMode === "chapter") updateReadingTelemetry(false);
  };
  if (typeof requestIdleCallback === "function") requestIdleCallback(run, { timeout: 600 });
  else setTimeout(run, 30);
}

function renderLiquidContent(forcePage = null, restoreY = null) {
  const book = activeRecord.bookData;
  const blocks = book.blocks || [];
  const wrap = $("reader-wrap");

  // Reuse already-built DOM when re-opening the exact same book (instant 0ms DOM rebuild!)
  const sameDom = renderedLiquidBookId === activeRecord.id && wrap.childElementCount > 0;
  if (!sameDom) {
    const seen = new Set();
    const parts = new Array(blocks.length + 1);
    for (let idx = 0; idx < blocks.length; idx++) {
      const b = blocks[idx];
      const idAttr = b.id ? ` id="${escAttr(b.id)}"` : "";
      const pgAttr = !seen.has(b.page) ? (seen.add(b.page), ` data-page="${b.page}"`) : "";
      const meta = `${idAttr} data-block-idx="${idx}"${pgAttr}`;

      if (b.type === "cover") {
        const authorHtml = b.author
          ? `<div class="cover-author">${esc(b.author)}</div>`
          : `<div class="cover-author" data-dyn-pages="${activeRecord.totalPages}">${esc(t("pagesShort", activeRecord.totalPages))}</div>`;
        parts[idx] = `<section class="book-cover"${meta}>${b.img ? `<img src="${escAttr(b.img)}" alt="${escAttr(b.title)}" data-zoom="cover" decoding="sync" />` : ""}<h1 class="cover-title">${esc(b.title)}</h1>${authorHtml}</section>`;
      } else if (b.type === "halftitle") {
        const ls = b.lines || [];
        parts[idx] = `<section class="halftitle-card"${meta}>${ls[0] ? `<div class="ht-main">${esc(ls[0])}</div>` : ""}${ls[1] ? `<div class="ht-sub">${esc(ls[1])}</div>` : ""}${ls[2] ? `<div class="ht-sub" style="font-size:0.95em;opacity:0.85;">${esc(ls[2])}</div>` : ""}${ls.slice(3).map(x => `<div class="ht-meta">${esc(x)}</div>`).join("")}</section>`;
      } else if (b.type === "chapter") {
        parts[idx] = `<div class="chapter-heading"${meta}><h2>${esc(b.label || b.html)}</h2></div>`;
      } else if (b.type === "scene_break") {
        parts[idx] = `<div class="scene-break"${meta} aria-hidden="true">· · ·</div>`;
      } else if (b.type === "diagram") {
        parts[idx] = `<figure class="diagram-figure"${meta}><img src="${escAttr(b.img)}" alt="${escAttr(b.caption || "")}" data-zoom="diagram" />${b.caption ? `<figcaption>${esc(b.caption)} · <span data-dyn-zoom="1">${esc(t("tapToZoom"))}</span></figcaption>` : ""}</figure>`;
      } else if (b.type === "letter") {
        parts[idx] = `<blockquote class="letter-card"${meta}>${(b.paragraphs || []).map(lp => `<p>${esc(lp)}</p>`).join("")}</blockquote>`;
      } else if (b.type === "colophon") {
        parts[idx] = `<section class="colophon-card"${meta}>${(b.items || []).map((it, i) => i === 0 ? `<div class="col-title">${esc(it.text)}</div>` : i === 1 ? `<div class="col-series">${esc(it.text)}</div>` : `<div class="col-item" style="${it.italic ? "font-style:italic;color:var(--reader-ink);margin-top:-0.55rem;" : "font-weight:500;"}">${esc(it.text)}</div>`).join("")}</section>`;
      } else if (b.type === "page_marker") {
        parts[idx] = `<span class="page-anchor"${meta}></span>`;
      } else {
        const tag = b.type === "epigraph" ? "div" : "p";
        const cls = b.type === "synopsis" ? "synopsis-p" : b.type === "manuscript" ? "manuscript-line" : b.type === "epigraph" ? "closing-epigraph" : (b.cls || "");
        parts[idx] = `<${tag}${cls ? ` class="${cls}"` : ""}${meta}>${b.html}</${tag}>`;
      }
    }
    parts[blocks.length] = `<footer class="book-end-card" id="book-end-card"><div class="book-end-title"></div><div class="book-end-meta"></div><div class="book-end-actions"><button class="m3-tonal-btn" id="btn-end-complete"></button><button class="m3-text-btn" id="btn-end-lib"></button></div></footer>`;
    wrap.innerHTML = parts.join("");
    renderedLiquidBookId = activeRecord.id;
    $("btn-end-complete")?.addEventListener("click", async e => {
      e.stopPropagation();
      if (!activeRecord) return;
      activeRecord.completed = !activeRecord.completed;
      await dbPutBook(activeRecord);
      refreshBookEndCard();
    });
    $("btn-end-lib")?.addEventListener("click", e => { e.stopPropagation(); closeReaderToLibrary(false); });
    restoreHighlights();
    indexPageAnchors(wrap);
    chapterBlockIdx = [];
    blockCumWords = [];
    indexChapterWordsAsync(blocks, activeRecord.id);
  }
  refreshBookEndCard();

  requestAnimationFrame(() => {
    if (restoreY !== null && Number.isFinite(restoreY)) window.scrollTo(0, restoreY);
    else if (forcePage) jumpToPage(forcePage, false);
    else if (activeRecord.scrollRatio > 0) window.scrollTo(0, Math.round(activeRecord.scrollRatio * Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
    else window.scrollTo(0, 0);
    resetPaceAnchor();
    updateReadingTelemetry(false);
  });
}

async function renderOriginalDarkStream(forcePage = null, token = mountToken, restoreY = null) {
  let pdfDoc = null;
  try {
    const blob = await dbGetBlob(activeRecord.id);
    if (token !== mountToken || !activeRecord) return;
    if (!blob) { activeViewMode = "liquid"; updateModeChip(); renderLiquidContent(forcePage); return; }

    pdfDoc = await openPdfDocument(blob);
    if (token !== mountToken || !activeRecord) { try { await pdfDoc.destroy(); } catch {} return; }

    const p1 = await pdfDoc.getPage(1);
    const vp1 = p1.getViewport({ scale: 1 });
    try { p1.cleanup(); } catch {}
    if (token !== mountToken || !activeRecord) { try { await pdfDoc.destroy(); } catch {} return; }

    activePdfDoc = pdfDoc;
    const estW = Math.min(window.innerWidth - 16, 844);
    const estH = Math.round(estW * (vp1.height / vp1.width));

    const frag = document.createDocumentFragment();
    for (let p = 1; p <= activePdfDoc.numPages; p++) {
      const slot = document.createElement("div");
      slot.className = "orig-page-slot";
      slot.dataset.page = p;
      slot.dataset.estH = estH;
      slot.style.minHeight = estH + "px";
      slot.innerHTML = `<span class="orig-page-loading">${esc(t("pageShort", p))}</span><canvas class="orig-base"></canvas><canvas class="orig-tile"></canvas>`;
      frag.appendChild(slot);
    }
    $("original-wrap").innerHTML = "";
    $("original-wrap").appendChild(frag);
    indexPageAnchors($("original-wrap"));

    // Virtualize canvases: render near viewport, evict far-away pages to prevent mobile GPU OOM
    origObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const slot = entry.target;
        const canvas = slot.querySelector("canvas.orig-base");
        if (entry.isIntersecting) {
          if (slot.dataset.rendered === "1" || !activePdfDoc) return;
          renderOrigSlot(slot, token);
        } else if (slot.dataset.rendered === "1") {
          const h = slot.offsetHeight || Math.round((+slot.dataset.estH || estH) * origZoom);
          slot.style.minHeight = h + "px";
          clearOrigTile(slot);
          canvas.width = 0; canvas.height = 0; canvas.classList.remove("ready");
          slot.dataset.rendered = "0";
          slot.querySelector(".orig-page-loading")?.classList.remove("hidden");
        }
      });
    }, { rootMargin: "1200px 0px" });
    $("original-wrap").querySelectorAll(".orig-page-slot").forEach(s => origObserver.observe(s));

    requestAnimationFrame(() => {
      if (token !== mountToken) return;
      if (restoreY !== null && Number.isFinite(restoreY)) window.scrollTo(0, restoreY);
      else if (forcePage) jumpToPage(forcePage, false);
      else if (activeRecord.currentPage > 1) jumpToPage(activeRecord.currentPage, false);
      else window.scrollTo(0, 0);
      updateReadingTelemetry(false);
    });
  } catch (err) {
    console.error(err);
    if (pdfDoc && pdfDoc !== activePdfDoc) { try { await pdfDoc.destroy(); } catch {} }
    if (token === mountToken && activeRecord) {
      activeViewMode = "liquid";
      $("reader-wrap").classList.remove("hidden");
      $("original-wrap").classList.add("hidden");
      $("btn-search").classList.remove("hidden");
      updateModeChip();
      renderLiquidContent(forcePage);
      showToast(t("importError"));
    }
  }
}

function indexPageAnchors(container) {
  const byPage = new Map();
  container.querySelectorAll("[data-page]").forEach(n => { const p = +n.dataset.page; if (p && !byPage.has(p)) byPage.set(p, n); });
  pageAnchors = Array.from(byPage.entries()).sort((a, b) => a[0] - b[0]).map(([page, el]) => ({ page, el }));
}

/* ================= SCROLL TELEMETRY & EPHEMERAL PAGE PILL ================= */
let scrollRaf = false, savePosTimer = null, lastScrollY = 0;

function computeCurrentPage() {
  if (!pageAnchors.length) return 1;
  const probeY = window.scrollY + window.innerHeight * 0.28;
  let lo = 0, hi = pageAnchors.length - 1, ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (pageAnchors[mid].el.getBoundingClientRect().top + window.scrollY <= probeY) { ans = mid; lo = mid + 1; }
    else hi = mid - 1;
  }
  return pageAnchors[ans].page;
}

function chapterForPage(page) {
  let title = activeRecord ? activeRecord.title : "";
  for (const item of activeRecord?.bookData?.toc || []) {
    if (item.page <= page) title = item.title;
    else break;
  }
  return title;
}

function showPagePill(ms = 1850) {
  if (!prefs.showPill || hudOpen || document.body.dataset.view !== "reader" || document.body.classList.contains("scroll-locked")) return;
  $("page-pill").classList.add("visible");
  clearTimeout(pillTimer);
  pillTimer = setTimeout(() => $("page-pill").classList.remove("visible"), ms);
}

function showTransientPill(mainText, subText = "", ms = 1100) {
  if (document.body.dataset.view !== "reader") return;
  $("pill-page-text").textContent = mainText;
  $("pill-pct-text").textContent = subText;
  $("page-pill").classList.add("visible");
  clearTimeout(pillTimer);
  pillTimer = setTimeout(() => {
    $("page-pill").classList.remove("visible");
    if (activeRecord) {
      $("pill-page-text").textContent = t("pageOf", currentPage, activeRecord.totalPages);
    }
  }, ms);
}

function computeChapterRemainingWords() {
  if (activeViewMode !== "liquid" || !chapterBlockIdx.length || !blockCumWords.length) return null;
  let curIdx = -1;
  for (const el of $("reader-wrap").children) {
    if (!el.dataset.blockIdx) continue;
    const r = el.getBoundingClientRect();
    if (r.bottom > 80) { curIdx = +el.dataset.blockIdx; break; }
  }
  if (curIdx < 0) return null;
  const nextChap = chapterBlockIdx.find(i => i > curIdx);
  const endWords = nextChap !== undefined ? (blockCumWords[nextChap - 1] || 0) : (blockCumWords[blockCumWords.length - 1] || 0);
  const curWords = curIdx > 0 ? (blockCumWords[curIdx - 1] || 0) : 0;
  return Math.max(0, endWords - curWords);
}

function updateReadingTelemetry(fromScroll) {
  if (!activeRecord || document.body.dataset.view !== "reader") return;
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / docH));
  const pct = Math.round(ratio * 100);
  const page = computeCurrentPage();
  const changed = page !== lastKnownPage;
  currentPage = page;
  currentChapterTitle = chapterForPage(page);
  if (fromScroll) markReadActivity();
  schedulePageDwell(page);

  $("thin-progress-fill").style.width = (ratio * 100).toFixed(2) + "%";
  $("pill-page-text").textContent = t("pageOf", page, activeRecord.totalPages);
  $("pill-pct-text").textContent = `${pct}%`;

  if (fromScroll && !isReflowing) {
    if (changed) showPagePill(2000);
    else if (Math.abs(window.scrollY - lastScrollY) > 55) showPagePill(1300);
  }
  lastKnownPage = page;
  lastScrollY = window.scrollY;

  $("hud-chapter-sub").textContent = currentChapterTitle;
  $("page-scrubber").value = page;
  syncSlider($("page-scrubber"));
  $("scrub-cur").textContent = t("pageShort", page);
  $("btn-bookmark").classList.toggle("active", !!(activeRecord.bookmarks || []).some(bm => bm.page === page));

  const words = activeRecord.totalWords || 0;
  if (fromScroll && !isReflowing && activeViewMode === "liquid" && words > 200 && paceAnchorRatio !== null) {
    const deltaRatio = ratio - paceAnchorRatio;
    if (deltaRatio < -0.002 || (paceActiveSec > 0 && ((deltaRatio * words) / (paceActiveSec / 60)) > 900)) {
      resetPaceAnchor(ratio);
    } else if (paceActiveSec >= 25 && deltaRatio * words >= 120) {
      sampleReadingPace(false);
    }
  }
  const wpm = Math.max(90, readingPace.wpm || 230);
  let statsText = t("pageOf", page, activeRecord.totalPages);
  if (words > 200 && activeViewMode === "liquid") {
    const mode = prefs.statMode || "book";
    if (mode === "chapter") {
      const chWords = computeChapterRemainingWords();
      statsText = chWords !== null
        ? t("chapterLeft", Math.max(1, Math.round(chWords / wpm)))
        : t("timeLeft", Math.max(1, Math.round((words * (1 - ratio)) / wpm)));
    } else if (mode === "book") {
      statsText = t("timeLeft", Math.max(1, Math.round((words * (1 - ratio)) / wpm)));
    }
  }
  $("reading-stats").innerHTML = `<strong>${pct}%</strong> · ${esc(statsText)}`;

  if (fromScroll) {
    clearTimeout(savePosTimer);
    savePosTimer = setTimeout(() => {
      if (!activeRecord) return;
      Object.assign(activeRecord, { scrollRatio: ratio, currentPage: page, lastReadAt: Date.now() });
      dbPutBook(activeRecord).catch(() => {});
    }, 550);
  }
}

window.addEventListener("scroll", () => {
  if (document.body.dataset.view !== "reader" || scrollRaf) return;
  scrollRaf = true;
  requestAnimationFrame(() => {
    scrollRaf = false;
    updateReadingTelemetry(true);
    if ($("selection-bar").classList.contains("show") && !positionSelectionBar()) {
      $("selection-bar").classList.remove("show");
      syncInertStates();
    }
    if (activeViewMode === "original" && (window.visualViewport?.scale || 1) > 1.18) scheduleOrigTileRefresh(160);
    if (!isReflowing && !document.body.classList.contains("scroll-locked") && hudOpen && !$("search-bar").classList.contains("open")) {
      const thresh = hudAutoHideTimer ? 36 : 120;
      if (Math.abs(window.scrollY - hudOpenedAtY) > thresh) setHudOpen(false);
    }
  });
}, { passive: true });

/* ================= HUD, DISCOVERABLE PEEK, DESKTOP EDGE-HOVER & TAP TOGGLE ================= */
function cancelHudAutoHide() { clearTimeout(hudAutoHideTimer); hudAutoHideTimer = null; clearTimeout(hudHoverHideTimer); hudHoverHideTimer = null; }

function setHudOpen(open, fromHover = false) {
  cancelHudAutoHide();
  hudOpen = open;
  hudHoverOpened = open && fromHover;
  document.body.classList.toggle("hud-open", open);
  syncInertStates();
  if (open) { hudOpenedAtY = window.scrollY; updateReadingTelemetry(false); }
  else closeSearch();
}

function peekHudOnOpen(ms = 2400) {
  setHudOpen(true);
  hudAutoHideTimer = setTimeout(() => {
    hudAutoHideTimer = null;
    if (hudOpen && !document.body.classList.contains("scroll-locked") && !$("search-bar").classList.contains("open")) setHudOpen(false);
  }, ms);
}

[$("hud-top"), $("hud-bottom")].forEach(el => {
  el.addEventListener("pointerdown", () => { cancelHudAutoHide(); hudHoverOpened = false; }, { passive: true });
  el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") clearTimeout(hudHoverHideTimer); });
});

// Desktop-only subtle edge hover (top/bottom 44px) reveals HUD and glides away when cursor returns to reading area
window.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || e.buttons || document.body.dataset.view !== "reader" || document.body.classList.contains("scroll-locked")) return;
  if ($("search-bar").classList.contains("open") || $("selection-bar").classList.contains("show")) return;
  const nearEdge = e.clientY <= 44 || e.clientY >= window.innerHeight - 44;
  const overHud = !!(e.target instanceof Element && e.target.closest("#hud-top, #hud-bottom"));
  if (nearEdge && !hudOpen) {
    setHudOpen(true, true);
  } else if (hudOpen && hudHoverOpened) {
    if (nearEdge || overHud) {
      clearTimeout(hudHoverHideTimer); hudHoverHideTimer = null;
    } else if (!hudHoverHideTimer) {
      hudHoverHideTimer = setTimeout(() => {
        hudHoverHideTimer = null;
        if (hudOpen && hudHoverOpened && !document.body.classList.contains("scroll-locked") && !$("search-bar").classList.contains("open")) setHudOpen(false);
      }, 650);
    }
  }
}, { passive: true });

// Kindle-style tap on bottom progress line cycles: Book time -> Chapter time -> Page count
{
  const cycleStatMode = () => {
    if (!activeRecord || activeViewMode !== "liquid" || (activeRecord.totalWords || 0) <= 200) return;
    const modes = chapterBlockIdx.length ? ["book", "chapter", "page"] : ["book", "page"];
    const next = modes[(modes.indexOf(prefs.statMode || "book") + 1) % modes.length];
    prefs.statMode = next;
    savePrefs();
    updateReadingTelemetry(false);
  };
  $("reading-stats").addEventListener("click", e => { e.stopPropagation(); cycleStatMode(); });
  $("reading-stats").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); cycleStatMode(); } });
}

// Kindle-style 2-finger pinch in Liquid Mode adjusts font size smoothly with anchor lock
(function bindLiquidPinchFont() {
  const wrap = $("reader-wrap");
  let pinching = false, anchorDist = 0;
  const dist2 = ts => Math.hypot(ts[1].clientX - ts[0].clientX, ts[1].clientY - ts[0].clientY);

  wrap.addEventListener("touchstart", e => {
    if (activeViewMode !== "liquid" || document.body.classList.contains("scroll-locked")) return;
    if (e.touches.length === 2) {
      pinching = true;
      anchorDist = dist2(e.touches);
    }
  }, { passive: true });

  wrap.addEventListener("touchmove", e => {
    if (!pinching || e.touches.length !== 2) return;
    if (e.cancelable) e.preventDefault();
    const d = dist2(e.touches);
    const delta = d - anchorDist;
    if (Math.abs(delta) >= 18) {
      const step = delta > 0 ? 1 : -1;
      const next = Math.max(14, Math.min(30, prefs.fontSize + step));
      anchorDist = d;
      if (next !== prefs.fontSize) {
        updatePref("fontSize", next, true);
        showTransientPill(`${next} px`, "", 1000);
      }
    }
  }, { passive: false });

  const endPinch = e => { if (pinching && (!e.touches || e.touches.length < 2)) pinching = false; };
  wrap.addEventListener("touchend", endPinch, { passive: true });
  wrap.addEventListener("touchcancel", endPinch, { passive: true });
})();

// Click anywhere on reader surface (including wide desktop margins) toggles HUD
{
  let sx = 0, sy = 0, st = 0, hadSel = false;
  $("reader-view").addEventListener("pointerdown", e => {
    sx = e.clientX; sy = e.clientY; st = Date.now();
    hadSel = !!window.getSelection()?.toString().trim();
  });
  $("reader-view").addEventListener("click", e => {
    if (e.target.closest("#hud-top, #hud-bottom, #search-bar, #autoscroll-pill, #selection-bar, button, a, img, .fn-ref, mark.user-hl")) return;
    if (hadSel || window.getSelection()?.toString().trim()) return;
    if (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12 || Date.now() - st > 450) return;
    setHudOpen(!hudOpen);
  });
}

function offerUndoJump(prevY, prevPage, label) {
  undoScrollY = prevY;
  showToast(label, t("backToPage", prevPage), () => {
    if (undoScrollY !== null) { window.scrollTo({ top: undoScrollY, behavior: "smooth" }); undoScrollY = null; }
  });
}

function jumpToElement(el, label) {
  if (!el) return;
  const prevY = window.scrollY, prevPage = currentPage;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => { window.scrollBy(0, -24); resetPaceAnchor(); updateReadingTelemetry(false); showPagePill(2000); }, 280);
  if (Math.abs(prevY - (el.getBoundingClientRect().top + window.scrollY)) > 400) offerUndoJump(prevY, prevPage, label || t("jumpedToPage", currentPage));
}

function jumpToPage(targetPage, withUndo = true) {
  const entry = pageAnchors.find(a => a.page >= targetPage) || pageAnchors[pageAnchors.length - 1];
  if (!entry) return;
  const prevY = window.scrollY, prevPage = currentPage;
  window.scrollTo({ top: Math.max(0, entry.el.getBoundingClientRect().top + window.scrollY - 24), behavior: "auto" });
  resetPaceAnchor();
  updateReadingTelemetry(false);
  if (withUndo && Math.abs(prevPage - targetPage) >= 2) offerUndoJump(prevY, prevPage, `${t("jumpedToPage", targetPage)} · ${chapterForPage(targetPage)}`);
}

let scrubStartPage = 1, scrubStartY = 0;
$("page-scrubber").addEventListener("pointerdown", () => { scrubStartPage = currentPage; scrubStartY = window.scrollY; });
$("page-scrubber").addEventListener("input", e => {
  const p = +e.target.value;
  syncSlider(e.target);
  $("scrub-cur").textContent = t("pageShort", p);
  $("hud-chapter-sub").textContent = chapterForPage(p);
});
$("page-scrubber").addEventListener("change", e => {
  const p = +e.target.value;
  jumpToPage(p, false);
  if (Math.abs(scrubStartPage - p) >= 2) offerUndoJump(scrubStartY, scrubStartPage, t("jumpedToPage", p));
});

/* ================= OUTLINE, BOOKMARKS & SAFE DOM HIGHLIGHTS ================= */
$("btn-outline").addEventListener("click", openOutline);
$("btn-close-outline").addEventListener("click", closeAllOverlays);
document.querySelectorAll(".drawer-tab").forEach(tab => tab.addEventListener("click", () => {
  activeDrawerTab = tab.dataset.tab;
  document.querySelectorAll(".drawer-tab").forEach(tb => tb.classList.toggle("active", tb === tab));
  renderDrawerContent();
}));

function renderDrawerContent() {
  if (!activeRecord) return;
  const body = $("drawer-body");
  if (activeDrawerTab === "toc") {
    const toc = activeRecord.bookData?.toc || [];
    if (!toc.length) { body.innerHTML = `<div class="empty-state">${esc(t("noChapters"))}</div>`; return; }
    let activeIdx = 0;
    toc.forEach((it, i) => { if (it.page <= currentPage) activeIdx = i; });
    body.innerHTML = toc.map((it, i) => `<button class="toc-item ${i === activeIdx ? "active" : ""}" data-toc-id="${escAttr(it.id || "")}" data-toc-page="${it.page}"><span>${esc(it.title)}</span><span class="toc-page">${it.page}</span></button>`).join("");
  } else {
    const bms = activeRecord.bookmarks || [];
    if (!bms.length) { body.innerHTML = `<div class="empty-state">${esc(t("noBookmarks"))}</div>`; return; }
    body.innerHTML = bms.map((bm, i) => `<div class="bm-item"><div class="bm-top"><span>${esc(t("pageShort", bm.page))} · ${esc(bm.chapter || "")}</span><button class="bm-del" data-bm-del="${i}">${esc(t("delete"))}</button></div><div class="bm-snippet" data-bm-page="${bm.page}" data-bm-y="${bm.scrollRatio}">${esc(bm.snippet)}</div></div>`).join("");
  }
}

// Single delegated listener for Outline TOC & Bookmarks
$("drawer-body").addEventListener("click", async e => {
  const tocBtn = e.target.closest(".toc-item");
  if (tocBtn) {
    closeAllOverlays(); setHudOpen(false);
    const el = (activeViewMode === "liquid" && tocBtn.dataset.tocId) ? $(tocBtn.dataset.tocId) : null;
    if (el) jumpToElement(el, tocBtn.querySelector("span").textContent);
    else jumpToPage(+tocBtn.dataset.tocPage);
    return;
  }
  const delBtn = e.target.closest(".bm-del");
  if (delBtn && activeRecord) {
    activeRecord.bookmarks.splice(+delBtn.dataset.bmDel, 1);
    await dbPutBook(activeRecord);
    renderDrawerContent();
    return;
  }
  const snip = e.target.closest(".bm-snippet");
  if (snip) {
    closeAllOverlays(); setHudOpen(false);
    if (activeViewMode === "original") jumpToPage(+snip.dataset.bmPage, false);
    else window.scrollTo({ top: Math.round(+snip.dataset.bmY * Math.max(1, document.documentElement.scrollHeight - window.innerHeight)), behavior: "smooth" });
  }
});

async function addBookmark(customSnippet) {
  if (!activeRecord) return;
  const ratio = Math.min(1, Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)));
  let snippet = customSnippet;
  if (!snippet && activeViewMode === "liquid") {
    for (const p of $("reader-wrap").querySelectorAll("p")) {
      const r = p.getBoundingClientRect();
      if (r.bottom > 80 && r.top < window.innerHeight * 0.55) { snippet = p.textContent.trim().slice(0, 140); break; }
    }
  }
  activeRecord.bookmarks = activeRecord.bookmarks || [];
  activeRecord.bookmarks.unshift({ page: currentPage, chapter: currentChapterTitle, scrollRatio: ratio, snippet: snippet || t("pageShort", currentPage) });
  await dbPutBook(activeRecord);
  $("btn-bookmark").classList.add("active");
  showToast(t("bookmarkSaved", currentPage));
}
$("btn-bookmark").addEventListener("click", () => addBookmark());

let selTimer = null;
function positionSelectionBar() {
  const bar = $("selection-bar");
  const sel = window.getSelection();
  if (!sel || !sel.rangeCount || sel.isCollapsed) return false;
  const rect = sel.getRangeAt(0).getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return false;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  if (rect.bottom < 0 || rect.top > vh) return false;

  // Measure single-row natural width without right-edge shrink-wrapping
  bar.style.left = "0px";
  const barW = bar.offsetWidth || 260;
  const barH = bar.offsetHeight || 42;
  const pad = 12;

  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  const hudTopBound = hudOpen
    ? ($("search-bar").classList.contains("open") ? $("search-bar").getBoundingClientRect().bottom : $("hud-top").getBoundingClientRect().bottom) + 8
    : pad;
  const hudBottomBound = hudOpen
    ? $("hud-bottom").getBoundingClientRect().top - 8
    : vh - pad;

  const minTop = Math.max(pad, hudTopBound);
  const maxTop = Math.max(minTop, hudBottomBound - barH);

  let top;
  if (isTouch) {
    // Mobile: anchor cleanly below selection handles so it never collides with the native OS copy menu above
    const below = rect.bottom + 34;
    top = (below + barH <= hudBottomBound) ? below : Math.max(minTop, rect.top - barH - 56);
  } else {
    // Desktop: float naturally above the selection, flipping below only if near the top edge
    const above = rect.top - barH - 10;
    top = (above >= minTop) ? above : Math.min(maxTop, rect.bottom + 10);
  }
  top = Math.max(minTop, Math.min(maxTop, top));

  const left = Math.max(pad, Math.min(vw - barW - pad, rect.left + rect.width / 2 - barW / 2));
  bar.style.left = `${Math.round(left)}px`;
  bar.style.top = `${Math.round(top)}px`;
  return true;
}

function updateSelectionBar() {
  const sel = window.getSelection();
  const txt = sel?.toString().trim() || "";
  const ok = document.body.dataset.view === "reader" && !document.body.classList.contains("scroll-locked") &&
    txt.length >= 2 && $("reader-wrap").contains(sel.anchorNode);
  if (ok) {
    const lookupBtn = $("sel-lookup");
    const showLookup = navigator.onLine && txt.length <= 240;
    lookupBtn.classList.toggle("hidden", !showLookup);
    if (showLookup) {
      const singleWord = !/\s/.test(txt) && txt.length <= 32;
      lookupBtn.textContent = t(singleWord ? "selDefine" : "selTranslate");
    }
  }
  const visible = ok && positionSelectionBar();
  $("selection-bar").classList.toggle("show", visible);
  syncInertStates();
}

document.addEventListener("selectionchange", () => {
  clearTimeout(selTimer);
  selTimer = setTimeout(updateSelectionBar, 150);
});
window.addEventListener("resize", () => {
  if ($("selection-bar").classList.contains("show")) positionSelectionBar();
}, { passive: true });
$("selection-bar").addEventListener("mousedown", e => e.preventDefault());

$("sel-lookup").addEventListener("click", () => {
  const txt = window.getSelection().toString().trim();
  if (!txt) return;
  const url = `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(prefs.lang)}&text=${encodeURIComponent(txt)}&op=translate`;
  window.open(url, "_blank", "noopener,noreferrer");
  clearSelectionBar();
});

$("sel-copy").addEventListener("click", async () => {
  const txt = window.getSelection().toString().trim();
  if (!txt || !activeRecord) return;
  try { await navigator.clipboard.writeText(`${t("quote", txt)} — ${activeRecord.title}, ${t("pageShort", currentPage)}`); } catch {}
  clearSelectionBar();
  showToast(t("quoteCopied"));
});

$("sel-bookmark").addEventListener("click", () => {
  const txt = window.getSelection().toString().trim();
  if (txt) addBookmark(txt.slice(0, 160));
  clearSelectionBar();
});

$("sel-highlight").addEventListener("click", async () => {
  const sel = window.getSelection();
  const txt = sel?.toString().trim();
  if (!txt || !sel.rangeCount || !activeRecord) return;
  const range = sel.getRangeAt(0);
  const p = (range.commonAncestorContainer.nodeType === 1 ? range.commonAncestorContainer : range.commonAncestorContainer.parentElement)?.closest("[data-block-idx]");
  if (!p) return;
  try {
    const mark = document.createElement("mark");
    mark.className = "user-hl";
    range.surroundContents(mark);
    activeRecord.highlights = activeRecord.highlights || [];
    activeRecord.highlights.push({ blockIdx: +p.dataset.blockIdx, text: txt });
    await dbPutBook(activeRecord);
  } catch { showToast(t("sameParaOnly")); }
  clearSelectionBar();
});

// Safe text-node highlight restoration (never corrupts HTML tags or entities)
function restoreHighlights() {
  (activeRecord?.highlights || []).forEach(hl => {
    if (!hl.text) return;
    const el = $("reader-wrap").querySelector(`[data-block-idx="${hl.blockIdx}"]`);
    if (!el) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walker.nextNode())) {
      if (node.parentElement?.closest(".fn-ref, mark.user-hl")) continue;
      const idx = node.nodeValue.indexOf(hl.text);
      if (idx === -1) continue;
      const range = document.createRange();
      range.setStart(node, idx);
      range.setEnd(node, idx + hl.text.length);
      const mark = document.createElement("mark");
      mark.className = "user-hl";
      try { range.surroundContents(mark); } catch {}
      break;
    }
  });
}

/* ================= SEARCH (MOBILE KEYBOARD-FRIENDLY) ================= */
$("btn-search").addEventListener("click", () => {
  if ($("settings-sheet").classList.contains("open")) closeAllOverlays();
  $("search-bar").classList.toggle("open");
  if ($("search-bar").classList.contains("open")) $("search-input").focus();
  else clearSearchMarks();
});

function closeSearch() {
  $("search-bar").classList.remove("open");
  clearSearchMarks();
  $("search-input").value = "";
  $("search-count").textContent = "0 / 0";
}
$("btn-search-close").addEventListener("click", closeSearch);

function clearSearchMarks() {
  $("reader-wrap").querySelectorAll("mark.search-hit").forEach(m => {
    const p = m.parentNode;
    p.replaceChild(document.createTextNode(m.textContent), m);
    p.normalize();
  });
  searchHits = []; searchIndex = -1;
}

let searchDebounce = null;
$("search-input").addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => runSearch($("search-input").value.trim()), 200);
});
$("search-input").addEventListener("keydown", e => {
  if (e.key === "Enter" && searchHits.length) {
    e.preventDefault();
    $("search-input").blur();
    focusSearchHit(searchIndex + 1);
  }
});

function runSearch(query) {
  clearSearchMarks();
  if (query.length < 2) { $("search-count").textContent = "0 / 0"; return; }
  const qLower = query.toLowerCase();
  const walker = document.createTreeWalker($("reader-wrap"), NodeFilter.SHOW_TEXT, null);
  const nodes = [];
  let n;
  while ((n = walker.nextNode())) {
    if (!n.parentElement?.closest(".fn-ref") && n.nodeValue.toLowerCase().includes(qLower)) nodes.push(n);
  }
  nodes.forEach(tn => {
    const val = tn.nodeValue, lower = val.toLowerCase(), frag = document.createDocumentFragment();
    let start = 0, idx;
    while ((idx = lower.indexOf(qLower, start)) !== -1) {
      if (idx > start) frag.appendChild(document.createTextNode(val.slice(start, idx)));
      const mark = document.createElement("mark");
      mark.className = "search-hit";
      mark.textContent = val.slice(idx, idx + query.length);
      frag.appendChild(mark);
      searchHits.push(mark);
      start = idx + query.length;
    }
    if (start < val.length) frag.appendChild(document.createTextNode(val.slice(start)));
    tn.parentNode.replaceChild(frag, tn);
  });
  if (searchHits.length) focusSearchHit(0);
  else $("search-count").textContent = "0 / 0";
}

function focusSearchHit(idx) {
  if (!searchHits.length) return;
  searchHits.forEach(m => m.classList.remove("current"));
  searchIndex = (idx + searchHits.length) % searchHits.length;
  const target = searchHits[searchIndex];
  target.classList.add("current");
  const top = target.getBoundingClientRect().top + window.scrollY - Math.max(130, window.innerHeight * 0.28);
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  $("search-count").textContent = `${searchIndex + 1} / ${searchHits.length}`;
}
$("btn-search-next").addEventListener("click", () => focusSearchHit(searchIndex + 1));
$("btn-search-prev").addEventListener("click", () => focusSearchHit(searchIndex - 1));

/* ================= DATA-DRIVEN SETTINGS BINDINGS (WITH ANCHOR PRESERVATION) ================= */
$("btn-settings").addEventListener("click", toggleSettings);
$("btn-lib-settings").addEventListener("click", toggleSettings);

let themeTransTimer = null, themeVtSeq = 0;
function runThemeTransition(mutateFn) {
  const root = document.documentElement;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { mutateFn(); return; }
  if (typeof document.startViewTransition === "function") {
    const seq = ++themeVtSeq;
    root.classList.add("theme-instant");
    try {
      const vt = document.startViewTransition(() => { mutateFn(); });
      vt.ready.catch(() => {}).finally(() => { if (seq === themeVtSeq) root.classList.remove("theme-instant"); });
      vt.finished.catch(() => {});
    } catch {
      if (seq === themeVtSeq) root.classList.remove("theme-instant");
      mutateFn();
    }
    return;
  }
  root.classList.add("theme-transitioning");
  mutateFn();
  clearTimeout(themeTransTimer);
  themeTransTimer = setTimeout(() => root.classList.remove("theme-transitioning"), 170);
}

$("btn-reset-prefs").addEventListener("click", () => {
  const doReset = () => preserveReadingAnchor(() => {
    const keepLang = prefs.lang, keepManual = !!prefs.langManual;
    prefs = { ...DEFAULT_PREFS, lang: keepLang, langManual: keepManual };
    applyPrefs();
    syncWakeLock();
    syncRestTimer();
    savePrefs();
  });
  if (prefs.theme !== DEFAULT_PREFS.theme) runThemeTransition(doReset);
  else doReset();
});

const updatePref = (key, val, reflow = false) => {
  const fn = () => {
    prefs[key] = val;
    if (key === "lang") prefs.langManual = true;
    applyPrefs();
    if (key === "lang") applyLanguage();
    else if (key === "wakeLock") syncWakeLock();
    else if (key === "rest20") syncRestTimer();
    savePrefs();
  };
  if (key === "theme" && val !== prefs.theme) runThemeTransition(fn);
  else if (reflow) preserveReadingAnchor(fn);
  else fn();
};

$("btn-lang-toggle").addEventListener("click", () => {
  const order = ["es", "id", "en"];
  updatePref("lang", order[(order.indexOf(prefs.lang) + 1) % order.length], false);
});

[["range-contrast", "contrast", false], ["range-black-lift", "blackLift", false], ["range-dimmer", "dimmer", false],
 ["range-ls", "letterSpacing", true], ["range-size", "fontSize", true], ["range-lh", "lineHeight", true]]
  .forEach(([id, key, reflow]) => $(id).addEventListener("input", e => updatePref(key, +e.target.value, reflow)));

$("btn-font-dec").addEventListener("click", () => updatePref("fontSize", Math.max(14, prefs.fontSize - 1), true));
$("btn-font-inc").addEventListener("click", () => updatePref("fontSize", Math.min(30, prefs.fontSize + 1), true));

[["#theme-grid .theme-swatch", "theme", "theme", false, false],
 ["#weight-seg button", "strokeWeight", "weight", true, false],
 ["#font-seg button", "fontFamily", "font", false, true],
 ["#margin-seg button", "margin", "margin", true, true],
 ["#align-seg button", "align", "align", false, true],
 ["#lang-seg button", "lang", "lang", false, false]]
  .forEach(([sel, key, dataKey, isNum, reflow]) => {
    document.querySelectorAll(sel).forEach(b => b.addEventListener("click", () => updatePref(key, isNum ? +b.dataset[dataKey] : b.dataset[dataKey], reflow)));
  });

[["chk-focus", "focusMode"], ["chk-rest20", "rest20"], ["chk-pill", "showPill"], ["chk-progress", "showProgress"], ["chk-wakelock", "wakeLock"]]
  .forEach(([id, key]) => $(id).addEventListener("change", e => updatePref(key, e.target.checked, false)));

$("btn-focus-quick").addEventListener("click", () => updatePref("focusMode", !prefs.focusMode, false));

/* ================= SMART AUTO-SCROLL (SUB-PIXEL 120HZ GLIDE + TOUCH PAUSE) ================= */
const activeScrollEl = () => $(activeViewMode === "original" ? "original-wrap" : "reader-wrap");
let autoScrollVirtualY = 0, autoScrollNeedsSync = true;

function clearAutoScrollTransform() {
  $("reader-wrap").style.transform = "";
  $("original-wrap").style.transform = "";
}

function syncAutoScrollToggleIcon() {
  $("icon-as-pause").classList.toggle("hidden", autoScrollPaused);
  $("icon-as-play").classList.toggle("hidden", !autoScrollPaused);
  $("as-toggle").setAttribute("aria-label", t(autoScrollPaused ? "ariaResume" : "ariaPause"));
}

function startAutoScroll() {
  if (autoScrollActive) return;
  clearTimeout(touchResumeTimer);
  autoScrollActive = true;
  autoScrollPaused = false;
  autoScrollTouchHold = false;
  autoScrollNeedsSync = true;
  syncAutoScrollToggleIcon();
  $("autoscroll-pill").classList.add("open");
  $("btn-autoscroll").classList.add("active");
  document.body.classList.add("autoscroll-open");
  syncInertStates();
  setHudOpen(false);
  lastFrameTs = performance.now();

  const tick = now => {
    if (!autoScrollActive) return;
    const dt = Math.min(64, Math.max(0, now - lastFrameTs)) / 1000;
    lastFrameTs = now;
    const running = !autoScrollPaused && !autoScrollTouchHold && !document.body.classList.contains("scroll-locked");
    if (running) {
      if (autoScrollNeedsSync) { autoScrollVirtualY = window.scrollY; autoScrollNeedsSync = false; }
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      autoScrollVirtualY = Math.min(maxY, autoScrollVirtualY + autoScrollSpeed * 28 * dt);
      const intY = Math.floor(autoScrollVirtualY);
      const frac = autoScrollVirtualY - intY;
      if (intY !== window.scrollY) window.scrollTo(0, intY);
      activeScrollEl().style.transform = frac > 0.002 ? `translate3d(0, ${(-frac).toFixed(3)}px, 0)` : "";
      if (autoScrollVirtualY >= maxY - 1) { stopAutoScroll(); return; }
    } else if (!autoScrollNeedsSync) {
      clearAutoScrollTransform();
      autoScrollNeedsSync = true;
    }
    autoScrollRaf = requestAnimationFrame(tick);
  };
  autoScrollRaf = requestAnimationFrame(tick);
}

function stopAutoScroll() {
  autoScrollActive = false;
  autoScrollTouchHold = false;
  autoScrollNeedsSync = true;
  clearTimeout(touchResumeTimer);
  clearAutoScrollTransform();
  $("autoscroll-pill").classList.remove("open");
  $("btn-autoscroll").classList.remove("active");
  document.body.classList.remove("autoscroll-open");
  syncInertStates();
  if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
}

function holdAutoScrollTemporarily() {
  if (!autoScrollActive) return;
  clearTimeout(touchResumeTimer);
  autoScrollTouchHold = true;
  clearAutoScrollTransform();
  autoScrollNeedsSync = true;
  touchResumeTimer = setTimeout(() => { autoScrollTouchHold = false; autoScrollNeedsSync = true; }, 650);
}

window.addEventListener("touchstart", () => {
  if (autoScrollActive) { clearTimeout(touchResumeTimer); autoScrollTouchHold = true; clearAutoScrollTransform(); autoScrollNeedsSync = true; }
}, { passive: true });
const releaseAutoScrollHold = e => {
  if (!autoScrollActive || (e.touches && e.touches.length > 0)) return;
  clearTimeout(touchResumeTimer);
  touchResumeTimer = setTimeout(() => { autoScrollTouchHold = false; autoScrollNeedsSync = true; }, 600);
};
window.addEventListener("touchend", releaseAutoScrollHold, { passive: true });
window.addEventListener("touchcancel", releaseAutoScrollHold, { passive: true });
window.addEventListener("wheel", holdAutoScrollTemporarily, { passive: true });
window.addEventListener("keydown", e => {
  if (autoScrollActive && ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Space", " ", "Home", "End"].includes(e.key)) holdAutoScrollTemporarily();
});

$("btn-autoscroll").addEventListener("click", () => autoScrollActive ? stopAutoScroll() : startAutoScroll());
$("as-stop").addEventListener("click", stopAutoScroll);
$("as-toggle").addEventListener("click", () => {
  autoScrollPaused = !autoScrollPaused;
  if (autoScrollPaused) { clearAutoScrollTransform(); autoScrollNeedsSync = true; }
  syncAutoScrollToggleIcon();
});
$("as-slower").addEventListener("click", () => { autoScrollSpeed = Math.max(0.3, Math.round((autoScrollSpeed - 0.2) * 10) / 10); $("as-speed-label").textContent = autoScrollSpeed.toFixed(1) + "×"; });
$("as-faster").addEventListener("click", () => { autoScrollSpeed = Math.min(3.0, Math.round((autoScrollSpeed + 0.2) * 10) / 10); $("as-speed-label").textContent = autoScrollSpeed.toFixed(1) + "×"; });

/* ================= INTERACTIVE FOOTNOTES, IMAGE ZOOM & HIGHLIGHT REMOVAL ================= */
$("reader-wrap").addEventListener("click", e => {
  const hl = e.target.closest("mark.user-hl");
  if (hl && activeRecord) {
    e.stopPropagation();
    const text = hl.textContent;
    const blockIdx = +hl.closest("[data-block-idx]")?.dataset.blockIdx;
    showDialog(`
      <h4>${esc(t("removeHighlightTitle"))}</h4>
      <p>${esc(t("quote", text.slice(0, 120)))}</p>
      <div class="dialog-actions">
        <button class="m3-text-btn" id="hl-cancel">${esc(t("cancel"))}</button>
        <button class="m3-danger-btn" id="hl-del">${esc(t("delete"))}</button>
      </div>
    `, () => {
      $("hl-cancel").onclick = closeModal;
      $("hl-del").onclick = async () => {
        const parent = hl.parentNode;
        while (hl.firstChild) parent.insertBefore(hl.firstChild, hl);
        hl.remove();
        parent.normalize();
        activeRecord.highlights = (activeRecord.highlights || []).filter(h => !(h.blockIdx === blockIdx && h.text === text));
        await dbPutBook(activeRecord);
        closeModal();
      };
    });
    return;
  }

  const fnBtn = e.target.closest(".fn-ref");
  if (fnBtn && activeRecord) {
    e.stopPropagation();
    showDialog(`<h4>${esc(t("footnoteLabel", fnBtn.dataset.fn))}</h4><p>${esc((activeRecord.bookData.footnotes || {})[fnBtn.dataset.fn] || "")}</p><div class="dialog-actions"><button class="m3-text-btn" id="modal-close-btn">${esc(t("close"))}</button></div>`, () => {
      $("modal-close-btn").onclick = closeModal;
    });
    return;
  }

  const img = e.target.closest("img[data-zoom]");
  if (img) {
    e.stopPropagation();
    const isDiagram = img.dataset.zoom === "diagram";
    const isDark = (THEME_OPTICS[prefs.theme] || THEME_OPTICS.dark).dark;
    let inv = isDark;
    showDialog(`
      <img id="modal-zoom-img" src="${escAttr(img.src)}" alt="${escAttr(img.alt)}" style="${isDiagram ? (isDark ? "filter:var(--diagram-filter);background:#000;" : "background:var(--reader-bg);") : ""}" />
      ${isDiagram && img.alt ? `<p class="lightbox-caption">${esc(img.alt)}</p>` : ""}
      ${isDiagram && isDark ? `<button class="lightbox-pill" id="modal-toggle-inv">${esc(t("viewOriginal"))}</button>` : ""}
    `, () => {
      $("modal-zoom-img").onclick = closeModal;
      if ($("modal-toggle-inv")) {
        $("modal-toggle-inv").onclick = ev => {
          ev.stopPropagation();
          inv = !inv;
          $("modal-zoom-img").style.filter = inv ? "var(--diagram-filter)" : "none";
          $("modal-zoom-img").style.background = inv ? "#000" : "#fff";
          $("modal-toggle-inv").textContent = inv ? t("viewOriginal") : t("adaptDark");
        };
      }
    }, { lightbox: true });
  }
});

let modalDownOnBackdrop = false;
$("modal-overlay").addEventListener("pointerdown", e => { modalDownOnBackdrop = (e.target === $("modal-overlay")); });
$("modal-overlay").addEventListener("click", e => {
  if (e.target === $("modal-overlay") && modalDownOnBackdrop) closeModal();
  modalDownOnBackdrop = false;
});

/* ================= CALM DARK-SAFE M3 SNACKBAR ================= */
function showToast(msg, actionLabel, onAction) {
  $("toast-msg").textContent = msg;
  const act = $("toast-action");
  if (actionLabel && onAction) {
    act.textContent = actionLabel;
    act.style.display = "inline-block";
    act.onclick = () => { onAction(); $("toast").classList.remove("show"); };
  } else act.style.display = "none";
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), actionLabel ? 4200 : 2200);
}

/* ================= PWA & BOOT (AUTO-UPDATE ON NEW SW + NO STALE CACHE) ================= */
if ("serviceWorker" in navigator) {
  let swReg = null, hadController = !!navigator.serviceWorker.controller, swReloading = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !swReloading) { swReloading = true; saveSessionState(); location.reload(); }
    hadController = true;
  });
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" })
      .then(reg => { swReg = reg; reg.update().catch(() => {}); })
      .catch(() => {});
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && swReg) swReg.update().catch(() => {});
  });
}
window.addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredInstallPrompt = e; $("btn-install-pwa").classList.remove("hidden"); });
$("btn-install-pwa").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  $("btn-install-pwa").classList.add("hidden");
});

(async function boot() {
  applyPrefs();
  applyLanguage();
  syncInertStates();
  syncWakeLock();
  syncRestTimer();
  await seedStarterBookIfFirstRun();
  await refreshLibrary();
  try {
    const resumeId = sessionStorage.getItem("teduh_active_book");
    if (resumeId && libraryBooks.some(b => b.id === resumeId)) {
      const savedY = Number(sessionStorage.getItem("teduh_scroll_y"));
      await openBookFromLibrary(resumeId, { silent: true, restoreY: Number.isFinite(savedY) ? savedY : null });
    } else {
      const libY = Number(sessionStorage.getItem("teduh_lib_scroll_y"));
      if (Number.isFinite(libY) && libY > 0) window.scrollTo(0, libY);
    }
  } catch {}
  // Wait briefly (<=280ms) for fonts before revealing first paint so text never flashes fallback -> webfont
  if (document.fonts?.ready) {
    await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 280))]);
  }
  requestAnimationFrame(() => document.documentElement.classList.remove("booting"));
})();
