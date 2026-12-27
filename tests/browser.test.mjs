// Optional visual/functional suite: npm install --no-save playwright; npx playwright install chromium
// Run: node --test tests/browser.test.mjs (CHROMIUM_PATH overrides bundled Chromium).
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root=resolve(import.meta.dirname,'..');
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp'};
const paths=['/','/andaimes/','/betoneiras/','/escoramentos/'];
const sizes=[320,375,768,1024,1440];

test('responsive visual and functional regression: 4 pages × 5 widths',async t=>{
  const server=createServer(async(req,res)=>{
    try{
      const pathname=new URL(req.url,'http://localhost').pathname;
      const file=resolve(root,'.'+pathname+(pathname.endsWith('/')?'index.html':''));
      if(!file.startsWith(root+sep))throw Error('Path outside root');
      const buffer=await readFile(file);
      res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});
      res.end(buffer);
    }catch{res.writeHead(404);res.end('Not found')}
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  t.after(()=>server.close());
  const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  t.after(()=>browser.close());
  for(const width of sizes){
    const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});
    // Deterministic local run without analytics, Maps, fonts or sending messages.
    await context.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
    try{
      for(const path of paths)await t.test(path+' '+width+'px',async()=>{
        const page=await context.newPage();
        try{
          const errors=[];page.on('pageerror',e=>errors.push(e.message));
          await page.goto(base+path,{waitUntil:'load'});
          const metric=await page.evaluate(()=>{
            const b=e=>e.getBoundingClientRect();
            const figures=[...document.querySelectorAll('figure')].map(f=>{
              const img=f.querySelector('img'),caption=f.querySelector('figcaption');
              const i=b(img),c=b(caption);
              return {gap:c.top-i.bottom,visible:i.width>0&&c.height>0,left:c.left-i.left,within:c.right<=i.right+1,position:getComputedStyle(caption).position};
            });
            const nav=[...document.querySelectorAll('.site-nav .nav-links a')].map(a=>({height:b(a).height,left:b(a).left,right:b(a).right}));
            const logo=document.querySelector('.brand-mark');
            return {width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,figures,nav,logo:logo.complete&&logo.naturalWidth>0,hero:document.querySelector('main figure img').complete&&document.querySelector('main figure img').naturalWidth>0};
          });
          assert.equal(metric.scrollWidth,metric.width,'horizontal overflow');
          assert.ok(metric.logo,'brand image loaded');
          assert.ok(metric.hero,'priority photo loaded');
          assert.equal(metric.figures.length,path==='/'?4:1);
          for(const f of metric.figures){assert.ok(f.visible&&f.within&&Math.abs(f.left)<1&&f.gap>=-1&&f.gap<=12&&f.position==='static',JSON.stringify(f));}
          for(const a of metric.nav){assert.ok(a.height>=44&&a.left>=0&&a.right<=width+1,JSON.stringify(a))}
          assert.deepEqual(errors,[]);
          if(path==='/'){
            await page.locator('[data-quote-equipment="Andaimes"]').click();
            assert.equal(await page.locator('#equipment').inputValue(),'Andaimes');
            assert.equal(await page.locator('#equipment').evaluate(e=>e.checkValidity()),true);
            await page.locator('.quote-extra summary').click();
            assert.equal(await page.locator('.quote-extra').getAttribute('open'),'');
          }
          if(process.env.SCREENSHOT_DIR && (width===375||width===1440) && (path==='/'||path==='/andaimes/')){
            await page.evaluate(()=>window.scrollTo(0,0));
            await page.screenshot({path:process.env.SCREENSHOT_DIR+'/'+(path==='/'?'home':'andaimes')+'-'+width+'.png'});
          }
        }finally{await page.close()}
      });
    }finally{await context.close()}
  }
});
