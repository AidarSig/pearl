import { site, region, studio } from './site.ts'
import { conference, eventText } from './conference.ts'
import { seminarText, seminars } from './seminars.ts'
import { paths } from './paths.ts'

export const meta: Record<string, [string,string]> = {
  [paths.home]: [region, site.roleLabel + ' · ' + studio + '. Каталог, семинары и конференция «Жемчужина Невы».'],
  [paths.conference]: [eventText.name + ' · ' + conference.date,conference.subtitle + '. ' + eventText.place],
  [paths.catalog]: ['Каталог Le Nom Professional', 'Профессиональные средства для кожи и ногтей. Объёмы, цены и заказ у представителя.'],
  [paths.seminars]: [seminarText.title, seminarText.subtitle],
}
for(const s of seminars) meta[paths.seminars+'/'+s.slug]=[s.title+' · '+seminarText.title, (s.isPlaceholder? seminarText.example+'. ':'') + s.shortSummary]
