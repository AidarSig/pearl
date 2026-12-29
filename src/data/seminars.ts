import { site, rubles } from './site.ts'

export interface Seminar {
  id: string
  slug: string
  date: string
  time: string
  title: string
  shortSummary: string
  format: string
  location: string
  price: number | null
  priceLabel?: 'Бесплатно' | 'Уточняется' | null
  speaker: string
  programModules: string[]
  audience: string
  isPlaceholder: boolean
}

export const seminarDefaults = {
  location: `Студия ${site.studioName}, ${site.address}`,
  price: null,
} satisfies Pick<Seminar, 'location' | 'price'>

// TODO: внести подтверждённое расписание с использованием seminarDefaults.

export const seminarText = {
  title: 'Семинары',
  filters: { all:'Все', free:'Бесплатные', paid:'Платные' },
  free:'Бесплатно', unknown:'Уточняется', demoPrice:'Пример цены',
  example: 'Пример программы · даты уточняются',
  columns: ['Дата и время','Тема семинара','Формат / Спикер','Стоимость','Программа'],
  program: 'Программа', audience: 'Для кого', speaker: 'Спикер', location: 'Место проведения',
  back: 'Ко всем семинарам', booking: 'Запись и вопросы', call: 'Узнать дату у Татьяны',
  register: 'Записаться у Татьяны', contact: 'Оставьте Татьяне свой номер, чтобы узнать о новых датах.',
  subtitle: seminarDefaults.location.replace(', ', ' · '),
}
const example = {
  ...seminarDefaults, date: 'Дата уточняется', time: '',
  speaker: 'Спикер уточняется', format: 'Очно', isPlaceholder: true,
}
export const seminars: Seminar[] = [
  {
    ...example, price:0, id: 'demo-care', slug:'foot-care', title:'Уход за сухой кожей стоп',
    audience:'Для мастеров педикюра и начинающих подологов',
    shortSummary:'Как подобрать текстуру средства и составить план домашнего ухода.',
    programModules:['Оценка состояния кожи перед процедурой','Сравнение текстур крема, воска и масла','Подбор средств для разных участков стопы','Рекомендации клиенту между визитами'],
  },
  {
    ...example, price:1500, id: 'demo-nails', slug:'nail-care', title:'Уход за ногтями и кутикулой',
    audience:'Для мастеров маникюра и педикюра',
    shortSummary:'Как сочетать профессиональный уход с домашними процедурами.',
    programModules:['Состояние ногтевой пластины и кутикулы','Выбор геля, сыворотки и масла','Демонстрация последовательности нанесения','Разбор вопросов мастеров'],
  },
]

export type SeminarFilter = keyof typeof seminarText.filters
export const seminarFilters = Object.entries(seminarText.filters) as [SeminarFilter,string][]
export function priceKind({price,priceLabel}: Pick<Seminar,'price'|'priceLabel'>) {
  if (price === 0 || (price === null && priceLabel === seminarText.free)) return 'free'
  return price !== null && price > 0 ? 'paid' : 'unknown'
}
export function seminarPrice(s: Seminar) {
  if (priceKind(s)==='free') return seminarText.free
  return s.price !== null && s.price > 0 ? rubles(s.price) : seminarText.unknown
}
export const showFilters = seminars.some(s=>priceKind(s)==='free') && seminars.some(s=>priceKind(s)==='paid')
export const filterSeminars = (filter: SeminarFilter) =>
  seminars.filter(s=>!showFilters || filter==='all' || priceKind(s)===filter)
