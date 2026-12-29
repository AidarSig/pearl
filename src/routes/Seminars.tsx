import { useState } from 'react'
import { ArrowRight, ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { seminars, seminarText as t, seminarPrice, priceKind, showFilters, seminarFilters, filterSeminars, type SeminarFilter, type Seminar } from '../data/seminars'
import { paths } from '../data/paths'
import { contact, indexOfRow, ui } from '../data/site'
import { ContactActions, Reveal } from '../components/Common'

function Fee({seminar}:{seminar:Seminar}){
  return <span className="seminarFee">{seminarPrice(seminar)}
    {seminar.isPlaceholder && priceKind(seminar)==='paid' && <small>{t.demoPrice}</small>}
  </span>
}

export function Seminars(){
  const [filter,setFilter]=useState<SeminarFilter>('all')
  return <div className="wrap content seminars">
    <div className="kicker">{t.subtitle}</div><h1>{t.title}</h1>
    <div className="registry">
      {showFilters && <div className="tabs priceTabs">{seminarFilters.map(([id,label])=>
        <button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div>}
      <div className="seminarRow labels">{t.columns.map(x=><span key={x}>{x}</span>)}</div>
      {filterSeminars(filter).map(s=><Link className="seminarRow" key={s.id} to={paths.seminars+'/'+s.slug}>
        <span>{s.date}{s.time&&<small>{s.time}</small>}</span>
        <div><h2>{s.title}</h2>{s.isPlaceholder&&<small>{t.example}</small>}</div>
        <span>{s.format}<small>{s.speaker}</small></span>
        <Fee seminar={s}/><span className="textLink">{t.program}<ArrowRight/></span>
      </Link>)}
    </div>
    <Reveal className="booking"><h2>{t.booking}</h2><p>{contact}</p><ContactActions label={t.call}/></Reveal>
  </div>
}
export function SeminarDetail(){
  const { slug }=useParams()
  const s=seminars.find(item=>item.slug===slug)
  return <div className="wrap content detail">
    <Link className="textLink" to={paths.seminars}><ArrowLeft/>{t.back}</Link>
    {!s?<h1>{ui.unavailable}</h1>:<>
      {s.isPlaceholder && <div className="kicker">{t.example}</div>}
      <h1>{s.title}</h1><p>{s.shortSummary}</p>
      <div className="split">
        <dl>{[[t.columns[0],[s.date,s.time].filter(Boolean).join(' · ')],[t.columns[2],s.format+' · '+s.speaker],[t.columns[3],<Fee seminar={s}/>],[t.location,s.location],[t.audience,s.audience]].map(([label,value])=>
          <div key={String(label)}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <div><h2>{t.program}</h2><ol>{s.programModules.map((m,i)=><li key={m}><span className="serial">{indexOfRow(i)}</span>{m}</li>)}</ol>
          <p>{contact}</p><ContactActions label={s.isPlaceholder?t.call:t.register}/></div>
      </div>
    </>}
  </div>
}
