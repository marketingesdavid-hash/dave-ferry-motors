// Browser regression for the shared v7 configurator. Unapproved assets are explicit placeholders.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const base='http://127.0.0.1:8000';
  fs.mkdirSync('qa-preview',{recursive:true});
  await page.goto(base+'/index.html',{waitUntil:'domcontentloaded'});
  const gallery=page.locator('#dfm3-feature-gallery');
  await gallery.locator('.v7-preview').waitFor();
  assert.equal(await gallery.locator('[data-model]').count(),4);
  assert.equal(await gallery.locator('[data-garment]').count(),3);
  assert.equal(await gallery.locator('[data-color]').count(),5);
  assert.equal(await gallery.locator('.v7-design option').count(),9);
  await gallery.locator('[data-model="1"]').click();
  await gallery.locator('[data-garment="1"]').click();
  await gallery.locator('[data-color="4"]').click();
  assert.equal(await gallery.locator('[data-model="1"]').getAttribute('aria-pressed'),'true');
  assert.match(page.url(),/model=sophie/);
  assert.match(page.url(),/color=burgundy/);
  await gallery.screenshot({path:'qa-preview/v7-mobile.png'});
  const href=await gallery.locator('.v7-link').getAttribute('href');
  assert.match(href,/model=sophie/);
  await page.goto(base+href,{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#v7-qty').inputValue(),'1');
  await page.locator('#v7-size').selectOption('M');
  await page.locator('#v7-qty').fill('2');
  await page.locator('#v7-qty').dispatchEvent('change');
  await page.locator('[data-color="0"]').click();
  assert.equal(await page.locator('#v7-size').inputValue(),'M');
  assert.equal(await page.locator('#v7-qty').inputValue(),'2');
  assert.match(page.url(),/size=M/);
  await page.locator('#v7-enquiry').click();
  assert.equal(await page.locator('#v7-status').textContent(),'');
  await page.locator('[data-model="3"]').click();
  assert.equal(await page.locator('.v7-missing').count(),1,'Unapproved Emma photo must not be fabricated');
  assert.equal(await page.locator('.v7-print').count(),0);
  await page.locator('[data-garment="2"]').click();
  assert.equal(await page.locator('.v7-missing').count(),1,'Crewneck must not be misrepresented');
  // Every model/garment/colour combination must be safe and never render
  // a print without a portrait. Missing approved images remain a release blocker.
  for(let m=0;m<4;m++)for(let g=0;g<3;g++)for(let c=0;c<5;c++){
   await page.locator('[data-model="'+m+'"]').click();
   await page.locator('[data-garment="'+g+'"]').click();
   await page.locator('[data-color="'+c+'"]').click();
   const preview=page.locator('.v7-preview');
   const missing=await preview.locator('.v7-missing').count();
   const print=await preview.locator('.v7-print').count();
   if(missing)assert.equal(print,0,'No artwork on missing garment');
   else{
    assert.equal(await preview.locator('.v7-model').count(),1);
    await preview.locator('.v7-model').evaluate(img=>img.decode().catch(()=>null));
    const decoded=await preview.locator('.v7-model').evaluate(img=>img.complete&&img.naturalWidth>0);
    if(!decoded){await page.waitForTimeout(100);assert.equal(await preview.locator('.v7-missing').count(),1,'Broken image must show warning');assert.equal(await preview.locator('.v7-print').count(),0,'Broken image must not display artwork')}
    else assert.equal(print,1,'Approved photo must have print zone');
   }
  }
  await page.screenshot({path:'qa-preview/v7-product-mobile.png',fullPage:true});
  // Each product page must mount its own canonical design, not the first catalog item.
  const catalog=await page.evaluate(()=>window.DFM_CATALOG.map(x=>({slug:x.slug,title:x.title})));
  for(const item of catalog){
   await page.goto(base+'/shop/'+item.slug+'/',{waitUntil:'domcontentloaded'});
   await page.locator('#dfm3-feature-gallery .v7-design').waitFor();
   assert.equal(await page.locator('.v7-design option:checked').textContent(),item.title);
   assert.equal(await page.locator('#dfm3-feature-detail h2').textContent(),item.title);
   assert.match(await page.locator('.v7-link').getAttribute('href'),new RegExp('/shop/'+item.slug+'/'));
  }
    assert.deepEqual(errors,[],'No uncaught JavaScript errors');
  console.log('PASS: v7 mobile controls, URL, product choices, safe missing-asset behavior');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
