import QRCode from 'qrcode';

export const FINISHES = {
  porcelain: { fg: '#1d1d1f', bg: '#ffffff' },
  midnight: { fg: '#f5f5f7', bg: '#111113' },
  titanium: { fg: '#e5e5ea', bg: '#1c1c1e' },
  sapphire: { fg: '#0071e3', bg: '#ffffff' },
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

export function buildEmailPayload({ to, subject, body }) {
  const cleanTo = String(to || '').trim();
  const params = new URLSearchParams();
  if (subject && subject.trim()) params.set('subject', subject.trim());
  if (body && body.trim()) params.set('body', body.trim());
  const qs = params.toString();
  return `mailto:${cleanTo}${qs ? `?${qs}` : ''}`;
}

export function buildPhonePayload(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  return cleaned ? `tel:${cleaned}` : 'tel:+66812345678';
}

export function buildContactPayload({ name, org, phone, email }) {
  const cleanName = String(name || '').trim() || 'Contact';
  const lines = ['BEGIN:VCARD', 'VERSION:3.0', `FN:${cleanName}`];
  if (org && org.trim()) lines.push(`ORG:${org.trim()}`);
  if (phone && phone.trim()) lines.push(`TEL;TYPE=CELL:${phone.trim()}`);
  if (email && email.trim()) lines.push(`EMAIL:${email.trim()}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

function isFinderModule(row, col, count) {
  return (
    (row < 7 && col < 7) ||
    (row < 7 && col >= count - 7) ||
    (row >= count - 7 && col < 7)
  );
}

function roundedRectPath(x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  if (rad <= 0) {
    return `M${x.toFixed(2)},${y.toFixed(2)}h${w.toFixed(2)}v${h.toFixed(2)}h-${w.toFixed(2)}Z`;
  }
  return [
    `M${(x + rad).toFixed(2)},${y.toFixed(2)}`,
    `H${(x + w - rad).toFixed(2)}`,
    `A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + w).toFixed(2)},${(y + rad).toFixed(2)}`,
    `V${(y + h - rad).toFixed(2)}`,
    `A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + w - rad).toFixed(2)},${(y + h).toFixed(2)}`,
    `H${(x + rad).toFixed(2)}`,
    `A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${x.toFixed(2)},${(y + h - rad).toFixed(2)}`,
    `V${(y + rad).toFixed(2)}`,
    `A${rad.toFixed(2)},${rad.toFixed(2)} 0 0 1 ${(x + rad).toFixed(2)},${y.toFixed(2)}`,
    'Z',
  ].join(' ');
}

function buildFinder(x, y, cell, dotStyle, color) {
  const outerR = dotStyle === 'square' ? 0 : dotStyle === 'rounded' ? cell * 1.2 : cell * 1.8;
  const holeR = dotStyle === 'square' ? 0 : dotStyle === 'rounded' ? cell * 0.65 : cell * 1.1;
  const innerR = dotStyle === 'square' ? 0 : dotStyle === 'rounded' ? cell * 0.55 : cell * 1.5;

  const outerPath = roundedRectPath(x, y, cell * 7, cell * 7, outerR);
  const holePath = roundedRectPath(x + cell, y + cell, cell * 5, cell * 5, holeR);

  let innerMarkup = '';
  if (dotStyle === 'dots') {
    const cx = x + cell * 3.5;
    const cy = y + cell * 3.5;
    innerMarkup = `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(cell * 1.5).toFixed(2)}" fill="${color}" />`;
  } else {
    const innerPath = roundedRectPath(x + cell * 2, y + cell * 2, cell * 3, cell * 3, innerR);
    innerMarkup = `<path d="${innerPath}" fill="${color}" />`;
  }

  return `<path d="${outerPath} ${holePath}" fill="${color}" fill-rule="evenodd" />${innerMarkup}`;
}

export function generateQrSvg({
  text,
  fgColor = '#1d1d1f',
  bgColor = '#ffffff',
  dotStyle = 'square',
  logoDataUrl = null,
}) {
  const payload = text && text.trim().length > 0 ? text : 'https://kong-qr.vercel.app';
  const ecLevel = logoDataUrl ? 'H' : 'M';
  const qr = QRCode.create(payload, { errorCorrectionLevel: ecLevel });

  const count = qr.modules.size;
  const marginModules = 2.5;
  const viewBoxSize = 400;
  const cell = viewBoxSize / (count + marginModules * 2);
  const offset = marginModules * cell;
  const fill = escapeXml(fgColor);
  const bg = escapeXml(bgColor);

  const logoSpan = Math.ceil(count * 0.22);
  const logoStart = Math.floor((count - logoSpan) / 2);
  const logoEnd = logoStart + logoSpan;

  const inLogoCutout = (r, c) =>
    Boolean(logoDataUrl) && r >= logoStart && r < logoEnd && c >= logoStart && c < logoEnd;

  const parts = [];

  const finders = [
    [0, 0],
    [0, count - 7],
    [count - 7, 0],
  ];
  for (const [fr, fc] of finders) {
    parts.push(buildFinder(offset + fc * cell, offset + fr * cell, cell, dotStyle, fill));
  }

  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (!qr.modules.get(r, c)) continue;
      if (isFinderModule(r, c, count)) continue;
      if (inLogoCutout(r, c)) continue;

      const x = offset + c * cell;
      const y = offset + r * cell;

      if (dotStyle === 'dots') {
        const cx = x + cell / 2;
        const cy = y + cell / 2;
        parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${(cell * 0.42).toFixed(2)}" fill="${fill}" />`);
      } else if (dotStyle === 'rounded') {
        const inset = cell * 0.04;
        const size = cell - inset * 2;
        parts.push(
          `<rect x="${(x + inset).toFixed(2)}" y="${(y + inset).toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" rx="${(cell * 0.32).toFixed(2)}" fill="${fill}" />`
        );
      } else {
        const size = cell + 0.6;
        parts.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${fill}" />`
        );
      }
    }
  }

  let defs = '';
  let logoLayer = '';
  if (logoDataUrl) {
    const padX = offset + logoStart * cell;
    const padY = offset + logoStart * cell;
    const padSize = logoSpan * cell;
    const padR = padSize * 0.22;
    const inset = padSize * 0.12;
    const imgSize = padSize - inset * 2;
    const imgR = imgSize * 0.18;

    defs = `<defs><clipPath id="kong-logo-clip"><rect x="${(padX + inset).toFixed(2)}" y="${(padY + inset).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" rx="${imgR.toFixed(2)}" /></clipPath></defs>`;
    logoLayer = `
  <rect x="${padX.toFixed(2)}" y="${padY.toFixed(2)}" width="${padSize.toFixed(2)}" height="${padSize.toFixed(2)}" rx="${padR.toFixed(2)}" fill="${bg}" />
  <image href="${escapeXml(logoDataUrl)}" x="${(padX + inset).toFixed(2)}" y="${(padY + inset).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#kong-logo-clip)" />`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" width="${viewBoxSize}" height="${viewBoxSize}" role="img" aria-label="QR Code">
  ${defs}
  <rect width="${viewBoxSize}" height="${viewBoxSize}" fill="${bg}" />
  <g>${parts.join('')}</g>${logoLayer}
</svg>`;

  return { svg, ecLevel };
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
