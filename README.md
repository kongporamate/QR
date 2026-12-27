# QR Code Generator

A client-side web application for generating customized URL QR codes and scanning QR codes directly in the browser. All processing runs locally with no server-side storage or external data transmission.

**Live:** [https://qr.kongporamate.blog](https://qr.kongporamate.blog)

## Features

- **URL QR Generation:** Real-time URL validation with live SVG preview.
- **Customization:** Preset palettes, solid and gradient fills, custom foreground/background/corner colors, 5 module patterns, 3 corner marker styles, center logo embedding, optional bottom label, quiet zone adjustment, and configurable error correction (`L`, `M`, `Q`, `H`).
- **PNG Export:** High-resolution PNG download (`512px`, `1024px`, `2048px`, `4096px`).
- **QR Code Scanner:** Decode QR codes from uploaded images, clipboard paste (`Ctrl+V` / `Cmd+V`), or live camera feed, with structured parsing for URLs, Wi-Fi, contacts, email, and phone numbers.
- **Interface:** Light and dark themes with English and Thai language support.

## Tech I Use

- **Build Tool:** [Vite](https://vite.dev/)
- **Frontend:** HTML5, Vanilla CSS (CSS Custom Properties), Vanilla JavaScript (ES Modules)
- **QR Generation:** [qrcode](https://github.com/soldair/node-qrcode)
- **QR Decoding:** [jsQR](https://github.com/cozmo/jsQR)
- **Hosting:** [Vercel](https://vercel.com/)

## Getting Started

```bash
git clone https://github.com/kongporamate/QR.git
cd QR
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## License

Released under the [MIT License](./LICENSE).
