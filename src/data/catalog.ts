import { asset } from '../lib/asset'
import snapshot from './catalog.json'

export interface CatalogCategory {
  id: string
  slug: string
  title: string
  description?: string | null
  order: number
}

export interface CatalogItem {
  id: string
  slug: string
  title: string
  categoryId: string
  shortNote: string | null
  description?: string | null
  volume?: string | null
  sku?: string | null
  price: number | null
  priceLabel?: string
  image: string | null
  sourceUrl?: string
  badges?: string[]
  isPlaceholder?: boolean
}

export const catalogCategories: CatalogCategory[] = snapshot.categories
export const catalogItems: CatalogItem[] = snapshot.items.map(item => ({
  ...item,
  image: item.image ? asset(item.image) : null,
}))

export const catalogText = {
  title:'Каталог Le Nom Professional', all:'Все', search:'Поиск', reset:'Сбросить', more:'Подробнее',
  count:'Позиций', ask:'Цена по запросу', sku:'Артикул', volume:'Объём', category:'Категория',
  none:'Ничего не найдено', empty:'Запросить прайс', order:'Уточнить наличие и заказ',
  source:'Карточка производителя', noImage:'LN', priceNote:'Цену выбранной фасовки уточняйте у представителя.',
  photo:'Фото', results: (n:number)=>n+' '+(n%10===1 && n%100!==11?'товар':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?'товара':'товаров'),
}
export const catalogSummary = catalogText.results(catalogItems.length)+' · '+catalogCategories.length+' категорий'

// Коррекция композиции только в превью 4:5. Полноразмерное фото не меняется.
// Значения задают масштаб и сдвиг центра по вертикали в процентах кадра.
const previewFrames: Partial<Record<string, [scale:number, offsetY:number]>> = {
  nailwax:[1.48,12],
  waxbutter:[1.26,-9],
  preventivewax:[1.08,-1],
  gelscrub:[1.2,-4],
  nailgel:[1.19,-3],
  regeneratingcream:[1.1,-5],
  oilfornailsandskin:[1.16,-5],
  oilbutter:[1.28,-10],
  fluidoil:[1.13,0],
  cuticlesoftenergel:[1.06,-2],
  powderformanicureandpedicure:[1.1,0],
  preventiveantiperspirantlotion:[1.27,-11],
  preventiveantiperspirantpowder:[1.4,0],
  powderregenerating:[1.08,1],
  gelliquidgloves:[1.15,-3],
  cleansingmousse:[1.1,-4],
  powderforpolishing:[1.26,-6],
  paraffincream:[1.18,-7],
  venotoniccream:[1.12,-2],
  gelsoapwithchamomileextract:[1.13,-4],
  regeneratingfoamforwashing:[1.14,-5],
  regeneratingfacecream:[1.1,-3],
  eyecream:[1.26,-5],
}

export function previewFrame(slug:string){
  const frame=previewFrames[slug]
  if(!frame) return
  const [scale,offsetY]=frame
  return {transform:'translateY('+offsetY+'%) scale('+scale+')'}
}
