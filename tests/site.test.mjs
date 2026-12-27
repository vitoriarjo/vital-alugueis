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

function commercialHarness({pathname='/',search='',referrer='',fields={},valid=true,uuid='aabbccdd-1234-4567-8901-123456789abc'}={}){
 const events=[],navigations=[],documentListeners={},formListeners={};
 const inputs=Object.fromEntries(['equipment','quantity','neighborhood','customer','duration','needed-when','details'].map(id=>[id,{value:fields[id]||''}]));
 const status={textContent:''};
 const form={reportValidity:()=>valid,addEventListener:(name,fn)=>formListeners[name]=fn};
 const document={
  referrer,
  querySelector:s=>({'#quote-form':pathname==='/'?form:null,'#year':{textContent:''},'#equipment':pathname==='/'?inputs.equipment:null,'#quote-status':status})[s]||null,
  getElementById:id=>inputs[id]||null,
  querySelectorAll:()=>[],
  addEventListener:(name,fn)=>documentListeners[name]=fn,
  dispatchEvent:e=>events.push(e.detail)
 };
 const window={location:{pathname,search,origin:'https://vital-alugueis.netlify.app',assign:url=>navigations.push(url)},crypto:uuid?{randomUUID:()=>uuid}:undefined};
 class CustomEvent {constructor(name,{detail}){this.name=name;this.detail=detail;}}
 runInNewContext(read('js/main.js'),{document,window,CustomEvent,URL,URLSearchParams,WeakMap});
 return {events,navigations,inputs,status,submit:()=>formListeners.submit({preventDefault(){}}),click:link=>documentListeners.click({target:{closest:()=>link}})};
}
function waLink(href,equipment){
 return {href,dataset:equipment?{equipment}:{},getAttribute(){return this.href},setAttribute(name,value){this.href=value},closest:s=>s==='section'?{id:'inicio'}:null,classList:{contains:()=>false}};
}
function whatsappMessage(url){return new URL(url).searchParams.get('text');}

test('qualified form prepares WhatsApp with commercial reference, source, quantity, locality and timing',()=>{
 const h=commercialHarness({search:'?utm_source=google_business',fields:{equipment:'Andaimes',quantity:'10 peças',neighborhood:'Centro, Caucaia',duration:'15 dias','needed-when':'Esta semana',customer:'Exemplo',details:'Detalhe\ncom quebra'}});
 h.submit();
 assert.equal(h.navigations.length,1);
 const msg=whatsappMessage(h.navigations[0]);
 assert.match(msg,/\*Equipamento:\* Andaimes/);assert.match(msg,/\*Quantidade:\* 10 peças/);
 assert.match(msg,/\*Quando precisa:\* Esta semana/);assert.match(msg,/\*Período:\* 15 dias/);
 assert.match(msg,/\*Local da obra:\* Centro, Caucaia/);
 assert.match(msg,/\*Referência:\* VTL-AABBCCDD12344567/);
 assert.match(msg,/\*Acesso nesta página:\* Perfil da Empresa no Google/);
 assert.match(msg,/Detalhe com quebra/);
 const submit=h.events.find(e=>e.name==='quote_form_submitted');
 assert.equal(submit.detail_level,'completo');
 assert.doesNotMatch(JSON.stringify(h.events),/VTL-|Exemplo|Centro, Caucaia|10 peças|Detalhe|Esta semana/);
 assert.equal(h.events.filter(e=>e.name==='whatsapp_clicked').length,1);
 h.submit();
 assert.equal(whatsappMessage(h.navigations[1]).match(/VTL-[A-F0-9]+/)[0],msg.match(/VTL-[A-F0-9]+/)[0]);
});

test('basic quote remains valid with equipment alone; other and mixed equipment stay supported',()=>{
 for(const equipment of ['Betoneiras','Mais de um equipamento','Outro / consultar']){
  const h=commercialHarness({fields:{equipment,duration:'Quero consultar'}});
  h.submit();
  assert.equal(h.navigations.length,1);
  const msg=whatsappMessage(h.navigations[0]);
  assert.ok(msg.includes(equipment));
  assert.doesNotMatch(msg,/Quantidade:|Quando precisa:|Local da obra:|Período:/);
  assert.equal(h.events.find(e=>e.name==='quote_form_submitted').detail_level,'basico');
 }
 const bad=commercialHarness({fields:{equipment:'desconhecido'},valid:true});bad.submit();assert.equal(bad.navigations.length,0);
 const invalid=commercialHarness({fields:{equipment:'Andaimes'},valid:false});invalid.submit();assert.equal(invalid.navigations.length,0);
});

test('direct WhatsApp keeps configured number, adds context once, and works without crypto',()=>{
 const h=commercialHarness({pathname:'/escoramentos/',search:'?utm_source=instagram'});
 const link=waLink('https://wa.me/5585996892438?text=Consulta','Escoramentos');
 h.click(link);const first=whatsappMessage(link.href);
 h.click(link);const second=whatsappMessage(link.href);
 assert.equal(first,second);
 assert.match(first,/Consulta/);assert.match(first,/Escoramentos/);assert.match(first,/contato direto/);assert.match(first,/Instagram/);
 assert.equal((first.match(/VTL-/g)||[]).length,1);
 assert.equal(new URL(link.href).pathname,'/5585996892438');
 const fallback=commercialHarness({pathname:'/andaimes/',uuid:null});
 const bare=waLink('https://wa.me/5585996892438');fallback.click(bare);
 assert.match(whatsappMessage(bare.href),/Site Vital Aluguéis/);
 assert.doesNotMatch(whatsappMessage(bare.href),/Referência:/);
 const other=waLink('https://wa.me/5585000000000?text=Outro');h.click(other);
 assert.equal(other.href,'https://wa.me/5585000000000?text=Outro');
});

test('commercial analytics keeps only category and approved detail level, never reference or quote values',()=>{
 const h=analyticsHarness();
 h.emit({name:'page_viewed',source:'google_business'});h.click('analytics-accept');
 h.emit({name:'quote_form_submitted',source:'google_business',equipment:'Mais de um equipamento',detail_level:'completo',reference:'VTL-PRIVATE',quantity:'PRIVATE',needed_when:'PRIVATE'});
 h.emit({name:'quote_form_submitted',source:'google_business',equipment:'Outro / consultar',detail_level:'PRIVATE'});
 const a=h.requests[1].data.properties,b=h.requests[2].data.properties;
 assert.equal(a.equipment,'Mais de um equipamento');assert.equal(a.detail_level,'completo');
 assert.equal(b.equipment,'Outro / consultar');assert.equal(b.detail_level,undefined);
 assert.doesNotMatch(h.requests[1].options.body,/VTL-|PRIVATE/);
 assert.doesNotMatch(h.requests[2].options.body,/PRIVATE/);
 assert.match(read('index.html'),/id="needed-when" name="needed-when"/);
 assert.doesNotMatch(read('index.html'),/id="needed-when"[^>]*required/);
 for(const p of pages) assert.doesNotMatch(read(p),/href="https:\/\/wa\.me\/5585996892438"/);
});

test('verified profile and direction links point to the same real business; no unverified ratings',()=>{
 const id='ChIJZTPDt9m0wAcRFWy_YRw72tQ';
 const decode=s=>s.replace(/&amp;/g,'&');
 for(const p of pages){
  const s=read(p);
  const graph=JSON.parse(s.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const business=graph.find(n=>n['@type']==='LocalBusiness');
  const maps=Array.from(s.matchAll(/<a[^>]+href="([^"]+)"[^>]*data-trust-link="google"[^>]*>/g));
  assert.equal(maps.length,1,p);
  const href=decode(maps[0][1]), url=new URL(href);
  assert.equal(url.origin,'https://www.google.com');assert.equal(url.pathname,'/maps/search/');
  assert.equal(url.searchParams.get('api'),'1');assert.equal(url.searchParams.get('query_place_id'),id);
  assert.equal(business.hasMap,href);assert.deepEqual(business.sameAs,[href]);
  assert.doesNotMatch(JSON.stringify(graph),/aggregateRating|reviewRating|"review":/);
  assert.match(s,/Imagem ilustrativa/);
 }
 const home=read('index.html');
 const dir=decode(home.match(/<a[^>]+href="([^"]+)"[^>]*data-trust-link="directions"/)[1]);
 const u=new URL(dir);
 assert.equal(u.pathname,'/maps/dir/');assert.equal(u.searchParams.get('api'),'1');
 assert.equal(u.searchParams.get('destination_place_id'),id);
 assert.match(home,/Traçar rota no Google Maps/);
});

test('all routes offer a genuine equipment-photo request without claiming stock',()=>{
 for(const p of pages){
  const s=read(p);
  const links=Array.from(s.matchAll(/<a[^>]+data-contact-purpose="equipment_photos"[^>]+href="([^"]+)"/g));
  assert.equal(links.length,1,p);
  const u=new URL(links[0][1]);assert.equal(u.origin,'https://wa.me');assert.equal(u.pathname,'/5585996892438');
  assert.match(u.searchParams.get('text'),/fotos atuais/);
  if(p!=='index.html') assert.match(u.searchParams.get('text'),new RegExp(p.split('/')[0]));
 }
 const h=commercialHarness({pathname:'/andaimes/'});
 const link=waLink('https://wa.me/5585996892438?text=Fotos%20atuais','Andaimes');
 link.dataset.contactPurpose='equipment_photos';
 h.click(link);
 assert.equal(h.events.find(e=>e.name==='whatsapp_clicked').purpose,'equipment_photos');
 assert.match(whatsappMessage(link.href),/Fotos atuais/);
});

test('trust interactions classify destination and photo intent separately without private values',()=>{
 const h=commercialHarness({pathname:'/andaimes/'});
 const profileLink=waLink('https://www.google.com/maps/search/?api=1&query_place_id=ChIJZTPDt9m0wAcRFWy_YRw72tQ');
 profileLink.dataset.trustLink='google';h.click(profileLink);
 const directions=waLink('https://www.google.com/maps/dir/?api=1&destination_place_id=ChIJZTPDt9m0wAcRFWy_YRw72tQ');
 directions.dataset.trustLink='directions';h.click(directions);
 assert.deepEqual(h.events.map(e=>e.name),['page_viewed','google_profile_clicked','maps_clicked']);
 const a=analyticsHarness();
 a.emit({name:'page_viewed',source:'direct'});a.click('analytics-accept');
 a.emit({name:'whatsapp_clicked',source:'direct',equipment:'Andaimes',purpose:'equipment_photos',method:'direct',reference:'PRIVATE'});
 a.emit({name:'whatsapp_clicked',source:'direct',purpose:'PRIVATE',method:'direct'});
 assert.equal(a.requests[1].data.properties.purpose,'equipment_photos');
 assert.equal(a.requests[2].data.properties.purpose,'equipment_photos');
 assert.equal(a.requests[3].data.properties.purpose,undefined);
 assert.doesNotMatch(JSON.stringify(a.requests),/PRIVATE/);
});

test('brand and favicon are consistent, with an accessible homepage link on all routes',()=>{
 const logo=read('assets/vital-mark.svg');
 assert.match(logo,/<svg[^>]*viewBox="0 0 48 48"/);
 assert.doesNotMatch(logo,/<script|https?:\/\/(?!www\.w3\.org)/);
 for(const p of pages){
   const html=read(p);
   assert.match(html,/<link rel="icon" href="\/assets\/vital-mark\.svg" type="image\/svg\+xml">/);
   assert.match(html,/<a href="[^"]+" class="brand" aria-label="Vital Aluguéis - início"><img class="brand-mark" src="\/assets\/vital-mark\.svg" alt="" width="44" height="44">/);
   assert.equal((html.match(/src="\/assets\/vital-mark\.svg"/g)||[]).length,2);
   assert.doesNotMatch(html,/vital\. aluguéis|visual-badge|service-count|hero-photo-label|illustration-label/);
 }
});

test('every product photo has a figure, intrinsic size and a visible flow caption',()=>{
 const dimensions={hero:[1200,800],andaimes:[664,800],betoneiras:[800,533],escoramentos:[591,800]};
 for(const p of pages){
   const s=read(p);
   const images=[...s.matchAll(/<figure class="(?:hero-visual|service-art)"><img([^>]+)><figcaption class="image-caption">Imagem ilustrativa<\/figcaption><\/figure>/g)];
   assert.equal(images.length,p==='index.html'?4:1);
   for(const [,attrs] of images){
     const slug=attrs.match(/src="\/([a-z]+)\.webp"/)[1];
     const [w,h]=dimensions[slug];
     assert.match(attrs,new RegExp('width="'+w+'" height="'+h+'"'));
     assert.match(attrs,/alt="Imagem ilustrativa/);
     if(slug==='hero'||p!=='index.html'){
       assert.match(attrs,/fetchpriority="high"/);
       assert.doesNotMatch(attrs,/loading="lazy"/);
     }else assert.match(attrs,/loading="lazy"/);
   }
   assert.equal((s.match(/fonts\.googleapis\.com\/css2\?/g)||[]).length,1);
   assert.match(s,/family=Manrope:wght@400\.\.800&amp;display=swap/);
 }
 const css=read('css/styles.css');
 assert.match(css,/\.image-caption\{position:static;/);
 assert.match(css,/\.hero-visual\{align-self:center;/);
 assert.doesNotMatch(css,/\.hero-visual\s*\{[^}]*display:none/);
 assert.doesNotMatch(css,/\.hero-photo-label|\.illustration-label/);
});
