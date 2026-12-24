import QRCode from 'qrcode';

export const PALETTES = {
  'white-black': { fg: '#ffffff', bg: '#060606' },
  'black-white': { fg: '#060606', bg: '#ffffff' },
  'silver-dark': { fg: '#d4d4d8', bg: '#141416' },
  'bone-ink': { fg: '#f5f0e6', bg: '#0a0a09' },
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

function buildSquareFinder(x, y, cell, color) {
  const outer = cell * 7;
  const hole = cell * 5;
  const inner = cell * 3;
  const outerPath = `M${x.toFixed(2)},${y.toFixed(2)}h${outer.toFixed(2)}v${outer.toFixed(2)}h-${outer.toFixed(2)}Z`;
  const holePath = `M${(x + cell).toFixed(2)},${(y + cell).toFixed(2)}h${hole.toFixed(2)}v${hole.toFixed(2)}h-${hole.toFixed(2)}Z`;
  const innerRect = `<rect x="${(x + cell * 2).toFixed(2)}" y="${(y + cell * 2).toFixed(2)}" width="${inner.toFixed(2)}" height="${inner.toFixed(2)}" fill="${color}" />`;
  return `<path d="${outerPath} ${holePath}" fill="${color}" fill-rule="evenodd" />${innerRect}`;
}

function buildChamferedSquare(x, y, size, cut) {
  // Architectural 45-degree chamfer on top-left & bottom-right corners (still 100% straight lines, zero curves)
  return [
    `M${(x + cut).toFixed(2)},${y.toFixed(2)}`,
    `L${(x + size).toFixed(2)},${y.toFixed(2)}`,
    `L${(x + size).toFixed(2)},${(y + size - cut).toFixed(2)}`,
    `L${(x + size - cut).toFixed(2)},${(y + size).toFixed(2)}`,
    `L${x.toFixed(2)},${(y + size).toFixed(2)}`,
    `L${x.toFixed(2)},${(y + cut).toFixed(2)}`,
    'Z',
  ].join(' ');
}

export function generateQrSvg({
  text,
  fgColor = '#ffffff',
  bgColor = '#060606',
  dotStyle = 'square',
  logoDataUrl = null,
}) {
  const payload = text && text.trim().length > 0 ? text : 'https://kong-qr.vercel.app';
  const ecLevel = logoDataUrl ? 'H' : 'M';
  const qr = QRCode.create(payload, { errorCorrectionLevel: ecLevel });

  const count = qr.modules.size;
  const marginModules = 2;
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
    parts.push(buildSquareFinder(offset + fc * cell, offset + fr * cell, cell, fill));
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
        const rad = cell * 0.41;
        parts.push(`<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${rad.toFixed(2)}" fill="${fill}" />`);
      } else if (dotStyle === 'classy') {
        const inset = cell * 0.05;
        const size = cell - inset * 2;
        const cut = size * 0.34;
        parts.push(`<path d="${buildChamferedSquare(x + inset, y + inset, size, cut)}" fill="${fill}" />`);
      } else {
        const size = cell + 0.6;
        parts.push(
          `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${size.toFixed(2)}" height="${size.toFixed(2)}" fill="${fill}" />`
        );
      }
    }
  }

  let logoLayer = '';
  if (logoDataUrl) {
    const padX = offset + logoStart * cell;
    const padY = offset + logoStart * cell;
    const padSize = logoSpan * cell;
    const inset = padSize * 0.1;
    const imgSize = padSize - inset * 2;

    logoLayer = `
  <rect x="${padX.toFixed(2)}" y="${padY.toFixed(2)}" width="${padSize.toFixed(2)}" height="${padSize.toFixed(2)}" fill="${bg}" />
  <image href="${escapeXml(logoDataUrl)}" x="${(padX + inset).toFixed(2)}" y="${(padY + inset).toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" preserveAspectRatio="xMidYMid slice" />`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" width="${viewBoxSize}" height="${viewBoxSize}" role="img" aria-label="QR Code">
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
