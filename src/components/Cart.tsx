import { useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, Copy, Minus, Phone, Plus, Send, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { cartText as t, deliveryOptions, formatPhone, linePrice, emptyCustomer, itemDetails, orderText, unitPrice, validateCustomer } from '../data/cart'
import { catalogText, type CatalogItem } from '../data/catalog'
import { paths } from '../data/paths'
import { rubles, site, ui } from '../data/site'
import { Panel } from './Common'

export function CartControl({item}:{item:CatalogItem}){
  const {lines,adjust}=useCart()
  const n=lines.find(line=>line.item.id===item.id)?.quantity
  if(!n) return <button className="addItem" onClick={()=>adjust(item.id,1)}>
    <ShoppingBag size={17}/>{t.add}</button>
  return <div className="stepper">
    <button aria-label={t.minus+' · '+item.title} onClick={()=>adjust(item.id,-1)}><Minus size={17}/></button>
    <span aria-live="polite" key={n}>{n}</span>
    <button aria-label={t.plus+' · '+item.title} onClick={()=>adjust(item.id,1)}><Plus size={17}/></button>
  </div>
}

function OrderForm(){
  const cart=useCart()
  const [customer,set]=useState(emptyCustomer)
  const [checked,check]=useState(false)
  const [result,setResult]=useState<{text:string;success:boolean}>()
  const errors=validateCustomer(customer)
  const service=deliveryOptions.find(d=>d.id===customer.delivery)
  const text=orderText(cart,customer)
  async function submit(event:FormEvent<HTMLFormElement>){
    event.preventDefault()
    check(true)
    if(errors.name||errors.phone||errors.address){
      event.currentTarget.querySelector<HTMLInputElement>(errors.name?'input[name=name]':errors.phone?'input[name=phone]':'input[name=address]')?.focus()
      return
    }
    const send=(event.nativeEvent as SubmitEvent).submitter?.getAttribute('name')==='telegram'
    try {
      await navigator.clipboard.writeText(text)
      setResult({text,success:true})
    } catch {
      setResult({text,success:false})
      return
    }
    if(send) window.location.assign(site.telegram)
  }
  return <form className="checkout" onSubmit={submit} noValidate>
    <h3>{t.heading}</h3>
    {(['name','phone'] as const).map(key=><label key={key}>{t[key]}
      <input type={key==='phone'?'tel':'text'} name={key} required autoComplete={key==='phone'?'tel':'name'}
        aria-invalid={checked && !!errors[key]} aria-describedby={checked && errors[key]?key+'Hint':undefined}
        onBlur={()=>{if(key==='phone') set(prev=>({...prev,phone:formatPhone(prev.phone)}))}}
        value={customer[key]} placeholder={key==='phone'?t.phoneExample:undefined}
        onChange={e=>set({...customer,[key]:e.target.value})}/>
      {checked && errors[key] && <small id={key+'Hint'} role="alert">{errors[key]}</small>}
    </label>)}
    <fieldset>
      <legend>{t.delivery}</legend>
      <div className="shippingChoices">{deliveryOptions.map(option=>
        <button key={option.id} type="button" aria-pressed={option===service}
          onClick={()=>set({...customer,delivery:service===option?'':option.id,address:''})}>{option.title}</button>)}
      </div>
      {service && <label>{service.address}
        <input name="address" autoComplete="street-address" value={customer.address} required
          onChange={e=>set({...customer,address:e.target.value})} aria-invalid={checked && !!errors.address}/>
        {checked && errors.address && <small role="alert">{errors.address}</small>}
      </label>}
      <p className="note">{t.deliveryNote}</p>
    </fieldset>
    <label>{t.comment}<textarea rows={2} value={customer.comment} onChange={e=>set({...customer,comment:e.target.value})}/></label>
    <p className="note">{t.handoff}</p>
    <button className="button" type="submit"><Copy/>{t.copy}</button>
    <div role="status">{result?.text===text && (result.success?t.copied:<>
      {t.manual}<textarea readOnly value={text} rows={6} onFocus={e=>e.target.select()}/>
      <a className="textLink" href={site.telegram}>{t.openChat}<ArrowRight/></a>
    </>)}</div>
    <button className="textLink" name="telegram" type="submit"><Send/>{t.telegram}</button>
    <a className="textLink" href={site.phoneHref}><Phone/>{ui.callPerson}</a>
  </form>
}

function CartContents({close}:{close:()=>void}){
  const cart=useCart()
  if(!cart.lines.length) return <div className="empty">
    <h2>{t.empty}</h2><Link className="textLink" onClick={close} to={paths.catalog}>{t.browse}<ArrowRight/></Link>
  </div>
  return <>
    <ul>{cart.lines.map(({item,quantity})=><li className="cartLine" key={item.id}>
      <div className="cartPhoto">{item.image?<img src={item.image} alt=""/>:catalogText.noImage}</div>
      <div><strong>{item.title}</strong><small>{itemDetails(item)}</small>
        <div className="lineControls"><CartControl item={item}/><span className="linePrice">{linePrice(item,quantity)}
          {quantity>1 && item.price!==null && <small>{unitPrice(item)} {t.perUnit}</small>}
        </span></div>
      </div>
      <button className="trash" aria-label={t.remove+' · '+item.title} onClick={()=>cart.adjust(item.id,-quantity)}><Trash2 size={18}/></button>
    </li>)}</ul>
    <div className="cartSummary" aria-live="polite">
      <small>{cart.countLabel}</small>
      {cart.totalLabel && <div>{cart.totalLabel}<strong>{rubles(cart.knownSubtotal)}</strong></div>}
      {cart.priceNotice && <p>{cart.priceNotice}</p>}
      {cart.hasVariants && <p className="note">{t.variants}</p>}
    </div>
    <OrderForm/>
    <button className="textLink clearCart" onClick={cart.clear}><Trash2/>{t.clear}</button>
  </>
}

export function Cart(){
  const {pathname}=useLocation()
  const {opened,show,totalCount,totalLabel,knownSubtotal,hasUnpricedItems}=useCart()
  const visible=pathname.replace(/\/$/,'')===paths.catalog || totalCount>0
  const close=()=>show(false)
  return <>
    <div className={visible?"cartDock":"cartDock wideOnly"}>{totalLabel && !hasUnpricedItems && <span className="dockAmount">{rubles(knownSubtotal)}</span>}
      <button className={totalCount?'filled':''} aria-haspopup="dialog" onClick={()=>show(true)}>
      <ShoppingBag size={19}/><span>{t.title} · {totalCount}</span>
    </button></div>
    {opened && <Panel title={t.title} close={close}><CartContents close={close}/></Panel>}
  </>
}
