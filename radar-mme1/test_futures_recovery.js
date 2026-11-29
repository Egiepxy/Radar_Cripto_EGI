'use strict';
const assert=require('node:assert/strict');
const {api,validateBars}=require('./futures-robot');
(async()=>{
 const pause=async()=>{};
 const response=(status,body)=>({status,text:async()=>body});
 let calls=0,diag=[];
 const ok=await api('/fapi/v1/exchangeInfo',{},async()=>++calls===1?response(202,''):response(200,'{"symbols":[{"symbol":"BTCUSDT"}]}'),pause,diag);
 assert.equal(calls,2);assert.equal(ok.symbols[0].symbol,'BTCUSDT');assert.equal(diag[0].http,202);assert.equal(diag[1].ok,true);
 for(const status of [401,403,418,429,451]){
  calls=0;await assert.rejects(api('/fapi/v1/exchangeInfo',{},async()=>{calls++;return response(status,'');},pause,[]),new RegExp(String(status)));assert.equal(calls,1);
 }
 await assert.rejects(api('/fapi/v1/exchangeInfo',{},async()=>response(200,'{}'),pause,[]));
 await assert.rejects(api('/fapi/v1/klines',{},async()=>response(202,''),pause,[]));
 const step=900000,now=step*1000+5000;
 const bars=Array.from({length:61},(_,i)=>{const t=(940+i)*step;return [t,100,105,95,101,10,t+step-1];});
 assert.equal(validateBars(bars,'15m',now).length,60);
 assert.throws(()=>validateBars(bars.slice(0,-2),'15m',now),/atrasados/);
 assert.throws(()=>validateBars(bars.filter((_,i)=>i!==5),'15m',now),/Lacuna/);
 assert.throws(()=>validateBars([bars[0],...bars],'15m',now),/duplicidade/);
 assert.throws(()=>validateBars([...bars,[1001*step,100,105,95,101,10,1002*step-1]],'15m',now),/futuro/);
 const bad=bars.map(x=>[...x]);bad[3][5]='NaN';assert.throws(()=>validateBars(bad,'15m',now),/OHLCV/);
 console.log('Futures LAB V1.3: HTTP, suspensao, candles fechados, lacunas e duplicidades OK');
})().catch(e=>{console.error(e);process.exitCode=1;});
