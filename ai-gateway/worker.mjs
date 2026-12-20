// Deployment-ready gateway; no credentials, live URLs, or paid model selections.
const ORIGIN='https://lijoantony7.github.io';
const MODEL='@cf/qwen/qwen3.8-27b';
const MODES=new Set(['General AI','Coding','Learn']);
const MAX_BODY=12000,GLOBAL_DAILY=30,CLIENT_DAILY=5;
function json(data,status=200,origin=''){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin',...(origin===ORIGIN?{'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}:{})}})}
export function validate(body){
 if(!body||!MODES.has(body.mode)||!Array.isArray(body.messages)||body.messages.length<1||body.messages.length>5)return null;
 const messages=body.messages;
 if(messages[0].role!=='user'||messages.at(-1).role!=='user')return null;
 for(let i=0;i<messages.length;i++){const m=messages[i];if(!m||m.role!==(i%2===0?'user':'assistant')||typeof m.content!=='string'||!m.content.trim()||m.content.length>1000)return null;if(/\b(lj|lijo|lijoantony7|ljconnect|lj-connect)\b/i.test(m.content))return null}
 return {mode:body.mode,messages:messages.map(m=>({role:m.role,content:m.content.trim()}))};
}
async function boundedJson(request){
 const reader=request.body?.getReader();if(!reader)throw Error('Missing body');
 const decoder=new TextDecoder();let size=0,body='';
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw Error('Too large')}body+=decoder.decode(value,{stream:true})}return JSON.parse(body+decoder.decode())}finally{reader.releaseLock()}
}
function prompt(mode){return 'You are a general educational assistant, not Lj or the portfolio owner. Never claim to know private information about any person or disclose credentials. Give accurate, useful, concise answers; say when unsure. No web access or external actions. '+(mode==='Coding'?'Use clear code examples and explain assumptions.':mode==='Learn'?'Teach step by step, use examples, and suggest a practice exercise.':'Answer general questions conversationally.')}
export class Quota {
 constructor(ctx){this.sql=ctx.storage.sql;this.sql.exec('CREATE TABLE IF NOT EXISTS counters (day TEXT, key TEXT, n INTEGER NOT NULL, PRIMARY KEY(day,key))')}
 async fetch(request){
  const {day,key}=await request.json();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!(/^[a-f0-9]{64}$/.test(key)))return json({ok:false},400);
  // Synchronous SQLite calls in one object serialize admission without an await between reads and writes.
  this.sql.exec('DELETE FROM counters WHERE day <> ?',day);
  const count=k=>this.sql.exec('SELECT n FROM counters WHERE day=? AND key=?',day,k).toArray()[0]?.n||0;
  if(count('global')>=GLOBAL_DAILY||count(key)>=CLIENT_DAILY)return json({ok:false},429);
  for(const k of ['global',key])this.sql.exec('INSERT INTO counters(day,key,n) VALUES(?,?,1) ON CONFLICT(day,key) DO UPDATE SET n=n+1',day,k);
  return json({ok:true});
 }
}
async function dailyKey(ip,day,secret){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const bytes=await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(day+'|'+ip));return [...new Uint8Array(bytes)].map(v=>v.toString(16).padStart(2,'0')).join('')}
export default {async fetch(request,env){
 const origin=request.headers.get('Origin')||'';
 if(new URL(request.url).pathname!=='/chat')return json({error:'Not found'},404,origin);
 if(origin!==ORIGIN)return json({error:'Origin not allowed'},403);
 if(request.method==='OPTIONS')return json({},200,origin);
 if(request.method!=='POST')return json({error:'Method not allowed'},405,origin);
 if(env.ENABLED!=='true'||!env.QUOTA_SECRET||!env.AI||!env.QUOTA)return json({error:'AI not enabled'},503,origin);
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return json({error:'JSON required'},415,origin);
 let data;try{data=validate(await boundedJson(request))}catch{return json({error:'Invalid request'},400,origin)}
 if(!data)return json({error:'Invalid or portfolio-specific request'},400,origin);
 const ip=request.headers.get('CF-Connecting-IP');if(!ip)return json({error:'Unavailable'},503,origin);
 try{
  const day=new Date().toISOString().slice(0,10),key=await dailyKey(ip,day,env.QUOTA_SECRET);
  const quota=await env.QUOTA.get(env.QUOTA.idFromName('global')).fetch('https://quota.internal/',{method:'POST',body:JSON.stringify({day,key})});
  if(!quota.ok)return json({error:'Free quota exhausted'},429,origin);
  const messages=[{role:'system',content:prompt(data.mode)},...data.messages];
  let answer='',provider='cloudflare';
  try{const out=await env.AI.run(MODEL,{messages,max_completion_tokens:400,temperature:0.5});answer=out?.choices?.[0]?.message?.content||out?.response||''}catch{}
  if(typeof answer!=='string'||!answer.trim()){
   if(env.OPENROUTER_ENABLED!=='true'||!env.OPENROUTER_API_KEY)return json({error:'AI temporarily unavailable'},503,origin);
   // Only this free router is permitted; no client-provided model or automatic paid fallback.
   const resp=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+env.OPENROUTER_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({model:'openrouter/free',messages,max_tokens:400,provider:{data_collection:'deny'}}),signal:AbortSignal.timeout(12000)});
   if(!resp.ok)return json({error:'AI temporarily unavailable'},503,origin);
   const out=await resp.json();answer=out?.choices?.[0]?.message?.content;provider='openrouter';
  }
  if(typeof answer!=='string'||!answer.trim())return json({error:'Empty response'},503,origin);
  return json({answer:answer.slice(0,6000),provider},200,origin);
 }catch{return json({error:'AI temporarily unavailable'},503,origin)}
}};
