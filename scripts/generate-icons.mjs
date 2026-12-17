import sharp from "sharp"
import { mkdir } from "node:fs/promises"

const SRC = "public/brand/mark.png"
const APP = "app"

// The mark is 720x554 with transparency. Square it on a paper-white ground with
// breathing room, then emit the icon sizes the App Router picks up by convention.
async function square(size, pad = 0.1, bg = { r: 251, g: 250, b: 248, alpha: 1 }) {
  const inner = Math.round(size * (1 - pad * 2))
  const mark = await sharp(SRC)
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer()
  return sharp({
    create: { width: size, height: size, channels: 4, background: bg },
  })
    .composite([{ input: mark, gravity: "center" }])
    .png()
    .toBuffer()
}

await mkdir("public/brand", { recursive: true })

// app/icon.png -> <link rel="icon">, app/apple-icon.png -> apple-touch-icon.
// Both are fetched on first paint, so they are kept small and palette-encoded
// rather than shipped at source resolution.
await sharp(await square(192))
  .png({ palette: true, quality: 90, compressionLevel: 9 })
  .toFile(`${APP}/icon.png`)
await sharp(await square(180, 0.08))
  .png({ palette: true, quality: 90, compressionLevel: 9 })
  .toFile(`${APP}/apple-icon.png`)
// A transparent square mark for in-page use (header, footer, OG art)
await sharp(await square(1024, 0.02, { r: 0, g: 0, b: 0, alpha: 0 })).toFile("public/brand/mark-square.png")

console.log("icons written")
