// One-off: generate PWA icons (any + maskable) from public/logo.png using sharp.
// Run from the project root: node scripts/gen-pwa-icons.mjs
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const logo = path.join(root, "public", "logo.png");
const pub = path.join(root, "public");

// Dark luxury background (matches --surface dark #17130f).
const DARK = { r: 23, g: 19, b: 15, alpha: 1 };

async function any(size, out) {
  await sharp(logo)
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(pub, out));
  console.log("wrote", out, `${size}x${size}`);
}

async function maskable(size, out) {
  // Maskable icons need an opaque bg and the logo inside the ~80% safe zone.
  const inner = Math.round(size * 0.62);
  const logoBuf = await sharp(logo)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  await sharp({ create: { width: size, height: size, channels: 4, background: DARK } })
    .composite([{ input: logoBuf, gravity: "center" }])
    .png()
    .toFile(path.join(pub, out));
  console.log("wrote", out, `${size}x${size} (maskable)`);
}

await any(192, "icon-192.png");
await any(512, "icon-512.png");
await maskable(512, "icon-maskable-512.png");
await maskable(192, "icon-maskable-192.png");
