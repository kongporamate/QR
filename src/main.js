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
    navCreate: 'Create',
    navScan: 'Scan',
    heroTitle: 'QR Code Studio',
    heroSub: 'Turn any URL into a refined, custom QR code.',
    lblUrl: 'Website URL',
    urlValid: 'Valid URL',
    urlInvalid: 'Invalid URL',
    urlInvalidHint: 'Please enter a valid URL starting with https:// or http://',
    invalidQrTitle: 'Enter a valid URL',
    tabStyle: 'Style & Color',
    tabDetails: 'Logo, Frame & Quality',
    lblFinish: 'Presets',
    lblColorMode: 'Fill',
    fillSolid: 'Solid',
    fillGradient: 'Gradient',
    lblColors: 'Colors',
    lblFg: 'Ink',
    lblFg2: 'End',
    lblBg: 'Surface',
    lblAngle: 'Direction',
    lblPattern: 'Dots',
    stSquare: 'Square',
    stRounded: 'Rounded',
    stDots: 'Dots',
    stClassy: 'Classy',
    stFluid: 'Fluid',
    lblEyes: 'Corners',
    lblEyeColor: 'Eye',
    lblLogo: 'Center Logo',
    btnAddLogo: 'Add Logo',
    btnChangeLogo: 'Change',
    lblLogoSize: 'Logo Size',
    lblCaption: 'Bottom Label (Optional)',
    captionNote: 'Included in PNG',
    lblMargin: 'Padding',
    lblEc: 'Correction',
    lblExportSize: 'PNG Size',
    btnPng: 'Download PNG',
    scanUpload: 'Upload Image',
    scanCamera: 'Camera',
    dropTitle: 'Drop an image or click to browse',
    dropSub: 'PNG, JPG, WebP · Paste with Ctrl+V',
    btnChooseImage: 'Choose Image',
    btnClear: 'Clear',
    camReady: 'Live Camera Scanner',
    camSub: 'Align any QR code inside the frame',
    btnStartCam: 'Start Camera',
    btnStopCam: 'Stop Camera',
    btnFlipCam: 'Flip Camera',
    lblDecoded: 'Decoded Result',
    resEmptyTitle: 'Waiting for a QR code',
    resEmptySub: 'Scanned links or content will appear here',
    btnCopy: 'Copy',
    btnOpen: 'Open',
    btnOpenLink: 'Open Link',
    btnCall: 'Call',
    btnCompose: 'Compose',
    lblRecent: 'Recent',
    statusReady: 'Ready',
  },
  th: {
    navCreate: 'สร้าง',
    navScan: 'สแกน',
    heroTitle: 'สตูดิโอ QR Code',
    heroSub: 'เปลี่ยนทุก URL ให้เป็น QR Code ที่ปรับแต่งได้ดั่งใจ',
    lblUrl: 'ลิงก์เว็บไซต์ (URL)',
    urlValid: 'URL ถูกต้อง',
    urlInvalid: 'URL ไม่ถูกต้อง',
    urlInvalidHint: 'กรุณากรอก URL ที่ขึ้นต้นด้วย https:// หรือ http://',
    invalidQrTitle: 'กรอก URL ให้ถูกต้อง',
    tabStyle: 'สไตล์และสี',
    tabDetails: 'โลโก้ กรอบ และความละเอียด',
    lblFinish: 'โทนสี',
    lblColorMode: 'รูปแบบสี',
    fillSolid: 'สีเดียว',
    fillGradient: 'ไล่เฉด',
    lblColors: 'สีโค้ด',
    lblFg: 'สีหลัก',
    lblFg2: 'สีปลาย',
    lblBg: 'พื้นหลัง',
    lblAngle: 'ทิศทาง',
    lblPattern: 'รูปแบบจุด',
    stSquare: 'เหลี่ยม',
    stRounded: 'มน',
    stDots: 'กลม',
    stClassy: 'คลาสสิก',
    stFluid: 'เชื่อมต่อ',
    lblEyes: 'มุม QR',
    lblEyeColor: 'สีมุม',
    lblLogo: 'โลโก้ตรงกลาง',
    btnAddLogo: 'เพิ่มโลโก้',
    btnChangeLogo: 'เปลี่ยน',
    lblLogoSize: 'ขนาดโลโก้',
    lblCaption: 'ข้อความด้านล่าง (ไม่บังคับ)',
    captionNote: 'รวมในไฟล์ PNG',
    lblMargin: 'ระยะขอบ',
    lblEc: 'ระดับแก้ไขข้อผิดพลาด',
    lblExportSize: 'ขนาด PNG',
    btnPng: 'ดาวน์โหลด PNG',
    scanUpload: 'อัปโหลดรูป',
    scanCamera: 'กล้อง',
    dropTitle: 'ลากรูปมาวาง หรือคลิกเพื่อเลือกไฟล์',
    dropSub: 'PNG, JPG, WebP · วางด้วย Ctrl+V',
    btnChooseImage: 'เลือกรูปภาพ',
    btnClear: 'ล้าง',
    camReady: 'สแกนผ่านกล้องสด',
    camSub: 'จัดตำแหน่ง QR Code ให้อยู่ในกรอบ',
    btnStartCam: 'เปิดกล้อง',
    btnStopCam: 'ปิดกล้อง',
    btnFlipCam: 'สลับกล้อง',
    lblDecoded: 'ผลลัพธ์การสแกน',
    resEmptyTitle: 'รอสแกน QR Code',
    resEmptySub: 'ลิงก์หรือข้อมูลที่สแกนจะแสดงที่นี่',
    btnCopy: 'คัดลอก',
    btnOpen: 'เปิด',
    btnOpenLink: 'เปิดลิงก์',
    btnCall: 'โทรออก',
    btnCompose: 'ส่งอีเมล',
    lblRecent: 'ล่าสุด',
    statusReady: 'พร้อม',
  },
};

const state = {
  lang: 'en',
  activeTab: 'create',
  custTab: 'style',
  urlInput: 'https://kong-qr.vercel.app',
  urlValid: true,
  normalizedUrl: 'https://kong-qr.vercel.app/',
  hostname: 'kong-qr.vercel.app',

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
  btnLang: document.getElementById('btn-lang'),
  tabCreate: document.getElementById('tab-create'),
  tabScan: document.getElementById('tab-scan'),
  panelCreate: document.getElementById('panel-create'),
  panelScan: document.getElementById('panel-scan'),

  urlInput: document.getElementById('qr-url-input'),
  urlStatusBadge: document.getElementById('url-status-badge'),
  urlErrorHint: document.getElementById('url-error-hint'),

  custTabs: document.querySelectorAll('[data-cust-tab]'),
  custPaneStyle: document.getElementById('cust-pane-style'),
  custPaneDetails: document.getElementById('cust-pane-details'),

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
  dom.urlStatusBadge.textContent = state.urlValid ? t('urlValid') : t('urlInvalid');
  dom.btnAddLogo.textContent = state.logoDataUrl ? t('btnChangeLogo') : t('btnAddLogo');
  dom.btnToggleCamera.textContent = state.cameraActive ? t('btnStopCam') : t('btnStartCam');
  if (!state.currentScanResult) {
    dom.scanTypeTag.textContent = t('statusReady');
  }
}

let toastTimer = null;
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => dom.toast.classList.remove('is-visible'), 2100);
}

// ========================
// MAKER (URL ONLY)
// ========================
function syncColorControls() {
  const isGrad = state.fillMode === 'gradient';
  dom.wellGradWrap.classList.toggle('is-hidden', !isGrad);
  dom.rowGradAngle.classList.toggle('is-hidden', !isGrad);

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
  dom.qrPedestal.style.backgroundColor = state.bgColor;
}

function syncEcButtons(activeEc) {
  dom.ecBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.ec === activeEc);
  });
}

function renderQr() {
  syncColorControls();

  const check = validateUrl(state.urlInput);
  state.urlValid = check.valid;

  dom.urlInput.classList.toggle('is-invalid', !check.valid);
  dom.urlStatusBadge.classList.toggle('is-valid', check.valid);
  dom.urlStatusBadge.classList.toggle('is-invalid', !check.valid);
  dom.urlStatusBadge.textContent = check.valid ? t('urlValid') : t('urlInvalid');
  dom.urlErrorHint.classList.toggle('is-hidden', check.valid);
  dom.btnDownloadPng.disabled = !check.valid;

  if (!check.valid) {
    state.currentSvg = '';
    dom.qrStage.classList.add('is-hidden');
    dom.qrInvalidOverlay.classList.remove('is-hidden');
    dom.previewDomainTag.textContent = '—';
    dom.previewEcTag.textContent = `PNG ${state.pngSize}px`;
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
    dom.previewDomainTag.textContent = state.hostname;
    dom.previewEcTag.textContent = `PNG ${state.pngSize}px · EC ${ecLevel}`;
    syncEcButtons(ecLevel);
  } catch (err) {
    console.error('QR generation failed:', err);
    showToast(state.lang === 'th' ? 'URL ยาวเกินไปสำหรับ QR Code' : 'URL is too long for a QR code');
  }
}

function setActiveTab(tab) {
  state.activeTab = tab;
  const isCreate = tab === 'create';

  dom.tabCreate.classList.toggle('is-active', isCreate);
  dom.tabCreate.setAttribute('aria-selected', String(isCreate));
  dom.tabScan.classList.toggle('is-active', !isCreate);
  dom.tabScan.setAttribute('aria-selected', String(!isCreate));

  dom.panelCreate.classList.toggle('is-hidden', !isCreate);
  dom.panelScan.classList.toggle('is-hidden', isCreate);

  if (isCreate && state.cameraActive) stopCamera();
}

function setCustTab(tab) {
  state.custTab = tab;
  const isStyle = tab === 'style';
  dom.custTabs.forEach((btn) => {
    const active = btn.dataset.custTab === tab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  dom.custPaneStyle.classList.toggle('is-hidden', !isStyle);
  dom.custPaneDetails.classList.toggle('is-hidden', isStyle);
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
    showToast(state.lang === 'th' ? 'กรุณาเลือกไฟล์รูปภาพ' : 'Select a valid image file');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.logoDataUrl = String(reader.result);
    state.logoName = file.name;
    dom.logoThumb.src = state.logoDataUrl;
    dom.logoFilename.textContent = file.name;
    dom.logoChip.classList.remove('is-hidden');
    dom.rowLogoSize.classList.remove('is-hidden');
    dom.btnAddLogo.textContent = t('btnChangeLogo');
    renderQr();
    showToast(state.lang === 'th' ? 'เพิ่มโลโก้แล้ว' : 'Logo added');
  };
  reader.readAsDataURL(file);
}

function removeLogo() {
  state.logoDataUrl = null;
  state.logoName = '';
  dom.logoInput.value = '';
  dom.logoChip.classList.add('is-hidden');
  dom.rowLogoSize.classList.add('is-hidden');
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
    setScanFeedback('Requesting camera...');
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
    setScanFeedback('Scanning...');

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
        handleDecodedValue(decoded.data, 'Decoded from camera');
        showToast(state.lang === 'th' ? 'สแกนสำเร็จ' : 'QR decoded');
      }
    }
  }

  state.scanRafId = requestAnimationFrame(scanCameraLoop);
}

async function handleScanImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setScanFeedback('Select a valid image file', 'is-error');
    return;
  }
  setScanFeedback('Decoding...');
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
        state.lang === 'th' ? 'อ่าน QR Code สำเร็จ' : 'Decoded from image'
      );
      showToast(state.lang === 'th' ? 'สแกนสำเร็จ' : 'QR decoded');
    } else {
      setScanFeedback(
        state.lang === 'th' ? 'ไม่พบ QR Code ในรูปนี้' : 'No QR code found in image',
        'is-error'
      );
    }
  } catch (err) {
    console.error('Image decode error:', err);
    setScanFeedback(err.message || 'Could not decode image', 'is-error');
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

dom.tabCreate.addEventListener('click', () => setActiveTab('create'));
dom.tabScan.addEventListener('click', () => setActiveTab('scan'));

dom.custTabs.forEach((btn) => {
  btn.addEventListener('click', () => setCustTab(btn.dataset.custTab));
});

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
  renderQr();
});

dom.captionInput.addEventListener('input', (e) => {
  state.caption = e.target.value;
  renderQr();
});

dom.rangeMargin.addEventListener('input', (e) => {
  state.margin = Number(e.target.value);
  dom.valMargin.textContent = String(state.margin);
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
    renderQr();
  });
});

dom.btnDownloadPng.addEventListener('click', async () => {
  if (!state.urlValid || !state.currentSvg) return;
  try {
    const safeHost = (state.hostname || 'kong-qr').replace(/[^a-z0-9.-]/gi, '-');
    const filename = `qr-${safeHost}-${state.pngSize}px.png`;
    await downloadPngFile(state.currentSvg, filename, state.pngSize, state.currentAspectRatio);
    showToast(state.lang === 'th' ? `บันทึก ${filename} แล้ว` : `Saved ${filename}`);
  } catch (err) {
    console.error('PNG export failed:', err);
    showToast('PNG export failed');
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
    showToast(state.lang === 'th' ? 'คัดลอกแล้ว' : 'Copied');
  } catch {
    showToast('Copy failed');
  }
});

dom.btnClearResult.addEventListener('click', () => {
  renderScanResult(null);
  state.lastDecodedRaw = '';
  setScanFeedback('');
});

dom.btnClearUpload.addEventListener('click', clearUploadedImage);

renderQr();
