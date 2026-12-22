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
