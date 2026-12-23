import jsQR from 'jsqr';

/**
 * Multi-pass jsQR decoder so both classic light-background QR codes
 * and stylized dark-background / gradient QR codes decode reliably.
 */
export function decodeQrFromImageData(imageData) {
  const { data, width, height } = imageData;

  // Pass 1: Direct decode (handles standard & inverted QR codes)
  const direct = jsQR(data, width, height, { inversionAttempts: 'attemptBoth' });
  if (direct) return direct;

  // Pass 2: Contrast-stretched luminance pass (helps colored/gradient modules)
  const pixelCount = width * height;
  const lum = new Float32Array(pixelCount);
  let minL = 255;
  let maxL = 0;

  for (let i = 0; i < pixelCount; i += 1) {
    const idx = i * 4;
    const l = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
    lum[i] = l;
    if (l < minL) minL = l;
    if (l > maxL) maxL = l;
  }

  const range = Math.max(1, maxL - minL);
  const stretched = new Uint8ClampedArray(data.length);
  for (let i = 0; i < pixelCount; i += 1) {
    const v = Math.round(((lum[i] - minL) / range) * 255);
    const idx = i * 4;
    stretched[idx] = v;
    stretched[idx + 1] = v;
    stretched[idx + 2] = v;
    stretched[idx + 3] = 255;
  }

  const contrastHit = jsQR(stretched, width, height, { inversionAttempts: 'attemptBoth' });
  if (contrastHit) return contrastHit;

  // Pass 3: Hard threshold around midpoint
  const thresholded = new Uint8ClampedArray(data.length);
  for (let i = 0; i < pixelCount; i += 1) {
    const v = stretched[i * 4] > 110 ? 255 : 0;
    const idx = i * 4;
    thresholded[idx] = v;
    thresholded[idx + 1] = v;
    thresholded[idx + 2] = v;
    thresholded[idx + 3] = 255;
  }

  return jsQR(thresholded, width, height, { inversionAttempts: 'attemptBoth' });
}

export function drawDetectionBox(ctx, location) {
  if (!location) return;
  const points = [
    location.topLeftCorner,
    location.topRightCorner,
    location.bottomRightCorner,
    location.bottomLeftCorner,
  ];
  ctx.save();
  ctx.lineWidth = Math.max(3, Math.round(ctx.canvas.width * 0.008));
  ctx.strokeStyle = '#38bdf8';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

export function decodeQrFromImageFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      try {
        const maxDim = 1280;
        let width = img.naturalWidth || 800;
        let height = img.naturalHeight || 800;
        if (width > maxDim || height > maxDim) {
          const scale = maxDim / Math.max(width, height);
          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, width, height);

        const imageData = ctx.getImageData(0, 0, width, height);
        const result = decodeQrFromImageData(imageData);

        if (result && result.location) {
          drawDetectionBox(ctx, result.location);
        }

        URL.revokeObjectURL(objectUrl);
        resolve({ result, canvas });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not read the selected image file.'));
    };

    img.src = objectUrl;
  });
}

function unescapeWifiValue(str) {
  return str.replace(/\\([\\;,:"])/g, '$1');
}

export function parseDecodedPayload(rawText) {
  const value = String(rawText || '').trim();

  if (value.toUpperCase().startsWith('WIFI:')) {
    const body = value.slice(5);
    const fields = { security: 'Open', ssid: '', password: '', hidden: false };
    const regex = /([TSPH]):((?:\\.|[^;])*);/gi;
    let match;
    while ((match = regex.exec(body)) !== null) {
      const key = match[1].toUpperCase();
      const val = unescapeWifiValue(match[2]);
      if (key === 'T') {
        fields.security = val && val.toLowerCase() !== 'nopass' ? val.toUpperCase() : 'None';
      } else if (key === 'S') {
        fields.ssid = val;
      } else if (key === 'P') {
        fields.password = val;
      } else if (key === 'H') {
        fields.hidden = val.toLowerCase() === 'true';
      }
    }
    return { kind: 'WIFI', raw: value, wifi: fields };
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { kind: 'LINK', raw: value, href: parsed.href };
    }
  } catch {
    // Not a URL
  }

  return { kind: 'TEXT', raw: value };
}
