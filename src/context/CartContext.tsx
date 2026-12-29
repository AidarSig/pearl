import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { cartKey, changeQuantity, parseCart, summarize, type Summary } from '../data/cart'

interface CartState extends Summary {
  opened:boolean
  show:(visible:boolean)=>void
  adjust:(itemId:string,delta:number)=>void
  clear:()=>void
}
const CartContext=createContext<CartState|null>(null)
export function CartProvider({children}:{children:ReactNode}){
  const [entries,setEntries]=useState(()=>{
    try {return parseCart(localStorage.getItem(cartKey))}
    catch {return []}
  })
  const [opened,show]=useState(false)
  useEffect(()=>{
    try {
      if(entries.length) localStorage.setItem(cartKey,JSON.stringify(entries))
      else localStorage.removeItem(cartKey)
    } catch { /* В приватном режиме сохраняем выбор в памяти страницы. */ }
  },[entries])
  const adjust=(id:string,delta:number)=>setEntries(prev=>changeQuantity(prev,id,delta))
  return <CartContext.Provider value={{...summarize(entries),opened,show,adjust,clear:()=>setEntries([])}}>
    {children}
  </CartContext.Provider>
}
export function useCart(){
  const cart=useContext(CartContext)
  if(!cart) throw new Error('CartProvider')
  return cart
}
