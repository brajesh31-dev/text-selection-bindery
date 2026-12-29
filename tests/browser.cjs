const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../site'),prefix='/text-selection-bindery/';
const files=new Set(fs.readdirSync(root,{recursive:true}).filter(x=>fs.statSync(path.join(root,x)).isFile()));
const mime={'.html':'text/html','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.txt':'text/plain','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,'http://localhost');
  let name=u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):'';
  if(u.pathname===prefix)name='index.html';
  const ok=files.has(name);if(!ok)name='404.html';
  res.writeHead(ok?200:404,{'Content-Type':mime[path.extname(name)]||'text/plain'});
  res.end(fs.readFileSync(path.join(root,name)));
});
async function text(page,id,value){assert.equal(await page.locator('#'+id).textContent(),String(value),id);}
async function native(page,value,start,end,direction,safeStart=start,safeEnd=end){let t=page.locator('#text');let actual=await t.evaluate(e=>({value:e.value,start:e.selectionStart,end:e.selectionEnd,direction:e.selectionDirection,readOnly:e.readOnly}));assert.deepEqual(actual,{value,start,end,direction,readOnly:true});await text(page,'native',start+'–'+end+' / '+direction);await text(page,'safe',safeStart+'–'+safeEnd);await text(page,'length',value.length);assert.equal(await page.locator('#draft-chart rect').count(),value.length);assert.equal(await page.locator('#draft-chart rect[data-selected=true]').count(),end-start);}
async function applied(page,value,start,end,direction){await text(page,'applied',start+'–'+end+' / '+direction);await text(page,'applied-text',value);assert.equal(await page.locator('#applied-chart rect').count(),value.length);assert.equal(await page.locator('#applied-chart rect[data-selected=true]').count(),end-start);}
async function request(page,start,end,direction){await page.locator('#start').fill(String(start));await page.locator('#end').fill(String(end));await page.locator('#direction').selectOption({value:direction});await page.locator('#select-range').click();}
async function journey(browser,url,width,motion){
 const ctx=await browser.newContext({viewport:{width,height:900},hasTouch:width<=390,reducedMotion:motion});const page=await ctx.newPage(),errors=[],outside=[];page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(!r.url().startsWith(url))outside.push(r.url());});
 for(let name of ['', 'archive.html','method.html','privacy.html']){assert.equal((await page.goto(url+name)).status(),200);assert.equal(await page.locator('h1').count(),1);assert.equal(await page.locator('img').evaluateAll(a=>a.every(e=>e.complete&&e.naturalWidth>0)),true)}
 await page.goto(url+'lab.html');await page.locator('#draft-chart rect').first().waitFor();const opening='INK 🌿 PAPER\nProof Ω.',moon='INK 🌙 PAPER\nProof Ω.',inserted='INK 🌙• PAPER\nProof Ω.';let control=page.locator('#text');
 await native(page,opening,0,0,'forward');await applied(page,opening,0,0,'forward');assert.equal(await page.locator('#draft-chart line[data-caret="0"]').count(),1);
 await control.focus();await page.keyboard.press('Control+Home');for(let i=0;i<3;i++)await page.keyboard.press('Shift+ArrowRight');await native(page,opening,0,3,'forward');await applied(page,opening,0,0,'forward');await text(page,'selected','INK');assert.equal(await page.locator('#draft-chart rect[data-index="2"]').getAttribute('x'),'64');
 await page.keyboard.press('Shift+ArrowRight');await page.keyboard.press('Shift+ArrowRight');
 await native(page,opening,0,6,'forward');await text(page,'selected','INK 🌿');
 await page.keyboard.press('Shift+ArrowLeft');await page.keyboard.press('Shift+ArrowLeft');
 await native(page,opening,0,3,'forward');await applied(page,opening,0,0,'forward');
 if(width<=390)await page.locator('#apply').tap();else await page.locator('#apply').click();await applied(page,opening,0,3,'forward');
 await page.locator('#replace').click();await native(page,'• 🌿 PAPER\nProof Ω.',0,1,'forward');await applied(page,'• 🌿 PAPER\nProof Ω.',0,1,'forward');await page.locator('#undo').click();await native(page,opening,0,3,'forward');
 await request(page,5,6,'backward');await native(page,opening,5,6,'backward',4,6);await text(page,'selected','🌿');assert.equal(await page.locator('#draft-chart rect[data-index="5"]').getAttribute('data-selected'),'true');assert.equal(await page.locator('#draft-chart rect[data-index="4"]').getAttribute('data-selected'),'false');await applied(page,opening,0,3,'forward');
 await page.locator('#token').selectOption({value:'moon'});await page.locator('#replace').click();await native(page,moon,4,6,'forward');await applied(page,moon,4,6,'forward');assert.equal(await page.locator('#applied-chart rect[data-index="4"]').getAttribute('x'),'116');
 await request(page,5,5,'forward');await native(page,moon,5,5,'forward',6,6);await page.locator('#token').selectOption({value:'dot'});await page.locator('#insert-after').click();await native(page,inserted,6,7,'forward');await applied(page,inserted,6,7,'forward');await page.locator('#undo').click();await native(page,moon,4,6,'forward');
 await request(page,5,6,'backward');await page.locator('#apply').click();await native(page,moon,4,6,'backward');await applied(page,moon,4,6,'backward');
 await page.locator('#reset').click();await native(page,opening,0,0,'forward');await applied(page,opening,0,0,'forward');await text(page,'history',0);assert.equal(await page.locator('#undo').isDisabled(),true);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.equal((await page.goto(url+'unknown')).status(),404);assert.match(await page.locator('h1').innerText(),/missing/);assert.deepEqual(errors,[]);assert.deepEqual(outside,[]);await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH,'Use an existing Chrome executable.');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+prefix;
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox']});
  try{for(const width of [1280,768,390,320])for(const motion of ['no-preference','reduce']){
    await journey(browser,url,width,motion);console.log('Passed',width,motion);
  }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
