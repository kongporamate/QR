import QRCode from 'qrcode';

export const FINISHES = {
  porcelain: {
    fillMode: 'solid',
    fg: '#1d1d1f',
    fg2: '#0071e3',
    bg: '#ffffff',
    eyeColor: '#1d1d1f',
  },
  midnight: {
    fillMode: 'solid',
    fg: '#f5f5f7',
    fg2: '#2997ff',
    bg: '#111113',
    eyeColor: '#f5f5f7',
  },
  titanium: {
    fillMode: 'solid',
    fg: '#e5e5ea',
    fg2: '#a1a1a6',
    bg: '#1c1c1e',
    eyeColor: '#e5e5ea',
  },
  sapphire: {
    fillMode: 'solid',
    fg: '#0071e3',
    fg2: '#2997ff',
    bg: '#ffffff',
    eyeColor: '#0071e3',
  },
  aurora: {
    fillMode: 'gradient',
    fg: '#2997ff',
    fg2: '#30d158',
    bg: '#111113',
    eyeColor: '#2997ff',
  },
  sunset: {
    fillMode: 'gradient',
    fg: '#ff375f',
    fg2: '#ff9f0a',
    bg: '#111113',
    eyeColor: '#ff375f',
  },
};

export function validateUrl(raw) {
  const value = String(raw || '').trim();
  if (!value || /\s/.test(value)) return { valid: false };
  try {
    const parsed = new URL(value);
    const validProto = parsed.protocol === 'http:' || parsed.protocol === 'https:';
    const host = parsed.hostname || '';
    const validHost =
      host.includes('.') && !host.startsWith('.') && !host.endsWith('.') && host.length >= 3;
    if (!validProto || !validHost) return { valid: false };
    return { valid: true, normalized: parsed.href, hostname: host };
  } catch {
    return { valid: false };
  }
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isFinderModule(row, col, count) {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= count - 7) ||
    (row >= count - 7 && col < 7)
  );
}

function customCornersPath(x, y, w, h, tl, tr, br, bl) {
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

function buildFinder(x, y, cell, eyeStyle, color) {
  let outerR = 0;
  let holeR = 0;
  let innerR = 0;

  if (eyeStyle === 'rounded') {
    outerR = cell * 1.4;
    holeR = cell * 0.85;
    innerR = cell * 0.65;
  } else if (eyeStyle === 'dot') {
    outerR = cell * 3.5;
    holeR = cell * 2.5;
    innerR = cell * 1.5;
  }

  const outerPath = customCornersPath(x, y, cell * 7, cell * 7, outerR, outerR, outerR, outerR);
  const holePath = customCornersPath(
    x + cell,
    y + cell,
    cell * 5,
    cell * 5,
    holeR,
    holeR,
    holeR,
    holeR
  );

  let innerMarkup = '';
  if (eyeStyle === 'dot') {
    innerMarkup = `<circle cx="${(x + cell * 3.5).toFixed(2)}" cy="${(y + cell * 3.5).toFixed(2)}" r="${(cell * 1.5).toFixed(2)}" fill="${color}" />`;
  } else {
    const innerPath = customCornersPath(
      x + cell * 2,
      y + cell * 2,
      cell * 3,
      cell * 3,
      innerR,
      innerR,
      innerR,
      innerR
    );
    innerMarkup = `<path d="${innerPath}" fill="${color}" />`;
  }

  return `<path d="${outerPath} ${holePath}" fill="${color}" fill-rule="evenodd" />${innerMarkup}`;
}

function gradientCoords(angleDeg, offset, span) {
  const rad = ((angleDeg - 45) * Math.PI) / 180;
  const cx = offset + span / 2;
  const cy = offset + span / 2;
  const r = span / 2;
  const dx = Math.cos(rad) * r;
  const dy = Math.sin(rad) * r;
  return {
    x1: (cx - dx).toFixed(1),
    y1: (cy - dy).toFixed(1),
    x2: (cx + dx).toFixed(1),
    y2: (cy + dy).toFixed(1),
  };
}

export function generateQrSvg({
  url,
  fillMode = 'solid',
  fgColor = '#1d1d1f',
  fgColor2 = '#2997ff',
  gradientAngle = 45,
  bgColor = '#ffffff',
  dotStyle = 'square',
  eyeStyle = 'square',
  eyeColor = '#1d1d1f',
  logoDataUrl = null,
  logoScale = 0.22,
  margin = 3,
  ecLevel = 'M',
  caption = '',
}) {
  const effectiveEc = logoDataUrl ? 'H' : ecLevel;
  const qr = QRCode.create(url, { errorCorrectionLevel: effectiveEc });

  const count = qr.modules.size;
  const vbW = 400;
  const cleanCaption = String(caption || '').trim();
  const captionHeight = cleanCaption ? 46 : 0;
  const vbH = vbW + captionHeight;

  const cell = vbW / (count + margin * 2);
  const offset = margin * cell;

  const isDark = (r, c) => {
    if (r < 0 || c < 0 || r >= count || c >= count) return false;
    return Boolean(qr.modules.get(r, c));
  };

  const logoSpan = Math.ceil(count * logoScale);
  const logoStart = Math.floor((count - logoSpan) / 2);
  const logoEnd = logoStart + logoSpan;

  const inLogoCutout = (r, c) =>
    Boolean(logoDataUrl) && r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd;

  const useGradient = fillMode === 'gradient';
  const moduleFill = useGradient ? 'url(#kong-qr-grad)' : escapeXml(fgColor);
  const finderFill = escapeXml(eyeColor || fgColor);
  const bg = escapeXml(bgColor);

  const defsParts = [];
  if (useGradient) {
    const coords = gradientCoords(Number(gradientAngle) || 45, offset, count * cell);
    defsParts.push(
      `<linearGradient id="kong-qr-grad" gradientUnits="userSpaceOnUse" x1="${coords.x1}" y1="${coords.y1}" x2="${coords.x2}" y2="${coords.y2}">
        <stop offset="0%" stop-color="${escapeXml(fgColor)}" />
        <stop offset="100%" stop-color="${escapeXml(fgColor2)}" />
      </linearGradient>`
    );
  }

  const parts = [];

  const finders = [
    [0, 0],
    [0, count - 7],
    [count - 7, 0],
  ];
  for (const [fr, fc] of finders) {
    parts.push(buildFinder(offset + fc * cell, offset + fr * cell, cell, eyeStyle, finderFill));
  }

  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (!isDark(r, c)) continue;
      if (isFinderModule(r, c, count)) continue;
      if (inLogoCutout(r, c)) continue;

      const x = offset + c * cell;
      const y = offset + r * cell;

      if (dotStyle === 'dots') {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        parts.push(
          `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(cell * 0.43).toFixed(2)}" fill="${moduleFill}" />`
        );
      } else if (dotStyle === 'rounded') {
        const inset = cell * 0.04;
        const size = cell - inset * 2;
        parts.push(
          `<rect x="${(x + inset).toFixed(2)}" y="${(y + inset).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${(cell * 0.32).toFixed(2)}" fill="${moduleFill}" />`
        );
      } else if (dotStyle === 'classy') {
        const inset = cell * 0.03;
        const size = cell - inset * 2;
        const rad = cell * 0.44;
        const d = customCornersPath(x + inset, y + inset, size, size, rad, 0, rad, 0);
        parts.push(`<path d="${d}" fill="${moduleFill}" />`);
      } else if (dotStyle === 'extra-rounded') {
        const top = isDark(r - 1, c) && !isFinderModule(r - 1, c, count) && !inLogoCutout(r - 1, c);
        const bottom = isDark(r + 1, c) && !isFinderModule(r + 1, c, count) && !inLogoCutout(r + 1, c);
        const left = isDark(r, c - 1) && !isFinderModule(r, c - 1, count) && !inLogoCutout(r, c - 1);
        const right = isDark(r, c + 1) && !isFinderModule(r, c + 1, count) && !inLogoCutout(r, c + 1);
        const rad = cell * 0.48;
        const d = customCornersPath(
          x,
          y,
          cell + 0.3,
          cell + 0.3,
          !top && !left ? rad : 0,
          !top && !right ? rad : 0,
          !bottom && !right ? rad : 0,
          !bottom && !left ? rad : 0
        );
        parts.push(`<path d="${d}" fill="${moduleFill}" />`);
      } else {
        const size = cell + 0.6;
        parts.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${moduleFill}" />`
        );
      }
    }
  }

  let logoLayer = '';
  if (logoDataUrl) {
    const padX = offset + logoStart * cell;
    const padY = offset + logoStart * cell;
    const padSize = logoSpan * cell;
    const padR = padSize * 0.22;
    const inset = padSize * 0.12;
    const imgSize = padSize - inset * 2;
    const imgR = imgSize * 0.18;

    defsParts.push(
      `<clipPath id="kong-logo-clip"><rect x="${(padX + inset).toFixed(2)}" y="${(padY + inset).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" rx="${imgR.toFixed(2)}" /></clipPath>`
    );
    logoLayer = `
  <rect x="${padX.toFixed(2)}" y="${padY.toFixed(2)}" width="${padSize.toFixed(2)}" height="${padSize.toFixed(2)}" rx="${padR.toFixed(2)}" fill="${bg}" />
  <image href="${escapeXml(logoDataUrl)}" x="${(padX + inset).toFixed(2)}" y="${(padY + inset).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#kong-logo-clip)" />`;
  }

  let captionLayer = '';
  if (cleanCaption) {
    const textColor = escapeXml(fgColor);
    const textY = vbW + 18;
    captionLayer = `
  <text x="${vbW / 2}" y="${textY}" text-anchor="middle" dominant-baseline="middle" fill="${textColor}" font-family="-apple-system, BlinkMacSystemFont, 'Inter', 'Noto Sans Thai', sans-serif" font-size="18" font-weight="600" letter-spacing="1.4">${escapeXml(cleanCaption)}</text>`;
  }

  const defsBlock = defsParts.length ? `<defs>${defsParts.join('')}</defs>` : '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vbW} ${vbH}" width="${vbW}" height="${vbH}" role="img" aria-label="QR Code">
  ${defsBlock}
  <rect width="${vbW}" height="${vbH}" fill="${bg}" />
  <g>${parts.join('')}</g>${logoLayer}${captionLayer}
</svg>`;

  return { svg, ecLevel: effectiveEc, width: vbW, height: vbH };
}

export function downloadPngFile(svgMarkup, filename = 'kong-qr.png', widthPx = 1024, aspectRatio = 1) {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = widthPx;
        canvas.height = Math.round(widthPx * aspectRatio);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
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
