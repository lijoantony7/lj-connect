import {MODELS,appConfig,buildMessages} from './model-config.mjs';
const $=id=>document.getElementById(id);
const load=$('load-model'),unload=$('unload-model'),remove=$('delete-model'),send=$('send'),stop=$('stop'),field=$('prompt'),progress=$('progress'),status=$('model-status'),log=$('chat-log'),picker=$('model-choice'),compat=$('compatibility'),engineLabel=$('chat-engine');
let engine=null,worker=null,state='idle',history=[],epoch=0,available=false,activeModel=null,library=null;
const selected=()=>MODELS[document.querySelector('input[name=model]:checked').value];
function update(){
 load.disabled=!available||state!=='idle';unload.disabled=state==='idle';remove.disabled=state!=='idle';
 picker.disabled=state!=='idle';send.disabled=state!=='ready';field.disabled=state!=='ready';stop.disabled=state!=='generating';
 for(const b of $('suggestions').querySelectorAll('button'))b.disabled=state!=='ready';
 field.placeholder=state==='ready'?'Message your local model…':state==='generating'?'Generating…':'Load a model to begin…';
}
function textMessage(role,text){
 const message=document.createElement('div');message.className='local-message '+role;
 const source=document.createElement('span');source.className='ask-origin';source.textContent=role==='user'?'You':activeModel?activeModel.label+' · on-device':'Ask Lj · on-device';
 const p=document.createElement('p');p.textContent=text;message.append(source,p);log.append(message);while(log.children.length>32)log.firstElementChild.remove();log.scrollTop=log.scrollHeight;return {message,p};
}
async function check(){try{if(!window.isSecureContext||!navigator.gpu)throw Error();const adapter=await navigator.gpu.requestAdapter();if(!adapter)throw Error();available=true;compat.textContent='WebGPU available · model compatibility checked during loading';}catch{available=false;compat.textContent='WebGPU unavailable · use the portfolio knowledge assistant';status.textContent='This browser or device cannot currently load WebLLM.'}update()}
function resetEngine(message='Model unloaded. Cached files remain available.'){
 epoch++;if(worker)worker.terminate();worker=null;engine=null;activeModel=null;history=[];state='idle';progress.value=0;status.textContent=message;engineLabel.textContent='Model not loaded';update();
}
async function start(){
 if(!available||state!=='idle')return;const model=selected(),current=++epoch;state='loading';activeModel=model;progress.value=0;status.textContent='Loading local AI runtime…';engineLabel.textContent=model.label+' · loading';update();
 try{
  library=library||await import('./webllm-v0289.js');
  if(current!==epoch)return;
  worker=new Worker(new URL('./worker.mjs',import.meta.url),{type:'module'});
  const errorPromise=new Promise((_,reject)=>{worker.addEventListener('error',()=>reject(Error('Worker failed')),{once:true})});
  const loading=library.CreateWebWorkerMLCEngine(worker,model.id,{appConfig,initProgressCallback:report=>{if(current!==epoch)return;progress.value=Math.max(0,Math.min(1,Number(report.progress)||0));status.textContent=String(report.text||'Loading model…').slice(0,220)}});
  const result=await Promise.race([loading,errorPromise]);
  if(current!==epoch)return;engine=result;state='ready';progress.value=1;status.textContent='Model ready. Responses run on this device.';engineLabel.textContent=model.label+' · on-device';update();field.focus()
 }catch{if(current===epoch)resetEngine('Unable to load this model. Try the lightweight option, free GPU memory, or use the portfolio assistant.')}
}
async function ask(value){
 value=String(value||'').trim().slice(0,1200);if(state!=='ready'||!engine||!value)return;
 const current=epoch;state='generating';update();field.value='';textMessage('user',value);const {message,p}=textMessage('assistant','Generating…');let answer='';
 try{
  const response=await engine.chat.completions.create({messages:buildMessages(history,value),stream:true,max_tokens:350,temperature:.65});
  for await(const part of response){if(current!==epoch)return;answer+=part.choices?.[0]?.delta?.content||'';p.textContent=answer.slice(0,5000)||'Generating…';log.scrollTop=log.scrollHeight}
  if(current!==epoch)return;answer=answer.trim();p.textContent=answer||'No answer generated. Try another question.';if(answer){history=[...history,{role:'user',content:value},{role:'assistant',content:answer.slice(0,600)}].slice(-4);const copy=document.createElement('button');copy.type='button';copy.className='ask-tool';copy.textContent='Copy';copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(answer);copy.textContent='Copied'}catch{copy.textContent='Select text to copy'}});message.append(copy)}
 }catch{if(current===epoch){p.textContent=answer||'The model could not complete this answer. Try a shorter question or unload and reload.'}}
 finally{if(current===epoch){state='ready';update();field.focus()}}
}
load.addEventListener('click',start);unload.addEventListener('click',()=>resetEngine('Model stopped. Downloaded files may still be cached.'));
stop.addEventListener('click',async()=>{if(state==='generating'&&engine){try{await engine.interruptGenerate()}catch{resetEngine('Generation stopped. Reload the model to continue.')}}});
remove.addEventListener('click',async()=>{if(state!=='idle')return;const m=selected();state='loading';update();status.textContent='Removing cached files…';try{library=library||await import('./webllm-v0289.js');await library.deleteModelAllInfoInCache(m.id,appConfig);status.textContent=m.label+' cached files removed. A future load may download them again.'}catch{status.textContent='Could not remove the model cache. Clear this site’s browser data if needed.'}finally{state='idle';update()}});
$('clear-chat').addEventListener('click',()=>{if(state==='generating'){resetEngine('Chat cleared; model unloaded. Reload to continue.')}history=[];log.replaceChildren();textMessage('assistant','Chat cleared. Ask another question when a model is ready.')});
$('local-form').addEventListener('submit',e=>{e.preventDefault();ask(field.value)});
$('suggestions').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')ask(e.target.textContent)});
window.addEventListener('pagehide',()=>{if(worker)worker.terminate()});window.addEventListener('pageshow',e=>{if(e.persisted)resetEngine()});update();check();
