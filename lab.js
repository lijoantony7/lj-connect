"use strict";
const policies={member:["read"],manager:["read","edit","approve"],admin:["read","edit","approve","settings"]};
function permission(role,action){return Object.hasOwn(policies,role)&&policies[role].includes(action);}
function routeRequest(path,available){const route=path==="/api/users/42"?"User API":path==="/api/orders/1001"?"Order API":null;
if(!route)return {target:"No matching route",status:404,body:{error:"Route not found"}};
if(!available)return {target:route,status:503,body:{error:"Service unavailable"}};
return {target:route,status:200,body:route==="User API"?{id:42,name:"Demo User"}:{id:1001,status:"Pending"}};}
const n=20;
function initialGrid(right){return Array.from({length:n},(_,y)=>Array.from({length:n},(_,x)=>x===0?20:x===n-1?right:y===0?15:y===n-1?5:20));}
function stepGrid(grid){let next=grid.map(row=>row.slice()),delta=0;for(let y=1;y<n-1;y++)for(let x=1;x<n-1;x++){next[y][x]=(grid[y-1][x]+grid[y+1][x]+grid[y][x-1]+grid[y][x+1])/4;delta=Math.max(delta,Math.abs(next[y][x]-grid[y][x]));}return {next,delta};}
function init(){
const $=id=>document.getElementById(id);
function check(){let allowed=permission($("role").value,$("action").value);$("permission-result").textContent=allowed?"Allowed · 200":"Denied · 403";$("permission-result").className=allowed?"allowed":"denied";$("permission-explanation").textContent=allowed?"The illustrative policy grants this role the requested action.":"The illustrative policy does not grant this role the requested action.";}
$("check").addEventListener("click",check);$("role").addEventListener("change",check);$("action").addEventListener("change",check);check();
function route(){const r=routeRequest($("route").value,$("availability").value==="up");$("target-service").textContent=r.target;$("route-result").textContent="HTTP "+r.status+" "+({200:"OK",404:"Not Found",503:"Service Unavailable"}[r.status])+"\n"+JSON.stringify(r.body,null,2);}
$("send-request").addEventListener("click",route);route();
const key="lj-connect-lab-bookmarks-v1",valid=["moon","mars","orion"];let stored=[];let persistent=true;
try{const raw=localStorage.getItem(key)||"[]";const parsed=raw.length<=128?JSON.parse(raw):[];if(Array.isArray(parsed))stored=parsed.filter(x=>valid.includes(x));}catch{persistent=false;}
const bookmarks=new Set(stored);
function display(){document.querySelectorAll("[data-item]").forEach(b=>{const selected=bookmarks.has(b.dataset.item);b.setAttribute("aria-pressed",String(selected));b.querySelector(".star").textContent=selected?"★":"☆";});$("bookmark-result").textContent=bookmarks.size+" favourite"+(bookmarks.size===1?"":"s")+(persistent?" · saved on this device":" · session only (storage unavailable)");}
function save(){try{localStorage.setItem(key,JSON.stringify([...bookmarks]));persistent=true;}catch{persistent=false;}display();}
document.querySelectorAll("[data-item]").forEach(b=>b.addEventListener("click",()=>{const id=b.dataset.item;if(bookmarks.has(id))bookmarks.delete(id);else bookmarks.add(id);save();}));$("clear-bookmarks").addEventListener("click",()=>{bookmarks.clear();save();});display();
const boundaryValue=()=>{const value=Number($("boundary").value);return Number.isFinite(value)?Math.min(100,Math.max(30,value)):80;};
let grid=initialGrid(boundaryValue()),iterations=0,timer=null,delta=null;
const canvas=$("heat-grid"),ctx=canvas.getContext("2d"),cell=canvas.width/n;
function draw(){for(let y=0;y<n;y++)for(let x=0;x<n;x++){const t=Math.max(0,Math.min(1,grid[y][x]/100));const hue=220-210*t;ctx.fillStyle="hsl("+hue+",80%,"+(30+24*t)+"%)";ctx.fillRect(x*cell,y*cell,cell,cell);}$("iterations").textContent=iterations;$("delta").textContent=delta===null?"—":delta.toFixed(3)+"°C";}
function step(){for(let i=0;i<10;i++){const res=stepGrid(grid);grid=res.next;delta=res.delta;iterations++;}draw();}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}$("heat-run").textContent="Run";}
function reset(){stop();iterations=0;delta=null;grid=initialGrid(boundaryValue());$("boundary-display").textContent=boundaryValue()+"°C";draw();}
$("boundary").addEventListener("input",reset);$("heat-step").addEventListener("click",()=>{stop();step();});$("heat-run").addEventListener("click",()=>{if(timer!==null){stop();return;}$("heat-run").textContent="Pause";timer=setInterval(()=>{step();if(delta<0.001)stop();},90);});$("heat-reset").addEventListener("click",reset);window.addEventListener("pagehide",stop);draw();
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",init);
