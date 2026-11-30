// v7 smoke tests: run with node --test tests/configurator-v7.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const root=process.cwd();
const read=p=>fs.readFileSync(root+'/'+p,'utf8');
test('v7 source is valid JavaScript',()=>{
 for(const p of ['assets/configurator-v7.js','assets/configurator-products-v7.js','assets/dfm-catalog-v3.js'])assert.doesNotThrow(()=>new vm.Script(read(p),{filename:p}));
});
test('all ten pages use v7 only',()=>{
 const catalog=read('assets/dfm-catalog-v3.js');
 const context={window:{}};vm.runInNewContext(catalog,context);
 const products=context.window.DFM_CATALOG;
 assert.equal(products.length,9);
 for(const p of ['index.html',...products.map(p=>'shop/'+p.slug+'/index.html')]){
  const html=read(p);
  assert.match(html,/configurator-v7\.js/);
  assert.match(html,/configurator-products-v7\.js/);
  assert.match(html,/configurator-v7\.css/);
  assert.doesNotMatch(html,/<script[^>]+dfm-shop-v3\.js/);
  assert.match(html,/dfm3-feature-gallery/);
  assert.match(html,/dfm3-feature-detail/);
 }
});
test('catalog never claims unverified checkout availability',()=>{
 const context={window:{}};vm.runInNewContext(read('assets/dfm-catalog-v3.js'),context);
 for(const p of context.window.DFM_CATALOG){assert.equal(p.sizesConfirmed,false);assert.equal(p.partner.verified,false);assert.equal(p.status,'enquiry')}
 assert.equal(context.window.DFM_ORDER_CONFIG.checkoutEnabled,false);
});
test('preview is explicitly nonindexable',()=>assert.match(read('configurator-v7-preview.html'),/noindex,nofollow/));
