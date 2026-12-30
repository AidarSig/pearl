import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowUp, Menu } from 'lucide-react'
import { paths } from '../data/paths'
import { meta } from '../data/pages'
import { navigation, site, ui } from '../data/site'
import { Cart } from './Cart'
import { Panel, PhoneLink } from './Common'

function Brand(){
  return <Link to={paths.home} className="brand">
    <img src={site.icon} width={32} height={32} alt=""/>
    <span>{site.brandName}<small>{site.regionLabel}</small></span>
  </Link>
}
export function Layout({children}:{children:ReactNode}) {
  const [open,setOpen]=useState(false)
  const {pathname,hash}=useLocation()
  useLayoutEffect(()=>{
    setOpen(false)
    const page=meta[pathname.replace(/\/$/,'')||'/']
    document.title=page?.[0] ?? ui.unavailable
    document.querySelector('meta[name=description]')?.setAttribute('content',page?.[1]??'')
    if(hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo(0,0)
  },[pathname,hash])
  const links=navigation.map(n=><NavLink key={n.to} to={n.to} onClick={()=>setOpen(false)}>{n.title}</NavLink>)
  return <>
    <a className="skip" href="#main">{ui.skip}</a>
    <header><div className="wrap mast"><Brand/><nav>{links}</nav><PhoneLink/>
      <button className="burger" aria-label={ui.menu} aria-expanded={open} onClick={()=>setOpen(true)}><Menu/></button>
    </div></header>
    {open && <Panel title={ui.menu} menu close={()=>setOpen(false)}>
      <nav><Link to="/" onClick={()=>setOpen(false)}>{ui.home}</Link>{links}</nav><PhoneLink/>
    </Panel>}
    <main id="main">{children}</main>
    <footer><div className="wrap foot">
      <div><Brand/><p>{site.studioName}</p></div>
      <nav><Link to="/">{ui.home}</Link>{navigation.map(n=><Link key={n.to} to={n.to}>{n.full}</Link>)}</nav>
      <address>{site.address}
        <div>{ui.studio}<PhoneLink plain studio/></div>
        <div>{site.contactPerson}<PhoneLink plain/></div>
      </address>
      <button aria-label={ui.backTop} onClick={()=>window.scrollTo(0,0)}><ArrowUp/></button>
    </div></footer>
    <Cart/>
  </>
}
