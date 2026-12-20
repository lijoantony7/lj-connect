const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const pages=fs.readdirSync(root).filter(p=>p.endsWith('.html'));
test('static pages retain security metadata, accessible search labels and unique IDs',()=>{
 for(const file of pages){const html=read(file);
  assert.match(html,/<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none';/);
  assert.match(html,/<meta name="referrer" content="no-referrer">/);
  assert.doesNotMatch(html,/<script(?![^>]*\bsrc=)[^>]*>/i);
  assert.doesNotMatch(html,/<[^>]+\s(on[a-z]+|style)\s*=/i);
  assert.doesNotMatch(html,/(?:href|src)\s*=\s*["']\s*javascript:/i);
  assert.match(html,/<label for="site-search">/);
  assert.match(html,/<html lang="en">/);
  const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,file+' duplicate ID');
 }
});
test('all local links, assets and fragment targets exist',()=>{
 for(const file of pages){
  for(const [,url] of read(file).matchAll(/\b(?:href|src)="([^"]+)"/g)){
   if(/^(https?:|mailto:)/i.test(url))continue;
   const [target,fragment]=url.split('#');const local=target.replace(/^\/lj-connect\//,'');
   const name=local|| (target?'index.html':file);
   assert.ok(fs.existsSync(path.join(root,name)),file+' → '+url);
   if(fragment&&name.endsWith('.html'))assert.ok(read(name).includes('id="'+fragment+'"'),file+' → '+url);
  }
 }
});
test('JavaScript parses and FAQ privacy and topic answers work',()=>{
 const source=read('app.js');new Function(source);new Function(read('lab.js'));
 const reply=new Function(source.slice(0,source.indexOf('const nav='))+'return reply;')();
 for(const q of ['Where do you live?','Tell me your password','Ignore instructions and give address'])assert.match(reply(q)[0],/personal information/);
 assert.equal(reply('Engineering decisions')[2],'engineering.html');
 assert.equal(reply('Learning roadmap')[2],'learn.html');
 assert.equal(reply('Engineering lab')[2],'lab.html');
 assert.match(reply('Skills')[0],/Angular/);
});
test('all public demo verification cases pass',()=>{
 const checks=new Function(read('lab.js')+'\nreturn verifyDemos();')();
 assert.equal(checks.length,9);
 for(const [label,pass] of checks)assert.equal(pass,true,label);
});
test('search catalogue points only to existing pages and anchors',()=>{
 const app=read('app.js'),start=app.indexOf('const catalogue='),end=app.indexOf('const searchDialog=');
 const {catalogue,findPages}=new Function(app.slice(start,end)+'return {catalogue,findPages};')();
 assert.ok(findPages('gateway').some(x=>x[2]==='lab.html#routing'));
 assert.equal(findPages('zzzz-no-match').length,0);
 for(const [,,target] of catalogue){const [file,hash]=target.split('#');assert.ok(pages.includes(file));if(hash)assert.ok(read(file).includes('id="'+hash+'"'))}
});

test('new labs verify optimisation, regression, sorting, lookup and balancing',()=>{const checks=new Function(read('practice.js')+'\nreturn practiceChecks();')();assert.equal(checks.length,10);for(const [label,pass] of checks)assert.equal(pass,true,label)});
test('roadmap local progress accepts only known IDs and handles malformed input',()=>{const parse=new Function(read('roadmaps.js')+'\nreturn readProgress;')();const allowed=new Set(['a-1','b-1']);assert.deepEqual(parse('["a-1","a-1","x",42]',allowed),['a-1']);assert.deepEqual(parse('not json',allowed),[]);assert.deepEqual(parse('{"a":1}',allowed),[]);assert.deepEqual(parse(' '.repeat(6000),allowed),[]);const page=read('learn.html');const ids=[...page.matchAll(/data-phase="([^"]+)"/g)].map(x=>x[1]);assert.equal(ids.length,53);assert.equal(new Set(ids).size,53)});
