'use client'
import {useEffect} from 'react'
import {usePathname} from 'next/navigation'
import {createClient} from '@/lib/supabase'
import {allowsAnalytics,CONSENT_EVENT} from '@/lib/cookie-consent'
export default function PageTracker(){
 const pathname=usePathname()
 useEffect(()=>{
  if(/^\/(admin|dashboard|profilo|login|registrati|accesso-password|benvenuto|rivendica-scheda|api)(\/|$)/.test(pathname))return
  let recorded=false
  function record(){
   if(recorded||!allowsAnalytics())return
   recorded=true
   let referrer:string|null=null
   try{if(document.referrer)referrer=new URL(document.referrer).hostname}catch{}
   const device=/mobi|android|iphone/i.test(navigator.userAgent)?'mobile':/ipad|tablet/i.test(navigator.userAgent)?'tablet':'desktop'
   void createClient().from('visite_log').insert({path:pathname,referrer,user_agent:device}).then(()=>{})
  }
  record();window.addEventListener(CONSENT_EVENT,record)
  return()=>window.removeEventListener(CONSENT_EVENT,record)
 },[pathname])
 return null
}
