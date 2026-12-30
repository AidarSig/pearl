import { CartControl } from '../components/Cart'
import { useCart } from '../context/CartContext'
import { cartText, itemDetails } from '../data/cart'
import { useState } from 'react'
import { ArrowUpRight, ArrowRight, Search, RotateCcw } from 'lucide-react'
import { catalogCategories as categories, catalogItems as items, catalogText as t, previewFrame, type CatalogItem } from '../data/catalog'
import { contact, rubles } from '../data/site'
import { ContactActions, Panel } from '../components/Common'

const category=(item:CatalogItem)=>categories.find(c=>c.id===item.categoryId)?.title
const price=(item:CatalogItem)=>item.price===null?t.ask:rubles(item.price)
function Photo({item,lazy=false,preview=false}:{item:CatalogItem;lazy?:boolean;preview?:boolean}){
  return <span className="productImage">{item.image
    ? <img src={item.image} alt={item.title} loading={lazy?'lazy':'eager'}
        style={preview ? previewFrame(item.slug) : undefined}/>
    : t.noImage}</span>
}
function Product({item,close}:{item:CatalogItem;close:()=>void}){
  const {show}=useCart()
  return <Panel title={t.more} close={close}>
    <Photo item={item}/>
    <h2>{item.title}</h2>
    <p>{item.description ?? item.shortNote}</p>
    <dl>{[[t.category,category(item)],[t.volume,item.volume],[t.sku,item.sku]].map(([label,value])=>
      value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    <strong className="price">{price(item)}</strong>
    {item.volume?.includes('/') && <p className="note">{t.priceNote}</p>}
    <div className="detailBuy"><CartControl item={item}/>
      <button className="textLink" onClick={()=>{close();show(true)}}>{cartText.open}<ArrowRight/></button>
    </div>
    {item.sourceUrl && <a className="textLink" target="_blank" rel="noreferrer" href={item.sourceUrl.replace(/^http:/,'https:')}>{t.source}<ArrowUpRight/></a>}
    <div className="order">{t.order}<br/>{contact}<ContactActions/></div>
  </Panel>
}
const normalize=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/\s*-\s*/g,' ')
export function Catalog(){
  const [active,setActive]=useState('')
  const [query,setQuery]=useState('')
  const [selected,select]=useState<CatalogItem>()
  const results=items.filter(i=>(!active||i.categoryId===active) && normalize([i.title,i.shortNote,i.description].join(' ')).includes(normalize(query.trim())))
  function reset(){setActive('');setQuery('');document.querySelector('.tabs')?.scrollTo(0,0)}
  return <div className="wrap content catalog">
    <div className="catalogTitle"><h1>{t.title}</h1><span aria-live="polite">{t.count} · {results.length}</span></div>
    <div className="filters">
      <div className="tabs">{[{id:'',title:t.all},...categories].map(c=>
        <button key={c.id} aria-pressed={active===c.id} onClick={()=>setActive(c.id)}>{c.title}</button>)}</div>
      <label><Search size={17}/><input aria-label={t.search} type="search" value={query} placeholder={t.search} onChange={e=>setQuery(e.target.value)}/></label>
      <button className="reset" title={t.reset} aria-label={t.reset} onClick={reset}><RotateCcw size={17}/></button>
    </div>
    <div className="products">{results.map((item,i)=>
      <article key={item.id} className="productRow">
      <button className="product" onClick={()=>select(item)} aria-haspopup="dialog">
        <Photo item={item} preview lazy={i>=4}/>
        <span className="category">{category(item)}</span>
        <strong>{item.title}</strong><span className="note">{itemDetails(item)}</span>
        <span className="buy"><span className={item.price===null?"price priceOnRequest":"price"}>{price(item)}</span><span>{t.more}<ArrowRight/></span></span>
      </button>
      <CartControl item={item}/>
      </article>)}</div>
    {!results.length && <div className="empty"><h2>{items.length?t.none:t.empty}</h2>
      {items.length?<button className="textLink" onClick={reset}>{t.reset}<RotateCcw/></button>:<ContactActions/>}</div>}
    {selected && <Product item={selected} close={()=>select(undefined)}/>}
  </div>
}
