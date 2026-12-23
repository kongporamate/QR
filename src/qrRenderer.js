import QRCode from 'qrcode';

export const COLOR_PRESETS = {
  sky: {
    name: 'Sky',
    primary: '#3b82f6',
    gradient: '#22d3ee',
    background: '#0a0c12',
  },
  neon: {
    name: 'Neon',
    primary: '#a855f7',
    gradient: '#ec4899',
    background: '#0a0c12',
  },
  ocean: {
    name: 'Ocean',
    primary: '#2563eb',
    gradient: '#06b6d4',
    background: '#ffffff',
  },
  classic: {
    name: 'Classic',
    primary: '#0f172a',
    gradient: '#1e293b',
    background: '#ffffff',
  },
};

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeWifiField(value) {
  return String(value || '').replace(/([\\;,:"])/g, '\\$1');
}

export function buildWifiPayload({ ssid, password, security, hidden }) {
  const cleanSsid = escapeWifiField(ssid.trim());
  const cleanPass = security === 'nopass' ? '' : escapeWifiField(password);
  const sec = security || 'WPA';
  const hiddenFlag = hidden ? 'true' : 'false';
  return `WIFI:T:${sec};S:${cleanSsid};P:${cleanPass};H:${hiddenFlag};;`;
}

function isFinderModule(row, col, count) {
  const topLeft = row < 7 && col < 7;
  const topRight = row < 7 && col >= count - 7;
  const bottomLeft = row >= count - 7 && col < 7;
  return topLeft || topRight || bottomLeft;
}

function roundedRectPath(x, y, w, h, tl, tr, br, bl) {
  const rTL = Math.min(tl, w / 2, h / 2);
  const rTR = Math.min(tr, w / 2, h / 2);
  const rBR = Math.min(br, w / 2, h / 2);
  const rBL = Math.min(bl, w / 2, h / 2);
  return [
    `M${(x + rTL).toFixed(2)},${y.toFixed(2)}`,
    `H${(x + w - rTR).toFixed(2)}`,
    rTR > 0 ? `A${rTR.toFixed(2)},${rTR.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)},${(y + rTR).toFixed(2)}` : '',
    `V${(y + h - rBR).toFixed(2)}`,
    rBR > 0 ? `A${rBR.toFixed(2)},${rBR.toFixed(2)} 0 0 1 ${(x + w - rBR).toFixed(2)},${(y + h).toFixed(2)}` : '',
    `H${(x + rBL).toFixed(2)}`,
    rBL > 0 ? `A${rBL.toFixed(2)},${rBL.toFixed(2)} 0 0 1 ${x.toFixed(2)},${(y + h - rBL).toFixed(2)}` : '',
    `V${(y + rTL).toFixed(2)}`,
    rTL > 0 ? `A${rTL.toFixed(2)},${rTL.toFixed(2)} 0 0 1 ${(x + rTL).toFixed(2)},${y.toFixed(2)}` : '',
    'Z',
  ]
    .filter(Boolean)
    .join(' ');
}

function buildFinderEyeSvg(originX, originY, cell, dotStyle, fillRef) {
  const outerSize = cell * 7;
  const holeX = originX + cell;
  const holeY = originY + cell;
  const holeSize = cell * 5;
  const innerX = originX + cell * 2;
  const innerY = originY + cell * 2;
  const innerSize = cell * 3;

  let outerR = 0;
  let holeR = 0;
  let innerR = 0;

  switch (dotStyle) {
    case 'rounded':
      outerR = cell * 1.1;
      holeR = cell * 0.6;
      innerR = cell * 0.55;
      break;
    case 'dots':
      outerR = cell * 1.75;
      holeR = cell * 1.1;
      innerR = cell * 1.5;
      break;
    case 'classy':
      outerR = cell * 1.35;
      holeR = cell * 0.75;
      innerR = cell * 0.75;
      break;
    case 'extra-rounded':
      outerR = cell * 2.1;
      holeR = cell * 1.35;
      innerR = cell * 1.15;
      break;
    case 'square':
    default:
      outerR = 0;
      holeR = 0;
      innerR = 0;
      break;
  }

  const outerPath = roundedRectPath(originX, originY, outerSize, outerSize, outerR, outerR, outerR, outerR);
  const holePath = roundedRectPath(holeX, holeY, holeSize, holeSize, holeR, holeR, holeR, holeR);

  let innerMarkup = '';
  if (dotStyle === 'dots') {
    const cx = innerX + innerSize / 2;
    const cy = innerY + innerSize / 2;
    innerMarkup = `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(innerSize / 2).toFixed(2)}" fill="${fillRef}" />`;
  } else if (dotStyle === 'classy') {
    const path = roundedRectPath(innerX, innerY, innerSize, innerSize, innerR, 0, innerR, 0);
    innerMarkup = `<path d="${path}" fill="${fillRef}" />`;
  } else {
    const path = roundedRectPath(innerX, innerY, innerSize, innerSize, innerR, innerR, innerR, innerR);
    innerMarkup = `<path d="${path}" fill="${fillRef}" />`;
  }

  return `<path d="${outerPath} ${holePath}" fill="${fillRef}" fill-rule="evenodd" />${innerMarkup}`;
}

export function generateQrSvg({
  text,
  primaryColor = '#3b82f6',
  gradientColor = '#22d3ee',
  backgroundColor = '#0a0c12',
  dotStyle = 'square',
  logoDataUrl = null,
}) {
  const payload = text && text.trim().length > 0 ? text : 'https://kong-qr.app/';
  const qr = QRCode.create(payload, {
    errorCorrectionLevel: logoDataUrl ? 'H' : 'M',
  });

  const count = qr.modules.size;
  const marginModules = 2;
  const viewBoxSize = 400;
  const totalModules = count + marginModules * 2;
  const cell = viewBoxSize / totalModules;
  const offset = marginModules * cell;

  const isDark = (r, c) => {
    if (r < 0 || c < 0 || r >= count || c >= count) return false;
    return Boolean(qr.modules.get(r, c));
  };

  // Logo exclusion zone in module coordinates
  const logoRatio = 0.22;
  const logoSpanModules = Math.ceil(count * logoRatio);
  const logoStart = Math.floor((count - logoSpanModules) / 2);
  const logoEnd = logoStart + logoSpanModules;

  const inLogoCutout = (r, c) => {
    if (!logoDataUrl) return false;
    return r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd;
  };

  const fillRef = 'url(#kong-qr-grad)';
  const parts = [];

  // Finder eyes (3 corners)
  const finderCoords = [
    [0, 0],
    [0, count - 7],
    [count - 7, 0],
  ];
  for (const [fr, fc] of finderCoords) {
    parts.push(buildFinderEyeSvg(offset + fc * cell, offset + fr * cell, cell, dotStyle, fillRef));
  }

  // Data modules
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (!isDark(r, c)) continue;
      if (isFinderModule(r, c, count)) continue;
      if (inLogoCutout(r, c)) continue;

      const x = offset + c * cell;
      const y = offset + r * cell;

      if (dotStyle === 'square') {
        const size = cell + 0.35;
        parts.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${fillRef}" />`
        );
      } else if (dotStyle === 'rounded') {
        const inset = cell * 0.04;
        const size = cell - inset * 2;
        const radius = cell * 0.32;
        parts.push(
          `<rect x="${(x + inset).toFixed(2)}" y="${(y + inset).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${radius.toFixed(2)}" fill="${fillRef}" />`
        );
      } else if (dotStyle === 'dots') {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        const radius = cell * 0.43;
        parts.push(
          `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${radius.toFixed(2)}" fill="${fillRef}" />`
        );
      } else if (dotStyle === 'classy') {
        const inset = cell * 0.03;
        const size = cell - inset * 2;
        const rad = cell * 0.44;
        const d = roundedRectPath(x + inset, y + inset, size, size, rad, 0, rad, 0);
        parts.push(`<path d="${d}" fill="${fillRef}" />`);
      } else if (dotStyle === 'extra-rounded') {
        const top = isDark(r - 1, c) && !isFinderModule(r - 1, c, count) && !inLogoCutout(r - 1, c);
        const bottom = isDark(r + 1, c) && !isFinderModule(r + 1, c, count) && !inLogoCutout(r + 1, c);
        const left = isDark(r, c - 1) && !isFinderModule(r, c - 1, count) && !inLogoCutout(r, c - 1);
        const right = isDark(r, c + 1) && !isFinderModule(r, c + 1, count) && !inLogoCutout(r, c + 1);

        const rad = cell * 0.48;
        const tl = !top && !left ? rad : 0;
        const tr = !top && !right ? rad : 0;
        const br = !bottom && !right ? rad : 0;
        const bl = !bottom && !left ? rad : 0;

        const pad = 0.25;
        const d = roundedRectPath(x, y, cell + pad, cell + pad, tl, tr, br, bl);
        parts.push(`<path d="${d}" fill="${fillRef}" />`);
      }
    }
  }

  // Optional center logo
  let logoDefs = '';
  let logoLayer = '';
  if (logoDataUrl) {
    const padX = offset + logoStart * cell;
    const padY = offset + logoStart * cell;
    const padSize = logoSpanModules * cell;
    const padRadius = padSize * 0.22;

    const imgInset = padSize * 0.12;
    const imgX = padX + imgInset;
    const imgY = padY + imgInset;
    const imgSize = padSize - imgInset * 2;
    const imgRadius = imgSize * 0.18;

    logoDefs = `
      <clipPath id="kong-logo-clip">
        <rect x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" rx="${imgRadius.toFixed(2)}" />
      </clipPath>
    `;

    logoLayer = `
      <rect x="${padX.toFixed(2)}" y="${padY.toFixed(2)}" width="${padSize.toFixed(2)}" height="${padSize.toFixed(2)}" rx="${padRadius.toFixed(2)}" fill="${escapeXml(backgroundColor)}" />
      <image href="${escapeXml(logoDataUrl)}" x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#kong-logo-clip)" />
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" width="${viewBoxSize}" height="${viewBoxSize}" role="img" aria-label="QR Code">
  <defs>
    <linearGradient id="kong-qr-grad" gradientUnits="userSpaceOnUse" x1="${offset.toFixed(1)}" y1="${offset.toFixed(1)}" x2="${(viewBoxSize - offset).toFixed(1)}" y2="${(viewBoxSize - offset).toFixed(1)}">
      <stop offset="0%" stop-color="${escapeXml(primaryColor)}" />
      <stop offset="100%" stop-color="${escapeXml(gradientColor)}" />
    </linearGradient>${logoDefs}
  </defs>
  <rect width="${viewBoxSize}" height="${viewBoxSize}" fill="${escapeXml(backgroundColor)}" />
  <g>${parts.join('')}</g>${logoLayer}
</svg>`;
}

export function downloadSvgFile(svgMarkup, filename = 'kong-qr.svg') {
  const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${svgMarkup}`], {
    type: 'image/svg+xml;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadPngFile(svgMarkup, filename = 'kong-qr.png', size = 1024) {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, size, size);
        URL.revokeObjectURL(url);

        canvas.toBlob((pngBlob) => {
          if (!pngBlob) {
            reject(new Error('Failed to render PNG'));
            return;
          }
          const pngUrl = URL.createObjectURL(pngBlob);
          const link = document.createElement('a');
          link.href = pngUrl;
          link.download = filename;
          document.body.appendChild(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(pngUrl), 1000);
          resolve();
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };

    img.src = url;
  });
}
