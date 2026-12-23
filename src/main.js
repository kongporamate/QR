import {
  COLOR_PRESETS,
  buildWifiPayload,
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
// APPLICATION STATE
// ========================
const state = {
  activeTab: 'create', // 'create' | 'scan'
  makerMode: 'link', // 'link' | 'wifi'
  text: 'https://kong-qr.app/',
  wifi: {
    ssid: '',
    password: '',
    security: 'WPA',
    hidden: false,
  },
  preset: 'sky',
  dotStyle: 'square',
  primaryColor: COLOR_PRESETS.sky.primary,
  gradientColor: COLOR_PRESETS.sky.gradient,
  backgroundColor: COLOR_PRESETS.sky.background,
  logoDataUrl: null,
  logoName: '',
  currentSvg: '',

  // Scanner state
  scanMode: 'camera', // 'camera' | 'upload'
  cameraStream: null,
  cameraActive: false,
  facingMode: 'environment',
  scanRafId: null,
  lastCameraDecodeAt: 0,
  lastDecodedRaw: '',
  currentScanResult: null,
  scanHistory: [],
};

// ========================
// DOM REFERENCES
// ========================
const dom = {
  // Top tabs
  tabCreate: document.getElementById('tab-create'),
  tabScan: document.getElementById('tab-scan'),
  panelCreate: document.getElementById('panel-create'),
  panelScan: document.getElementById('panel-scan'),

  // Maker mode
  modeLink: document.getElementById('mode-link'),
  modeWifi: document.getElementById('mode-wifi'),
  inputGroupLink: document.getElementById('input-group-link'),
  inputGroupWifi: document.getElementById('input-group-wifi'),

  // Maker inputs
  textInput: document.getElementById('qr-text-input'),
  wifiSsid: document.getElementById('wifi-ssid'),
  wifiPassword: document.getElementById('wifi-password'),
  wifiTogglePass: document.getElementById('wifi-toggle-pass'),
  wifiSecurityBtns: document.querySelectorAll('[data-security]'),
  wifiHidden: document.getElementById('wifi-hidden'),

  // Presets & Styles
  presetBtns: document.querySelectorAll('[data-preset]'),
  dotStyleBtns: document.querySelectorAll('[data-dot-style]'),

  // Custom colors
  colorPrimary: document.getElementById('color-primary'),
  colorGradient: document.getElementById('color-gradient'),
  colorBackground: document.getElementById('color-background'),
  swatchPrimary: document.getElementById('swatch-primary'),
  swatchGradient: document.getElementById('swatch-gradient'),
  swatchBackground: document.getElementById('swatch-background'),

  // Logo
  logoInput: document.getElementById('logo-file-input'),
  btnAddLogo: document.getElementById('btn-add-logo'),
  logoBadge: document.getElementById('logo-badge'),
  logoThumb: document.getElementById('logo-thumb'),
  logoName: document.getElementById('logo-name'),
  btnRemoveLogo: document.getElementById('btn-remove-logo'),

  // Preview & Export
  qrStage: document.getElementById('qr-preview-canvas'),
  previewTypeTag: document.getElementById('preview-type-tag'),
  btnDownloadPng: document.getElementById('btn-download-png'),
  btnDownloadSvg: document.getElementById('btn-download-svg'),

  // Scanner mode
  scanModeCamera: document.getElementById('scan-mode-camera'),
  scanModeUpload: document.getElementById('scan-mode-upload'),
  scannerCameraPane: document.getElementById('scanner-camera-pane'),
  scannerUploadPane: document.getElementById('scanner-upload-pane'),

  // Camera
  cameraVideo: document.getElementById('camera-video'),
  cameraOverlay: document.getElementById('camera-overlay'),
  cameraPlaceholder: document.getElementById('camera-placeholder'),
  cameraStatusText: document.getElementById('camera-status-text'),
  scanReticle: document.getElementById('scan-reticle'),
  btnToggleCamera: document.getElementById('btn-toggle-camera'),
  btnSwitchCamera: document.getElementById('btn-switch-camera'),

  // Upload
  scanFileInput: document.getElementById('scan-file-input'),
  scanDropzone: document.getElementById('scan-dropzone'),
  uploadEmptyState: document.getElementById('upload-empty-state'),
  uploadPreviewCanvas: document.getElementById('upload-preview-canvas'),
  btnBrowseImage: document.getElementById('btn-browse-image'),
  btnClearUpload: document.getElementById('btn-clear-upload'),
  scanFeedback: document.getElementById('scan-feedback'),

  // Result
  resultEmpty: document.getElementById('result-empty'),
  resultContent: document.getElementById('result-content'),
  resultStructured: document.getElementById('result-structured'),
  scanTypeTag: document.getElementById('scan-type-tag'),
  btnCopyResult: document.getElementById('btn-copy-result'),
  btnOpenResult: document.getElementById('btn-open-result'),
  btnClearResult: document.getElementById('btn-clear-result'),
  scanHistoryWrap: document.getElementById('scan-history-wrap'),
  scanHistoryList: document.getElementById('scan-history-list'),

  // Toast
  toast: document.getElementById('toast'),
};

// ========================
// TOAST HELPER
// ========================
let toastTimer = null;
function showToast(message) {
  dom.toast.textContent = message;
  dom.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, 2200);
}

// ========================
// MAKER LOGIC
// ========================
function getActivePayload() {
  if (state.makerMode === 'wifi') {
    return buildWifiPayload(state.wifi);
  }
  return state.text;
}

function getPreviewBadgeText() {
  if (state.makerMode === 'wifi') return 'WIFI';
  const trimmed = state.text.trim();
  if (/^https?:\/\//i.test(trimmed)) return 'LINK';
  return 'TEXT';
}

function syncAmbientColors() {
  document.documentElement.style.setProperty('--qr-primary', state.primaryColor);
  document.documentElement.style.setProperty('--qr-gradient', state.gradientColor);
  dom.qrStage.style.backgroundColor = state.backgroundColor;

  dom.colorPrimary.value = state.primaryColor;
  dom.colorGradient.value = state.gradientColor;
  dom.colorBackground.value = state.backgroundColor;

  dom.swatchPrimary.style.backgroundColor = state.primaryColor;
  dom.swatchGradient.style.backgroundColor = state.gradientColor;
  dom.swatchBackground.style.backgroundColor = state.backgroundColor;
}

function renderQr() {
  syncAmbientColors();
  const payload = getActivePayload();

  try {
    const svg = generateQrSvg({
      text: payload,
      primaryColor: state.primaryColor,
      gradientColor: state.gradientColor,
      backgroundColor: state.backgroundColor,
      dotStyle: state.dotStyle,
      logoDataUrl: state.logoDataUrl,
    });
    state.currentSvg = svg;
    dom.qrStage.innerHTML = svg;
    dom.previewTypeTag.textContent = getPreviewBadgeText();
  } catch (err) {
    console.error('QR generation failed:', err);
    showToast('Content is too long for a QR code');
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

  if (isCreate && state.cameraActive) {
    stopCamera();
  }
}

function setMakerMode(mode) {
  state.makerMode = mode;
  const isLink = mode === 'link';

  dom.modeLink.classList.toggle('is-active', isLink);
  dom.modeLink.setAttribute('aria-selected', String(isLink));
  dom.modeWifi.classList.toggle('is-active', !isLink);
  dom.modeWifi.setAttribute('aria-selected', String(!isLink));

  dom.inputGroupLink.classList.toggle('is-hidden', !isLink);
  dom.inputGroupWifi.classList.toggle('is-hidden', isLink);

  renderQr();
}

function applyPreset(presetKey) {
  const preset = COLOR_PRESETS[presetKey];
  if (!preset) return;

  state.preset = presetKey;
  state.primaryColor = preset.primary;
  state.gradientColor = preset.gradient;
  state.backgroundColor = preset.background;

  dom.presetBtns.forEach((btn) => {
    const active = btn.dataset.preset === presetKey;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  renderQr();
}

function clearPresetHighlight() {
  state.preset = null;
  dom.presetBtns.forEach((btn) => {
    btn.classList.remove('is-active');
    btn.setAttribute('aria-pressed', 'false');
  });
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
    showToast('Please select a valid image file');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    state.logoDataUrl = String(reader.result);
    state.logoName = file.name;
    dom.logoThumb.src = state.logoDataUrl;
    dom.logoName.textContent = file.name;
    dom.logoBadge.classList.remove('is-hidden');
    dom.btnAddLogo.textContent = 'Change Logo';
    renderQr();
    showToast('Logo added to QR code');
  };
  reader.readAsDataURL(file);
}

function removeLogo() {
  state.logoDataUrl = null;
  state.logoName = '';
  dom.logoInput.value = '';
  dom.logoBadge.classList.add('is-hidden');
  dom.btnAddLogo.textContent = 'Add Logo';
  renderQr();
}

// ========================
// SCANNER LOGIC
// ========================
const offscreenScanCanvas = document.createElement('canvas');
const offscreenScanCtx = offscreenScanCanvas.getContext('2d', { willReadFrequently: true });

function setScanFeedback(text, tone = '') {
  dom.scanFeedback.textContent = text;
  dom.scanFeedback.className = 'scan-feedback';
  if (tone) dom.scanFeedback.classList.add(tone);
}

function setScanMode(mode) {
  state.scanMode = mode;
  const isCamera = mode === 'camera';

  dom.scanModeCamera.classList.toggle('is-active', isCamera);
  dom.scanModeCamera.setAttribute('aria-selected', String(isCamera));
  dom.scanModeUpload.classList.toggle('is-active', !isCamera);
  dom.scanModeUpload.setAttribute('aria-selected', String(!isCamera));

  dom.scannerCameraPane.classList.toggle('is-hidden', !isCamera);
  dom.scannerUploadPane.classList.toggle('is-hidden', isCamera);

  if (!isCamera && state.cameraActive) {
    stopCamera();
  }
  setScanFeedback('');
}

function renderScanResult(parsed) {
  state.currentScanResult = parsed;

  if (!parsed) {
    dom.resultEmpty.classList.remove('is-hidden');
    dom.resultContent.classList.add('is-hidden');
    dom.resultStructured.innerHTML = '';
    dom.scanTypeTag.textContent = 'READY';
    dom.btnCopyResult.disabled = true;
    dom.btnClearResult.disabled = true;
    dom.btnOpenResult.classList.add('is-hidden');
    return;
  }

  dom.resultEmpty.classList.add('is-hidden');
  dom.resultContent.classList.remove('is-hidden');
  dom.scanTypeTag.textContent = parsed.kind;
  dom.btnCopyResult.disabled = false;
  dom.btnClearResult.disabled = false;

  dom.resultStructured.innerHTML = '';

  const badge = document.createElement('span');
  badge.className = 'result-kind-badge';
  badge.textContent = parsed.kind === 'LINK' ? 'URL Detected' : parsed.kind === 'WIFI' ? 'WiFi Credentials' : 'Decoded Text';
  dom.resultStructured.appendChild(badge);

  if (parsed.kind === 'WIFI' && parsed.wifi) {
    dom.btnOpenResult.classList.add('is-hidden');
    const list = document.createElement('div');
    list.className = 'wifi-result-list';

    const rows = [
      ['Network', parsed.wifi.ssid || '—'],
      ['Security', parsed.wifi.security || 'None'],
      ['Password', parsed.wifi.password || '(No password)'],
    ];
    if (parsed.wifi.hidden) {
      rows.push(['Visibility', 'Hidden']);
    }

    rows.forEach(([label, val]) => {
      const row = document.createElement('div');
      row.className = 'wifi-result-row';

      const keyEl = document.createElement('span');
      keyEl.className = 'wifi-result-key';
      keyEl.textContent = label;

      const valEl = document.createElement('span');
      valEl.className = 'wifi-result-val';
      valEl.textContent = val;

      row.append(keyEl, valEl);
      list.appendChild(row);
    });

    dom.resultStructured.appendChild(list);
  } else if (parsed.kind === 'LINK' && parsed.href) {
    const box = document.createElement('div');
    box.className = 'result-value-box';
    const link = document.createElement('a');
    link.href = parsed.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = parsed.raw;
    box.appendChild(link);
    dom.resultStructured.appendChild(box);

    dom.btnOpenResult.href = parsed.href;
    dom.btnOpenResult.classList.remove('is-hidden');
  } else {
    dom.btnOpenResult.classList.add('is-hidden');
    const box = document.createElement('div');
    box.className = 'result-value-box';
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

    const textSpan = document.createElement('span');
    textSpan.className = 'history-item-text';
    textSpan.textContent = item.kind === 'WIFI' && item.wifi?.ssid ? `WiFi: ${item.wifi.ssid}` : item.raw;

    const tagSpan = document.createElement('span');
    tagSpan.className = 'history-item-tag';
    tagSpan.textContent = item.kind;

    btn.append(textSpan, tagSpan);
    btn.addEventListener('click', () => {
      renderScanResult(item);
      showToast('Loaded from scan history');
    });

    dom.scanHistoryList.appendChild(btn);
  });
}

function handleDecodedValue(rawData, sourceLabel = 'QR code decoded') {
  const parsed = parseDecodedPayload(rawData);
  renderScanResult(parsed);
  recordScanHistory(parsed);
  setScanFeedback(sourceLabel, 'is-success');
}

async function startCamera() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    dom.cameraStatusText.textContent =
      'Camera access is unavailable in this browser. Switch to Upload Image to scan a QR file.';
    setScanFeedback('Camera API unavailable in this environment', 'is-error');
    return;
  }

  try {
    setScanFeedback('Requesting camera access...');
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: state.facingMode },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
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
    dom.btnToggleCamera.textContent = 'Stop Camera';
    setScanFeedback('Scanning live video...');

    // Check if multiple cameras exist to show Flip Camera
    if (navigator.mediaDevices.enumerateDevices) {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoInputs = devices.filter((d) => d.kind === 'videoinput');
      dom.btnSwitchCamera.classList.toggle('is-hidden', videoInputs.length < 2);
    }

    scanCameraLoop();
  } catch (err) {
    console.error('Camera start error:', err);
    dom.cameraStatusText.textContent =
      'Unable to access camera. Check browser permissions or switch to Upload Image.';
    setScanFeedback('Camera permission denied or no camera found', 'is-error');
    stopCamera();
  }
}

function stopCamera() {
  if (state.scanRafId) {
    cancelAnimationFrame(state.scanRafId);
    state.scanRafId = null;
  }
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((track) => track.stop());
    state.cameraStream = null;
  }
  state.cameraActive = false;
  dom.cameraVideo.srcObject = null;
  dom.cameraVideo.classList.add('is-hidden');
  dom.cameraOverlay.classList.add('is-hidden');
  dom.scanReticle.classList.add('is-hidden');
  dom.cameraPlaceholder.classList.remove('is-hidden');
  dom.btnToggleCamera.textContent = 'Start Camera';
  dom.btnSwitchCamera.classList.add('is-hidden');
}

function scanCameraLoop() {
  if (!state.cameraActive) return;

  const video = dom.cameraVideo;
  if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
    offscreenScanCanvas.width = video.videoWidth;
    offscreenScanCanvas.height = video.videoHeight;
    offscreenScanCtx.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

    const overlayCtx = dom.cameraOverlay.getContext('2d');
    if (
      dom.cameraOverlay.width !== video.videoWidth ||
      dom.cameraOverlay.height !== video.videoHeight
    ) {
      dom.cameraOverlay.width = video.videoWidth;
      dom.cameraOverlay.height = video.videoHeight;
    }
    overlayCtx.clearRect(0, 0, dom.cameraOverlay.width, dom.cameraOverlay.height);

    const frame = offscreenScanCtx.getImageData(0, 0, video.videoWidth, video.videoHeight);
    const decoded = decodeQrFromImageData(frame);

    if (decoded && decoded.data) {
      drawDetectionBox(overlayCtx, decoded.location);
      const now = Date.now();
      if (decoded.data !== state.lastDecodedRaw || now - state.lastCameraDecodeAt > 2500) {
        state.lastDecodedRaw = decoded.data;
        state.lastCameraDecodeAt = now;
        handleDecodedValue(decoded.data, 'QR code detected from camera');
        showToast('QR code scanned!');
      }
    }
  }

  state.scanRafId = requestAnimationFrame(scanCameraLoop);
}

async function handleScanImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    setScanFeedback('Please drop or select a valid image file.', 'is-error');
    return;
  }

  setScanFeedback('Scanning image...');

  try {
    const { result, canvas } = await decodeQrFromImageFile(file);

    // Paint decoded preview canvas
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
      handleDecodedValue(result.data, 'QR code decoded from image');
      showToast('QR code decoded!');
    } else {
      setScanFeedback('No QR code found in this image. Try a clearer crop.', 'is-error');
    }
  } catch (err) {
    console.error('Image decode error:', err);
    setScanFeedback(err.message || 'Could not decode image.', 'is-error');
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
// EVENT WIRING
// ========================
dom.tabCreate.addEventListener('click', () => setActiveTab('create'));
dom.tabScan.addEventListener('click', () => setActiveTab('scan'));

dom.modeLink.addEventListener('click', () => setMakerMode('link'));
dom.modeWifi.addEventListener('click', () => setMakerMode('wifi'));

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
  const isPassword = dom.wifiPassword.type === 'password';
  dom.wifiPassword.type = isPassword ? 'text' : 'password';
  dom.wifiTogglePass.textContent = isPassword ? 'Hide' : 'Show';
});

dom.wifiSecurityBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.wifi.security = btn.dataset.security;
    dom.wifiSecurityBtns.forEach((b) =>
      b.classList.toggle('is-active', b === btn)
    );
    dom.wifiPassword.disabled = state.wifi.security === 'nopass';
    if (state.wifi.security === 'nopass') {
      dom.wifiPassword.placeholder = 'No password required';
    } else {
      dom.wifiPassword.placeholder = 'Network password';
    }
    renderQr();
  });
});

dom.wifiHidden.addEventListener('change', (e) => {
  state.wifi.hidden = e.target.checked;
  renderQr();
});

dom.presetBtns.forEach((btn) => {
  btn.addEventListener('click', () => applyPreset(btn.dataset.preset));
});

dom.dotStyleBtns.forEach((btn) => {
  btn.addEventListener('click', () => setDotStyle(btn.dataset.dotStyle));
});

dom.colorPrimary.addEventListener('input', (e) => {
  state.primaryColor = e.target.value;
  clearPresetHighlight();
  renderQr();
});

dom.colorGradient.addEventListener('input', (e) => {
  state.gradientColor = e.target.value;
  clearPresetHighlight();
  renderQr();
});

dom.colorBackground.addEventListener('input', (e) => {
  state.backgroundColor = e.target.value;
  clearPresetHighlight();
  renderQr();
});

dom.btnAddLogo.addEventListener('click', () => dom.logoInput.click());
dom.logoInput.addEventListener('change', (e) => {
  if (e.target.files && e.target.files[0]) {
    handleLogoUpload(e.target.files[0]);
  }
});
dom.btnRemoveLogo.addEventListener('click', removeLogo);

dom.btnDownloadSvg.addEventListener('click', () => {
  if (!state.currentSvg) return;
  downloadSvgFile(state.currentSvg, 'kong-qr.svg');
  showToast('Downloaded kong-qr.svg');
});

dom.btnDownloadPng.addEventListener('click', async () => {
  if (!state.currentSvg) return;
  try {
    await downloadPngFile(state.currentSvg, 'kong-qr.png', 1024);
    showToast('Downloaded kong-qr.png');
  } catch (err) {
    console.error('PNG export failed:', err);
    showToast('Failed to export PNG');
  }
});

// Scanner events
dom.scanModeCamera.addEventListener('click', () => setScanMode('camera'));
dom.scanModeUpload.addEventListener('click', () => setScanMode('upload'));

dom.btnToggleCamera.addEventListener('click', () => {
  if (state.cameraActive) {
    stopCamera();
    setScanFeedback('Camera stopped');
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
  if (e.target.files && e.target.files[0]) {
    handleScanImageFile(e.target.files[0]);
  }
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

// Support pasting QR image anywhere while in Scan tab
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
  const copyText =
    state.currentScanResult.kind === 'WIFI' && state.currentScanResult.wifi?.password
      ? state.currentScanResult.wifi.password
      : state.currentScanResult.raw;

  try {
    await navigator.clipboard.writeText(copyText);
    showToast(
      state.currentScanResult.kind === 'WIFI' && state.currentScanResult.wifi?.password
        ? 'WiFi password copied'
        : 'Copied to clipboard'
    );
  } catch {
    showToast('Unable to copy automatically');
  }
});

dom.btnClearResult.addEventListener('click', () => {
  renderScanResult(null);
  state.lastDecodedRaw = '';
  setScanFeedback('');
});

dom.btnClearUpload.addEventListener('click', clearUploadedImage);

// Initial render
renderQr();
