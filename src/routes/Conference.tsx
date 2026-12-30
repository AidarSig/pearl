import { ArrowDown, ArrowUpRight, ArrowRight, Phone, MapPin } from 'lucide-react'
import { conference as c, eventText as e } from '../data/conference'
import { site, region, ui, indexOfRow, rubles } from '../data/site'
import { ContactActions, PhoneLink, Reveal } from '../components/Common'

function Poster(){
  return <section id="poster">
    <div className="poster">
      <div>
        <div className="kicker">{region}</div>
        <h1>{c.title}</h1><p className="subtitle">{c.subtitle}</p>
        <div className="date">{c.date}</div><p>{e.place}</p>
        <p className="tagline">{c.tagline}</p>
        <div className="actions">
          <a className="button" href="#tickets">{e.book}<ArrowDown/></a>
          <a className="textLink" href={site.phoneHref}><Phone/>{ui.callPerson}</a>
        </div>
      </div>
      <figure><img className="pearl" src={c.media.hero} alt={e.photo} fetchPriority="high"/>
        <img className="emblem" alt={e.emblem} src={c.media.emblem}/>
        <figcaption><a className="textLink" href={c.media.posterPreview} target="_blank" rel="noreferrer">{e.poster}<ArrowUpRight/></a></figcaption>
      </figure>
    </div>
    <ul className="highlights">{c.highlights.map(x=><li key={x}>{x}</li>)}</ul>
  </section>
}

function Program(){
  return <section id="program" className="split eventSection">
    <h2>{e.links.program}</h2>
    <ol>{e.program.map(([title,note],i)=><li key={title}>
      <span className="serial">{indexOfRow(i)}</span><div><h3>{title}</h3><p>{note}</p>
        {!i && c.schedule.map(s=><p key={s.time}>{[s.time,s.title,s.speaker].filter(Boolean).join(' · ')}</p>)}
      </div>
    </li>)}</ol>
  </section>
}
function Options(){
  const h=c.hotel
  return <>
    <div id="stay" className="option">
      <div><h3>{e.stay}</h3><p>{e.hotel} · {h.dates} · {e.nights}</p></div>
      <div><strong>{rubles(h.perPersonTotal)}{e.perPerson}</strong>
        <p>{rubles(h.roomPerNight)}{e.night} = {rubles(h.perPersonPerNight)}{e.each}.</p>
        <p>{e.included} {h.included.join(', ').toLowerCase()}. {h.location}.</p>
      </div>
    </div>
    <div className="option">
      <div><h3>{e.excursions}</h3><p>{e.separately}</p></div>
      <div><strong>~{rubles(c.extras.approximatePricePerPerson)}{e.perPerson}</strong>
        <p>{c.extras.destinations.join(' · ')}.</p><p>{c.extras.transfer}.</p>
      </div>
    </div>
  </>
}
function Booking(){
  return <Reveal className="registration">
    <h3>{e.join}</h3>
    <ol className="steps">{c.registrationSteps.map((step,i)=><li key={step.text}>
      <span className="serial">{indexOfRow(i)}</span>{i<2 && <ArrowRight/>}
      <p>{step.text}{'amount' in step && ' · '+rubles(step.amount)}</p>
      {'phone' in step && <PhoneLink plain/>}
      {'deadline' in step && <strong>{e.before} {step.deadline}</strong>}
    </li>)}</ol>
    <div className="deadline"><div>{e.payment}<strong>{e.before} {c.hotelPaymentDeadline}</strong></div><p>{c.hotelPaymentNote}</p></div>
    <div className="quote"><blockquote>«{c.organizerNote.text}»</blockquote>
      <p>{c.organizerNote.author} · <PhoneLink plain/></p><ContactActions label={ui.callPerson}/>
    </div>
  </Reveal>
}
function Tickets(){
  return <section className="eventSection" id="tickets">
    <h2>{e.links.tickets}</h2>
    <div className="tickets">{c.tickets.map(ticket=><div key={ticket.title}>
      <h3>{ticket.title}</h3><strong>{rubles(ticket.price)}</strong>
      <ul>{ticket.includes.map(x=><li key={x}>{x}</li>)}
        {ticket.option && <li>{ticket.option.title} · +{rubles(ticket.option.surcharge)}</li>}
      </ul>
    </div>)}</div>
    <Options/><Booking/>
  </section>
}
function Venue(){
  return <section className="eventSection" id="venue">
    <h2>{e.links.venue}</h2>
    <div className="venues">
      <div><h3>{e.hotel}</h3><p>{c.hotel.address}</p><p className="note">{e.venueNote}</p><p>{c.hotel.location}</p>
        <div className="actions"><a className="button" href={e.mapsUrl} target="_blank" rel="noreferrer"><MapPin/>{e.maps}</a>
          <a className="textLink" href="#stay">{e.back}</a></div>
      </div>
      <div><h3>{site.studioName}</h3><p>{site.address}</p><PhoneLink studio/><p className="note">{e.studio} · {site.contactPerson}</p><PhoneLink/></div>
    </div>
  </section>
}
export function Conference(){
  return <div className="wrap event">
    <nav className="anchors">{Object.entries(e.links).map(([id,title])=><a key={id} href={'#'+id}>{title}</a>)}</nav>
    <Poster/><Program/><Tickets/><Venue/>
  </div>
}
