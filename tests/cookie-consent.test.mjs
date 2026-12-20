import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import ts from 'typescript'
test('statistics require valid consent and respect privacy signals and storage failures',()=>{
 let saved=null,broken=false
 const navigator={doNotTrack:'0',globalPrivacyControl:false}
 const exports={}
 const code=ts.transpileModule(readFileSync(new URL('../lib/cookie-consent.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText
 vm.runInNewContext(code,{exports,Date,navigator,localStorage:{getItem(){if(broken)throw Error('blocked');return saved}}})
 const set=(analytics,at=Date.now())=>{saved=JSON.stringify({version:1,analytics,at})}
 assert.equal(exports.allowsAnalytics(),false)
 set(false);assert.equal(exports.allowsAnalytics(),false)
 set(true);assert.equal(exports.allowsAnalytics(),true)
 navigator.doNotTrack='1';assert.equal(exports.allowsAnalytics(),false)
 navigator.doNotTrack='0';navigator.globalPrivacyControl=true;assert.equal(exports.allowsAnalytics(),false)
 navigator.globalPrivacyControl=false;set(true,Date.now()-181*86400000);assert.equal(exports.allowsAnalytics(),false)
 set(true);broken=true;assert.equal(exports.allowsAnalytics(),false)
 broken=false;exports.denyAnalyticsInMemory();assert.equal(exports.allowsAnalytics(),false)
})
