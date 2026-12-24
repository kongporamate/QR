import {
  FINISHES,
  buildWifiPayload,
  buildEmailPayload,
  buildPhonePayload,
  buildContactPayload,
  generateQrSvg,
  downloadSvgFile,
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
    heroSub: 'Designed for clarity. Instant creation and scanning.',
    tplLink: 'URL',
    tplWifi: 'WiFi',
    tplEmail: 'Email',
    tplPhone: 'Phone',
    tplContact: 'Contact',
    lblDestination: 'Link or Text',
    lblSsid: 'Network Name',
    lblPassword: 'Password',
    btnShow: 'Show',
    btnHide: 'Hide',
    secOpen: 'Open',
    lblHidden: 'Hidden',
    lblEmailTo: 'To',
    lblSubject: 'Subject',
    lblMessage: 'Message',
    lblPhone: 'Phone Number',
    lblFullName: 'Full Name',
    lblCompany: 'Company',
    lblEmail: 'Email',
    lblFinish: 'Finish',
    lblFg: 'Ink',
    lblBg: 'Surface',
    lblStyle: 'Style',
    stSquare: 'Square',
    stRounded: 'Rounded',
    stDots: 'Dots',
    lblLogo: 'Logo',
    btnAddLogo: 'Add Logo',
    btnChangeLogo: 'Change',
    btnPng: 'Download PNG',
    btnSvg: 'SVG',
    scanUpload: 'Upload Image',
    scanCamera: 'Camera',
    dropTitle: 'Drop an image or click to browse',
    dropSub: 'PNG, JPG, WebP, SVG · Paste with Ctrl+V',
    btnChooseImage: 'Choose Image',
    btnClear: 'Clear',
    camReady: 'Live Camera Scanner',
    camSub: 'Align any QR code inside the frame',
    btnStartCam: 'Start Camera',
    btnStopCam: 'Stop Camera',
    btnFlipCam: 'Flip Camera',
    lblDecoded: 'Decoded Result',
    resEmptyTitle: 'Waiting for a QR code',
    resEmptySub: 'Links, Wi-Fi, contacts, and text appear here',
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
    heroSub: 'เรียบง่าย ชัดเจน สร้างและสแกนได้ทันที',
    tplLink: 'ลิงก์',
    tplWifi: 'WiFi',
    tplEmail: 'อีเมล',
    tplPhone: 'เบอร์โทร',
    tplContact: 'รายชื่อ',
    lblDestination: 'ลิงก์หรือข้อความ',
    lblSsid: 'ชื่อเครือข่าย (SSID)',
    lblPassword: 'รหัสผ่าน',
    btnShow: 'แสดง',
    btnHide: 'ซ่อน',
    secOpen: 'ไม่มีรหัส',
    lblHidden: 'เครือข่ายที่ซ่อน',
    lblEmailTo: 'ผู้รับ',
    lblSubject: 'หัวข้อ',
    lblMessage: 'ข้อความ',
    lblPhone: 'เบอร์โทรศัพท์',
    lblFullName: 'ชื่อ-นามสกุล',
    lblCompany: 'บริษัท',
    lblEmail: 'อีเมล',
    lblFinish: 'โทนสี',
    lblFg: 'สีโค้ด',
    lblBg: 'พื้นหลัง',
    lblStyle: 'รูปแบบ',
    stSquare: 'เหลี่ยม',
    stRounded: 'มน',
    stDots: 'จุด',
    lblLogo: 'โลโก้',
    btnAddLogo: 'เพิ่มโลโก้',
    btnChangeLogo: 'เปลี่ยน',
    btnPng: 'ดาวน์โหลด PNG',
    btnSvg: 'SVG',
    scanUpload: 'อัปโหลดรูป',
    scanCamera: 'กล้อง',
    dropTitle: 'ลากรูปมาวาง หรือคลิกเพื่อเลือกไฟล์',
    dropSub: 'PNG, JPG, WebP, SVG · วางด้วย Ctrl+V',
    btnChooseImage: 'เลือกรูปภาพ',
    btnClear: 'ล้าง',
    camReady: 'สแกนผ่านกล้องสด',
    camSub: 'จัดตำแหน่ง QR Code ให้อยู่ในกรอบ',
    btnStartCam: 'เปิดกล้อง',
    btnStopCam: 'ปิดกล้อง',
    btnFlipCam: 'สลับกล้อง',
    lblDecoded: 'ผลลัพธ์การสแกน',
    resEmptyTitle: 'รอสแกน QR Code',
    resEmptySub: 'ลิงก์ Wi-Fi รายชื่อ หรือข้อความจะแสดงที่นี่',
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
  template: 'link',
  text: 'https://kong-qr.vercel.app',
  wifi: { ssid: '', password: '', security: 'WPA', hidden: false },
  email: { to: '', subject: '', body: '' },
  phone: '',
  contact: { name: '', org: '', phone: '', email: '' },
  finish: 'porcelain',
  fgColor: FINISHES.porcelain.fg,
  bgColor: FINISHES.porcelain.bg,
  dotStyle: 'square',
  logoDataUrl: null,
  logoName: '',
  currentSvg: '',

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

  templateBtns: document.querySelectorAll('[data-template]'),
  forms: {
    link: document.getElementById('form-link'),
    wifi: document.getElementById('form-wifi'),
    email: document.getElementById('form-email'),
    phone: document.getElementById('form-phone'),
    contact: document.getElementById('form-contact'),
  },

  textInput: document.getElementById('qr-text-input'),
  wifiSsid: document.getElementById('wifi-ssid'),
  wifiPassword: document.getElementById('wifi-password'),
  wifiTogglePass: document.getElementById('wifi-toggle-pass'),
  wifiSecurityBtns: document.querySelectorAll('[data-security]'),
  wifiHidden: document.getElementById('wifi-hidden'),

  emailTo: document.getElementById('email-to'),
  emailSubject: document.getElementById('email-subject'),
  emailBody: document.getElementById('email-body'),

  phoneNumber: document.getElementById('phone-number'),

  contactName: document.getElementById('contact-name'),
  contactOrg: document.getElementById('contact-org'),
  contactPhone: document.getElementById('contact-phone'),
  contactEmail: document.getElementById('contact-email'),

  finishBtns: document.querySelectorAll('[data-finish]'),
  colorFg: document.getElementById('color-fg'),
  colorBg: document.getElementById('color-bg'),
  previewFg: document.getElementById('preview-fg'),
  previewBg: document.getElementById('preview-bg'),

  dotStyleBtns: document.querySelectorAll('[data-dot-style]'),

  logoInput: document.getElementById('logo-file-input'),
  btnAddLogo: document.getElementById('btn-add-logo'),
  logoChip: document.getElementById('logo-chip'),
  logoThumb: document.getElementById('logo-thumb'),
  logoFilename: document.getElementById('logo-filename'),
  btnRemoveLogo: document.getElementById('btn-remove-logo'),

  qrPedestal: document.querySelector('.qr-pedestal'),
  qrStage: document.getElementById('qr-preview-canvas'),
  previewTypeTag: document.getElementById('preview-type-tag'),
  previewEcTag: document.getElementById('preview-ec-tag'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnDownloadSvg: document.getElementById('btn-download-svg'),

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
  dom.btnAddLogo.textContent = state.logoDataUrl ? t('btnChangeLogo') : t('btnAddLogo');
  dom.btnToggleCamera.textContent = state.cameraActive ? t('btnStopCam') : t('btnStartCam');
  dom.wifiTogglePass.textContent =
    dom.wifiPassword.type === 'password' ? t('btnShow') : t('btnHide');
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
// MAKER
// ========================
function getActivePayload() {
  switch (state.template) {
    case 'wifi':
      return buildWifiPayload(state.wifi);
    case 'email':
      return buildEmailPayload(state.email);
    case 'phone':
      return buildPhonePayload(state.phone);
    case 'contact':
      return buildContactPayload(state.contact);
    case 'link':
    default:
      return state.text;
  }
}

function getTypeLabel() {
  switch (state.template) {
    case 'wifi':
      return 'Wi-Fi';
    case 'email':
      return 'Email';
    case 'phone':
      return 'Phone';
    case 'contact':
      return 'Contact';
    case 'link':
    default:
      return /^https?:\/\//i.test(state.text.trim()) ? 'URL' : 'Text';
  }
}

function syncColorInputs() {
  dom.colorFg.value = state.fgColor;
  dom.colorBg.value = state.bgColor;
  dom.previewFg.style.backgroundColor = state.fgColor;
  dom.previewBg.style.backgroundColor = state.bgColor;
  dom.qrPedestal.style.backgroundColor = state.bgColor;
}

function renderQr() {
  syncColorInputs();
  try {
    const { svg, ecLevel } = generateQrSvg({
      text: getActivePayload(),
      fgColor: state.fgColor,
      bgColor: state.bgColor,
      dotStyle: state.dotStyle,
      logoDataUrl: state.logoDataUrl,
    });
    state.currentSvg = svg;
    dom.qrStage.innerHTML = svg;
    dom.previewTypeTag.textContent = getTypeLabel();
    dom.previewEcTag.textContent = `1024px · Level ${ecLevel}`;
  } catch (err) {
    console.error('QR generation failed:', err);
    showToast('Content too long for QR code');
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

function setTemplate(tpl) {
  state.template = tpl;
  dom.templateBtns.forEach((btn) => {
    const active = btn.dataset.template === tpl;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  Object.entries(dom.forms).forEach(([key, el]) => {
    el.classList.toggle('is-hidden', key !== tpl);
  });
  renderQr();
}

function applyFinish(key) {
  const fin = FINISHES[key];
  if (!fin) return;
  state.finish = key;
  state.fgColor = fin.fg;
  state.bgColor = fin.bg;
  dom.finishBtns.forEach((btn) =>
    btn.classList.toggle('is-active', btn.dataset.finish === key)
  );
  renderQr();
}

function clearFinishHighlight() {
  state.finish = null;
  dom.finishBtns.forEach((btn) => btn.classList.remove('is-active'));
}

function setDotStyle(styleKey) {
  state.dotStyle = styleKey;
  dom.dotStyleBtns.forEach((btn) => {
    const active = btn.dataset.dotStyle === styleKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  renderQr();
}

function handleLogoUpload(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('Select a valid image file');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    state.logoDataUrl = String(reader.result);
    state.logoName = file.name;
    dom.logoThumb.src = state.logoDataUrl;
    dom.logoFilename.textContent = file.name;
    dom.logoChip.classList.remove('is-hidden');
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

dom.templateBtns.forEach((btn) => {
  btn.addEventListener('click', () => setTemplate(btn.dataset.template));
});

dom.textInput.addEventListener('input', (e) => {
  state.text = e.target.value;
  renderQr();
});

dom.wifiSsid.addEventListener('input', (e) => {
  state.wifi.ssid = e.target.value;
  renderQr();
});

dom.wifiPassword.addEventListener('input', (e) => {
  state.wifi.password = e.target.value;
  renderQr();
});

dom.wifiTogglePass.addEventListener('click', () => {
  const hidden = dom.wifiPassword.type === 'password';
  dom.wifiPassword.type = hidden ? 'text' : 'password';
  dom.wifiTogglePass.textContent = hidden ? t('btnHide') : t('btnShow');
});

dom.wifiSecurityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.wifi.security = btn.dataset.security;
    dom.wifiSecurityBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    dom.wifiPassword.disabled = state.wifi.security === 'nopass';
    dom.wifiPassword.placeholder =
      state.wifi.security === 'nopass' ? 'No password' : 'Password';
    renderQr();
  });
});

dom.wifiHidden.addEventListener('change', (e) => {
  state.wifi.hidden = e.target.checked;
  renderQr();
});

dom.emailTo.addEventListener('input', (e) => {
  state.email.to = e.target.value;
  renderQr();
});

dom.emailSubject.addEventListener('input', (e) => {
  state.email.subject = e.target.value;
  renderQr();
});

dom.emailBody.addEventListener('input', (e) => {
  state.email.body = e.target.value;
  renderQr();
});

dom.phoneNumber.addEventListener('input', (e) => {
  state.phone = e.target.value;
  renderQr();
});

dom.contactName.addEventListener('input', (e) => {
  state.contact.name = e.target.value;
  renderQr();
});

dom.contactOrg.addEventListener('input', (e) => {
  state.contact.org = e.target.value;
  renderQr();
});

dom.contactPhone.addEventListener('input', (e) => {
  state.contact.phone = e.target.value;
  renderQr();
});

dom.contactEmail.addEventListener('input', (e) => {
  state.contact.email = e.target.value;
  renderQr();
});

dom.finishBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyFinish(btn.dataset.finish));
});

dom.colorFg.addEventListener('input', (e) => {
  state.fgColor = e.target.value;
  clearFinishHighlight();
  renderQr();
});

dom.colorBg.addEventListener('input', (e) => {
  state.bgColor = e.target.value;
  clearFinishHighlight();
  renderQr();
});

dom.dotStyleBtns.forEach((btn) => {
  btn.addEventListener('click', () => setDotStyle(btn.dataset.dotStyle));
});

dom.btnAddLogo.addEventListener('click', () => dom.logoInput.click());
dom.logoInput.addEventListener('change', (e) => {
  if (e.target.files?.[0]) handleLogoUpload(e.target.files[0]);
});
dom.btnRemoveLogo.addEventListener('click', removeLogo);

dom.btnDownloadSvg.addEventListener('click', () => {
  if (!state.currentSvg) return;
  downloadSvgFile(state.currentSvg, 'kong-qr.svg');
  showToast(state.lang === 'th' ? 'บันทึก kong-qr.svg แล้ว' : 'Saved kong-qr.svg');
});

dom.btnDownloadPng.addEventListener('click', async () => {
  if (!state.currentSvg) return;
  try {
    await downloadPngFile(state.currentSvg, 'kong-qr.png', 1024);
    showToast(state.lang === 'th' ? 'บันทึก kong-qr.png แล้ว' : 'Saved kong-qr.png');
  } catch (err) {
    console.error('PNG export failed:', err);
    showToast('PNG export failed');
  }
});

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
