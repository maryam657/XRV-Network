const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const ICONS_DIR = path.join(__dirname, "..", "public", "icons");
fs.mkdirSync(ICONS_DIR, { recursive: true });

/**
 * Renders a branded XRV Network square/maskable PNG icon with pure PNG encoding.
 */
function generatePngIcon(filename, size, isMaskable = false) {
  const png = new PNG({ width: size, height: size });
  const pad = isMaskable ? Math.floor(size * 0.2) : Math.floor(size * 0.12);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (size * y + x) << 2;

      // Deep Navy background (#060913)
      let r = 6;
      let g = 9;
      let b = 19;
      let a = 255;

      // Inner rounded badge region
      const inBox = x >= pad && x < size - pad && y >= pad && y < size - pad;
      if (inBox) {
        const t = (x - pad) / (size - 2 * pad);
        const s = (y - pad) / (size - 2 * pad);

        // Border glow
        const borderW = Math.max(2, Math.floor(size * 0.025));
        const isBorder =
          x < pad + borderW ||
          x >= size - pad - borderW ||
          y < pad + borderW ||
          y >= size - pad - borderW;

        if (isBorder) {
          // Brand blue -> purple gradient border
          r = Math.round(37 + t * (139 - 37));
          g = Math.round(99 + t * (92 - 99));
          b = Math.round(235 + t * (246 - 235));
        } else {
          // Draw stylized "X" strokes inside safe box
          const dx = Math.abs(t - 0.5);
          const dy = Math.abs(s - 0.5);
          const inX =
            t > 0.22 &&
            t < 0.78 &&
            s > 0.22 &&
            s < 0.78 &&
            (Math.abs(t - s) < 0.095 || Math.abs(t + s - 1) < 0.095);

          if (inX) {
            // Sky-blue to purple "X" glyph
            r = Math.round(56 + s * (168 - 56));
            g = Math.round(189 + s * (85 - 189));
            b = Math.round(248 + s * (247 - 248));
          } else {
            r = 11;
            g = 17;
            b = 32;
          }
        }
      }

      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = a;
    }
  }

  const outPath = path.join(ICONS_DIR, filename);
  const buffer = PNG.sync.write(png);
  fs.writeFileSync(outPath, buffer);
  console.log(`Generated ${outPath} (${size}x${size})`);
}

// Generate all required PNG icons
generatePngIcon("icon-192.png", 192, false);
generatePngIcon("icon-512.png", 512, false);
generatePngIcon("icon-maskable-512.png", 512, true);
generatePngIcon("apple-touch-icon.png", 180, false);

// Generate scalable SVG icon
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="xrvGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8" />
      <stop offset="50%" stop-color="#2563eb" />
      <stop offset="100%" stop-color="#a855f7" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="#060913" />
  <rect x="44" y="44" width="424" height="424" rx="88" fill="#0b1120" stroke="url(#xrvGrad)" stroke-width="18" />
  <path d="M160 156 L256 256 L352 156 M160 356 L256 256 L352 356" stroke="url(#xrvGrad)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round" fill="none" />
</svg>
`;
fs.writeFileSync(path.join(ICONS_DIR, "icon.svg"), svgContent);
console.log(`Generated ${path.join(ICONS_DIR, "icon.svg")}`);
