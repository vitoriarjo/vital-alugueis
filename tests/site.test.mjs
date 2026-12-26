import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const pages=['index.html','andaimes/index.html','betoneiras/index.html','escoramentos/index.html'];
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
for(const path of pages) test(path+' contact and SEO integrity',()=>{
 const s=read(path);
 assert.match(s,/href="tel:\+5585988333415"/);
 assert.match(s,/href="https:\/\/wa\.me\/5585996892438/);
 assert.doesNotMatch(s,/wa\.me\/5585988333415|tel:\+5585996892438/);
 assert.match(s,/class="hero-actions"/);
 assert.equal([...s.matchAll(/<h1\b/g)].length,1);
 const canonical=s.match(/rel="canonical" href="([^"]+)"/)[1];
 assert.ok(read('sitemap.xml').includes('<loc>'+canonical+'</loc>'));
 for(const m of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);
 const ids=[...s.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'duplicate IDs');
});
test('quote form contract',()=>{
 const s=read('index.html'), js=read('js/main.js');
 for(const id of ['quote-form','quote-status','customer','equipment','quantity','duration','neighborhood','details']) assert.ok(s.includes('id="'+id+'"'),id);
 assert.match(js,/const PHONE = '5585996892438'/);
 assert.match(js,/encodeURIComponent\(lines.join/);
 assert.match(js,/form\.reportValidity\(\)/);
 assert.doesNotMatch(js,/\bfetch\s*\(|sendBeacon|XMLHttpRequest|localStorage|sessionStorage/);
});

test('navigation anchors and simplified catalog',()=>{
 const home=read('index.html');
 for(const path of pages){const s=read(path);for(const m of s.matchAll(/href="(\/?#[^"]+)"/g)){const target=m[1].startsWith('/')?home:s;assert.ok(target.includes('id="'+m[1].split('#')[1]+'"'),path+' '+m[1]);}assert.doesNotMatch(s,/class="contact-choice"/);assert.match(s,/class="container site-nav"/);}
 assert.equal([...home.matchAll(/data-quote-equipment="/g)].length,3);
 assert.match(home,/<details class="quote-extra">/);
 assert.match(read('js/main.js'),/dataset\.quoteEquipment/);
});

import { runInNewContext } from 'node:vm';

function analyticsHarness({config={token:'phc_test',host:'https://us.i.posthog.com'},hostname='vital-alugueis.netlify.app',pathname='/',local=new Map(),session=new Map()}={}) {
 const requests=[], documentListeners={}, windowListeners={};
 const element=()=>({hidden:true,handlers:{},addEventListener(name,fn){this.handlers[name]=fn},focus(){}});
 const elements=Object.fromEntries(['analytics-consent','analytics-preferences','analytics-accept','analytics-reject'].map(id=>[id,element()]));
 const storage=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
 const window={VITAL_ANALYTICS_CONFIG:config,location:{hostname,pathname},crypto:{randomUUID:()=>'11111111-2222-4333-8444-555555555555'},localStorage:storage(local),sessionStorage:storage(session),fetch:(url,options)=>{requests.push({url,options,data:JSON.parse(options.body)});return Promise.resolve({ok:true});},addEventListener:(name,fn)=>windowListeners[name]=fn};
 const document={getElementById:id=>elements[id],addEventListener:(name,fn)=>documentListeners[name]=fn};
 runInNewContext(read('js/analytics.js'),{window,document});
 return {requests,elements,local,session,windowListeners,emit:(detail)=>documentListeners['vital:conversion']?.({detail}),click:id=>elements[id].handlers.click?.()};
}

test('analytics scripts and privacy controls are on every page in order',()=>{
 for(const p of pages){
  const s=read(p);
  for(const id of ['analytics-preferences','analytics-consent','analytics-accept','analytics-reject']) assert.match(s,new RegExp('id="'+id+'"'));
  const a=s.indexOf('/js/analytics-config.js'), b=s.indexOf('/js/analytics.js'), c=s.indexOf('/js/main.js');
  assert.ok(a>=0 && a<b && b<c,p);
 }
 assert.match(read('js/analytics-config.js'),/CONFIG = null/);
});

test('analytics disabled or non-production hostname cannot send or display preferences',()=>{
 for(const o of [{config:null},{hostname:'deploy-preview-16--vital-alugueis.netlify.app'},{config:{token:'phx_private',host:'https://us.i.posthog.com'}},{config:{token:'phc_test',host:'https://evil.example'}}]){
  const h=analyticsHarness(o);
  h.emit({name:'page_viewed',source:'direct'});
  h.click('analytics-accept');
  assert.equal(h.requests.length,0);
  assert.equal(h.elements['analytics-preferences'].hidden,true);
  assert.equal(h.session.size,0);
 }
});

test('no sending or visit identifiers before consent; accept captures current page only',()=>{
 const h=analyticsHarness();
 h.emit({name:'page_viewed',source:'google'});
 h.emit({name:'whatsapp_clicked',section:'inicio'});
 assert.equal(h.requests.length,0);
 assert.equal(h.session.size,0);
 assert.equal(h.elements['analytics-consent'].hidden,false);
 h.click('analytics-accept');
 assert.deepEqual(h.requests.map(r=>r.data.event),['page_viewed']);
 assert.equal(h.requests[0].data.properties.visit_source,'google');
 assert.equal(h.requests[0].options.keepalive,true);
 assert.equal(h.requests[0].options.referrerPolicy,'no-referrer');
 h.emit({name:'page_viewed',source:'google'});
 assert.equal(h.requests.length,1);
});

test('allowlisted properties only, with one contact_intent for a form submit',()=>{
 const h=analyticsHarness();
 h.emit({name:'page_viewed',source:'instagram'});
 h.click('analytics-accept');
 h.emit({name:'quote_form_submitted',source:'instagram',section:'orcamento',equipment:'Andaimes',customer:'PRIVATE',email:'PRIVATE',details:'PRIVATE'});
 h.emit({name:'whatsapp_clicked',source:'instagram',section:'orcamento',equipment:'Andaimes',method:'form',url:'PRIVATE'});
 h.emit({name:'phone_clicked',source:'internal',section:'footer',equipment:'PRIVATE',question_index:'PRIVATE'});
 h.emit({name:'unknown_PRIVATE'});
 assert.deepEqual(h.requests.map(r=>r.data.event),['page_viewed','quote_form_submitted','whatsapp_clicked','contact_intent','phone_clicked','contact_intent']);
 assert.equal(h.requests[3].data.properties.channel,'whatsapp');
 assert.equal(h.requests[5].data.properties.channel,'phone');
 assert.equal(h.requests[5].data.properties.visit_source,'instagram');
 assert.equal(h.requests[0].data.distinct_id,h.requests[5].data.distinct_id);
 for(const r of h.requests){
   assert.doesNotMatch(r.options.body,/PRIVATE/);
   assert.equal(r.data.properties.$process_person_profile,false);
   assert.equal(r.data.properties.$geoip_disable,true);
 }
});

test('reject and revoke stop capture while preserving the site flow',()=>{
 const h=analyticsHarness();
 h.emit({name:'page_viewed',source:'direct'});
 h.click('analytics-reject');
 h.emit({name:'phone_clicked',source:'direct'});
 assert.equal(h.requests.length,0);
 h.click('analytics-preferences');h.click('analytics-accept');
 assert.equal(h.requests.length,1);
 h.click('analytics-preferences');h.click('analytics-reject');
 h.emit({name:'phone_clicked',source:'direct'});
 assert.equal(h.requests.length,1);
 assert.equal(h.session.size,0);
});

test('consented visit source persists through product navigation',()=>{
 const home=analyticsHarness();
 home.emit({name:'page_viewed',source:'google'});home.click('analytics-accept');
 const product=analyticsHarness({pathname:'/andaimes/',local:home.local,session:home.session});
 product.emit({name:'page_viewed',source:'internal',equipment:'Andaimes'});
 assert.equal(product.requests.length,1);
 assert.equal(product.requests[0].data.properties.page,'/andaimes/');
 assert.equal(product.requests[0].data.properties.visit_source,'google');
 assert.equal(product.requests[0].data.distinct_id,home.requests[0].data.distinct_id);
 home.local.set('vital.analytics.preference.v1','rejected');
 product.windowListeners.storage({key:'vital.analytics.preference.v1'});
 product.emit({name:'phone_clicked',source:'internal'});
 assert.equal(product.requests.length,1);
});
