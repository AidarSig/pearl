import { Link } from 'react-router-dom'
import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { site, ui, studio, indexOfRow } from '../data/site'
import { conference as c, eventText as e } from '../data/conference'
import { catalogSummary } from '../data/catalog'
import { paths } from '../data/paths'
import { ContactActions, PhoneLink, Reveal } from '../components/Common'

export function Home(){
  const notes=[catalogSummary, studio, e.name+' · '+e.shortDate]
  return <>
    <div className="front">
      <section className="hero">
        <picture><source media="(max-width: 700px)" srcSet={c.media.hero}/>
          <img src={site.hero} alt={ui.heroAlt} fetchPriority="high"/>
        </picture>
        <div className="wrap"><div className="heroIdentity"><img src={c.media.emblem} width={76} height={76} alt=""/><div className="kicker">{site.roleLabel}</div></div>
          <h1>{site.brandName}</h1>
          <p>{studio}</p>
        </div>
      </section>
      <nav className="portals wrap">{site.homeBlocks.map((b,i)=>
        <Link key={b.to} to={b.to}>
          <span className="serial">{indexOfRow(i)}</span>
          {b.to===paths.conference ? <img className="portalSign" src={c.media.emblem} alt="" width={40} height={40}/> : b.to===paths.catalog ? null : <ArrowUpRight/>}
          <span className="portalTitle">{b.title}</span><span className="note">{notes[i]}{b.to===paths.catalog && <span className="orderCue">{ui.order}<ArrowRight/></span>}</span>
        </Link>)}
      </nav>
    </div>
    <Reveal className="wrap contacts">
      <div><span className="kicker">{studio}</span><p>{site.address}</p><PhoneLink studio/></div>
      <div><span className="kicker">{ui.contact}</span><p>{site.contactPerson} · <PhoneLink plain/></p><ContactActions/></div>
      <Link to={paths.conference}><span className="kicker">{ui.next}</span><p>{e.shortDate} · {e.hotel}</p>
        <span className="textLink">{e.name}<ArrowUpRight/></span></Link>
    </Reveal>
  </>
}
