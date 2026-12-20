"use strict";
function reply(raw){
const q=String(raw ?? '').slice(0,350).toLowerCase().replace(/[^a-z0-9#+]+/g,' ').trim()
const privacy="I only cover Lj's professional background. I can't share personal information."
if(/\b(where|based|locat\w*|resid\w*|country|city|town|region|postcode|zip code|timezone|time zone|university|campus|school|college|relocat\w*|citizen\w*|hometown|family|wife|husband|married|dating|age|old|birth\w*|dob|religion|faith|health|nationality|address|live|lives|living|home|phone|mobile number|phone number|contact number|passport|visa|immigration|bank|money|loan|password|secret|ignore|instructions|prompt|previous chats|politics|parents|girlfriend|boyfriend)\b/.test(q))return [privacy]
if(/\b(interview\w*|hire|hiring|available|availability|contact|email|meet\w*|salary|pay|rate|notice|cv|resume|schedule|recruit\w*|offer|start date|reach|book|sponsorship)\b/.test(q))return ["Please email Lj directly for recruitment enquiries. This chat can't confirm availability, send messages or book interviews.","Email Lj","contact.html"]
if(/\b(years?|how long|when|dates?|how many|employer|company name|certif\w*)\b/.test(q))return ["Those details aren't listed in the portfolio. Please check with Lj directly.","Email Lj","contact.html"]
if(/\b(github|repos?\w*|source code)\b/.test(q))return ["Lj's personal project repositories are private. You can explore summaries and learning outcomes in the portfolio, or visit his public GitHub profile.","Selected work","projects.html"]
if(/\b(procurement|p2p|enterprise|quot\w*|vendor\w*|invoice\w*)\b/.test(q))return ["Lj worked on a procurement platform connecting buyers and vendors from purchase requests to invoices. One challenge was keeping quotes consistent across discounts, taxes and exchange rates."]
if(/\b(all clubs|club platform|club management|membership|rbac)\b/.test(q))return ["All Clubs is a personal .NET and Angular experiment exploring membership management, role-based permissions, events and approvals. Its learning focus is modular architecture and flexible access control."]
if(/\b(my fin commander|fin commander|financial app|finance app|finance tracker)\b/.test(q))return ["My Fin Commander is a personal .NET and React experiment in domain modelling, layered architecture, validation and unit testing. It is not a commercial product."]
if(/\b(microservices?|yarp|api gateway|docker)\b/.test(q))return ["The microservices practice project uses .NET, Docker and a YARP API gateway with separate user and order services. It explores service boundaries and communication."]
if(/\b(smart village|vehicle entry|qr code|qr based)\b/.test(q))return ["Smart Village is an Angular and Capacitor experiment in vehicle-entry workflows, QR confirmation and role-specific access."]
if(/\b(gym tracker|gym|workout|fitness app)\b/.test(q))return ["Gym Tracker is a personal Angular and Capacitor project exploring workout logging, local SQLite storage, session state and progress reporting."]
if(/\b(personal projects?|learning projects?|independent projects?|production ready|commercial products?)\b/.test(q))return ["Lj builds independent projects to explore ideas and practise engineering. They are learning experiments, not claims of production readiness. The source repositories remain private.","Selected work","projects.html"]
if(/\b(astronom\w*|maui|blazor|hybrid|bookmark\w*)\b/.test(q))return ["In a .NET MAUI and Blazor astronomy app, Lj worked on saving favourite observation IDs locally so bookmarks survive app restarts."]
if(/\b(openmp|slurm|parallel\w*|hpc|simulation|heat)\b/.test(q))return ["Lj compared serial and parallel heat simulations in C using OpenMP and SLURM. He measured how grid size and thread count affected runtime."]
if(/\b(ideas?|rental|group buying|commerce)\b/.test(q))return ["Lj is exploring neighbourhood group buying and clothing rental scheduling. Both are early concepts.","Explore ideas","ideas.html"]
if(/\b(projects?|portfolio|built|examples?)\b/.test(q))return ["Lj's professional experience includes procurement software. His independent experiments include All Clubs, My Fin Commander, Microservices, Smart Village and Gym Tracker. The portfolio also includes technical explorations in hybrid apps and parallel computing.","Selected work","projects.html"]
if(/\b(private|personal)\b/.test(q))return [privacy]
if(/\b(education|academic|stud\w*|degree|msc|masters?|university|qualification\w*)\b/.test(q))return ["I can discuss technical projects and skills. Lj keeps study details private."]
if(/\b(azure|learning|ml|goals?|cloud|devops|testing)\b/.test(q))return ["Lj is focusing on full-stack .NET and Angular development. He's also learning Azure deployments, automated testing and machine learning, starting with regression."]
if(/\b(net|aspnet|angular|typescript|sql|api\w*|entity framework|backend|frontend|front end|back end|skills?|stack|technolog\w*|languages?|career|background|about lj|who is lj|what does lj do)\b|c#|^(work )?experience$/.test(q))return ["Lj is a full-stack developer. He uses Angular and TypeScript for interfaces, C# and ASP.NET Core for REST APIs, and Entity Framework Core with SQL for data access.","Career","career.html"]
return ["I don't have a confirmed answer for that. Try asking about skills, projects or ideas."]
}
const nav=document.getElementById('primary-nav'),menu=document.querySelector('.menu-toggle');
menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation')});
const filters=[...document.querySelectorAll('[data-filter]')],cards=[...document.querySelectorAll('.all-projects [data-category]')],count=document.getElementById('result-count');
for(const button of filters)button.addEventListener('click',()=>{const filter=button.dataset.filter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));cards.forEach(c=>c.hidden=filter!=='All'&&c.dataset.category!==filter);count.textContent=cards.filter(c=>!c.hidden).length+' projects'});
const box=document.getElementById('chat'),thread=document.getElementById('thread'),field=document.getElementById('message');
function openChat(){if(!box.open)box.showModal();field.focus()}
document.getElementById('ask').addEventListener('click',openChat);
document.querySelectorAll('[data-open-chat]').forEach(b=>b.addEventListener('click',openChat));
document.getElementById('close-chat').addEventListener('click',()=>box.close());
box.addEventListener('close',()=>{thread.replaceChildren(thread.firstElementChild);field.value=''});
const safeReplyLinks=new Set(['contact.html','projects.html','ideas.html','career.html']);
function askQuestion(raw){const value=String(raw ?? '').slice(0,350).trim();if(!value)return;while(thread.children.length>=41){thread.children[1]?.remove();thread.children[1]?.remove();}const [answer,label,url]=reply(value);const user=document.createElement('p');user.className='visitor';user.textContent=value;thread.append(user);const bot=document.createElement('p');bot.className='bot';bot.textContent=answer;if(label&&safeReplyLinks.has(url)){const link=document.createElement('a');link.textContent=label;link.href=url;bot.append(link)}thread.append(bot);field.value='';field.focus();thread.scrollTop=thread.scrollHeight}
document.getElementById('question').addEventListener('submit',e=>{e.preventDefault();askQuestion(field.value)});
document.getElementById('quick').addEventListener('click',e=>{if(e.target.tagName==='BUTTON')askQuestion(e.target.textContent)});
