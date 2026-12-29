import { catalogItems, type CatalogItem } from './catalog'
import { rubles, site } from './site'

export const cartKey = 'pearl_cart_v1'
export const deliveryOptions = [
  {id:'ozon',title:'Ozon',address:'Город и пункт выдачи Ozon'},
  {id:'yandex',title:'Яндекс Доставка',address:'Город, адрес или пункт выдачи'},
] as const
export const cartText = {
  title:'Корзина', add:'В корзину', open:'Открыть корзину', empty:'Корзина пуста',
  browse:'Перейти в каталог', clear:'Очистить корзину', remove:'Удалить',
  minus:'Уменьшить количество', plus:'Увеличить количество',
  delivery:'Доставка', deliveryNote:'Возможность, срок и стоимость доставки подтвердит Татьяна.',
  addressHint:'Укажите город и адрес или пункт выдачи', byAgreement:'Согласовать с Татьяной',
  ask:'По запросу', mixed:'Часть позиций — цена по запросу', allUnknown:'Все позиции — цена по запросу',
  perUnit:'за шт.', total:'Итого', partial:'Сумма по известным ценам', count:'Позиций', pieces:'шт.',
  variants:'Укажите объём в комментарии. Цену уточнит Татьяна.',
  heading:'Заявка на заказ', name:'Имя', phone:'Телефон', comment:'Комментарий / город',
  nameHint:'Укажите имя', phoneHint:'Введите номер с кодом города или оператора',
  phoneExample:'+7 (___) ___-__-__', copy:'Скопировать заказ', telegram:'Отправить в Telegram',
  copied:'Заказ скопирован — отправьте Татьяне',
  manual:'Не удалось скопировать. Выделите текст заказа и скопируйте вручную.',
  handoff:'Кнопка Telegram скопирует заказ и откроет чат. Вставьте текст и отправьте его Татьяне.',
  openChat:'Открыть Telegram', greeting:'Здравствуйте, '+site.contactPerson+'! Хочу заказать товары '+site.brandName+'.',
}

export type CartEntry = {itemId:string; quantity:number}
export type CartLine = {item:CatalogItem; quantity:number}
const products = new Map(catalogItems.map(item=>[item.id,item]))
export function parseCart(source:string|null):CartEntry[] {
  try {
    const data:unknown = JSON.parse(source ?? '[]')
    if(!Array.isArray(data)) return []
    const valid = new Map<string,CartEntry>()
    for(const entry of data) {
      if(!entry || !products.has(entry.itemId) || !Number.isSafeInteger(entry.quantity) || entry.quantity<1) continue
      valid.set(entry.itemId,{itemId:entry.itemId,quantity:entry.quantity})
    }
    return [...valid.values()]
  } catch {return []}
}

export function changeQuantity(entries:CartEntry[], itemId:string, delta:number){
  const old=entries.find(e=>e.itemId===itemId)
  const quantity=(old?.quantity??0)+delta
  if(!products.has(itemId)||!Number.isSafeInteger(quantity)) return entries
  if(quantity<=0) return entries.filter(e=>e.itemId!==itemId)
  if(!old) return [...entries,{itemId,quantity}]
  return entries.map(e=>e===old?{itemId,quantity}:e)
}

export function summarize(entries:CartEntry[]){
  const lines:CartLine[]=entries.flatMap(({itemId,quantity})=>{
    const item=products.get(itemId)
    return item?[{item,quantity}]:[]
  })
  const totalCount=lines.reduce((n,l)=>n+l.quantity,0)
  const knownSubtotal=lines.reduce((n,l)=>n+(l.item.price??0)*l.quantity,0)
  const hasUnpricedItems=lines.some(l=>l.item.price===null)
  const hasPrices=lines.some(l=>l.item.price!==null)
  const t=cartText
  return {
    lines,totalCount,knownSubtotal,hasUnpricedItems,
    countLabel:t.count+' · '+lines.length+' / '+totalCount+' '+t.pieces,
    totalLabel:hasPrices?(hasUnpricedItems?t.partial:t.total):null,
    priceNotice:hasUnpricedItems?(hasPrices?t.mixed:t.allUnknown):null,
    hasVariants:lines.some(l=>l.item.volume?.includes('/')),
  }
}
export type Summary = ReturnType<typeof summarize>
export const itemDetails=(item:CatalogItem)=>[item.volume,item.sku].filter(Boolean).join(' · ')
export const unitPrice=(item:CatalogItem)=>item.price===null?cartText.ask:rubles(item.price)

export function linePrice(item:CatalogItem,quantity:number){
  return item.price===null?cartText.ask:rubles(item.price*quantity)
}
export function formatPhone(input:string){
  const digits=input.replace(/\D/g,'')
  if(!/^[78]/.test(digits)||digits.length!==11||/[^+0-9()\s-]/.test(input)) return input
  return '+7 ('+digits.slice(1,4)+') '+digits.slice(4,7)+'-'+digits.slice(7,9)+'-'+digits.slice(9)
}

export type Customer = {name:string;phone:string;comment:string;delivery:typeof deliveryOptions[number]['id'] | '';address:string}
export const emptyCustomer:Customer = {name:'',phone:'',comment:'',delivery:'',address:''}
export function validateCustomer({name,phone,address,delivery}:Customer){
  const digits=phone.replace(/\D/g,'')
  const validPhone=/^\+?[\d\s()\-]+$/.test(phone.trim()) && digits.length>=10 && digits.length<=15
    && (!/^[78]/.test(digits)||digits.length===11||digits.length===10)
  return {address:delivery && address.trim().length<4?cartText.addressHint:'',name:/\p{L}/u.test(name)?'':cartText.nameHint, phone:validPhone?'':cartText.phoneHint}
}
export function orderText(cart:Summary,customer:Customer){
  const t=cartText
  const lines=cart.lines.map(({item,quantity},i)=>{
    const amount=item.price===null?quantity+' '+t.pieces+' · '+t.ask:
      quantity+' × '+unitPrice(item)+' = '+rubles(item.price*quantity)
    return [(i+1)+'. '+item.title,itemDetails(item),amount].filter(Boolean).join(' · ')
  })
  const totals=[cart.countLabel,cart.totalLabel && cart.totalLabel+': '+rubles(cart.knownSubtotal),cart.priceNotice]
  const provider=deliveryOptions.find(o=>o.id===customer.delivery)
  const shipping=[t.delivery+': '+(provider?.title??t.byAgreement),provider && provider.address+': '+customer.address.trim()].filter(Boolean).join('\n')
  const contacts=[t.name+': '+customer.name.trim(),t.phone+': '+customer.phone.trim(),
    customer.comment.trim() && t.comment+': '+customer.comment.trim()]
  return [t.greeting,lines.join('\n'),totals.filter(Boolean).join('\n'),shipping,contacts.filter(Boolean).join('\n')].join('\n\n')
}
