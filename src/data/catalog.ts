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
