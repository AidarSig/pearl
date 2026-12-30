import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { basename } from 'node:path'
import { load } from 'cheerio'
import sharp from 'sharp'

const file = 'src/data/catalog.json'
const previous = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : { items: [] }
const $ = load(readFileSync('input/Каталог ле ном.html'))
const manifest = process.argv[2]
const resources = manifest ? JSON.parse(readFileSync(manifest, 'utf8')).assets : []
const slugify = url => new URL(url).pathname.split('/').filter(Boolean).pop()
const categories = $('.t-store__parts-item_level-1 [data-storepart-link]').toArray().map((el, i) => {
  const id = $(el).attr('data-storepart-link').match(/\/c\/(\d+)/)[1]
  return { id, slug: 'category-' + id, title: $(el).text().trim(), description: null, order: i + 1 }
})
const items = []
mkdirSync('public/images/catalog', { recursive: true })
for (const el of $('.js-product[data-product-url]').toArray()) {
  const card = $(el)
  const id = card.attr('data-product-gen-uid')
  const sourceUrl = card.attr('data-product-url')
  const slug = slugify(sourceUrl)
  const saved = previous.items.find(item => item.id === id && item.slug === slug)
  const price = card.find('.js-product-price').attr('data-product-price-def')
  const priceText = card.find('.js-product-price').text().trim()
  const currency = card.find('.t-store__card__price-currency').first().text().trim()
  const variants = card.find('option').toArray().map(o => $(o).text().trim())
  const name = basename(card.attr('data-product-img')) + '.webp'
  const local = 'input/Каталог ле ном_files/' + name
  const source = existsSync(local) ? local : resources.find(a => a.name === name)?.path
  const image = 'images/catalog/' + (saved?.image ? basename(saved.image) : slug + '.webp')
  const out = 'public/' + image
  if (source) {
    const photo = sharp(source)
    const { width, format } = await photo.metadata()
    if (format === 'webp' && width <= 900) writeFileSync(out, readFileSync(source))
    else await photo.resize({ width: 900, withoutEnlargement: true }).webp({ quality: 87, effort: 6 }).toFile(out)
  }
  const item = {
    id, slug, title: card.find('.js-product-name').text().trim(),
    categoryId: card.attr('data-product-part-uid'),
    description: saved?.description ?? null,
    usage: saved?.usage ?? null, ingredients: saved?.ingredients ?? null,
    precautions: saved?.precautions ?? null, variants: saved?.variants ?? [],
    shortNote: card.find('.js-product-descr').text().trim() || saved?.shortNote || null,
    volume: variants.length ? variants.map(v => v + ' мл').join(' / ') : saved?.volume ?? null,
    sku: card.attr('data-product-sku') || saved?.sku || null,
    price: price ? Number(price) : null,
    ...(priceText && { priceLabel: priceText + ' ' + currency }),
    image: existsSync(out) ? image : null,
    sourceUrl, badges: card.find('.t-store__card__mark').toArray().map(b => $(b).text().trim()),
  }
  if (!id || !item.title || items.some(x => x.id === id || x.slug === slug) ||
      !categories.some(c => c.id === item.categoryId) || (price && !Number.isFinite(item.price))) {
    throw new Error('Проверьте карточку ' + sourceUrl)
  }
  items.push(item)
}
if (!items.length || items.length < previous.items.length || $('.js-store-load-more-btn:not([style*="display: none"])').length) {
  throw new Error('Проверьте полноту сохранённого каталога перед обновлением')
}
writeFileSync(file, JSON.stringify({ categories, items }, null, 2) + '\n')
console.log('Категорий', categories.length, 'товаров', items.length)
for (const key of ['price', 'sku', 'volume', 'shortNote', 'image']) {
  console.log(key, items.filter(x => x[key] !== null).length)
}
