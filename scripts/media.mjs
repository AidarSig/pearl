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
