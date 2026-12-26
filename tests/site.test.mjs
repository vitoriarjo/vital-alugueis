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

import { configureSeo } from '../scripts/configure-seo.mjs';

test('SEO metadata, structured data, catalog links and sitemap are coherent', () => {
 const base='https://vital-alugueis.netlify.app/';
 const canonicalSet=new Set(),titles=new Set(),descriptions=new Set();
 let business;
 for(const p of pages) {
  const s=read(p), slug=p==='index.html'?'':p.replace('index.html',''), canonical=base+slug;
  const image=base+(slug?slug.slice(0,-1)+'.webp':'hero.webp');
  assert.equal(s.match(/rel="canonical" href="([^"]+)"/)[1],canonical);
  assert.equal(s.match(/property="og:url" content="([^"]+)"/)[1],canonical);
  assert.equal(s.match(/property="og:image" content="([^"]+)"/)[1],image);
  assert.equal(s.match(/name="twitter:image" content="([^"]+)"/)[1],image);
  assert.match(s,/property="og:image:alt" content="Imagem ilustrativa/);
  assert.match(s,/name="robots" content="index, follow"/);
  assert.ok(s.includes('src="/'+image.slice(base.length)+'"'));
  const title=s.match(/<title>([^<]+)<\/title>/)[1];
  const desc=s.match(/name="description" content="([^"]+)"/)[1];
  assert.match(title,/Caucaia/);assert.match(desc,/Caucaia/);
  canonicalSet.add(canonical);titles.add(title);descriptions.add(desc);
  const g=JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const b=g.find(n=>n['@type']==='LocalBusiness');
  assert.equal(b['@id'],base+'#empresa');
  assert.equal(b.telephone,'+55-85-98833-3415');
  assert.equal(b.contactPoint.url,'https://wa.me/5585996892438');
  assert.equal(b.address.addressLocality,'Caucaia');
  assert.equal(b.areaServed.name,'Caucaia');
  assert.equal(b.address.streetAddress,'Rua São Thomáz de Aquino, 42');
  if(business) assert.deepEqual(b,business);
  else business=b;
  const page=g.find(n=>n['@type']==='WebPage');
  assert.equal(page.url,canonical);assert.equal(page.name,title);assert.equal(page.description,desc);
  assert.equal(page.isPartOf['@id'],base+'#website');
  if (!slug) {
   const site=g.find(n=>n['@type']==='WebSite');
   assert.equal(site.name,'Vital Aluguéis');
   assert.equal(page.mainEntity['@id'],b['@id']);
  } else {
   const service=g.find(n=>n['@type']==='Service'), crumb=g.find(n=>n['@type']==='BreadcrumbList');
   assert.equal(service.provider['@id'],b['@id']);
   assert.equal(page.mainEntity['@id'],service['@id']);
   assert.equal(service.url,canonical);
   assert.equal(crumb.itemListElement.at(-1).item,canonical);
   assert.equal(page.breadcrumb['@id'],crumb['@id']);
  }
  assert.doesNotMatch(JSON.stringify(g),/aggregateRating|openingHoursSpecification|priceRange/);
 }
 assert.equal(titles.size,pages.length);assert.equal(descriptions.size,pages.length);
 const urls=[...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.deepEqual(new Set(urls),canonicalSet);
 assert.equal(urls.length,pages.length);
 assert.match(read('robots.txt'),/Sitemap: https:\/\/vital-alugueis\.netlify\.app\/sitemap\.xml/);
 for(const name of ['andaimes','betoneiras','escoramentos']) {
  assert.match(read('index.html'),new RegExp('href="/'+name+'/"[^>]*>Ver '+name+'</a>'));
 }
});

test('SEO build only inserts a verification token into the production home, and prevents preview indexing',()=>{
 const html=read('index.html'), token='test_token-123';
 const prod=configureSeo(html,{production:true,token,isHome:true});
 assert.match(prod,/name="robots" content="index, follow"/);
 assert.match(prod,/name="google-site-verification" content="test_token-123"/);
 assert.equal(configureSeo(prod,{production:true,token,isHome:true}),prod);
 const preview=configureSeo(prod,{production:false,token,isHome:true});
 assert.match(preview,/name="robots" content="noindex, follow"/);
 assert.doesNotMatch(preview,/google-site-verification/);
 assert.doesNotMatch(configureSeo(read('andaimes/index.html'),{production:true,token}),/google-site-verification/);
 assert.doesNotMatch(configureSeo(html,{production:true,isHome:true}),/google-site-verification/);
 assert.throws(()=>configureSeo(html,{production:true,token:'"><script>',isHome:true}),/verification token/);
 assert.throws(()=>configureSeo('<html></html>',{production:true}),/robots meta/);
});

test('Google Business Profile attribution is allowlisted and preserved across a visit',()=>{
 assert.match(read('js/main.js'),/allowedSources = new Set\(\['google','google_business'/);
 const h=analyticsHarness();
 h.emit({name:'page_viewed',source:'google_business'});
 h.click('analytics-accept');
 h.emit({name:'whatsapp_clicked',source:'google_business',method:'direct'});
 const target=analyticsHarness({pathname:'/betoneiras/',local:h.local,session:h.session});
 target.emit({name:'page_viewed',source:'internal',equipment:'Betoneiras'});
 assert.equal(h.requests[2].data.properties.visit_source,'google_business');
 assert.equal(target.requests[0].data.properties.visit_source,'google_business');
 assert.equal(target.requests[0].data.properties.source,'internal');
});
