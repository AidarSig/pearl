import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

await mkdir('public/images', { recursive: true })
for (const [source, name, quality] of [
  [1882, 'hero-main', 88],
  [1878, 'hero-pearl-vertical', 88],
  [1877, 'emblem-pearl', 90],
  [1876, 'poster-source', 90],
]) {
  const path = 'public/images/' + name + '.webp'
  const { width, height, size } = await sharp('input/IMG_' + source + '.JPG')
    .autoOrient().webp({ quality, effort: 6, smartSubsample: true }).toFile(path)
  console.log(path, width, height, size)
}

// Координаты относятся к оптимизированному снимку 1267 × 1280.
// Обе маски вырезают исходные пиксели без дорисовки и растяжения.
for (const [left, top, side, size, path] of [
  [24, 22, 1232, 600, 'public/images/emblem-pearl-round.webp'],
  [275, 320, 730, 128, 'public/favicon.png'],
]) {
  const r = size / 2
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><circle cx="${r}" cy="${r}" r="${r}"/></svg>`)
  await sharp('public/images/emblem-pearl.webp')
    .extract({ left, top, width: side, height: side }).resize(size)
    .composite([{ input: mask, blend: 'dest-in' }])
    .toFormat(path.endsWith('.png') ? 'png' : 'webp', {quality: 94}).toFile(path)
}
