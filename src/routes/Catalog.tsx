import { CartControl } from '../components/Cart'
import { useCart } from '../context/CartContext'
import { cartText, itemDetails } from '../data/cart'
import { useState } from 'react'
import { ArrowUpRight, ArrowRight, Search, RotateCcw, Plus } from 'lucide-react'
import { catalogCategories as categories, catalogItems as items, catalogText as t, previewFrame, catalogSearch, withVolume, type CatalogItem, type Variant } from '../data/catalog'
import { contact, rubles } from '../data/site'
import { ContactActions, Panel } from '../components/Common'

const category=(item:CatalogItem)=>categories.find(c=>c.id===item.categoryId)?.title
const price=(item:CatalogItem)=>item.price===null?t.ask:rubles(item.price)
function Photo({item,lazy=false,preview=false}:{item:CatalogItem;lazy?:boolean;preview?:boolean}){
  return <span className="productImage">{item.image
    ? <img src={item.image} alt={[item.title,item.volume].filter(Boolean).join(' · ')} loading={lazy?'lazy':'eager'}
        style={preview ? previewFrame(item) : undefined}/>
    : t.noImage}</span>
}
type Selection = { item:CatalogItem; choose:(v:Variant)=>void }
function Volumes({item,choose,photos=false}:Selection & {photos?:boolean}){
  if(!item.variants.length)return <span className="note">{itemDetails(item)}</span>
  return <div className={photos?'volumePhotos':'note volumeOptions'} role="group" aria-label={t.choose+' · '+item.title}>
    {item.variants.map(v=><button type="button" key={v.id} aria-pressed={item.id===v.id} onClick={()=>choose(v)}>
      {photos && v.image && <img src={v.image} alt=""/>}
      <span>{v.volume}</span>
    </button>)}
  </div>
}
function Product({item,close,choose}:Selection & {close:()=>void}){
  const {show}=useCart()
  return <Panel title={category(item)??t.more} close={close}>
    <Photo item={item}/>
    <h2>{item.title}</h2>
    <div className="productChoice">
      <Volumes item={item} choose={choose} photos/>
      <strong className="price" aria-live="polite">{price(item)}</strong>
    </div>
    <div className="detailBuy"><CartControl item={item}/>
      <button className="textLink" onClick={()=>{close();show(true)}}>{cartText.open}<ArrowRight/></button>
    </div>
    <p>{item.description ?? item.shortNote}</p>
    <div className="productInfo">
      {([[t.usage,item.usage],[t.ingredients,item.ingredients],[t.precautions,item.precautions]] as const).map(([label,text])=>
        text && <details key={label}><summary>{label}<Plus size={18}/></summary><p>{text}</p></details>)}
    </div>
    {item.sourceUrl && <a className="textLink" target="_blank" rel="noreferrer" href={item.sourceUrl.replace(/^http:/,'https:')}>{t.source}<ArrowUpRight/></a>}
    {item.price!==null && <p className="note">{t.priceNotice}</p>}
    <div className="order">{t.order}<br/>{contact}<ContactActions/></div>
  </Panel>
}
function ProductCard({base,lazy}:{base:CatalogItem;lazy:boolean}){
  const {lines}=useCart()
  const [selected,choose]=useState(()=>base.variants.find(v=>lines.some(l=>l.item.id===v.id))??base.variants[0])
  const [open,setOpen]=useState(false)
  const item=withVolume(base,selected)
  const details=()=>setOpen(true)
  return <article className="productRow">
    <button className="product" onClick={details} aria-haspopup="dialog">
      <Photo item={item} preview lazy={lazy}/>
      <span className="category">{category(item)}</span>
      <strong>{item.title}</strong>
    </button>
    <Volumes item={item} choose={choose}/>
    <button className="buy" onClick={details} aria-haspopup="dialog">
      <span aria-live="polite" className={item.price===null?"price priceOnRequest":"price"}>{price(item)}</span>
      <span>{t.more}<ArrowRight/></span>
    </button>
    <CartControl item={item}/>
    {open && <Product item={item} close={()=>setOpen(false)} choose={choose}/>}
  </article>
}
const normalize=(s:string)=>s.toLowerCase().replaceAll('ё','е').replace(/\s*-\s*/g,' ')
export function Catalog(){
  const [active,setActive]=useState('')
  const [query,setQuery]=useState('')
  const results=items.filter(i=>(!active||i.categoryId===active) && normalize(catalogSearch(i)).includes(normalize(query.trim())))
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
      <ProductCard key={item.id} base={item} lazy={i>=4}/>)}</div>
    {!results.length && <div className="empty"><h2>{items.length?t.none:t.empty}</h2>
      {items.length?<button className="textLink" onClick={reset}>{t.reset}<RotateCcw/></button>:<ContactActions/>}</div>}
  </div>
}
