// Converts raw PNG/JPG design exports in src/assets/** to resized WebP (one-off build helper).
import sharp from 'sharp'
import { readdir, unlink } from 'node:fs/promises'
import { join, extname } from 'node:path'

const rules = [
  [/^avatar-|^review-/, 120],
  [/^team-/, 800],
  [/^hero-small/, 500],
  [/^p-|^product-|^cat-|^insta-|^strip-|^footer-/, 900],
  [/./, 1800],
]
for (const dir of ['src/assets/home', 'src/assets/inner']) {
  for (const f of await readdir(dir)) {
    const ext = extname(f)
    if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue
    const width = rules.find(([re]) => re.test(f))[1]
    await sharp(join(dir, f)).resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(dir, f.replace(ext, '.webp')))
    await unlink(join(dir, f))
  }
}
console.log('done')
