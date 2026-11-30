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
  await page.goto(base+'/index.html',{waitUntil:'networkidle'});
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
  await page.goto(base+href,{waitUntil:'networkidle'});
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
  await page.screenshot({path:'qa-preview/v7-product-mobile.png',fullPage:true});
  assert.deepEqual(errors,[],'No uncaught JavaScript errors');
  console.log('PASS: v7 mobile controls, URL, product choices, safe missing-asset behavior');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
