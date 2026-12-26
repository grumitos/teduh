import { parsePdfFile, openPdfDocument, renderOriginalPageToCanvas } from "./pdf-engine.js";

/* ================= TRILINGUAL I18N (ES / ID / EN) ================= */
const I18N = {
  es: {
    yourLibrary: "Biblioteca",
    installApp: "Instalar",
    addPdfBtn: "Abrir PDF",
    resumeTag: "Continuar leyendo",
    booksCount: n => (n === 1 ? "1 libro" : `${n} libros`),
    pagesShort: n => `${n} págs.`,
    pageShort: p => `Pág. ${p}`,
    pageOf: (p, t) => `Pág. ${p} / ${t}`,
    timeLeft: m => (m >= 60 ? `~${Math.floor(m / 60)} h ${m % 60} min restantes` : `~${m} min restantes`),
    outline: "Contorno",
    tabChapters: "Capítulos",
    tabBookmarks: "Marcadores",
    searchPlaceholder: "Buscar...",
    secDisplay: "Pantalla y contraste",
    secTypography: "Tipografía y diseño",
    secGeneral: "General",
    colorMode: "Tema",
    thDark: "Oscuro",
    thSlate: "Pizarra",
    thRoseDay: "Rose día",
    thPaper: "Papel",
    thLight: "Claro",
    themeLabels: {
      dark: "Oscuro M3",
      oled: "OLED puro",
      rose: "Rose Quartz",
      serenity: "Serenity",
      slate: "Pizarra LCD",
      "rose-light": "Rose Quartz día",
      sepia: "Papel",
      light: "Claro M3"
    },
    textContrast: "Contraste de letra",
    textContrastHint: "Reduce el brillo de las letras respecto al fondo para evitar deslumbramiento en OLED y LCD.",
    blackLift: "Nivel de fondo oscuro",
    blackLiftHint: "Eleva ligeramente el negro puro para evitar estelas al desplazar en OLED y suavizar el contraste.",
    strokeWeight: "Grosor óptico del texto",
    wLight: "Ligero",
    wRegular: "Normal",
    wMedium: "Medio",
    letterSpacing: "Espaciado entre letras",
    letterSpacingHint: "Separa ligeramente los caracteres para evitar que el halo de luz se solape entre letras.",
    optFocusMode: "Modo enfoque (oclusión periférica)",
    optFocusModeSub: "Atenúa el resto del bloque fuera de las líneas centrales que estás leyendo",
    focusOn: "Modo enfoque activado",
    focusOff: "Modo enfoque desactivado",
    nightDimmer: "Atenuador nocturno",
    fontSize: "Tamaño de fuente",
    typography: "Fuente",
    fClassic: "Clásica",
    fBook: "Libro",
    fSans: "Sans",
    fLegible: "Legible",
    lineSpacing: "Interlineado",
    marginsAlign: "Márgenes y alineación",
    mNarrow: "Estrecho",
    mNormal: "Normal",
    mWide: "Amplio",
    aLeft: "Izq.",
    aJustify: "Justif.",
    interfaceLang: "Idioma",
    optRest20: "Recordatorio de descanso (20-20-20)",
    optRest20Sub: "Aviso discreto cada 20 min para relajar el enfoque ocular",
    rest20Msg: "20 min leyendo · Descansa la vista 20 s mirando lejos",
    optPagePill: "Mostrar conteo breve al cambiar de página",
    optProgressBar: "Barra de progreso inferior sutil",
    optWakeLock: "Mantener pantalla encendida",
    selHighlight: "Resaltar",
    selBookmark: "Marcar",
    selCopy: "Copiar",
    noChapters: "No se detectaron capítulos en este PDF.",
    noBookmarks: "Sin marcadores guardados.",
    delete: "Eliminar",
    rename: "Renombrar",
    exportNotes: "Copiar marcadores",
    cancel: "Cancelar",
    save: "Guardar",
    close: "Cerrar",
    viewOriginal: "Ver original",
    adaptDark: "Adaptar a oscuro",
    modeLiquid: "Líquido",
    modeOriginal: "Original",
    scannedNotice: "PDF escaneado · Vista Original Oscura",
    modeSwitched: m => (m === "liquid" ? "Modo Líquido" : "Vista Original Oscura"),
    bookmarkSaved: p => `Marcador guardado (Pág. ${p})`,
    quoteCopied: "Cita copiada",
    notesCopied: "Marcadores copiados",
    noNotesToExport: "No hay marcadores ni resaltados",
    highlighted: "Resaltado",
    sameParaOnly: "Selecciona texto dentro de un solo párrafo",
    backToPage: p => `Volver a pág. ${p}`,
    jumpedToPage: p => `Página ${p}`,
    wakeLockOn: "Pantalla activa",
    parsingPage: (p, t) => `Procesando página ${p} de ${t}...`,
    preparingCover: "Preparando...",
    importSuccess: (title, t) => `${title} (${t} págs.)`,
    importError: "No se pudo abrir este PDF.",
    deleteConfirm: title => `¿Eliminar «${title}» de este dispositivo?`,
    deleted: "Eliminado",
    renamed: "Título actualizado",
    emptyLibrary: "Sin libros aún. Toca «Abrir PDF» para añadir uno.",
    fsUnsupported: "Instala la app desde Chrome para pantalla completa permanente",
    footnoteLabel: id => `Nota ${id}`,
    tapToZoom: "Toca para ampliar",
    scannedBadge: "Original"
  },
  id: {
    yourLibrary: "Perpustakaan",
    installApp: "Pasang",
    addPdfBtn: "Buka PDF",
    resumeTag: "Lanjutkan membaca",
    booksCount: n => `${n} buku`,
    pagesShort: n => `${n} hal.`,
    pageShort: p => `Hal. ${p}`,
    pageOf: (p, t) => `Hal. ${p} / ${t}`,
    timeLeft: m => (m >= 60 ? `~${Math.floor(m / 60)} j ${m % 60} mnt lagi` : `~${m} mnt lagi`),
    outline: "Daftar Isi",
    tabChapters: "Bab",
    tabBookmarks: "Penanda",
    searchPlaceholder: "Cari...",
    secDisplay: "Layar & kontras",
    secTypography: "Tipografi & tata letak",
    secGeneral: "Umum",
    colorMode: "Tema",
    thDark: "Gelap",
    thSlate: "Batu",
    thRoseDay: "Rose siang",
    thPaper: "Kertas",
    thLight: "Terang",
    themeLabels: {
      dark: "Gelap M3",
      oled: "OLED pekat",
      rose: "Rose Quartz",
      serenity: "Serenity",
      slate: "Batu LCD",
      "rose-light": "Rose Quartz siang",
      sepia: "Kertas",
      light: "Terang M3"
    },
    textContrast: "Kontras teks",
    textContrastHint: "Mengurangi silau huruf terhadap latar agar mata tetap nyaman di layar OLED dan LCD.",
    blackLift: "Tingkat latar gelap",
    blackLiftHint: "Menaikkan hitam pekat sedikit untuk mengurangi bayangan saat menggulir di OLED.",
    strokeWeight: "Ketebalan teks",
    wLight: "Tipis",
    wRegular: "Normal",
    wMedium: "Sedang",
    letterSpacing: "Jarak antar huruf",
    letterSpacingHint: "Memberi sedikit ruang antar huruf agar pendaran cahaya tidak saling bertumpuk.",
    optFocusMode: "Mode fokus (oklusi tepi)",
    optFocusModeSub: "Meredupkan baris di luar area tengah yang sedang kamu baca",
    focusOn: "Mode fokus aktif",
    focusOff: "Mode fokus nonaktif",
    nightDimmer: "Peredup malam",
    fontSize: "Ukuran huruf",
    typography: "Huruf",
    fClassic: "Klasik",
    fBook: "Buku",
    fSans: "Sans",
    fLegible: "Jelas",
    lineSpacing: "Spasi baris",
    marginsAlign: "Margin & perataan",
    mNarrow: "Sempit",
    mNormal: "Normal",
    mWide: "Lebar",
    aLeft: "Kiri",
    aJustify: "Rata",
    interfaceLang: "Bahasa",
    optRest20: "Pengingat istirahat (20-20-20)",
    optRest20Sub: "Pemberitahuan lembut setiap 20 menit untuk mengistirahatkan mata",
    rest20Msg: "20 menit membaca · Istirahatkan mata 20 detik, lihat ke kejauhan",
    optPagePill: "Tampilkan nomor halaman singkat saat menggulir",
    optProgressBar: "Garis progres tipis di bawah",
    optWakeLock: "Biarkan layar tetap menyala",
    selHighlight: "Sorot",
    selBookmark: "Tandai",
    selCopy: "Salin",
    noChapters: "Bab tidak terdeteksi di PDF ini.",
    noBookmarks: "Belum ada penanda.",
    delete: "Hapus",
    rename: "Ubah nama",
    exportNotes: "Salin penanda",
    cancel: "Batal",
    save: "Simpan",
    close: "Tutup",
    viewOriginal: "Lihat asli",
    adaptDark: "Sesuaikan gelap",
    modeLiquid: "Cair",
    modeOriginal: "Asli",
    scannedNotice: "PDF pindaian · Mode Asli Gelap",
    modeSwitched: m => (m === "liquid" ? "Mode Cair" : "Mode Asli Gelap"),
    bookmarkSaved: p => `Penanda disimpan (Hal. ${p})`,
    quoteCopied: "Kutipan disalin",
    notesCopied: "Penanda disalin",
    noNotesToExport: "Belum ada penanda atau sorotan",
    highlighted: "Disorot",
    sameParaOnly: "Pilih teks dalam satu paragraf",
    backToPage: p => `Kembali ke hal. ${p}`,
    jumpedToPage: p => `Halaman ${p}`,
    wakeLockOn: "Layar tetap menyala",
    parsingPage: (p, t) => `Memproses halaman ${p} dari ${t}...`,
    preparingCover: "Menyiapkan...",
    importSuccess: (title, t) => `${title} (${t} hal.)`,
    importError: "PDF ini tidak dapat dibuka.",
    deleteConfirm: title => `Hapus «${title}» dari perangkat ini?`,
    deleted: "Dihapus",
    renamed: "Judul diperbarui",
    emptyLibrary: "Belum ada buku. Ketuk «Buka PDF» untuk menambah.",
    fsUnsupported: "Pasang aplikasi dari Chrome untuk layar penuh permanen",
    footnoteLabel: id => `Catatan ${id}`,
    tapToZoom: "Ketuk untuk memperbesar",
    scannedBadge: "Asli"
  },
  en: {
    yourLibrary: "Library",
    installApp: "Install",
    addPdfBtn: "Open PDF",
    resumeTag: "Continue reading",
    booksCount: n => (n === 1 ? "1 book" : `${n} books`),
    pagesShort: n => `${n} pgs`,
    pageShort: p => `Pg. ${p}`,
    pageOf: (p, t) => `Pg. ${p} / ${t}`,
    timeLeft: m => (m >= 60 ? `~${Math.floor(m / 60)}h ${m % 60}m left` : `~${m} min left`),
    outline: "Outline",
    tabChapters: "Chapters",
    tabBookmarks: "Bookmarks",
    searchPlaceholder: "Search...",
    secDisplay: "Display & contrast",
    secTypography: "Typography & layout",
    secGeneral: "General",
    colorMode: "Theme",
    thDark: "Dark",
    thSlate: "Slate",
    thRoseDay: "Rose day",
    thPaper: "Paper",
    thLight: "Light",
    themeLabels: {
      dark: "M3 Dark",
      oled: "Pure OLED",
      rose: "Rose Quartz",
      serenity: "Serenity",
      slate: "LCD Slate",
      "rose-light": "Rose Quartz day",
      sepia: "Paper",
      light: "M3 Light"
    },
    textContrast: "Text contrast",
    textContrastHint: "Lowers letter luminance against the background to prevent OLED/LCD halation glare.",
    blackLift: "Dark background lift",
    blackLiftHint: "Gently lifts pure black to eliminate OLED scroll smearing and soften contrast.",
    strokeWeight: "Optical text weight",
    wLight: "Light",
    wRegular: "Regular",
    wMedium: "Medium",
    letterSpacing: "Letter spacing",
    letterSpacingHint: "Slightly widens spacing between characters so ocular halation does not merge.",
    optFocusMode: "Focus mode (peripheral mask)",
    optFocusModeSub: "Dims surrounding lines outside the center reading band to prevent pattern glare",
    focusOn: "Focus mode on",
    focusOff: "Focus mode off",
    nightDimmer: "Night dimmer",
    fontSize: "Font size",
    typography: "Font",
    fClassic: "Classic",
    fBook: "Book",
    fSans: "Sans",
    fLegible: "Legible",
    lineSpacing: "Line spacing",
    marginsAlign: "Margins & alignment",
    mNarrow: "Narrow",
    mNormal: "Normal",
    mWide: "Wide",
    aLeft: "Left",
    aJustify: "Justify",
    interfaceLang: "Language",
    optRest20: "Rest reminder (20-20-20)",
    optRest20Sub: "Quiet reminder every 20 min to relax eye focus",
    rest20Msg: "20 min reading · Rest your eyes 20s looking far away",
    optPagePill: "Show brief page count when scrolling",
    optProgressBar: "Subtle bottom progress line",
    optWakeLock: "Keep screen awake",
    selHighlight: "Highlight",
    selBookmark: "Bookmark",
    selCopy: "Copy",
    noChapters: "No chapters detected in this PDF.",
    noBookmarks: "No saved bookmarks.",
    delete: "Delete",
    rename: "Rename",
    exportNotes: "Copy bookmarks",
    cancel: "Cancel",
    save: "Save",
    close: "Close",
    viewOriginal: "Show original",
    adaptDark: "Adapt to dark",
    modeLiquid: "Liquid",
    modeOriginal: "Original",
    scannedNotice: "Scanned PDF · Original Dark Mode",
    modeSwitched: m => (m === "liquid" ? "Liquid Mode" : "Original Dark Mode"),
    bookmarkSaved: p => `Bookmark saved (Pg. ${p})`,
    quoteCopied: "Quote copied",
    notesCopied: "Bookmarks copied",
    noNotesToExport: "No bookmarks or highlights yet",
    highlighted: "Highlighted",
    sameParaOnly: "Select text within one paragraph",
    backToPage: p => `Back to pg. ${p}`,
    jumpedToPage: p => `Page ${p}`,
    wakeLockOn: "Screen stays awake",
    parsingPage: (p, t) => `Processing page ${p} of ${t}...`,
    preparingCover: "Preparing...",
    importSuccess: (title, t) => `${title} (${t} pgs)`,
    importError: "Could not open this PDF.",
    deleteConfirm: title => `Delete “${title}” from this device?`,
    deleted: "Deleted",
    renamed: "Title updated",
    emptyLibrary: "No books yet. Tap “Open PDF” to add one.",
    fsUnsupported: "Install the app from Chrome for permanent fullscreen",
    footnoteLabel: id => `Footnote ${id}`,
    tapToZoom: "Tap to zoom",
    scannedBadge: "Original"
  }
};

/* ================= REAL OPTICAL CONTRAST ENGINE (OLED & LCD) ================= */
// Base surface & full-luminance ink endpoints per theme (R, G, B)
const THEME_OPTICS = {
  dark:         { dark: true,  bg: [17, 19, 24],    liftMax: [31, 34, 41],    inkMin: [122, 125, 134], inkMax: [226, 226, 233] },
  oled:         { dark: true,  bg: [0, 0, 0],       liftMax: [22, 24, 30],    inkMin: [112, 115, 124], inkMax: [220, 221, 228] },
  rose:         { dark: true,  bg: [24, 20, 22],    liftMax: [40, 33, 36],    inkMin: [138, 126, 130], inkMax: [236, 223, 226] },
  serenity:     { dark: true,  bg: [19, 23, 31],    liftMax: [33, 39, 50],    inkMin: [124, 132, 146], inkMax: [224, 230, 242] },
  slate:        { dark: true,  bg: [29, 33, 39],    liftMax: [44, 49, 57],    inkMin: [134, 138, 146], inkMax: [224, 226, 232] },
  "rose-light": { dark: false, bg: [247, 240, 241], liftMax: [247, 240, 241], inkMin: [104, 92, 95],   inkMax: [32, 24, 26] },
  sepia:        { dark: false, bg: [244, 239, 226], liftMax: [244, 239, 226], inkMin: [106, 97, 83],   inkMax: [34, 28, 19] },
  light:        { dark: false, bg: [249, 249, 255], liftMax: [249, 249, 255], inkMin: [96, 99, 108],   inkMax: [22, 25, 30] }
};

function lerpRgb(a, b, f) {
  return [
    Math.round(a[0] + (b[0] - a[0]) * f),
    Math.round(a[1] + (b[1] - a[1]) * f),
    Math.round(a[2] + (b[2] - a[2]) * f)
  ];
}

function rgbHex(rgb) {
  return "#" + rgb.map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("");
}

function relLuminance([r, g, b]) {
  const c = [r, g, b].map(v => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

function contrastRatio(rgb1, rgb2) {
  const l1 = relLuminance(rgb1);
  const l2 = relLuminance(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/* ================= INDEXEDDB PERSISTENT LIBRARY ================= */
const DB_NAME = "teduh_db_v1";
const DB_VERSION = 1;

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("books")) db.createObjectStore("books", { keyPath: "id" });
      if (!db.objectStoreNames.contains("blobs")) db.createObjectStore("blobs", { keyPath: "id" });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetAllBooks() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", "readonly");
    const req = tx.objectStore("books").getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function dbGetBook(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", "readonly");
    const req = tx.objectStore("books").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

async function dbPutBook(bookRecord) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("books", "readwrite");
    tx.objectStore("books").put(bookRecord);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbPutBlob(id, arrayBuffer) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("blobs", "readwrite");
    tx.objectStore("blobs").put({ id, data: arrayBuffer });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function dbGetBlob(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("blobs", "readonly");
    const req = tx.objectStore("blobs").get(id);
    req.onsuccess = () => resolve(req.result ? req.result.data : null);
    req.onerror = () => reject(req.error);
  });
}

async function dbDeleteBook(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(["books", "blobs"], "readwrite");
    tx.objectStore("books").delete(id);
    tx.objectStore("blobs").delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

/* ================= PREFS & STATE ================= */
const FONT_MAP = {
  classic: '"Newsreader", Georgia, "Liberation Serif", "Times New Roman", serif',
  literata: '"Literata", "Palatino Linotype", "Book Antiqua", Georgia, serif',
  sans: '"Roboto", system-ui, -apple-system, sans-serif',
  legible: 'Verdana, "Segoe UI", system-ui, sans-serif'
};

const rawNavLang = (navigator.language || "es").toLowerCase();
const detectedLang = rawNavLang.startsWith("es")
  ? "es"
  : (rawNavLang.startsWith("id") || rawNavLang.startsWith("in"))
    ? "id"
    : "en";

const DEFAULT_PREFS = {
  lang: detectedLang,
  theme: "dark",
  contrast: 68,       // Calibrated non-glaring OLED/LCD text intensity (~7.2:1 default)
  blackLift: 0,       // Optional dark background lift (0..100%)
  strokeWeight: 400,  // 300 | 400 | 500
  letterSpacing: 15,  // thousandths of em (0..80 -> 0.000em..0.080em)
  focusMode: false,   // Peripheral reading band occlusion
  dimmer: 100,        // 30..100%
  fontSize: 20,
  fontFamily: "classic",
  lineHeight: 162,
  margin: 22,
  align: "left",
  rest20: false,
  showPill: true,
  showProgress: true,
  wakeLock: false
};

let prefs = loadPrefs();
let libraryBooks = [];
let activeRecord = null;
let activeViewMode = "liquid";
let activePdfDoc = null;
let origObserver = null;
let pageAnchors = [];
let currentPage = 1;
let lastKnownPage = 1;
let currentChapterTitle = "";
let activeDrawerTab = "toc";
let hudOpen = false;
let hudOpenedAtY = 0;
let pillTimer = null;
let toastTimer = null;
let undoScrollY = null;
let wakeLockSentinel = null;
let searchHits = [];
let searchIndex = -1;
let autoScrollActive = false;
let autoScrollSpeed = 1.0;
let autoScrollRaf = null;
let lastFrameTs = 0;
let deferredInstallPrompt = null;
let restTimerId = null;

function t(key, ...args) {
  const dict = I18N[prefs.lang] || I18N.es;
  const val = dict[key];
  return typeof val === "function" ? val(...args) : (val ?? key);
}

function loadPrefs() {
  try {
    return Object.assign({}, DEFAULT_PREFS, JSON.parse(localStorage.getItem("teduh_prefs_v1") || "{}"));
  } catch {
    return Object.assign({}, DEFAULT_PREFS);
  }
}

function savePrefs() {
  try { localStorage.setItem("teduh_prefs_v1", JSON.stringify(prefs)); } catch {}
}

/* ================= DOM REFERENCES ================= */
const readerWrap = document.getElementById("reader-wrap");
const originalWrap = document.getElementById("original-wrap");
const resumeContainer = document.getElementById("resume-container");
const booksGrid = document.getElementById("books-grid");
const libCount = document.getElementById("lib-count");
const pagePill = document.getElementById("page-pill");
const pillPageText = document.getElementById("pill-page-text");
const pillPctText = document.getElementById("pill-pct-text");
const thinProgressFill = document.getElementById("thin-progress-fill");
const hudBookTitle = document.getElementById("hud-book-title");
const hudChapterSub = document.getElementById("hud-chapter-sub");
const pageScrubber = document.getElementById("page-scrubber");
const scrubCur = document.getElementById("scrub-cur");
const scrubTotal = document.getElementById("scrub-total");
const readingStats = document.getElementById("reading-stats");
const btnViewMode = document.getElementById("btn-view-mode");
const backdrop = document.getElementById("backdrop");
const outlineDrawer = document.getElementById("outline-drawer");
const drawerBody = document.getElementById("drawer-body");
const settingsSheet = document.getElementById("settings-sheet");
const searchBar = document.getElementById("search-bar");
const searchInput = document.getElementById("search-input");
const searchCount = document.getElementById("search-count");
const toastEl = document.getElementById("toast");
const toastMsg = document.getElementById("toast-msg");
const toastAction = document.getElementById("toast-action");
const modalOverlay = document.getElementById("modal-overlay");
const modalCard = document.getElementById("modal-card");
const selectionBar = document.getElementById("selection-bar");
const autoScrollPill = document.getElementById("autoscroll-pill");
const asSpeedLabel = document.getElementById("as-speed-label");
const pdfLoader = document.getElementById("pdf-loader");
const pdfLoaderText = document.getElementById("pdf-loader-text");
const pdfFileInput = document.getElementById("pdf-file-input");

function syncSliderTrack(inputEl) {
  const min = Number(inputEl.min || 0);
  const max = Number(inputEl.max || 100);
  const val = Number(inputEl.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  inputEl.style.setProperty("--slider-pct", pct.toFixed(1) + "%");
}

/* ================= APPLY PREFS, OPTICS & I18N ================= */
function applyLanguage() {
  document.documentElement.lang = prefs.lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (I18N[prefs.lang][key] && typeof I18N[prefs.lang][key] === "string") {
      el.textContent = I18N[prefs.lang][key];
    }
  });
  searchInput.placeholder = t("searchPlaceholder");
  document.getElementById("btn-lang-toggle").textContent = prefs.lang.toUpperCase();
  document.querySelectorAll("#lang-seg button").forEach(b => {
    b.classList.toggle("active", b.dataset.lang === prefs.lang);
  });
  if (document.body.dataset.view === "library") renderLibrary();
  else if (activeRecord) {
    updateReadingTelemetry(false);
    updateModeChip();
  }
}

function applyOpticalContrast() {
  const root = document.documentElement;
  const opt = THEME_OPTICS[prefs.theme] || THEME_OPTICS.dark;

  // Lift dark surface if user adjusts black-level slider (eliminates OLED smearing / harsh black)
  const liftFactor = opt.dark ? (prefs.blackLift / 100) : 0;
  const bgRgb = lerpRgb(opt.bg, opt.liftMax, liftFactor);

  // Independently attenuate text luminance from soft (~4.6:1) to full (~12+:1)
  const cFactor = (prefs.contrast - 35) / 65; // 0..1
  const inkRgb = lerpRgb(opt.inkMin, opt.inkMax, cFactor);
  const headingRgb = lerpRgb(inkRgb, opt.inkMax, 0.35);
  const mutedRgb = lerpRgb(bgRgb, inkRgb, 0.65);

  const ratio = contrastRatio(bgRgb, inkRgb);
  const bgHex = rgbHex(bgRgb);

  root.style.setProperty("--reader-bg", bgHex);
  root.style.setProperty("--reader-bg-rgb", `${bgRgb[0]}, ${bgRgb[1]}, ${bgRgb[2]}`);
  root.style.setProperty("--reader-ink", rgbHex(inkRgb));
  root.style.setProperty("--reader-heading", rgbHex(headingRgb));
  root.style.setProperty("--reader-muted", rgbHex(mutedRgb));
  root.style.setProperty("--reader-weight", String(prefs.strokeWeight));
  root.style.setProperty("--letter-spacing", (prefs.letterSpacing / 1000).toFixed(3) + "em");

  document.getElementById("meta-theme-color").setAttribute("content", bgHex);
  document.getElementById("val-contrast").textContent = `${ratio.toFixed(1)}:1`;

  const liftGroup = document.getElementById("black-lift-group");
  liftGroup.classList.toggle("hidden", !opt.dark);
  document.getElementById("val-black-lift").textContent = `${prefs.blackLift}%`;
}

function applyPrefs() {
  const root = document.documentElement;
  root.setAttribute("data-theme", prefs.theme);

  applyOpticalContrast();

  root.style.setProperty("--dimmer", ((100 - prefs.dimmer) / 100).toFixed(2));
  root.style.setProperty("--font-size", prefs.fontSize + "px");
  root.style.setProperty("--font-family", FONT_MAP[prefs.fontFamily] || FONT_MAP.classic);
  root.style.setProperty("--line-height", (prefs.lineHeight / 100).toFixed(2));
  root.style.setProperty("--pad-x", prefs.margin + "px");
  root.style.setProperty("--text-align", prefs.align);
  root.style.setProperty("--hyphens", prefs.align === "justify" ? "auto" : "none");
  document.body.classList.toggle("hide-progress", !prefs.showProgress);
  document.body.classList.toggle("focus-mode", !!prefs.focusMode);
  document.getElementById("btn-focus-quick").classList.toggle("active", !!prefs.focusMode);

  const rLs = document.getElementById("range-ls");
  rLs.value = prefs.letterSpacing;
  syncSliderTrack(rLs);
  document.getElementById("val-ls").textContent = prefs.letterSpacing === 0 ? "0 em" : `+${(prefs.letterSpacing / 1000).toFixed(3)} em`;
  document.getElementById("chk-focus").checked = !!prefs.focusMode;

  const labels = (I18N[prefs.lang] || I18N.es).themeLabels;
  document.getElementById("val-theme").textContent = labels[prefs.theme] || labels.dark;
  document.querySelectorAll("#theme-grid .theme-swatch").forEach(btn => {
    btn.classList.toggle("active", btn.dataset.theme === prefs.theme);
  });

  const rContrast = document.getElementById("range-contrast");
  rContrast.value = prefs.contrast;
  syncSliderTrack(rContrast);

  const rLift = document.getElementById("range-black-lift");
  rLift.value = prefs.blackLift;
  syncSliderTrack(rLift);

  const rDimmer = document.getElementById("range-dimmer");
  rDimmer.value = prefs.dimmer;
  syncSliderTrack(rDimmer);
  document.getElementById("val-dimmer").textContent = prefs.dimmer + "%";

  const rSize = document.getElementById("range-size");
  rSize.value = prefs.fontSize;
  syncSliderTrack(rSize);
  document.getElementById("val-size").textContent = prefs.fontSize + " px";

  const rLh = document.getElementById("range-lh");
  rLh.value = prefs.lineHeight;
  syncSliderTrack(rLh);
  document.getElementById("val-lh").textContent = (prefs.lineHeight / 100).toFixed(2);

  document.querySelectorAll("#weight-seg button").forEach(b => b.classList.toggle("active", Number(b.dataset.weight) === prefs.strokeWeight));
  document.querySelectorAll("#font-seg button").forEach(b => b.classList.toggle("active", b.dataset.font === prefs.fontFamily));
  document.querySelectorAll("#margin-seg button").forEach(b => b.classList.toggle("active", Number(b.dataset.margin) === prefs.margin));
  document.querySelectorAll("#align-seg button").forEach(b => b.classList.toggle("active", b.dataset.align === prefs.align));

  document.getElementById("chk-rest20").checked = prefs.rest20;
  document.getElementById("chk-pill").checked = prefs.showPill;
  document.getElementById("chk-progress").checked = prefs.showProgress;
  document.getElementById("chk-wakelock").checked = prefs.wakeLock;

  applyLanguage();
  syncWakeLock();
  syncRestTimer();
}

/* ================= 20-20-20 VISUAL REST REMINDER ================= */
function syncRestTimer() {
  if (restTimerId) {
    clearInterval(restTimerId);
    restTimerId = null;
  }
  if (!prefs.rest20) return;
  restTimerId = setInterval(() => {
    if (document.body.dataset.view === "reader" && document.visibilityState === "visible") {
      showToast(t("rest20Msg"), t("close"), () => {});
    }
  }, 20 * 60 * 1000);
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

/* ================= FULLSCREEN API ================= */
function isFullscreen() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement);
}

function syncFullscreenIcon() {
  const fs = isFullscreen();
  document.getElementById("icon-fs-enter").classList.toggle("hidden", fs);
  document.getElementById("icon-fs-exit").classList.toggle("hidden", !fs);
  document.getElementById("btn-fullscreen").classList.toggle("active", fs);
}

async function toggleFullscreen() {
  try {
    if (!isFullscreen()) {
      const el = document.documentElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else if (el.webkitRequestFullscreen) await el.webkitRequestFullscreen();
      else showToast(t("fsUnsupported"));
    } else {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) await document.webkitExitFullscreen();
    }
  } catch {
    showToast(t("fsUnsupported"));
  }
  syncFullscreenIcon();
}

document.addEventListener("fullscreenchange", syncFullscreenIcon);
document.addEventListener("webkitfullscreenchange", syncFullscreenIcon);
document.getElementById("btn-fullscreen").addEventListener("click", toggleFullscreen);

/* ================= LIBRARY SEEDING & RENDERING ================= */
async function seedStarterBookIfFirstRun() {
  if (localStorage.getItem("teduh_seeded_v1")) return;
  try {
    const existing = await dbGetAllBooks();
    if (existing.length > 0) {
      localStorage.setItem("teduh_seeded_v1", "1");
      return;
    }
    const resp = await fetch("./book_data.json");
    if (!resp.ok) return;
    const data = await resp.json();
    const coverBlk = (data.blocks || []).find(b => b.type === "cover");
    const rec = {
      id: "starter-hechizo",
      title: data.title || "Hechizo",
      author: data.author || "Sarah Singleton",
      totalPages: data.totalPages || 106,
      totalWords: data.totalWords || 56651,
      cover: coverBlk ? (coverBlk.img || "") : "",
      isScanned: false,
      hasBlob: false,
      addedAt: Date.now(),
      lastReadAt: 0,
      scrollRatio: 0,
      currentPage: 1,
      viewMode: "liquid",
      bookmarks: [],
      highlights: [],
      bookData: data
    };
    await dbPutBook(rec);
    localStorage.setItem("teduh_seeded_v1", "1");
  } catch {}
}

async function refreshLibrary() {
  libraryBooks = await dbGetAllBooks();
  libraryBooks.sort((a, b) => (b.lastReadAt || b.addedAt || 0) - (a.lastReadAt || a.addedAt || 0));
  renderLibrary();
}

function renderLibrary() {
  libCount.textContent = libraryBooks.length ? t("booksCount", libraryBooks.length) : "";

  const recent = libraryBooks.find(b => (b.lastReadAt || 0) > 0);
  if (recent) {
    const pct = Math.round((recent.scrollRatio || 0) * 100);
    resumeContainer.innerHTML = `
      <div class="resume-card" id="resume-card-btn">
        ${recent.cover
          ? `<img class="resume-cover" src="${recent.cover}" alt="" />`
          : `<div class="resume-cover-placeholder">${escapeHtml((recent.title || "P")[0].toUpperCase())}</div>`}
        <div class="resume-meta">
          <div class="resume-tag">${escapeHtml(t("resumeTag"))}</div>
          <div class="resume-title">${escapeHtml(recent.title)}</div>
          <div class="resume-sub">${escapeHtml(t("pageOf", recent.currentPage || 1, recent.totalPages))} · ${pct}%</div>
          <div class="m3-linear-track"><div class="m3-linear-fill" style="width:${pct}%;"></div></div>
        </div>
      </div>
    `;
    document.getElementById("resume-card-btn").addEventListener("click", () => openBookFromLibrary(recent.id));
  } else {
    resumeContainer.innerHTML = "";
  }

  if (!libraryBooks.length) {
    booksGrid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">${escapeHtml(t("emptyLibrary"))}</div>`;
    return;
  }

  booksGrid.innerHTML = libraryBooks.map(b => {
    const pct = Math.round((b.scrollRatio || 0) * 100);
    return `
      <article class="book-card" data-book-id="${escapeAttr(b.id)}">
        <div class="book-thumb-wrap">
          ${b.cover
            ? `<img src="${b.cover}" alt="${escapeAttr(b.title)}" loading="lazy" />`
            : `<div class="book-thumb-fallback">${escapeHtml(b.title)}</div>`}
          ${b.isScanned ? `<span class="book-mode-badge">${escapeHtml(t("scannedBadge"))}</span>` : ""}
          ${pct > 0 ? `<span class="book-pct-badge">${pct}%</span>` : ""}
        </div>
        <button class="book-menu-btn" data-menu-id="${escapeAttr(b.id)}" aria-label="Opciones">⋮</button>
        <div class="book-card-title">${escapeHtml(b.title)}</div>
        <div class="book-card-meta">
          <span>${escapeHtml(b.author || "")}</span>
          <span>${escapeHtml(t("pagesShort", b.totalPages))}</span>
        </div>
      </article>
    `;
  }).join("");

  booksGrid.querySelectorAll(".book-card").forEach(card => {
    card.addEventListener("click", e => {
      if (e.target.closest(".book-menu-btn")) return;
      openBookFromLibrary(card.dataset.bookId);
    });
  });

  booksGrid.querySelectorAll(".book-menu-btn").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      openBookMenuModal(btn.dataset.menuId);
    });
  });
}

function openBookMenuModal(bookId) {
  const rec = libraryBooks.find(b => b.id === bookId);
  if (!rec) return;
  modalCard.innerHTML = `
    <h4>${escapeHtml(rec.title)}</h4>
    <div class="dialog-list">
      <button id="bm-act-rename">${escapeHtml(t("rename"))}</button>
      <button id="bm-act-export">${escapeHtml(t("exportNotes"))}</button>
      <button class="danger" id="bm-act-delete">${escapeHtml(t("delete"))}</button>
    </div>
    <div class="dialog-actions">
      <button class="m3-text-btn" id="bm-act-close">${escapeHtml(t("cancel"))}</button>
    </div>
  `;
  modalOverlay.classList.add("open");

  document.getElementById("bm-act-close").addEventListener("click", () => modalOverlay.classList.remove("open"));

  document.getElementById("bm-act-rename").addEventListener("click", () => {
    modalCard.innerHTML = `
      <h4>${escapeHtml(t("rename"))}</h4>
      <input type="text" id="rename-input" value="${escapeAttr(rec.title)}" />
      <div class="dialog-actions">
        <button class="m3-text-btn" id="ren-cancel">${escapeHtml(t("cancel"))}</button>
        <button class="m3-filled-btn" id="ren-save">${escapeHtml(t("save"))}</button>
      </div>
    `;
    const inp = document.getElementById("rename-input");
    inp.focus();
    inp.select();
    document.getElementById("ren-cancel").addEventListener("click", () => modalOverlay.classList.remove("open"));
    document.getElementById("ren-save").addEventListener("click", async () => {
      const val = inp.value.trim();
      if (val) {
        const full = await dbGetBook(rec.id);
        if (full) {
          full.title = val;
          if (full.bookData) full.bookData.title = val;
          await dbPutBook(full);
          await refreshLibrary();
          showToast(t("renamed"));
        }
      }
      modalOverlay.classList.remove("open");
    });
  });

  document.getElementById("bm-act-export").addEventListener("click", async () => {
    const full = await dbGetBook(rec.id);
    const lines = [];
    if (full && full.bookmarks && full.bookmarks.length) {
      full.bookmarks.forEach(bm => lines.push(`[${t("pageShort", bm.page)}] ${bm.snippet}`));
    }
    if (full && full.highlights && full.highlights.length) {
      full.highlights.forEach(hl => lines.push(`«${hl.text}»`));
    }
    modalOverlay.classList.remove("open");
    if (!lines.length) {
      showToast(t("noNotesToExport"));
      return;
    }
    const out = `${rec.title}\n${"—".repeat(24)}\n` + lines.join("\n\n");
    try { await navigator.clipboard.writeText(out); } catch {}
    showToast(t("notesCopied"));
  });

  document.getElementById("bm-act-delete").addEventListener("click", () => {
    modalCard.innerHTML = `
      <h4>${escapeHtml(t("delete"))}</h4>
      <p>${escapeHtml(t("deleteConfirm", rec.title))}</p>
      <div class="dialog-actions">
        <button class="m3-text-btn" id="del-cancel">${escapeHtml(t("cancel"))}</button>
        <button class="m3-danger-btn" id="del-confirm">${escapeHtml(t("delete"))}</button>
      </div>
    `;
    document.getElementById("del-cancel").addEventListener("click", () => modalOverlay.classList.remove("open"));
    document.getElementById("del-confirm").addEventListener("click", async () => {
      await dbDeleteBook(rec.id);
      modalOverlay.classList.remove("open");
      await refreshLibrary();
      showToast(t("deleted"));
    });
  });
}

/* ================= IMPORTING NEW PDFS ================= */
async function importPdfFiles(fileList) {
  const files = Array.from(fileList || []).filter(f => f && f.name.toLowerCase().endsWith(".pdf"));
  if (!files.length) return;

  pdfLoader.classList.add("open");
  let lastOpenedId = null;

  for (const file of files) {
    try {
      pdfLoaderText.textContent = t("preparingCover");
      const buffer = await file.arrayBuffer();
      const parsed = await parsePdfFile(buffer, file.name, (p, total, stage) => {
        pdfLoaderText.textContent = stage === "cover" ? t("preparingCover") : t("parsingPage", p, total);
      });

      const id = "pdf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      const rec = {
        id,
        title: parsed.title,
        author: parsed.author,
        totalPages: parsed.totalPages,
        totalWords: parsed.totalWords,
        cover: parsed.cover,
        isScanned: parsed.isScanned,
        hasBlob: true,
        addedAt: Date.now(),
        lastReadAt: Date.now(),
        scrollRatio: 0,
        currentPage: 1,
        viewMode: parsed.isScanned ? "original" : "liquid",
        bookmarks: [],
        highlights: [],
        bookData: parsed
      };

      await dbPutBook(rec);
      await dbPutBlob(id, buffer);
      lastOpenedId = id;
      showToast(t("importSuccess", rec.title, rec.totalPages));
    } catch (err) {
      console.error(err);
      showToast(t("importError"));
    }
  }

  pdfLoader.classList.remove("open");
  await refreshLibrary();
  if (files.length === 1 && lastOpenedId) openBookFromLibrary(lastOpenedId);
}

document.getElementById("btn-lib-add-pdf").addEventListener("click", () => {
  pdfFileInput.value = "";
  pdfFileInput.click();
});
pdfFileInput.addEventListener("change", e => {
  if (e.target.files && e.target.files.length) importPdfFiles(e.target.files);
});
window.addEventListener("dragover", e => e.preventDefault());
window.addEventListener("drop", e => {
  e.preventDefault();
  if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) importPdfFiles(e.dataTransfer.files);
});

if ("launchQueue" in window) {
  window.launchQueue.setConsumer(async launchParams => {
    if (!launchParams.files || !launchParams.files.length) return;
    const files = [];
    for (const handle of launchParams.files) {
      try { files.push(await handle.getFile()); } catch {}
    }
    if (files.length) importPdfFiles(files);
  });
}

/* ================= OPEN & RENDER BOOK IN READER ================= */
async function openBookFromLibrary(bookId) {
  const rec = await dbGetBook(bookId);
  if (!rec) return;

  activeRecord = rec;
  activeRecord.lastReadAt = Date.now();
  await dbPutBook(activeRecord);

  document.body.setAttribute("data-view", "reader");
  history.pushState({ view: "reader", id: bookId }, "");

  activeViewMode = (rec.viewMode === "original" && rec.hasBlob) ? "original" : "liquid";
  hudBookTitle.textContent = rec.title;
  document.title = rec.title;
  pageScrubber.max = rec.totalPages;
  scrubTotal.textContent = rec.totalPages;
  updateModeChip();

  await mountActiveReadingMode();

  if (rec.isScanned && activeViewMode === "original") {
    showToast(t("scannedNotice"));
  }
}

async function closeReaderToLibrary(fromPopState = false) {
  stopAutoScroll();
  setHudOpen(false);
  closeAllOverlays();
  if (isFullscreen()) {
    try { await document.exitFullscreen(); } catch {}
  }
  await cleanupOriginalPdf();
  document.body.setAttribute("data-view", "library");
  document.title = "Teduh";
  window.scrollTo(0, 0);
  activeRecord = null;
  if (!fromPopState && history.state && history.state.view === "reader") history.back();
  await refreshLibrary();
}

document.getElementById("btn-back-lib").addEventListener("click", () => closeReaderToLibrary(false));

window.addEventListener("popstate", () => {
  if (modalOverlay.classList.contains("open")) {
    modalOverlay.classList.remove("open");
    history.pushState({ view: document.body.dataset.view }, "");
    return;
  }
  if (outlineDrawer.classList.contains("open") || settingsSheet.classList.contains("open")) {
    closeAllOverlays();
    history.pushState({ view: document.body.dataset.view }, "");
    return;
  }
  if (document.body.dataset.view === "reader") closeReaderToLibrary(true);
});

function updateModeChip() {
  if (!activeRecord || !activeRecord.hasBlob) {
    btnViewMode.classList.add("hidden");
    return;
  }
  btnViewMode.classList.remove("hidden");
  btnViewMode.textContent = activeViewMode === "liquid" ? t("modeLiquid") : t("modeOriginal");
  btnViewMode.classList.toggle("selected", activeViewMode === "original");
}

btnViewMode.addEventListener("click", async () => {
  if (!activeRecord || !activeRecord.hasBlob) return;
  const savedPage = currentPage;
  activeViewMode = activeViewMode === "liquid" ? "original" : "liquid";
  activeRecord.viewMode = activeViewMode;
  activeRecord.currentPage = savedPage;
  await dbPutBook(activeRecord);
  updateModeChip();
  await mountActiveReadingMode(savedPage);
  showToast(t("modeSwitched", activeViewMode));
});

async function cleanupOriginalPdf() {
  if (origObserver) { origObserver.disconnect(); origObserver = null; }
  if (activePdfDoc) { try { await activePdfDoc.destroy(); } catch {} activePdfDoc = null; }
  originalWrap.innerHTML = "";
}

async function mountActiveReadingMode(forcePage = null) {
  await cleanupOriginalPdf();
  clearSearchMarks();

  if (activeViewMode === "original" && activeRecord.hasBlob) {
    readerWrap.classList.add("hidden");
    originalWrap.classList.remove("hidden");
    document.getElementById("btn-search").classList.add("hidden");
    await renderOriginalDarkStream(forcePage);
  } else {
    originalWrap.classList.add("hidden");
    readerWrap.classList.remove("hidden");
    document.getElementById("btn-search").classList.remove("hidden");
    renderLiquidContent(forcePage);
  }
}

/* ================= RENDER LIQUID CONTENT ================= */
function renderLiquidContent(forcePage = null) {
  const book = activeRecord.bookData;
  const frag = document.createDocumentFragment();
  const seenPages = new Set();

  (book.blocks || []).forEach((b, idx) => {
    let el = null;
    if (b.type === "cover") {
      el = document.createElement("section");
      el.className = "book-cover";
      if (b.id) el.id = b.id;
      el.innerHTML =
        (b.img ? `<img src="${b.img}" alt="${escapeAttr(b.title)}" data-zoom="cover" />` : "") +
        `<h1 class="cover-title">${escapeHtml(b.title)}</h1>` +
        (b.author ? `<div class="cover-author">${escapeHtml(b.author)}</div>` : "");
    } else if (b.type === "synopsis") {
      el = document.createElement("p");
      el.className = "synopsis-p";
      el.innerHTML = b.html;
    } else if (b.type === "halftitle") {
      el = document.createElement("section");
      el.className = "halftitle-card";
      if (b.id) el.id = b.id;
      const ls = b.lines || [];
      el.innerHTML =
        (ls[0] ? `<div class="ht-main">${escapeHtml(ls[0])}</div>` : "") +
        (ls[1] ? `<div class="ht-sub">${escapeHtml(ls[1])}</div>` : "") +
        (ls[2] ? `<div class="ht-sub" style="font-size:0.95em;opacity:0.85;">${escapeHtml(ls[2])}</div>` : "") +
        (ls.slice(3).map(x => `<div class="ht-meta">${escapeHtml(x)}</div>`).join(""));
    } else if (b.type === "chapter") {
      el = document.createElement("div");
      el.className = "chapter-heading";
      if (b.id) el.id = b.id;
      el.innerHTML = `<h2>${escapeHtml(b.label || b.html)}</h2>`;
    } else if (b.type === "scene_break") {
      el = document.createElement("div");
      el.className = "scene-break";
      el.setAttribute("aria-hidden", "true");
      el.textContent = "· · ·";
    } else if (b.type === "diagram") {
      el = document.createElement("figure");
      el.className = "diagram-figure";
      el.innerHTML = `<img src="${b.img}" alt="${escapeAttr(b.caption || "")}" data-zoom="diagram" />` +
        (b.caption ? `<figcaption>${escapeHtml(b.caption)} · ${escapeHtml(t("tapToZoom"))}</figcaption>` : "");
    } else if (b.type === "manuscript") {
      el = document.createElement("p");
      el.className = "manuscript-line";
      el.innerHTML = b.html;
    } else if (b.type === "letter") {
      el = document.createElement("blockquote");
      el.className = "letter-card";
      el.innerHTML = (b.paragraphs || []).map(lp => `<p>${escapeHtml(lp)}</p>`).join("");
    } else if (b.type === "epigraph") {
      el = document.createElement("div");
      el.className = "closing-epigraph";
      el.innerHTML = b.html;
    } else if (b.type === "colophon") {
      el = document.createElement("section");
      el.className = "colophon-card";
      if (b.id) el.id = b.id;
      const items = b.items || [];
      let inner = "";
      items.forEach((it, i) => {
        if (i === 0) inner += `<div class="col-title">${escapeHtml(it.text)}</div>`;
        else if (i === 1) inner += `<div class="col-series">${escapeHtml(it.text)}</div>`;
        else inner += `<div class="col-item" style="${it.italic ? 'font-style:italic;color:var(--reader-ink);margin-top:-0.55rem;' : 'font-weight:500;'}">${escapeHtml(it.text)}</div>`;
      });
      el.innerHTML = inner;
    } else if (b.type === "page_marker") {
      el = document.createElement("span");
      el.className = "page-anchor";
    } else {
      el = document.createElement("p");
      if (b.cls) el.className = b.cls;
      el.innerHTML = b.html;
    }

    if (el) {
      el.dataset.blockIdx = idx;
      if (!seenPages.has(b.page)) {
        el.dataset.page = b.page;
        seenPages.add(b.page);
      }
      frag.appendChild(el);
    }
  });

  readerWrap.innerHTML = "";
  readerWrap.appendChild(frag);
  restoreHighlights();
  indexPageAnchors(readerWrap);

  requestAnimationFrame(() => {
    if (forcePage) {
      jumpToPage(forcePage, false);
    } else if (activeRecord.scrollRatio > 0) {
      const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, Math.round(activeRecord.scrollRatio * maxS));
    } else {
      window.scrollTo(0, 0);
    }
    updateReadingTelemetry(false);
  });
}

/* ================= RENDER ORIGINAL DARK PAGE STREAM ================= */
async function renderOriginalDarkStream(forcePage = null) {
  const blob = await dbGetBlob(activeRecord.id);
  if (!blob) { activeViewMode = "liquid"; renderLiquidContent(forcePage); return; }

  activePdfDoc = await openPdfDocument(blob);
  const total = activePdfDoc.numPages;
  const firstPage = await activePdfDoc.getPage(1);
  const vp1 = firstPage.getViewport({ scale: 1 });
  const aspect = vp1.height / vp1.width;
  const estWidth = Math.min(window.innerWidth - 16, 844);
  const estHeight = Math.round(estWidth * aspect);

  const frag = document.createDocumentFragment();
  for (let p = 1; p <= total; p++) {
    const slot = document.createElement("div");
    slot.className = "orig-page-slot";
    slot.dataset.page = p;
    slot.style.minHeight = estHeight + "px";
    slot.innerHTML = `<span class="orig-page-loading">${escapeHtml(t("pageShort", p))}</span><canvas></canvas>`;
    frag.appendChild(slot);
  }
  originalWrap.innerHTML = "";
  originalWrap.appendChild(frag);
  indexPageAnchors(originalWrap);

  origObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const slot = entry.target;
      if (slot.dataset.rendered === "1" || !activePdfDoc) return;
      slot.dataset.rendered = "1";
      const pnum = Number(slot.dataset.page);
      const canvas = slot.querySelector("canvas");
      const loader = slot.querySelector(".orig-page-loading");
      const w = Math.max(280, slot.clientWidth || estWidth);
      renderOriginalPageToCanvas(activePdfDoc, pnum, canvas, w).then(() => {
        if (loader) loader.remove();
        slot.style.minHeight = "auto";
      }).catch(() => {});
    });
  }, { rootMargin: "900px 0px" });

  originalWrap.querySelectorAll(".orig-page-slot").forEach(s => origObserver.observe(s));

  requestAnimationFrame(() => {
    if (forcePage) jumpToPage(forcePage, false);
    else if (activeRecord.currentPage > 1) jumpToPage(activeRecord.currentPage, false);
    else window.scrollTo(0, 0);
    updateReadingTelemetry(false);
  });
}

function indexPageAnchors(container) {
  const nodes = container.querySelectorAll("[data-page]");
  const byPage = new Map();
  nodes.forEach(node => {
    const p = Number(node.dataset.page);
    if (p && !byPage.has(p)) byPage.set(p, node);
  });
  pageAnchors = Array.from(byPage.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([page, el]) => ({ page, el }));
}

/* ================= SCROLL TELEMETRY & EPHEMERAL PAGE PILL ================= */
let scrollRafPending = false;
let savePosTimer = null;
let lastScrollY = 0;

function computeCurrentPage() {
  if (!pageAnchors.length) return 1;
  const probeY = window.scrollY + window.innerHeight * 0.28;
  let lo = 0, hi = pageAnchors.length - 1, ans = 0;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const top = pageAnchors[mid].el.getBoundingClientRect().top + window.scrollY;
    if (top <= probeY) { ans = mid; lo = mid + 1; }
    else { hi = mid - 1; }
  }
  return pageAnchors[ans].page;
}

function chapterForPage(page) {
  const toc = (activeRecord && activeRecord.bookData && activeRecord.bookData.toc) || [];
  let title = activeRecord ? activeRecord.title : "";
  for (let i = 0; i < toc.length; i++) {
    if (toc[i].page <= page) title = toc[i].title;
    else break;
  }
  return title;
}

function showPagePill(durationMs = 1850) {
  if (!prefs.showPill || hudOpen || document.body.dataset.view !== "reader") return;
  pagePill.classList.add("visible");
  clearTimeout(pillTimer);
  pillTimer = setTimeout(() => pagePill.classList.remove("visible"), durationMs);
}

function updateReadingTelemetry(fromScroll) {
  if (!activeRecord || document.body.dataset.view !== "reader") return;
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / docH));
  const pct = Math.round(ratio * 100);
  const page = computeCurrentPage();
  const pageChanged = page !== lastKnownPage;
  currentPage = page;
  currentChapterTitle = chapterForPage(page);

  thinProgressFill.style.width = (ratio * 100).toFixed(2) + "%";
  pillPageText.textContent = t("pageOf", page, activeRecord.totalPages);
  pillPctText.textContent = `${pct}%`;

  if (fromScroll) {
    if (pageChanged) showPagePill(2000);
    else if (Math.abs(window.scrollY - lastScrollY) > 55) showPagePill(1300);
  }
  lastKnownPage = page;
  lastScrollY = window.scrollY;

  hudChapterSub.textContent = currentChapterTitle;
  pageScrubber.value = page;
  syncSliderTrack(pageScrubber);
  scrubCur.textContent = t("pageShort", page);

  const words = activeRecord.totalWords || 0;
  if (words > 200 && activeViewMode === "liquid") {
    const minsLeft = Math.max(1, Math.round((words * (1 - ratio)) / 230));
    readingStats.innerHTML = `<strong>${pct}%</strong> · ${escapeHtml(t("timeLeft", minsLeft))}`;
  } else {
    readingStats.innerHTML = `<strong>${pct}%</strong> · ${escapeHtml(t("pageOf", page, activeRecord.totalPages))}`;
  }

  if (fromScroll) {
    clearTimeout(savePosTimer);
    savePosTimer = setTimeout(() => {
      if (!activeRecord) return;
      activeRecord.scrollRatio = ratio;
      activeRecord.currentPage = page;
      activeRecord.lastReadAt = Date.now();
      dbPutBook(activeRecord).catch(() => {});
    }, 550);
  }
}

window.addEventListener("scroll", () => {
  if (document.body.dataset.view !== "reader") return;
  if (!scrollRafPending) {
    scrollRafPending = true;
    requestAnimationFrame(() => {
      scrollRafPending = false;
      updateReadingTelemetry(true);
      if (hudOpen && !searchBar.classList.contains("open") && Math.abs(window.scrollY - hudOpenedAtY) > 120) {
        setHudOpen(false);
      }
    });
  }
}, { passive: true });

/* ================= HUD & OVERLAYS ================= */
function setHudOpen(open) {
  hudOpen = open;
  document.body.classList.toggle("hud-open", open);
  if (open) {
    hudOpenedAtY = window.scrollY;
    updateReadingTelemetry(false);
  } else {
    closeSearch();
  }
}

function closeAllOverlays() {
  outlineDrawer.classList.remove("open");
  settingsSheet.classList.remove("open");
  backdrop.classList.remove("open");
}

function openOutline() {
  settingsSheet.classList.remove("open");
  renderDrawerContent();
  outlineDrawer.classList.add("open");
  backdrop.classList.add("open");
}

function openSettings() {
  outlineDrawer.classList.remove("open");
  settingsSheet.classList.add("open");
  backdrop.classList.add("open");
}

backdrop.addEventListener("click", closeAllOverlays);

function attachTapToggle(container) {
  let sx = 0, sy = 0, st = 0;
  container.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; st = Date.now(); });
  container.addEventListener("click", e => {
    if (e.target.closest("button, a, img, .fn-ref")) return;
    const sel = window.getSelection();
    if (sel && sel.toString().trim().length > 0) return;
    if (Math.abs(e.clientX - sx) > 12 || Math.abs(e.clientY - sy) > 12) return;
    if (Date.now() - st > 450) return;
    setHudOpen(!hudOpen);
  });
}
attachTapToggle(readerWrap);
attachTapToggle(originalWrap);

/* ================= JUMP WITH UNDO ================= */
function jumpToElement(el, label) {
  if (!el) return;
  const prevY = window.scrollY;
  const prevPage = currentPage;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  setTimeout(() => {
    window.scrollBy(0, -24);
    updateReadingTelemetry(false);
    showPagePill(2000);
  }, 280);
  if (Math.abs(prevY - (el.getBoundingClientRect().top + window.scrollY)) > 400) {
    undoScrollY = prevY;
    showToast(label || t("jumpedToPage", currentPage), t("backToPage", prevPage), () => {
      if (undoScrollY !== null) {
        window.scrollTo({ top: undoScrollY, behavior: "smooth" });
        undoScrollY = null;
      }
    });
  }
}

function jumpToPage(targetPage, withUndo = true) {
  const entry = pageAnchors.find(a => a.page >= targetPage) || pageAnchors[pageAnchors.length - 1];
  if (!entry) return;
  const prevY = window.scrollY;
  const prevPage = currentPage;
  const targetY = Math.max(0, entry.el.getBoundingClientRect().top + window.scrollY - 24);
  window.scrollTo({ top: targetY, behavior: "auto" });
  updateReadingTelemetry(false);
  if (withUndo && Math.abs(prevPage - targetPage) >= 2) {
    undoScrollY = prevY;
    showToast(`${t("jumpedToPage", targetPage)} · ${chapterForPage(targetPage)}`, t("backToPage", prevPage), () => {
      if (undoScrollY !== null) {
        window.scrollTo({ top: undoScrollY, behavior: "smooth" });
        undoScrollY = null;
      }
    });
  }
}

/* ================= SCRUBBER ================= */
let scrubStartPage = 1, scrubStartY = 0;
pageScrubber.addEventListener("pointerdown", () => { scrubStartPage = currentPage; scrubStartY = window.scrollY; });
pageScrubber.addEventListener("input", () => {
  const p = Number(pageScrubber.value);
  syncSliderTrack(pageScrubber);
  scrubCur.textContent = t("pageShort", p);
  hudChapterSub.textContent = chapterForPage(p);
});
pageScrubber.addEventListener("change", () => {
  const p = Number(pageScrubber.value);
  const prevY = scrubStartY, prevP = scrubStartPage;
  jumpToPage(p, false);
  if (Math.abs(prevP - p) >= 2) {
    undoScrollY = prevY;
    showToast(t("jumpedToPage", p), t("backToPage", prevP), () => {
      if (undoScrollY !== null) window.scrollTo({ top: undoScrollY, behavior: "smooth" });
    });
  }
});

/* ================= OUTLINE & BOOKMARKS DRAWER ================= */
document.getElementById("btn-outline").addEventListener("click", openOutline);
document.getElementById("btn-close-outline").addEventListener("click", closeAllOverlays);

document.querySelectorAll(".drawer-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    activeDrawerTab = tab.dataset.tab;
    document.querySelectorAll(".drawer-tab").forEach(tb => tb.classList.toggle("active", tb === tab));
    renderDrawerContent();
  });
});

function renderDrawerContent() {
  if (!activeRecord) return;
  if (activeDrawerTab === "toc") {
    const toc = (activeRecord.bookData && activeRecord.bookData.toc) || [];
    if (!toc.length) {
      drawerBody.innerHTML = `<div class="empty-state">${escapeHtml(t("noChapters"))}</div>`;
      return;
    }
    let activeIdx = 0;
    toc.forEach((item, i) => { if (item.page <= currentPage) activeIdx = i; });
    drawerBody.innerHTML = toc.map((item, i) => `
      <button class="toc-item ${i === activeIdx ? "active" : ""}" data-toc-id="${escapeAttr(item.id || "")}" data-toc-page="${item.page}">
        <span>${escapeHtml(item.title)}</span>
        <span class="toc-page">${item.page}</span>
      </button>
    `).join("");

    drawerBody.querySelectorAll(".toc-item").forEach(btn => {
      btn.addEventListener("click", () => {
        closeAllOverlays();
        setHudOpen(false);
        const el = (activeViewMode === "liquid" && btn.dataset.tocId) ? document.getElementById(btn.dataset.tocId) : null;
        if (el) jumpToElement(el, btn.querySelector("span").textContent);
        else jumpToPage(Number(btn.dataset.tocPage));
      });
    });
  } else {
    const bms = activeRecord.bookmarks || [];
    if (!bms.length) {
      drawerBody.innerHTML = `<div class="empty-state">${escapeHtml(t("noBookmarks"))}</div>`;
      return;
    }
    drawerBody.innerHTML = bms.map((bm, i) => `
      <div class="bm-item">
        <div class="bm-top">
          <span>${escapeHtml(t("pageShort", bm.page))} · ${escapeHtml(bm.chapter || "")}</span>
          <button class="bm-del" data-bm-del="${i}">${escapeHtml(t("delete"))}</button>
        </div>
        <div class="bm-snippet" data-bm-page="${bm.page}" data-bm-y="${bm.scrollRatio}">${escapeHtml(bm.snippet)}</div>
      </div>
    `).join("");

    drawerBody.querySelectorAll(".bm-snippet").forEach(el => {
      el.addEventListener("click", () => {
        closeAllOverlays();
        setHudOpen(false);
        if (activeViewMode === "original") {
          jumpToPage(Number(el.dataset.bmPage), false);
        } else {
          const maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: Math.round(Number(el.dataset.bmY) * maxS), behavior: "smooth" });
        }
      });
    });
    drawerBody.querySelectorAll(".bm-del").forEach(btn => {
      btn.addEventListener("click", async () => {
        bms.splice(Number(btn.dataset.bmDel), 1);
        activeRecord.bookmarks = bms;
        await dbPutBook(activeRecord);
        renderDrawerContent();
      });
    });
  }
}

/* ================= BOOKMARKS & TEXT SELECTION ================= */
async function addBookmark(customSnippet) {
  if (!activeRecord) return;
  const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const ratio = Math.min(1, Math.max(0, window.scrollY / docH));
  let snippet = customSnippet;
  if (!snippet && activeViewMode === "liquid") {
    for (const p of readerWrap.querySelectorAll("p")) {
      const r = p.getBoundingClientRect();
      if (r.bottom > 80 && r.top < window.innerHeight * 0.55) {
        snippet = p.textContent.trim().slice(0, 140);
        break;
      }
    }
  }
  snippet = snippet || t("pageShort", currentPage);
  activeRecord.bookmarks = activeRecord.bookmarks || [];
  activeRecord.bookmarks.unshift({ page: currentPage, chapter: currentChapterTitle, scrollRatio: ratio, snippet });
  await dbPutBook(activeRecord);
  showToast(t("bookmarkSaved", currentPage));
}

document.getElementById("btn-bookmark").addEventListener("click", () => addBookmark());

let selTimer = null;
document.addEventListener("selectionchange", () => {
  clearTimeout(selTimer);
  selTimer = setTimeout(() => {
    const sel = window.getSelection();
    const txt = sel ? sel.toString().trim() : "";
    if (document.body.dataset.view === "reader" && txt.length >= 3 && readerWrap.contains(sel.anchorNode)) {
      selectionBar.classList.add("show");
    } else {
      selectionBar.classList.remove("show");
    }
  }, 160);
});

document.getElementById("sel-copy").addEventListener("click", async () => {
  const txt = window.getSelection().toString().trim();
  if (!txt || !activeRecord) return;
  const citation = `«${txt}» — ${activeRecord.title}, ${t("pageShort", currentPage)}`;
  try { await navigator.clipboard.writeText(citation); } catch {}
  window.getSelection().removeAllRanges();
  selectionBar.classList.remove("show");
  showToast(t("quoteCopied"));
});

document.getElementById("sel-bookmark").addEventListener("click", () => {
  const txt = window.getSelection().toString().trim();
  if (!txt) return;
  addBookmark(txt.slice(0, 160));
  window.getSelection().removeAllRanges();
  selectionBar.classList.remove("show");
});

document.getElementById("sel-highlight").addEventListener("click", async () => {
  const sel = window.getSelection();
  const txt = sel ? sel.toString().trim() : "";
  if (!txt || !sel.rangeCount || !activeRecord) return;
  const range = sel.getRangeAt(0);
  const p = range.commonAncestorContainer.nodeType === 1
    ? range.commonAncestorContainer.closest("[data-block-idx]")
    : range.commonAncestorContainer.parentElement?.closest("[data-block-idx]");
  if (!p) return;
  try {
    const mark = document.createElement("mark");
    mark.className = "user-hl";
    range.surroundContents(mark);
    activeRecord.highlights = activeRecord.highlights || [];
    activeRecord.highlights.push({ blockIdx: Number(p.dataset.blockIdx), text: txt });
    await dbPutBook(activeRecord);
    showToast(t("highlighted"));
  } catch {
    showToast(t("sameParaOnly"));
  }
  sel.removeAllRanges();
  selectionBar.classList.remove("show");
});

function restoreHighlights() {
  const hls = (activeRecord && activeRecord.highlights) || [];
  hls.forEach(hl => {
    const el = readerWrap.querySelector(`[data-block-idx="${hl.blockIdx}"]`);
    if (!el || !hl.text) return;
    const esc = hl.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    el.innerHTML = el.innerHTML.replace(new RegExp(esc), `<mark class="user-hl">$&</mark>`);
  });
}

/* ================= SEARCH ================= */
document.getElementById("btn-search").addEventListener("click", () => {
  searchBar.classList.toggle("open");
  if (searchBar.classList.contains("open")) searchInput.focus();
  else clearSearchMarks();
});

function closeSearch() {
  searchBar.classList.remove("open");
  clearSearchMarks();
  searchInput.value = "";
  searchCount.textContent = "0 / 0";
}

document.getElementById("btn-search-close").addEventListener("click", closeSearch);

function clearSearchMarks() {
  readerWrap.querySelectorAll("mark.search-hit").forEach(m => {
    const parent = m.parentNode;
    parent.replaceChild(document.createTextNode(m.textContent), m);
    parent.normalize();
  });
  searchHits = [];
  searchIndex = -1;
}

let searchDebounce = null;
searchInput.addEventListener("input", () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(() => runSearch(searchInput.value.trim()), 220);
});

function runSearch(query) {
  clearSearchMarks();
  if (query.length < 2) { searchCount.textContent = "0 / 0"; return; }
  const qLower = query.toLowerCase();
  const walker = document.createTreeWalker(readerWrap, NodeFilter.SHOW_TEXT, null);
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement && node.parentElement.closest(".fn-ref")) continue;
    if (node.nodeValue.toLowerCase().includes(qLower)) textNodes.push(node);
  }
  textNodes.forEach(tn => {
    const val = tn.nodeValue;
    const lower = val.toLowerCase();
    let start = 0, idx;
    const frag = document.createDocumentFragment();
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
  else searchCount.textContent = "0 / 0";
}

function focusSearchHit(idx) {
  if (!searchHits.length) return;
  searchHits.forEach(m => m.classList.remove("current"));
  searchIndex = (idx + searchHits.length) % searchHits.length;
  const target = searchHits[searchIndex];
  target.classList.add("current");
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  searchCount.textContent = `${searchIndex + 1} / ${searchHits.length}`;
}

document.getElementById("btn-search-next").addEventListener("click", () => focusSearchHit(searchIndex + 1));
document.getElementById("btn-search-prev").addEventListener("click", () => focusSearchHit(searchIndex - 1));

/* ================= SETTINGS CONTROLS ================= */
document.getElementById("btn-settings").addEventListener("click", openSettings);
document.getElementById("btn-lib-settings").addEventListener("click", openSettings);

document.getElementById("btn-lang-toggle").addEventListener("click", () => {
  const order = ["es", "id", "en"];
  prefs.lang = order[(order.indexOf(prefs.lang) + 1) % order.length];
  applyPrefs();
  savePrefs();
});

document.querySelectorAll("#lang-seg button").forEach(btn => {
  btn.addEventListener("click", () => { prefs.lang = btn.dataset.lang; applyPrefs(); savePrefs(); });
});

document.querySelectorAll("#theme-grid .theme-swatch").forEach(btn => {
  btn.addEventListener("click", () => { prefs.theme = btn.dataset.theme; applyPrefs(); savePrefs(); });
});

document.getElementById("range-contrast").addEventListener("input", e => { prefs.contrast = Number(e.target.value); applyPrefs(); savePrefs(); });
document.getElementById("range-black-lift").addEventListener("input", e => { prefs.blackLift = Number(e.target.value); applyPrefs(); savePrefs(); });
document.getElementById("range-ls").addEventListener("input", e => { prefs.letterSpacing = Number(e.target.value); applyPrefs(); savePrefs(); });
document.getElementById("chk-focus").addEventListener("change", e => { prefs.focusMode = e.target.checked; applyPrefs(); savePrefs(); });
document.getElementById("btn-focus-quick").addEventListener("click", () => {
  prefs.focusMode = !prefs.focusMode;
  applyPrefs();
  savePrefs();
  showToast(prefs.focusMode ? t("focusOn") : t("focusOff"));
});
document.getElementById("range-dimmer").addEventListener("input", e => { prefs.dimmer = Number(e.target.value); applyPrefs(); savePrefs(); });
document.getElementById("range-size").addEventListener("input", e => { prefs.fontSize = Number(e.target.value); applyPrefs(); savePrefs(); });
document.getElementById("btn-font-dec").addEventListener("click", () => { prefs.fontSize = Math.max(14, prefs.fontSize - 1); applyPrefs(); savePrefs(); });
document.getElementById("btn-font-inc").addEventListener("click", () => { prefs.fontSize = Math.min(30, prefs.fontSize + 1); applyPrefs(); savePrefs(); });

document.querySelectorAll("#weight-seg button").forEach(b => b.addEventListener("click", () => { prefs.strokeWeight = Number(b.dataset.weight); applyPrefs(); savePrefs(); }));
document.querySelectorAll("#font-seg button").forEach(b => b.addEventListener("click", () => { prefs.fontFamily = b.dataset.font; applyPrefs(); savePrefs(); }));
document.getElementById("range-lh").addEventListener("input", e => { prefs.lineHeight = Number(e.target.value); applyPrefs(); savePrefs(); });
document.querySelectorAll("#margin-seg button").forEach(b => b.addEventListener("click", () => { prefs.margin = Number(b.dataset.margin); applyPrefs(); savePrefs(); }));
document.querySelectorAll("#align-seg button").forEach(b => b.addEventListener("click", () => { prefs.align = b.dataset.align; applyPrefs(); savePrefs(); }));

document.getElementById("chk-rest20").addEventListener("change", e => { prefs.rest20 = e.target.checked; applyPrefs(); savePrefs(); });
document.getElementById("chk-pill").addEventListener("change", e => { prefs.showPill = e.target.checked; applyPrefs(); savePrefs(); });
document.getElementById("chk-progress").addEventListener("change", e => { prefs.showProgress = e.target.checked; applyPrefs(); savePrefs(); });
document.getElementById("chk-wakelock").addEventListener("change", e => {
  prefs.wakeLock = e.target.checked;
  applyPrefs();
  savePrefs();
  if (prefs.wakeLock) showToast(t("wakeLockOn"));
});

/* ================= AUTO-SCROLL ================= */
function startAutoScroll() {
  if (autoScrollActive) return;
  autoScrollActive = true;
  autoScrollPill.classList.add("open");
  document.getElementById("btn-autoscroll").classList.add("active");
  setHudOpen(false);
  lastFrameTs = performance.now();
  let accum = 0;

  function tick(now) {
    if (!autoScrollActive) return;
    const dt = Math.min(64, now - lastFrameTs) / 1000;
    lastFrameTs = now;
    accum += autoScrollSpeed * 28 * dt;
    if (accum >= 1) {
      const px = Math.floor(accum);
      accum -= px;
      window.scrollBy(0, px);
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      stopAutoScroll();
      return;
    }
    autoScrollRaf = requestAnimationFrame(tick);
  }
  autoScrollRaf = requestAnimationFrame(tick);
}

function stopAutoScroll() {
  autoScrollActive = false;
  autoScrollPill.classList.remove("open");
  document.getElementById("btn-autoscroll").classList.remove("active");
  if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
}

document.getElementById("btn-autoscroll").addEventListener("click", () => autoScrollActive ? stopAutoScroll() : startAutoScroll());
document.getElementById("as-stop").addEventListener("click", stopAutoScroll);
document.getElementById("as-slower").addEventListener("click", () => {
  autoScrollSpeed = Math.max(0.3, Math.round((autoScrollSpeed - 0.2) * 10) / 10);
  asSpeedLabel.textContent = autoScrollSpeed.toFixed(1) + "×";
});
document.getElementById("as-faster").addEventListener("click", () => {
  autoScrollSpeed = Math.min(3.0, Math.round((autoScrollSpeed + 0.2) * 10) / 10);
  asSpeedLabel.textContent = autoScrollSpeed.toFixed(1) + "×";
});

/* ================= INTERACTIVE FOOTNOTES & IMAGE ZOOM ================= */
readerWrap.addEventListener("click", e => {
  const fnBtn = e.target.closest(".fn-ref");
  if (fnBtn && activeRecord) {
    e.stopPropagation();
    const id = fnBtn.dataset.fn;
    const text = (activeRecord.bookData.footnotes || {})[id] || "";
    modalCard.innerHTML = `
      <h4>${escapeHtml(t("footnoteLabel", id))}</h4>
      <p>${escapeHtml(text)}</p>
      <div class="dialog-actions">
        <button class="m3-text-btn" id="modal-close-btn">${escapeHtml(t("close"))}</button>
      </div>
    `;
    modalOverlay.classList.add("open");
    document.getElementById("modal-close-btn").addEventListener("click", () => modalOverlay.classList.remove("open"));
    return;
  }

  const img = e.target.closest("img[data-zoom]");
  if (img) {
    e.stopPropagation();
    const isDiagram = img.dataset.zoom === "diagram";
    let inverted = true;
    modalCard.innerHTML = `
      <img id="modal-zoom-img" src="${img.src}" alt="${escapeAttr(img.alt)}" style="${isDiagram ? 'filter:var(--diagram-filter);background:#000;' : ''}" />
      <p>${escapeHtml(img.alt)}</p>
      <div class="dialog-actions">
        ${isDiagram ? `<button class="m3-text-btn" id="modal-toggle-inv">${escapeHtml(t("viewOriginal"))}</button>` : ""}
        <button class="m3-text-btn" id="modal-close-btn">${escapeHtml(t("close"))}</button>
      </div>
    `;
    modalOverlay.classList.add("open");
    document.getElementById("modal-close-btn").addEventListener("click", () => modalOverlay.classList.remove("open"));
    const invBtn = document.getElementById("modal-toggle-inv");
    if (invBtn) {
      invBtn.addEventListener("click", () => {
        inverted = !inverted;
        const zImg = document.getElementById("modal-zoom-img");
        zImg.style.filter = inverted ? "var(--diagram-filter)" : "none";
        zImg.style.background = inverted ? "#000" : "#fff";
        invBtn.textContent = inverted ? t("viewOriginal") : t("adaptDark");
      });
    }
  }
});

modalOverlay.addEventListener("click", e => {
  if (e.target === modalOverlay) modalOverlay.classList.remove("open");
});

/* ================= M3 SNACKBAR ================= */
function showToast(msg, actionLabel, onAction) {
  toastMsg.textContent = msg;
  if (actionLabel && onAction) {
    toastAction.textContent = actionLabel;
    toastAction.style.display = "inline-block";
    toastAction.onclick = () => { onAction(); toastEl.classList.remove("show"); };
  } else {
    toastAction.style.display = "none";
  }
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), actionLabel ? 4200 : 2400);
}

/* ================= PWA INSTALL & SERVICE WORKER ================= */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  deferredInstallPrompt = e;
  document.getElementById("btn-install-pwa").classList.remove("hidden");
});

document.getElementById("btn-install-pwa").addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  document.getElementById("btn-install-pwa").classList.add("hidden");
});

/* ================= HELPERS & BOOT ================= */
function escapeHtml(s) {
  return String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}
function escapeAttr(s) {
  return escapeHtml(s).replace(/'/g, "&#39;");
}

async function boot() {
  applyPrefs();
  await seedStarterBookIfFirstRun();
  await refreshLibrary();
}

boot();
