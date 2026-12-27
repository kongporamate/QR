import {
  FINISHES,
  validateUrl,
  generateQrSvg,
  downloadPngFile,
} from './qrRenderer.js';
import {
  decodeQrFromImageData,
  decodeQrFromImageFile,
  drawDetectionBox,
  parseDecodedPayload,
} from './qrScanner.js';

// ========================
// BILINGUAL COPY (EN / TH)
// ========================
const COPY = {
  en: {
    navCreate: 'Generate',
    navScan: 'Scan',
    heroTitle: 'QR Code Generator',
    heroSub: 'Enter a website URL to generate, customize, and export a high-resolution PNG QR code.',
    lblUrl: 'Website URL',
    urlInvalidHint: 'Please enter a valid URL beginning with https:// or http://',
    invalidQrTitle: 'Enter a valid URL to generate a QR code',

    secAppearance: 'Color & Style',
    secAppearanceDesc: 'Select a preset palette or specify custom foreground and background colors.',
    lblFinish: 'Color preset',
    finGraphite: 'Graphite',
    finMidnight: 'Midnight',
    finTitanium: 'Titanium',
    finBlue: 'Blue',
    finAurora: 'Aurora',
    finSunset: 'Sunset',
    lblColorMode: 'Fill type',
    fillSolid: 'Solid',
    fillGradient: 'Gradient',
    lblAngle: 'Gradient direction',
    lblFg: 'Foreground color',
    lblFg2: 'Secondary color',
    lblEyeColor: 'Corner marker color',
    lblBg: 'Background color',

    secShape: 'Pattern & Corners',
    secShapeDesc: 'Configure module geometry and finder corner markers.',
    lblPattern: 'Module pattern',
    lblEyes: 'Corner markers',
    stSquare: 'Square',
    stRounded: 'Rounded',
    stDots: 'Dots',
    stClassy: 'Classic',
    stFluid: 'Connected',
    stCircle: 'Circle',

    secDetails: 'Branding & Print Settings',
    secDetailsDesc: 'Embed a logo, add a label, and configure parameters for print or digital distribution.',
    lblLogo: 'Center logo',
    btnAddLogo: 'Upload logo',
    btnChangeLogo: 'Replace',
    lblLogoSize: 'Logo size',
    lblCaption: 'Bottom label',
    captionPlaceholder: 'Optional label',
    lblMargin: 'Quiet zone (margin)',
    lblEc: 'Error correction',
    ecNote: 'Higher levels improve scan reliability with logos or wear.',
    btnPng: 'Download PNG',

    scanTitle: 'QR Code Scanner',
    scanSub: 'Upload an image file, paste from clipboard, or scan directly using your camera.',
    scanUpload: 'Image File',
    scanCamera: 'Camera',
    dropTitle: 'Select or drag an image file here',
    dropSub: 'Supports PNG, JPG, WebP · Paste with Ctrl+V / Cmd+V',
    btnChooseImage: 'Select Image',
    btnClear: 'Clear',
    camReady: 'Camera Inactive',
    camSub: 'Position the QR code within the scanning frame.',
    btnStartCam: 'Start Camera',
    btnStopCam: 'Stop Camera',
    btnFlipCam: 'Switch Camera',
    lblDecoded: 'Decoded Data',
    resEmptyTitle: 'No data decoded',
    resEmptySub: 'Scanned URLs or text will be displayed here.',
    btnCopy: 'Copy',
    btnOpen: 'Open',
    btnOpenLink: 'Open URL',
    btnCall: 'Call',
    btnCompose: 'Send Email',
    lblRecent: 'Recent Scans',
    statusReady: 'Standby',
    footerNote: 'All processing is performed locally in your browser. No data is transmitted to external servers.',
  },
  th: {
    navCreate: 'สร้าง',
    navScan: 'สแกน',
    heroTitle: 'ระบบสร้าง QR Code',
    heroSub: 'ระบุ URL เว็บไซต์เพื่อสร้าง ปรับแต่ง และส่งออกไฟล์ QR Code ความละเอียดสูงในรูปแบบ PNG',
    lblUrl: 'URL เว็บไซต์',
    urlInvalidHint: 'กรุณาระบุ URL ที่ถูกต้องโดยขึ้นต้นด้วย https:// หรือ http://',
    invalidQrTitle: 'กรุณาระบุ URL ที่ถูกต้องเพื่อสร้าง QR Code',

    secAppearance: 'สีและโทนสี',
    secAppearanceDesc: 'เลือกชุดสีมาตรฐานหรือกำหนดสีโค้ดและพื้นหลังตามต้องการ',
    lblFinish: 'ชุดสีมาตรฐาน',
    finGraphite: 'กราไฟต์',
    finMidnight: 'มิดไนต์',
    finTitanium: 'ไทเทเนียม',
    finBlue: 'น้ำเงิน',
    finAurora: 'ออโรรา',
    finSunset: 'ซันเซ็ต',
    lblColorMode: 'รูปแบบการลงสี',
    fillSolid: 'สีเดียว',
    fillGradient: 'ไล่ระดับสี',
    lblAngle: 'ทิศทางการไล่ระดับสี',
    lblFg: 'สีโค้ดหลัก',
    lblFg2: 'สีไล่ระดับปลายทาง',
    lblEyeColor: 'สีกรอบมุม',
    lblBg: 'สีพื้นหลัง',

    secShape: 'รูปแบบจุดและมุม',
    secShapeDesc: 'กำหนดลักษณะของจุดข้อมูลและกรอบมุมสำหรับอ่านโค้ด',
    lblPattern: 'ลักษณะจุดข้อมูล',
    lblEyes: 'ลักษณะกรอบมุม',
    stSquare: 'สี่เหลี่ยม',
    stRounded: 'ขอบมน',
    stDots: 'วงกลม',
    stClassy: 'คลาสสิก',
    stFluid: 'เชื่อมต่อ',
    stCircle: 'วงกลม',

    secDetails: 'ตราสัญลักษณ์และการตั้งค่าส่งออก',
    secDetailsDesc: 'เพิ่มโลโก้ ข้อความกำกับ และปรับค่าความเหมาะสมสำหรับงานพิมพ์และสื่อดิจิทัล',
    lblLogo: 'โลโก้ตรงกลาง',
    btnAddLogo: 'อัปโหลดโลโก้',
    btnChangeLogo: 'เปลี่ยนไฟล์',
    lblLogoSize: 'ขนาดโลโก้',
    lblCaption: 'ข้อความกำกับด้านล่าง',
    captionPlaceholder: 'ระบุข้อความ (ไม่บังคับ)',
    lblMargin: 'ระยะขอบปลอดภัย (Quiet Zone)',
    lblEc: 'ระดับการแก้ไขข้อผิดพลาด',
    ecNote: 'ระดับที่สูงขึ้นช่วยให้อ่านโค้ดได้แม่นยำเมื่อมีโลโก้หรือรอยเสียหาย',
    btnPng: 'ดาวน์โหลดไฟล์ PNG',

    scanTitle: 'ระบบสแกน QR Code',
    scanSub: 'อัปโหลดไฟล์ภาพ วางภาพจากคลิปบอร์ด หรือสแกนโดยตรงผ่านกล้องอุปกรณ์',
    scanUpload: 'ไฟล์ภาพ',
    scanCamera: 'กล้อง',
    dropTitle: 'เลือกไฟล์ภาพหรือลากมาวางในพื้นที่นี้',
    dropSub: 'รองรับไฟล์ PNG, JPG, WebP · วางภาพด้วย Ctrl+V / Cmd+V',
    btnChooseImage: 'เลือกไฟล์ภาพ',
    btnClear: 'ล้างข้อมูล',
    camReady: 'กล้องยังไม่เปิดใช้งาน',
    camSub: 'จัดตำแหน่ง QR Code ให้อยู่ภายในกรอบสแกน',
    btnStartCam: 'เปิดกล้อง',
    btnStopCam: 'ปิดกล้อง',
    btnFlipCam: 'สลับกล้อง',
    lblDecoded: 'ข้อมูลที่ถอดรหัสได้',
    resEmptyTitle: 'ยังไม่มีข้อมูลจากการสแกน',
    resEmptySub: 'ลิงก์หรือข้อความที่อ่านได้จะแสดงในส่วนนี้',
    btnCopy: 'คัดลอก',
    btnOpen: 'เปิด',
    btnOpenLink: 'เปิดลิงก์',
    btnCall: 'โทรออก',
    btnCompose: 'ส่งอีเมล',
    lblRecent: 'ประวัติการสแกนล่าสุด',
    statusReady: 'พร้อมใช้งาน',
    footerNote: 'การประมวลผลทั้งหมดดำเนินการภายในเบราว์เซอร์ของคุณ ไม่มีการส่งข้อมูลไปยังเซิร์ฟเวอร์ภายนอก',
  },
};

const state = {
  lang: 'en',
  theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  activeTab: 'create',
  urlInput: 'https://qr.kongporamate.blog',
  urlValid: true,
  normalizedUrl: 'https://qr.kongporamate.blog/',
  hostname: 'qr.kongporamate.blog',

  finish: 'porcelain',
  fillMode: 'solid',
  fgColor: FINISHES.porcelain.fg,
  fgColor2: FINISHES.porcelain.fg2,
  gradientAngle: 45,
  bgColor: FINISHES.porcelain.bg,
  dotStyle: 'square',
  eyeStyle: 'square',
  eyeColor: FINISHES.porcelain.eyeColor,
  customEyeColor: false,

  logoDataUrl: null,
  logoName: '',
  logoScale: 0.22,
  caption: '',
  margin: 3,
  ecLevel: 'M',
  pngSize: 1024,

  currentSvg: '',
  currentAspectRatio: 1,

  scanMode: 'upload',
  cameraStream: null,
  cameraActive: false,
  facingMode: 'environment',
  scanRafId: null,
  lastCameraDecodeAt: 0,
  lastDecodedRaw: '',
  currentScanResult: null,
  scanHistory: [],
};

const dom = {
  globalNav: document.getElementById('global-nav'),
  btnLang: document.getElementById('btn-lang'),
  btnTheme: document.getElementById('btn-theme'),
  tabCreate: document.getElementById('tab-create'),
  tabScan: document.getElementById('tab-scan'),
  panelCreate: document.getElementById('panel-create'),
  panelScan: document.getElementById('panel-scan'),

  urlBar: document.getElementById('url-bar'),
  urlInput: document.getElementById('qr-url-input'),
  urlStatusBadge: document.getElementById('url-status-badge'),
  urlErrorHint: document.getElementById('url-error-hint'),

  finishBtns: document.querySelectorAll('[data-finish]'),
  fillModeBtns: document.querySelectorAll('[data-fill-mode]'),
  angleBtns: document.querySelectorAll('[data-angle]'),
  wellGradWrap: document.getElementById('well-grad-wrap'),
  rowGradAngle: document.getElementById('row-grad-angle'),

  colorFg: document.getElementById('color-fg'),
  colorFg2: document.getElementById('color-fg2'),
  colorBg: document.getElementById('color-bg'),
  colorEye: document.getElementById('color-eye'),
  previewFg: document.getElementById('preview-fg'),
  previewFg2: document.getElementById('preview-fg2'),
  previewBg: document.getElementById('preview-bg'),
  previewEye: document.getElementById('preview-eye'),
  hexFg: document.getElementById('hex-fg'),
  hexFg2: document.getElementById('hex-fg2'),
  hexBg: document.getElementById('hex-bg'),
  hexEye: document.getElementById('hex-eye'),

  dotStyleBtns: document.querySelectorAll('[data-dot-style]'),
  eyeStyleBtns: document.querySelectorAll('[data-eye-style]'),

  logoInput: document.getElementById('logo-file-input'),
  btnAddLogo: document.getElementById('btn-add-logo'),
  logoChip: document.getElementById('logo-chip'),
  logoThumb: document.getElementById('logo-thumb'),
  logoFilename: document.getElementById('logo-filename'),
  btnRemoveLogo: document.getElementById('btn-remove-logo'),
  rowLogoSize: document.getElementById('row-logo-size'),
  rangeLogoSize: document.getElementById('range-logo-size'),
  valLogoSize: document.getElementById('val-logo-size'),

  captionInput: document.getElementById('qr-caption-input'),
  rangeMargin: document.getElementById('range-margin'),
  valMargin: document.getElementById('val-margin'),
  ecBtns: document.querySelectorAll('[data-ec]'),
  pngSizeBtns: document.querySelectorAll('[data-png-size]'),

  qrPedestal: document.getElementById('qr-pedestal'),
  qrStage: document.getElementById('qr-preview-canvas'),
  qrInvalidOverlay: document.getElementById('qr-invalid-overlay'),
  previewDomainTag: document.getElementById('preview-domain-tag'),
  previewEcTag: document.getElementById('preview-ec-tag'),
  btnDownloadPng: document.getElementById('btn-download-png'),

  scanModeUpload: document.getElementById('scan-mode-upload'),
  scanModeCamera: document.getElementById('scan-mode-camera'),
  scannerUploadPane: document.getElementById('scanner-upload-pane'),
  scannerCameraPane: document.getElementById('scanner-camera-pane'),

  scanFileInput: document.getElementById('scan-file-input'),
  scanDropzone: document.getElementById('scan-dropzone'),
  uploadEmptyState: document.getElementById('upload-empty-state'),
  uploadPreviewCanvas: document.getElementById('upload-preview-canvas'),
  btnBrowseImage: document.getElementById('btn-browse-image'),
  btnClearUpload: document.getElementById('btn-clear-upload'),

  cameraVideo: document.getElementById('camera-video'),
  cameraOverlay: document.getElementById('camera-overlay'),
  cameraPlaceholder: document.getElementById('camera-placeholder'),
  cameraStatusText: document.getElementById('camera-status-text'),
  scanReticle: document.getElementById('scan-reticle'),
  btnToggleCamera: document.getElementById('btn-toggle-camera'),
  btnSwitchCamera: document.getElementById('btn-switch-camera'),

  scanFeedback: document.getElementById('scan-feedback'),

  resultEmpty: document.getElementById('result-empty'),
  resultContent: document.getElementById('result-content'),
  resultStructured: document.getElementById('result-structured'),
  scanTypeTag: document.getElementById('scan-type-tag'),
  btnCopyResult: document.getElementById('btn-copy-result'),
  btnOpenResult: document.getElementById('btn-open-result'),
  btnClearResult: document.getElementById('btn-clear-result'),
  scanHistoryWrap: document.getElementById('scan-history-wrap'),
  scanHistoryList: document.getElementById('scan-history-list'),

  toast: document.getElementById('toast'),
};

function t(key) {
  return COPY[state.lang][key] || COPY.en[key] || key;
}

// ========================
// THEME TOGGLE (Light default / Dark toggle)
// ========================
function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#000000' : '#ffffff');
  }
  dom.btnTheme.setAttribute(
    'aria-label',
    theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
  );
  try {
    localStorage.setItem('kqr-theme', theme);
  } catch {
    // Ignore storage restriction
  }
}

// ========================
// SLIDING SEGMENT INDICATORS
// ========================
const segmentControllers = [];

function setupSegmentedIndicator(container, itemSelector, indicatorClass) {
  if (!container) return;
  const indicator = document.createElement('span');
  indicator.className = indicatorClass;
  indicator.setAttribute('aria-hidden', 'true');
  container.prepend(indicator);

  function update(instant = false) {
    const active = container.querySelector(`${itemSelector}.is-active`);
    if (!active) {
      indicator.style.opacity = '0';
      return;
    }
    const width = active.offsetWidth;
    const left = active.offsetLeft - 3;
    if (width === 0) return;

    if (instant) indicator.style.transition = 'none';
    indicator.style.opacity = '1';
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${left}px)`;
    if (instant) {
      // Trigger reflow so subsequent transitions animate cleanly
      void indicator.offsetWidth;
      indicator.style.transition = '';
    }
  }

  segmentControllers.push(update);
  return update;
}

function initAllSegmentedIndicators() {
  setupSegmentedIndicator(document.querySelector('.nav-links'), '.nav-link', 'nav-indicator');
  document.querySelectorAll('.segmented').forEach((seg) => {
    setupSegmentedIndicator(seg, '.seg', 'seg-indicator');
  });
  refreshIndicators(true);
}

function refreshIndicators(instant = false) {
  requestAnimationFrame(() => {
    segmentControllers.forEach((fn) => fn(instant));
  });
}

// ========================
// SLIDER PROGRESS TRACK
// ========================
function updateSliderFill(input) {
  if (!input) return;
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const val = Number(input.value || 0);
  const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
  input.style.setProperty('--pct', `${pct}%`);
}

// ========================
// SCROLL & REVEAL POLISH
// ========================
function initScrollAndReveals() {
  const onScroll = () => {
    dom.globalNav.classList.toggle('is-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: '200px 0px 200px 0px' }
    );
    revealEls.forEach((el, idx) => {
      el.style.transitionDelay = `${Math.min(idx * 40, 140)}ms`;
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
}

// ========================
// LANGUAGE & TOAST
// ========================
function applyLanguage(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  dom.btnLang.textContent = lang === 'en' ? 'TH' : 'EN';
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (key && COPY[lang][key]) {
      el.textContent = COPY[lang][key];
    }
  });
  dom.captionInput.placeholder = t('captionPlaceholder');
  dom.btnAddLogo.textContent = state.logoDataUrl ? t('btnChangeLogo') : t('btnAddLogo');
  dom.btnToggleCamera.textContent = state.cameraActive ? t('btnStopCam') : t('btnStartCam');
  if (!state.currentScanResult) {
    dom.scanTypeTag.textContent = t('statusReady');
  }
  refreshIndicators(false);
}

let toastTimer = null;
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('is-visible'), 2200);
}

// ========================
// MAKER (URL ONLY)
// ========================
function syncColorControls() {
  const isGrad = state.fillMode === 'gradient';
  dom.wellGradWrap.classList.toggle('is-collapsed', !isGrad);
  dom.rowGradAngle.classList.toggle('is-collapsed', !isGrad);

  dom.fillModeBtns.forEach((btn) => {
    const active = btn.dataset.fillMode === state.fillMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  dom.colorFg.value = state.fgColor;
  dom.colorFg2.value = state.fgColor2;
  dom.colorBg.value = state.bgColor;
  dom.colorEye.value = state.eyeColor;

  dom.previewFg.style.backgroundColor = state.fgColor;
  dom.previewFg2.style.backgroundColor = state.fgColor2;
  dom.previewBg.style.backgroundColor = state.bgColor;
  dom.previewEye.style.backgroundColor = state.eyeColor;

  dom.hexFg.textContent = state.fgColor.toUpperCase();
  dom.hexFg2.textContent = state.fgColor2.toUpperCase();
  dom.hexBg.textContent = state.bgColor.toUpperCase();
  dom.hexEye.textContent = state.eyeColor.toUpperCase();

  dom.qrPedestal.style.backgroundColor = state.bgColor;
  refreshIndicators(false);
}

function syncEcButtons(activeEc) {
  dom.ecBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.ec === activeEc);
  });
  refreshIndicators(false);
}

let hasInitialRendered = false;
function pulseQrPreview() {
  if (!hasInitialRendered) {
    hasInitialRendered = true;
    return;
  }
  dom.qrStage.classList.remove('is-updating');
  void dom.qrStage.offsetWidth;
  dom.qrStage.classList.add('is-updating');
}

function renderQr() {
  syncColorControls();

  const check = validateUrl(state.urlInput);
  state.urlValid = check.valid;

  dom.urlBar.classList.toggle('is-invalid', !check.valid);
  dom.urlStatusBadge.classList.toggle('is-valid', check.valid);
  dom.urlStatusBadge.classList.toggle('is-invalid', !check.valid);
  dom.urlErrorHint.classList.toggle('is-shown', !check.valid);
  dom.btnDownloadPng.disabled = !check.valid;

  if (!check.valid) {
    state.currentSvg = '';
    dom.qrStage.classList.add('is-hidden');
    dom.qrInvalidOverlay.classList.remove('is-hidden');
    dom.previewDomainTag.textContent = '—';
    dom.previewEcTag.textContent = `${state.pngSize} × ${state.pngSize} px · PNG`;
    return;
  }

  state.normalizedUrl = check.normalized;
  state.hostname = check.hostname;
  dom.qrStage.classList.remove('is-hidden');
  dom.qrInvalidOverlay.classList.add('is-hidden');

  try {
    const { svg, ecLevel, width, height } = generateQrSvg({
      url: state.normalizedUrl,
      fillMode: state.fillMode,
      fgColor: state.fgColor,
      fgColor2: state.fgColor2,
      gradientAngle: state.gradientAngle,
      bgColor: state.bgColor,
      dotStyle: state.dotStyle,
      eyeStyle: state.eyeStyle,
      eyeColor: state.eyeColor,
      logoDataUrl: state.logoDataUrl,
      logoScale: state.logoScale,
      margin: state.margin,
      ecLevel: state.ecLevel,
      caption: state.caption,
    });

    state.currentSvg = svg;
    state.currentAspectRatio = height / width;
    dom.qrStage.innerHTML = svg;
    pulseQrPreview();

    const outH = Math.round(state.pngSize * state.currentAspectRatio);
    dom.previewDomainTag.textContent = state.hostname;
    dom.previewEcTag.textContent = `${state.pngSize} × ${outH} px · PNG · EC ${ecLevel}`;
    syncEcButtons(ecLevel);
  } catch (err) {
    console.error('QR generation failed:', err);
    showToast(
      state.lang === 'th'
        ? 'URL มีความยาวเกินกว่าความจุของ QR Code'
        : 'URL exceeds QR code capacity'
    );
  }
}

function setActiveTab(tab) {
  if (state.activeTab === tab) return;
  state.activeTab = tab;
  const isCreate = tab === 'create';

  dom.tabCreate.classList.toggle('is-active', isCreate);
  dom.tabCreate.setAttribute('aria-selected', String(isCreate));
  dom.tabScan.classList.toggle('is-active', !isCreate);
  dom.tabScan.setAttribute('aria-selected', String(!isCreate));

  dom.panelCreate.hidden = !isCreate;
  dom.panelScan.hidden = isCreate;

  const activePanel = isCreate ? dom.panelCreate : dom.panelScan;
  activePanel.classList.remove('is-entering');
  void activePanel.offsetWidth;
  activePanel.classList.add('is-entering');

  if (isCreate && state.cameraActive) stopCamera();
  refreshIndicators(false);
}

function applyFinish(key) {
  const fin = FINISHES[key];
  if (!fin) return;
  state.finish = key;
  state.fillMode = fin.fillMode;
  state.fgColor = fin.fg;
  state.fgColor2 = fin.fg2;
  state.bgColor = fin.bg;
  state.eyeColor = fin.eyeColor;
  state.customEyeColor = false;

  dom.finishBtns.forEach((btn) =>
    btn.classList.toggle('is-active', btn.dataset.finish === key)
  );
  renderQr();
}

function clearFinishHighlight() {
  state.finish = null;
  dom.finishBtns.forEach((btn) => btn.classList.remove('is-active'));
}

function handleLogoUpload(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast(
      state.lang === 'th'
        ? 'กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง'
        : 'Please select a valid image file'
    );
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.logoDataUrl = String(reader.result);
    state.logoName = file.name;
    dom.logoThumb.src = state.logoDataUrl;
    dom.logoFilename.textContent = file.name;
    dom.logoChip.classList.remove('is-hidden');
    dom.rowLogoSize.classList.remove('is-collapsed');
    dom.btnAddLogo.textContent = t('btnChangeLogo');
    renderQr();
    showToast(state.lang === 'th' ? 'อัปโหลดโลโก้เรียบร้อยแล้ว' : 'Logo uploaded');
  };
  reader.readAsDataURL(file);
}

function removeLogo() {
  state.logoDataUrl = null;
  state.logoName = '';
  dom.logoInput.value = '';
  dom.logoChip.classList.add('is-hidden');
  dom.rowLogoSize.classList.add('is-collapsed');
  dom.btnAddLogo.textContent = t('btnAddLogo');
  renderQr();
}

// ========================
// SCANNER
// ========================
const offscreenCanvas = document.createElement('canvas');
const offscreenCtx = offscreenCanvas.getContext('2d', { willReadFrequently: true });

function setScanFeedback(text, tone = '') {
  dom.scanFeedback.textContent = text;
  dom.scanFeedback.className = 'scan-feedback';
  if (tone) dom.scanFeedback.classList.add(tone);
}

function setScanMode(mode) {
  state.scanMode = mode;
  const isUpload = mode === 'upload';

  dom.scanModeUpload.classList.toggle('is-active', isUpload);
  dom.scanModeUpload.setAttribute('aria-selected', String(isUpload));
  dom.scanModeCamera.classList.toggle('is-active', !isUpload);
  dom.scanModeCamera.setAttribute('aria-selected', String(!isUpload));

  dom.scannerUploadPane.classList.toggle('is-hidden', !isUpload);
  dom.scannerCameraPane.classList.toggle('is-hidden', isUpload);

  if (isUpload && state.cameraActive) stopCamera();
  setScanFeedback('');
  refreshIndicators(false);
}

function buildIosGroup(rows) {
  const group = document.createElement('div');
  group.className = 'ios-group';
  rows.forEach(([label, val]) => {
    const row = document.createElement('div');
    row.className = 'ios-row';
    const k = document.createElement('span');
    k.className = 'ios-key';
    k.textContent = label;
    const v = document.createElement('span');
    v.className = 'ios-val';
    v.textContent = val;
    row.append(k, v);
    group.appendChild(row);
  });
  return group;
}

function renderScanResult(parsed) {
  state.currentScanResult = parsed;

  if (!parsed) {
    dom.resultEmpty.classList.remove('is-hidden');
    dom.resultContent.classList.add('is-hidden');
    dom.resultStructured.innerHTML = '';
    dom.scanTypeTag.textContent = t('statusReady');
    dom.scanTypeTag.classList.remove('is-active');
    dom.btnCopyResult.disabled = true;
    dom.btnClearResult.disabled = true;
    dom.btnOpenResult.classList.add('is-hidden');
    return;
  }

  dom.resultEmpty.classList.add('is-hidden');
  dom.resultContent.classList.remove('is-hidden');
  dom.scanTypeTag.textContent = parsed.kind;
  dom.scanTypeTag.classList.add('is-active');
  dom.btnCopyResult.disabled = false;
  dom.btnClearResult.disabled = false;
  dom.resultStructured.innerHTML = '';
  dom.btnOpenResult.classList.add('is-hidden');

  if (parsed.kind === 'WIFI' && parsed.wifi) {
    const rows = [
      ['Network', parsed.wifi.ssid || '—'],
      ['Security', parsed.wifi.security || 'None'],
      ['Password', parsed.wifi.password || '(None)'],
    ];
    if (parsed.wifi.hidden) rows.push(['Hidden', 'Yes']);
    dom.resultStructured.appendChild(buildIosGroup(rows));
  } else if (parsed.kind === 'CONTACT' && parsed.contact) {
    const rows = [];
    if (parsed.contact.name) rows.push(['Name', parsed.contact.name]);
    if (parsed.contact.org) rows.push(['Company', parsed.contact.org]);
    if (parsed.contact.phone) rows.push(['Phone', parsed.contact.phone]);
    if (parsed.contact.email) rows.push(['Email', parsed.contact.email]);
    dom.resultStructured.appendChild(buildIosGroup(rows.length ? rows : [['vCard', parsed.raw]]));
  } else if (parsed.kind === 'EMAIL' && parsed.email) {
    const rows = [['To', parsed.email.to || '—']];
    if (parsed.email.subject) rows.push(['Subject', parsed.email.subject]);
    if (parsed.email.body) rows.push(['Message', parsed.email.body]);
    dom.resultStructured.appendChild(buildIosGroup(rows));
    dom.btnOpenResult.href = parsed.href;
    dom.btnOpenResult.textContent = t('btnCompose');
    dom.btnOpenResult.classList.remove('is-hidden');
  } else if (parsed.kind === 'PHONE' && parsed.phone) {
    dom.resultStructured.appendChild(buildIosGroup([['Number', parsed.phone]]));
    dom.btnOpenResult.href = parsed.href;
    dom.btnOpenResult.textContent = t('btnCall');
    dom.btnOpenResult.classList.remove('is-hidden');
  } else if (parsed.kind === 'URL' && parsed.href) {
    const box = document.createElement('div');
    box.className = 'result-text-box';
    const link = document.createElement('a');
    link.href = parsed.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = parsed.raw;
    box.appendChild(link);
    dom.resultStructured.appendChild(box);
    dom.btnOpenResult.href = parsed.href;
    dom.btnOpenResult.textContent = t('btnOpenLink');
    dom.btnOpenResult.classList.remove('is-hidden');
  } else {
    const box = document.createElement('div');
    box.className = 'result-text-box';
    box.textContent = parsed.raw;
    dom.resultStructured.appendChild(box);
  }
}

function recordScanHistory(parsed) {
  if (!parsed || !parsed.raw) return;
  state.scanHistory = [
    parsed,
    ...state.scanHistory.filter((item) => item.raw !== parsed.raw),
  ].slice(0, 4);

  dom.scanHistoryWrap.classList.toggle('is-hidden', state.scanHistory.length === 0);
  dom.scanHistoryList.innerHTML = '';

  state.scanHistory.forEach((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'history-item';

    let summary = item.raw;
    if (item.kind === 'WIFI' && item.wifi?.ssid) summary = item.wifi.ssid;
    else if (item.kind === 'CONTACT' && item.contact?.name) summary = item.contact.name;
    else if (item.kind === 'EMAIL' && item.email?.to) summary = item.email.to;
    else if (item.kind === 'PHONE' && item.phone) summary = item.phone;

    const textSpan = document.createElement('span');
    textSpan.className = 'history-item-text';
    textSpan.textContent = summary;

    const tagSpan = document.createElement('span');
    tagSpan.className = 'history-item-tag';
    tagSpan.textContent = item.kind;

    btn.append(textSpan, tagSpan);
    btn.addEventListener('click', () => renderScanResult(item));
    dom.scanHistoryList.appendChild(btn);
  });
}

function handleDecodedValue(rawData, label) {
  const parsed = parseDecodedPayload(rawData);
  renderScanResult(parsed);
  recordScanHistory(parsed);
  setScanFeedback(label, 'is-success');
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    dom.cameraStatusText.textContent = 'Camera unavailable in this browser';
    setScanFeedback('Camera API unavailable', 'is-error');
    return;
  }
  try {
    setScanFeedback(state.lang === 'th' ? 'กำลังขอสิทธิ์กล้อง...' : 'Requesting camera...');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: { ideal: state.facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false,
    });
    state.cameraStream = stream;
    state.cameraActive = true;
    dom.cameraVideo.srcObject = stream;
    await dom.cameraVideo.play();

    dom.cameraVideo.classList.remove('is-hidden');
    dom.cameraOverlay.classList.remove('is-hidden');
    dom.scanReticle.classList.remove('is-hidden');
    dom.cameraPlaceholder.classList.add('is-hidden');
    dom.btnToggleCamera.textContent = t('btnStopCam');
    setScanFeedback(state.lang === 'th' ? 'กำลังสแกน...' : 'Scanning...');

    if (navigator.mediaDevices.enumerateDevices) {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      dom.btnSwitchCamera.classList.toggle('is-hidden', cams.length < 2);
    }

    scanCameraLoop();
  } catch (err) {
    console.error('Camera error:', err);
    dom.cameraStatusText.textContent = 'Camera permission denied or unavailable';
    setScanFeedback('Could not open camera', 'is-error');
    stopCamera();
  }
}

function stopCamera() {
  if (state.scanRafId) {
    cancelAnimationFrame(state.scanRafId);
    state.scanRafId = null;
  }
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((tr) => tr.stop());
    state.cameraStream = null;
  }
  state.cameraActive = false;
  dom.cameraVideo.srcObject = null;
  dom.cameraVideo.classList.add('is-hidden');
  dom.cameraOverlay.classList.add('is-hidden');
  dom.scanReticle.classList.add('is-hidden');
  dom.cameraPlaceholder.classList.remove('is-hidden');
  dom.btnToggleCamera.textContent = t('btnStartCam');
  dom.btnSwitchCamera.classList.add('is-hidden');
}

function scanCameraLoop() {
  if (!state.cameraActive) return;

  const video = dom.cameraVideo;
  if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
    offscreenCanvas.width = video.videoWidth;
    offscreenCanvas.height = video.videoHeight;
    offscreenCtx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const oCtx = dom.cameraOverlay.getContext('2d');
    if (dom.cameraOverlay.width !== video.videoWidth || dom.cameraOverlay.height !== video.videoHeight) {
      dom.cameraOverlay.width = video.videoWidth;
      dom.cameraOverlay.height = video.videoHeight;
    }
    oCtx.clearRect(0, 0, dom.cameraOverlay.width, dom.cameraOverlay.height);

    const frame = offscreenCtx.getImageData(0, 0, video.videoWidth, video.videoHeight);
    const decoded = decodeQrFromImageData(frame);

    if (decoded && decoded.data) {
      drawDetectionBox(oCtx, decoded.location);
      const now = Date.now();
      if (decoded.data !== state.lastDecodedRaw || now - state.lastCameraDecodeAt > 2500) {
        state.lastDecodedRaw = decoded.data;
        state.lastCameraDecodeAt = now;
        handleDecodedValue(
          decoded.data,
          state.lang === 'th' ? 'ถอดรหัสจากกล้องสำเร็จ' : 'Decoded via camera'
        );
        showToast(state.lang === 'th' ? 'ถอดรหัส QR Code สำเร็จ' : 'QR code decoded');
      }
    }
  }

  state.scanRafId = requestAnimationFrame(scanCameraLoop);
}

async function handleScanImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setScanFeedback(
      state.lang === 'th'
        ? 'กรุณาเลือกไฟล์รูปภาพที่ถูกต้อง'
        : 'Please select a valid image file',
      'is-error'
    );
    return;
  }
  setScanFeedback(state.lang === 'th' ? 'กำลังถอดรหัส...' : 'Decoding...');
  try {
    const { result, canvas } = await decodeQrFromImageFile(file);
    const preview = dom.uploadPreviewCanvas;
    preview.width = canvas.width;
    preview.height = canvas.height;
    const pCtx = preview.getContext('2d');
    pCtx.clearRect(0, 0, preview.width, preview.height);
    pCtx.drawImage(canvas, 0, 0);

    dom.uploadEmptyState.classList.add('is-hidden');
    preview.classList.remove('is-hidden');
    dom.btnClearUpload.classList.remove('is-hidden');

    if (result && result.data) {
      handleDecodedValue(
        result.data,
        state.lang === 'th' ? 'ถอดรหัสจากไฟล์ภาพสำเร็จ' : 'Decoded from image file'
      );
      showToast(state.lang === 'th' ? 'ถอดรหัส QR Code สำเร็จ' : 'QR code decoded');
    } else {
      setScanFeedback(
        state.lang === 'th' ? 'ไม่พบ QR Code ในไฟล์ภาพนี้' : 'No QR code detected in this image',
        'is-error'
      );
    }
  } catch (err) {
    console.error('Image decode error:', err);
    setScanFeedback(err.message || 'Unable to decode image file', 'is-error');
  }
}

function clearUploadedImage() {
  dom.scanFileInput.value = '';
  dom.uploadPreviewCanvas.classList.add('is-hidden');
  dom.uploadEmptyState.classList.remove('is-hidden');
  dom.btnClearUpload.classList.add('is-hidden');
  setScanFeedback('');
}

// ========================
// EVENTS
// ========================
dom.btnLang.addEventListener('click', () => {
  applyLanguage(state.lang === 'en' ? 'th' : 'en');
});

dom.btnTheme.addEventListener('click', () => {
  applyTheme(state.theme === 'dark' ? 'light' : 'dark');
});

dom.tabCreate.addEventListener('click', () => setActiveTab('create'));
dom.tabScan.addEventListener('click', () => setActiveTab('scan'));

dom.urlInput.addEventListener('input', (e) => {
  state.urlInput = e.target.value;
  renderQr();
});

dom.finishBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyFinish(btn.dataset.finish));
});

dom.fillModeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.fillMode = btn.dataset.fillMode;
    clearFinishHighlight();
    renderQr();
  });
});

dom.angleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.gradientAngle = Number(btn.dataset.angle);
    dom.angleBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    refreshIndicators(false);
    renderQr();
  });
});

dom.colorFg.addEventListener('input', (e) => {
  state.fgColor = e.target.value;
  if (!state.customEyeColor) state.eyeColor = e.target.value;
  clearFinishHighlight();
  renderQr();
});

dom.colorFg2.addEventListener('input', (e) => {
  state.fgColor2 = e.target.value;
  clearFinishHighlight();
  renderQr();
});

dom.colorBg.addEventListener('input', (e) => {
  state.bgColor = e.target.value;
  clearFinishHighlight();
  renderQr();
});

dom.colorEye.addEventListener('input', (e) => {
  state.eyeColor = e.target.value;
  state.customEyeColor = true;
  clearFinishHighlight();
  renderQr();
});

dom.dotStyleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.dotStyle = btn.dataset.dotStyle;
    dom.dotStyleBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderQr();
  });
});

dom.eyeStyleBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.eyeStyle = btn.dataset.eyeStyle;
    dom.eyeStyleBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderQr();
  });
});

dom.btnAddLogo.addEventListener('click', () => dom.logoInput.click());
dom.logoInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]);
});
dom.btnRemoveLogo.addEventListener('click', removeLogo);

dom.rangeLogoSize.addEventListener('input', (e) => {
  const pct = Number(e.target.value);
  state.logoScale = pct / 100;
  dom.valLogoSize.textContent = `${pct}%`;
  updateSliderFill(e.target);
  renderQr();
});

dom.captionInput.addEventListener('input', (e) => {
  state.caption = e.target.value;
  renderQr();
});

dom.rangeMargin.addEventListener('input', (e) => {
  state.margin = Number(e.target.value);
  dom.valMargin.textContent = String(state.margin);
  updateSliderFill(e.target);
  renderQr();
});

dom.ecBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.ecLevel = btn.dataset.ec;
    renderQr();
  });
});

dom.pngSizeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.pngSize = Number(btn.dataset.pngSize);
    dom.pngSizeBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    refreshIndicators(false);
    renderQr();
  });
});

dom.btnDownloadPng.addEventListener('click', async () => {
  if (!state.urlValid || !state.currentSvg) return;
  try {
    const safeHost = (state.hostname || 'kong-qr').replace(/[^a-z0-9.-]/gi, '-');
    const filename = `qr-${safeHost}-${state.pngSize}px.png`;
    await downloadPngFile(state.currentSvg, filename, state.pngSize, state.currentAspectRatio);
    showToast(
      state.lang === 'th'
        ? `ดาวน์โหลดไฟล์ ${filename} เรียบร้อยแล้ว`
        : `Downloaded ${filename}`
    );
  } catch (err) {
    console.error('PNG export failed:', err);
    showToast(state.lang === 'th' ? 'ไม่สามารถส่งออกไฟล์ PNG ได้' : 'PNG export failed');
  }
});

// Scanner events
dom.scanModeUpload.addEventListener('click', () => setScanMode('upload'));
dom.scanModeCamera.addEventListener('click', () => setScanMode('camera'));

dom.btnToggleCamera.addEventListener('click', () => {
  if (state.cameraActive) {
    stopCamera();
    setScanFeedback('');
  } else {
    startCamera();
  }
});

dom.btnSwitchCamera.addEventListener('click', async () => {
  state.facingMode = state.facingMode === 'environment' ? 'user' : 'environment';
  if (state.cameraActive) {
    stopCamera();
    await startCamera();
  }
});

dom.btnBrowseImage.addEventListener('click', () => dom.scanFileInput.click());
dom.scanDropzone.addEventListener('click', () => dom.scanFileInput.click());
dom.scanDropzone.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    dom.scanFileInput.click();
  }
});

dom.scanFileInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) handleScanImageFile(e.target.files[0]);
});

dom.scanDropzone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dom.scanDropzone.classList.add('is-dragover');
});

dom.scanDropzone.addEventListener('dragleave', () => {
  dom.scanDropzone.classList.remove('is-dragover');
});

dom.scanDropzone.addEventListener('drop', (e) => {
  e.preventDefault();
  dom.scanDropzone.classList.remove('is-dragover');
  const file = e.dataTransfer?.files?.[0];
  if (file) handleScanImageFile(file);
});

window.addEventListener('paste', (e) => {
  if (state.activeTab !== 'scan') return;
  const items = e.clipboardData?.items;
  if (!items) return;
  for (const item of items) {
    if (item.type.startsWith('image/')) {
      const file = item.getAsFile();
      if (file) {
        setScanMode('upload');
        handleScanImageFile(file);
        break;
      }
    }
  }
});

dom.btnCopyResult.addEventListener('click', async () => {
  if (!state.currentScanResult) return;
  const r = state.currentScanResult;
  const copyText =
    r.kind === 'WIFI' && r.wifi?.password
      ? r.wifi.password
      : r.kind === 'PHONE' && r.phone
        ? r.phone
        : r.kind === 'EMAIL' && r.email?.to
          ? r.email.to
          : r.raw;

  try {
    await navigator.clipboard.writeText(copyText);
    showToast(state.lang === 'th' ? 'คัดลอกข้อมูลเรียบร้อยแล้ว' : 'Copied to clipboard');
  } catch {
    showToast(state.lang === 'th' ? 'ไม่สามารถคัดลอกข้อมูลได้' : 'Unable to copy to clipboard');
  }
});

dom.btnClearResult.addEventListener('click', () => {
  renderScanResult(null);
  state.lastDecodedRaw = '';
  setScanFeedback('');
});

dom.btnClearUpload.addEventListener('click', clearUploadedImage);

window.addEventListener('resize', () => refreshIndicators(true));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => refreshIndicators(true));
}

// ========================
// INIT
// ========================
applyTheme(state.theme);
updateSliderFill(dom.rangeLogoSize);
updateSliderFill(dom.rangeMargin);
initScrollAndReveals();
initAllSegmentedIndicators();
renderQr();
