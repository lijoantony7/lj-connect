"use strict";
function gradientStep(w,alpha){return w-alpha*2*(w-3)}
const trainX=[-2,-1,0,1,2],testX=[-3,3],target=x=>x*x+2;
function polynomialFit(degree,xs,ys){
 const n=degree+1,a=Array.from({length:n},(_,i)=>Array.from({length:n+1},(_,j)=>xs.reduce((sum,x,k)=>sum+(j===n?ys[k]*x**i:x**(i+j)),0)));
 for(let i=0;i<n;i++){let pivot=i;for(let j=i+1;j<n;j++)if(Math.abs(a[j][i])>Math.abs(a[pivot][i]))pivot=j;[a[i],a[pivot]]=[a[pivot],a[i]];const v=a[i][i];if(Math.abs(v)<1e-12)throw Error("Singular fit");for(let j=i;j<=n;j++)a[i][j]/=v;for(let k=0;k<n;k++){if(k===i)continue;const factor=a[k][i];for(let j=i;j<=n;j++)a[k][j]-=factor*a[i][j]}}
 return a.map(row=>row[n]);
}
function predict(c,x){return c.reduce((sum,v,i)=>sum+v*x**i,0)}
function mse(c,xs){return xs.reduce((sum,x)=>sum+(predict(c,x)-target(x))**2,0)/xs.length}
function sortTrace(input,method){
 const a=input.slice(),trace=[{a:a.slice(),comparisons:0,moves:0,focus:[]}];let comparisons=0,moves=0;
 const record=focus=>trace.push({a:a.slice(),comparisons,moves,focus});
 if(method==="bubble"){for(let end=a.length-1;end>0;end--){let swapped=false;for(let i=0;i<end;i++){comparisons++;if(a[i]>a[i+1]){[a[i],a[i+1]]=[a[i+1],a[i]];moves+=2;swapped=true}record([i,i+1])}if(!swapped)break}}
 else{for(let i=1;i<a.length;i++){const val=a[i];let j=i-1;while(j>=0){comparisons++;if(a[j]<=val)break;a[j+1]=a[j];moves++;j--}a[j+1]=val;moves++;record([j+1,i])}}
 return trace;
}
function lookupCounts(target,n=1000){let scan=0,binary=0,found=false;for(let i=1;i<=n;i++){scan++;if(i===target){found=true;break}}let l=1,r=n;while(l<=r){binary++;const m=Math.floor((l+r)/2);if(m===target)break;if(m<target)l=m+1;else r=m-1}return {scan,binary,found}}
function balance(healthy,requests=10){const counts=healthy.map(()=>0),active=healthy.map((v,i)=>v?i:-1).filter(i=>i!==-1);if(!active.length)return {counts,failed:requests};for(let i=0;i<requests;i++)counts[active[i%active.length]]++;return {counts,failed:0}}
function practiceChecks(){const linear=polynomialFit(1,trainX,trainX.map(target)),quad=polynomialFit(2,trainX,trainX.map(target)),a=[7,3,9,1,4,5],sorted=a.slice().sort((x,y)=>x-y);return [
["Stable gradient update lowers loss",Math.abs(gradientStep(-2,.2)-3)<5],
["Oversized learning rate can increase loss",Math.abs(gradientStep(-2,1.1)-3)>5],
["Quadratic model reproduces held-out synthetic values",mse(quad,testX)<1e-10],
["Linear model has larger held-out error",mse(linear,testX)>mse(quad,testX)],
["Bubble sort produces ascending output",JSON.stringify(sortTrace(a,"bubble").at(-1).a)===JSON.stringify(sorted)],
["Insertion sort produces ascending output",JSON.stringify(sortTrace(a,"insertion").at(-1).a)===JSON.stringify(sorted)],
["Sorted lookup uses fewer comparisons for the last key",lookupCounts(1000).binary<lookupCounts(1000).scan],
["Missing lookup reports not found",!lookupCounts(1001).found],
["Round robin excludes unhealthy targets",balance([true,false,true]).counts.join(",")==="5,0,5"],
["All unavailable instances fail safely",balance([false,false,false]).failed===10]
]}
function initPractice(){
const $=id=>document.getElementById(id);
function plot(canvas,xmin,xmax,ymin,ymax,fn,points){
 const ctx=canvas.getContext("2d"),w=canvas.width,h=canvas.height,m=32,X=x=>m+(x-xmin)/(xmax-xmin)*(w-m*2),Y=y=>h-m-(y-ymin)/(ymax-ymin)*(h-m*2);
 ctx.fillStyle="#0e1728";ctx.fillRect(0,0,w,h);ctx.strokeStyle="#334967";ctx.lineWidth=1;
 for(let i=0;i<=4;i++){const x=m+(w-2*m)*i/4,y=m+(h-2*m)*i/4;ctx.beginPath();ctx.moveTo(x,m);ctx.lineTo(x,h-m);ctx.moveTo(m,y);ctx.lineTo(w-m,y);ctx.stroke()}
 ctx.fillStyle="#c4d1ea";ctx.font="12px system-ui";ctx.fillText(String(xmin),m,h-9);ctx.fillText(String(xmax),w-m-15,h-9);ctx.fillText(String(ymax),3,m+3);ctx.fillText(String(ymin),3,h-m);
 ctx.save();ctx.beginPath();ctx.rect(m,m,w-2*m,h-2*m);ctx.clip();ctx.beginPath();ctx.strokeStyle="#b1c2ff";ctx.lineWidth=2;
 for(let i=0;i<=160;i++){const x=xmin+(xmax-xmin)*i/160,y=fn(x);if(i===0)ctx.moveTo(X(x),Y(y));else ctx.lineTo(X(x),Y(y))}ctx.stroke();
 for(const [x,y,color] of points){ctx.beginPath();ctx.fillStyle=color;ctx.arc(X(x),Y(y),5,0,Math.PI*2);ctx.fill()}ctx.restore();
}
let w=-2,iteration=0;
function drawGradient(){const loss=(w-3)**2;$("gd-result").textContent="Step "+iteration+" · w = "+w.toFixed(3)+" · loss = "+loss.toFixed(3)+(Math.abs(w-3)>9?" · outside chart":"");plot($("gd-chart"),-6,12,0,81,x=>(x-3)**2,[[w,loss,"#76dbb2"]])}
function advance(count){for(let i=0;i<count&&iteration<100&&Math.abs(w)<1e6;i++){w=gradientStep(w,Number($("learning-rate").value));iteration++}drawGradient()}
$("gd-step").addEventListener("click",()=>advance(1));$("gd-ten").addEventListener("click",()=>advance(10));$("gd-reset").addEventListener("click",()=>{w=-2;iteration=0;drawGradient()});$("learning-rate").addEventListener("change",()=>{w=-2;iteration=0;drawGradient()});drawGradient();
function fit(){const degree=Number($("model-degree").value),c=polynomialFit(degree,trainX,trainX.map(target));$("fit-result").textContent="Coefficients (constant first): "+c.map(v=>v.toFixed(3)).join(", ")+" · train MSE "+mse(c,trainX).toFixed(3)+" · test MSE "+mse(c,testX).toFixed(3);plot($("fit-chart"),-3.5,3.5,0,16,x=>predict(c,x),[...trainX.map(x=>[x,target(x),"#9bb7ff"]),...testX.map(x=>[x,target(x),"#76dbb2"])])}
$("fit-model").addEventListener("click",fit);$("model-degree").addEventListener("change",fit);fit();
let trace=[],step=0;function showSort(){const row=trace[step],canvas=$("sort-chart"),ctx=canvas.getContext("2d");ctx.fillStyle="#0e1728";ctx.fillRect(0,0,canvas.width,canvas.height);const gap=12,bw=(canvas.width-gap*(row.a.length+1))/row.a.length;row.a.forEach((v,i)=>{const x=gap+i*(bw+gap),height=v/10*210,y=canvas.height-35-height;ctx.fillStyle=row.focus.includes(i)?"#76dbb2":"#9bb7ff";ctx.fillRect(x,y,bw,height);ctx.fillStyle="#eef1fb";ctx.font="16px system-ui";ctx.fillText(String(v),x+bw/2-5,canvas.height-13)});$("sort-output").textContent="Array: ["+row.a.join(", ")+"] · comparisons: "+row.comparisons+" · array writes: "+row.moves+(step===trace.length-1?" · complete":"")}
function resetSort(){trace=sortTrace([7,3,9,1,4,5],$("sort-method").value);step=0;showSort()}
$("sort-method").addEventListener("change",resetSort);$("sort-reset").addEventListener("click",resetSort);$("sort-step").addEventListener("click",()=>{step=Math.min(step+1,trace.length-1);showSort()});$("sort-finish").addEventListener("click",()=>{step=trace.length-1;showSort()});resetSort();
function lookup(){const r=lookupCounts(Number($("lookup-key").value));$("lookup-result").textContent=(r.found?"Key found":"Key not found")+" · linear scan: "+r.scan+" comparisons · sorted lookup: "+r.binary+" comparisons."}
$("lookup-run").addEventListener("click",lookup);lookup();
function distribute(){const r=balance([...document.querySelectorAll("[data-instance]")].map(b=>b.checked));$("balance-result").textContent=r.failed?r.failed+" requests failed · no healthy instance": "10 requests distributed among healthy instances.";const meters=$("balance-meters");meters.replaceChildren();r.counts.forEach((n,i)=>{const row=document.createElement("div"),label=document.createElement("span"),meter=document.createElement("progress");label.textContent="Instance "+"ABC"[i]+": "+n+" requests";meter.max=10;meter.value=n;meter.setAttribute("aria-label",label.textContent);row.append(label,meter);meters.append(row)})}
$("balance-run").addEventListener("click",distribute);distribute();
$("run-practice-checks").addEventListener("click",()=>{const results=practiceChecks();$("practice-results").replaceChildren();for(const [label,pass] of results){const li=document.createElement("li");li.className=pass?"allowed":"denied";li.textContent=(pass?"PASS · ":"FAIL · ")+label;$("practice-results").append(li)}$("practice-summary").textContent=results.filter(x=>x[1]).length+" of "+results.length+" checks passed"});
}
if(typeof document!=="undefined")document.addEventListener("DOMContentLoaded",initPractice);
