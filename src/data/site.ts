import { asset } from '../lib/asset.ts'
import { paths } from './paths.ts'

export const site = {
  brandName: 'Le Nom Professional',
  icon: asset('favicon.png'),
  // TODO: подтвердить ник или канал Татьяны.
  telegram: 'https://t.me/+79110015918',
  regionLabel: 'Северо-Западный регион',
  roleLabel: 'Региональный представитель Северо-Западного региона',
  studioName: 'PodoLIVE',
  address: 'Колтуши, ул. Генерала Чоглокова, д. 3',
  studioPhone: {phoneDisplay: '8-995-630-02-50', phoneHref: 'tel:+79956300250'},
  phoneDisplay: '8-911-001-59-18',
  phoneHref: 'tel:+79110015918',
  contactPerson: 'Татьяна',
  hero: asset('images/hero-main.webp'),
  homeBlocks: [
    { title: 'Каталог', to: paths.catalog },
    { title: 'Расписание семинаров', to: paths.seminars },
    { title: 'Конференция Леном', to: paths.conference },
  ],
} as const

export const ui = {
  order: 'Заказать', home: 'Главная', menu: 'Меню', close: 'Закрыть', call: 'Позвонить', callPerson: 'Позвонить Татьяне',
  copy: 'Скопировать номер', copied: 'Номер скопирован', copyError: 'Выделите номер и скопируйте вручную',
  studio: 'Студия', representative: 'Региональный представитель', contact: 'Связь с представителем',
  next: 'Ближайшая конференция', hotel: 'Отель', unavailable: 'Страница не найдена',
  heroAlt: 'Жемчужина в раковине на фоне Финского залива и Лахта Центра',
  nav: ['Каталог', 'Семинары', 'Конференция'],
  footer: ['Каталог', 'Семинары', 'Конференция «Жемчужина Невы»'],
  skip: 'К содержимому', backTop: 'Наверх',
  url: 'https://aidarsig.github.io',
} as const
export const navigation = site.homeBlocks.map(({to},i)=>({ to, title: ui.nav[i], full: ui.footer[i] }))
export const studio = ui.studio + ' ' + site.studioName
export const region = site.brandName + ' · ' + site.regionLabel
export const contact = site.contactPerson + ' · ' + site.phoneDisplay
export const indexOfRow = (i:number) => String(i+1).padStart(2,'0')
export const rubles = (value:number) => value.toLocaleString('ru-RU') + ' ₽'
