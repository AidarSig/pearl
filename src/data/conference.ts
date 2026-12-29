import { asset } from '../lib/asset.ts'
import { site } from './site.ts'

interface Ticket {
  title: string
  price: number
  includes: string[]
  option?: { title: string; surcharge: number }
}

export interface Session {
  time: string
  title: string
  speaker: string | null
}

const coffeeBreaks = 'Два кофе-брейка — утренний и дневной'
const tickets: Ticket[] = [
  { title: 'Стандартный', price: 7500, includes: ['Конференция и большой маркет', coffeeBreaks, 'Мастер-классы до конференции и розыгрыши'] },
  {
    title: 'VIP',
    price: 10500,
    includes: ['Место в первых рядах', 'Подарки на сумму билета', coffeeBreaks, 'Мастер-классы и розыгрыши'],
  },
  {
    title: 'Для инструкторов',
    price: 10500,
    includes: ['Первый день — конференция', 'Второй день — обучение с обедом', coffeeBreaks],
    option: { title: 'Вечерняя экскурсия на кораблике после конференции', surcharge: 2500 },
  },
]

// TODO: добавить детальный тайминг и спикеров после согласования.
const schedule: Session[] = []
const roomPerNight = 7500
const guests = 2
const nights = 4

export const conference = {
  title: 'Жемчужина Невы',
  subtitle: 'Профессиональная конференция подологов и nail-мастеров',
  tagline: 'Знания • Практика • Развитие',
  date: '7 июля 2027 года',
  currency: 'RUB',
  highlights: [
    'Выступления ведущих спикеров',
    'Призы и подарки всем участникам',
    'Профессиональное сообщество и нетворкинг',
    'Новые технологии и тренды индустрии',
  ],
  coffeeBreaks,
  tickets,
  hotel: {
    name: '«Лахта Плаза»',
    // TODO: подтвердить корпус и точный адрес у заказчика.
    address: 'Приморский проспект, 78, Санкт-Петербург',
    location: 'На берегу залива, рядом с прогулочной набережной',
    dates: '5–9 июля 2027 года',
    nights,
    guests,
    roomPerNight,
    perPersonPerNight: roomPerNight / guests,
    perPersonTotal: (roomPerNight / guests) * nights,
    included: ['Завтраки', 'Спа', 'Тренажёрный зал'],
  },
  extras: {
    paidSeparately: true,
    destinations: ['Петергоф', 'Лахта Центр', 'Вечер на корабле с живой музыкой и баром'],
    approximatePricePerPerson: 2500,
    transfer: 'Сбор и трансфер участников от отеля',
  },
  programHighlights: [
    'Обучающая программа и большой маркет',
    'За две недели до конференции участники получат мастер-классы спонсоров с обучением и обзорами продукции. Автор формата — Анастасия Шагина.',
    'На конференции спонсоры разыграют подарки за ответы на вопросы. Мастер-классы помогут подготовиться.',
  ],
  schedule,
  registrationSteps: [
    { text: 'Написать Татьяне о желании участвовать', phone: site.phoneDisplay, href: site.phoneHref },
    { text: 'Сообщить, нужен ли номер в отеле' },
    { text: 'Внести бронь', amount: 1000, deadline: '30 января 2027 года' },
  ],
  hotelPaymentDeadline: '25 февраля 2027 года',
  hotelPaymentNote: 'После этой даты отель освободит незабронированные номера. Стоимость вырастет, скидка по кодовому слову станет меньше.',
  // Редакционная версия приглашения. Согласовать с автором перед публикацией.
  organizerNote: {
    author: site.contactPerson,
    text: 'Приглашаю вас в Петербург на «Жемчужину Невы». Буду рада встретиться лично и вместе провести эти дни у залива. Напишите мне, если хотите присоединиться, и сообщите, нужен ли вам номер.',
  },
  media: {
    hero: asset('images/hero-pearl-vertical.webp'),
    // TODO: заменить на чистый PNG/SVG.
    emblem: asset('images/emblem-pearl-round.webp'),
    posterPreview: asset('images/poster-source.webp'),
  },
} as const

const {hotel, date, title, programHighlights} = conference
export const eventText = {
  links: {poster:'Афиша',program:'Программа',tickets:'Тарифы',venue:'Место проведения'},
  name: '«'+title+'»', shortDate: date.replace(' года',''),
  place:'Отель '+hotel.name+', Санкт-Петербург', tagline:conference.tagline,
  photo:'Раковина с жемчужиной на берегу залива', emblem:'Эмблема конференции «Жемчужина Невы»',
  poster:'Открыть афишу для сохранения', book:'Тарифы и бронь',
  program:[
    [programHighlights[0], schedule.length ? '' : 'Детальный тайминг по часам и список спикеров публикуются дополнительно.'],
    [coffeeBreaks,'Включены в любой билет.'],
    ['Предконференционные мастер-классы от спонсоров',programHighlights[1]],
    ['Розыгрыши подарков на площадке',programHighlights[2]],
  ],
  stay:'Проживание для иногородних', hotel:'Отель '+hotel.name, nights: nights+' ночи',
  perPerson:' / чел.', night:' / сут. за двухместный номер', each:' / чел. в сутки',
  excursions:'Экскурсии', separately:'Оплачиваются отдельно', join:'Как попасть на конференцию',
  before:'До', payment:'Оплата проживания', venueNote:'Точный корпус и вход уточняются перед событием.',
  maps:'Открыть в Яндекс Картах', mapsUrl:'https://yandex.ru/maps/?text='+encodeURIComponent(hotel.address),
  back:'К условиям проживания', included:'В стоимость входят', studio:'Региональный представитель',
} as const
