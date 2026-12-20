export const CONSENT_KEY='cantine-cookie-consent-v1'
export const CONSENT_EVENT='cantine-cookie-consent'
let memoryDenied=false
export function denyAnalyticsInMemory(){memoryDenied=true}
export function readConsent(){
 try{
  const c=JSON.parse(localStorage.getItem(CONSENT_KEY)||'null')
  return c?.version===1&&typeof c.analytics==='boolean'&&Number.isFinite(c.at)&&c.at<=Date.now()&&Date.now()-c.at<180*86400000?c:null
 }catch{return null}
}
export function allowsAnalytics(){
 return !memoryDenied&&readConsent()?.analytics===true&&navigator.doNotTrack!=='1'&&!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl
}
