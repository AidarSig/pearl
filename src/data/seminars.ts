import { site } from './site.ts'

export interface Seminar {
  id: string
  slug: string
  date: string
  time: string
  title: string
  shortSummary: string
  format: string
  location: string
  priceLabel: 'Бесплатно'
  speaker: string
  programModules: string[]
  audience: string
  isPlaceholder: boolean
}

export const seminarDefaults = {
  location: `Студия ${site.studioName}, ${site.address}`,
  priceLabel: 'Бесплатно',
} satisfies Pick<Seminar, 'location' | 'priceLabel'>

// TODO: внести подтверждённое расписание с использованием seminarDefaults.

export const seminarText = {
  title: 'Бесплатные семинары',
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
    ...example, id: 'demo-care', slug:'foot-care', title:'Уход за сухой кожей стоп',
    audience:'Для мастеров педикюра и начинающих подологов',
    shortSummary:'Как подобрать текстуру средства и составить план домашнего ухода.',
    programModules:['Оценка состояния кожи перед процедурой','Сравнение текстур крема, воска и масла','Подбор средств для разных участков стопы','Рекомендации клиенту между визитами'],
  },
  {
    ...example, id: 'demo-nails', slug:'nail-care', title:'Уход за ногтями и кутикулой',
    audience:'Для мастеров маникюра и педикюра',
    shortSummary:'Как сочетать профессиональный уход с домашними процедурами.',
    programModules:['Состояние ногтевой пластины и кутикулы','Выбор геля, сыворотки и масла','Демонстрация последовательности нанесения','Разбор вопросов мастеров'],
  },
]
