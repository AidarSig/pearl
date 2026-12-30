import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Check, Copy, Phone, X } from 'lucide-react'
import { site, ui } from '../data/site'

const ease = [0.22,1,0.36,1] as const
export function Reveal({ children, className }: {children:ReactNode; className?:string}) {
  const reduced = useReducedMotion()
  return <motion.div className={className} initial={reduced ? false : {opacity:0.96,y:7}}
    whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:0.28,ease}}>
    {children}
  </motion.div>
}
export function Panel({title,children,close,menu=false}:{
  title:string; children:ReactNode; close:()=>void; menu?:boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  useEffect(()=>{
    const dialog = ref.current!
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialog.showModal()
    return ()=>{ dialog.close(); document.body.style.overflow = prev }
  },[])
  return <dialog ref={ref} aria-label={title} className={menu?'menuPanel':''}
    onCancel={e=>{ e.preventDefault(); close() }} onClick={e=>{if(e.target===ref.current) close()}}>
    <motion.div className="panel" initial={reduced ? false : {x:'100%'}} animate={{x:0}} transition={{duration:.28,ease}}>
      <div className="panelTop"><span>{title}</span><button aria-label={ui.close} onClick={close}><X /></button></div>
      {children}
    </motion.div>
  </dialog>
}
export function PhoneLink({plain=false,studio=false}:{plain?:boolean;studio?:boolean}) {
  const phone=studio?site.studioPhone:site
  return <a className="phone" href={phone.phoneHref}>{!plain && <Phone size={17}/>}{phone.phoneDisplay}</a>
}
export function ContactActions({label=ui.call as string}) {
  const [notice,setNotice] = useState('')
  const timer = useRef<number>(undefined)
  useEffect(()=>()=>clearTimeout(timer.current),[])
  async function copy(){
    try { await navigator.clipboard.writeText(site.phoneDisplay); setNotice(ui.copied) }
    catch { setNotice(ui.copyError) }
    clearTimeout(timer.current)
    timer.current=window.setTimeout(()=>setNotice(''),2800)
  }
  return <div className="actions">
    <a className="button" href={site.phoneHref}><Phone size={16}/>{label}</a>
    <button className="textLink" onClick={copy}>{notice===ui.copied?<Check/>:<Copy/>}{ui.copy}</button>
    <span role="status" className="toast">{notice}</span>
  </div>
}
