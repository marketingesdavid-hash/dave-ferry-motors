
(()=>{
'use strict';
// The first item is the newest approved design. Add each future design at the beginning.
const products=window.DFM_CATALOG;
const config=Object.assign({
 checkoutEnabled:false,
 sizeGuide:'https://spprint.be/size-chart',
 partnerHome:'https://spprint.be/',
 shipping:'https://spprint.be/index.php?information_id=8&route=information%2Finformation',
 terms:'https://spprint.be/privacy',
 enquiryEmail:'contact@spprint.be'
},window.DFM_ORDER_CONFIG||{});
const productPage=document.body.dataset.product||'';
const params=new URLSearchParams(location.search);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const urlFor=(p,st)=>'/shop/'+p.slug+'/'+(st?'?'+new URLSearchParams({model:models[st.m].key,garment:garments[st.g].key,color:colors[st.c].key,ps:st.ps.toFixed(5),nx:(st.px/frame.w).toFixed(7),ny:(st.py/frame.h).toFixed(7),size:st.size||'',qty:String(st.qty||1)}).toString():'');
function metric(name,p){window.dispatchEvent(new CustomEvent('dfm:shop',{detail:{event:name,productId:p.id}}));}
function checkoutUrl(p,st){if(st.g===2||!config.checkoutEnabled||!p.partner.verified||!p.partner.url)return null;try{const u=new URL(p.partner.url);if(u.protocol!=='https:'||!['spprint.be','www.spprint.be'].includes(u.hostname))return null;const v=p.partner.variants||{},r=p.partner.referral;const selected={garment:garments[st.g].key,color:colors[st.c].key,size:st.size,quantity:String(st.qty)};for(const [k,s] of Object.entries(selected)){const rule=v[k];if(rule?.parameter&&s)u.searchParams.set(rule.parameter,rule.values?.[s]??s)}if(r?.parameter&&r?.value)u.searchParams.set(r.parameter,r.value);return u.href}catch{return null}}
const models=[{key:'jack',label:'Jake'},{key:'sophie',label:'Sophie'}];
const colors=[{key:'black',label:'Black',hex:'#171717'},{key:'white',label:'White',hex:'#fff'},{key:'gray',label:'Grey',hex:'#898989'},{key:'khaki',label:'Military Green',hex:'#626b46'},{key:'burgundy',label:'Burgundy',hex:'#722f37'}];
const garments=[{key:'tshirt',label:'T-shirt'},{key:'hoodie',label:'Hoodie'},{key:'crewneck',label:'Sweatshirt'}];
function sizesFor(p,st){return p.sizes}
function normalizeChoice(st){st.m=bounded(Math.round(st.m)||0,0,1);st.g=bounded(Math.round(st.g)||0,0,2);if(st.size&&!products[st.d].sizes.includes(st.size))st.size='';}
const stateMap=new WeakMap();
const portraitCache=new Map(),baseCache=new Map();
// Each garment photograph has an independently calibrated, bounded chest rectangle.
const frame={w:596,h:653};
// Conservative visual chest rectangles, calibrated against the preserved photos.
// Coordinates reference the 596 × 653 portrait, not physical manufacturing dimensions.
// One shared physical chest anchor for both adults and all three garments.
const safeChest=[203,250,190,135];
function chestArea(){return safeChest}
const printBase={w:200/1.2,h:110},limits={min:.5,max:1.8};
const bounded=(v,min,max)=>Math.max(min,Math.min(max,v));
function maxScale(st){const [,,w,h]=chestArea(models[st.m],garments[st.g]);return Math.floor(Math.min(limits.max,w/printBase.w,h/printBase.h)*100)/100}
function fitPrint(st){
 const [x,y,w,h]=chestArea(models[st.m],garments[st.g]);
 st.ps=bounded(Number.isFinite(st.ps)?st.ps:1,limits.min,maxScale(st));
 const a=printBase.w*st.ps,b=printBase.h*st.ps;
 st.px=bounded(Number.isFinite(st.px)?st.px:298,x+a/2,x+w-a/2);
 st.py=bounded(Number.isFinite(st.py)?st.py:304,y+b/2,y+h-b/2);
 return [st.px-a/2,st.py-b/2,a,b];
}
function printStyle(st){const [x,y,w,h]=fitPrint(st);return '--chest-left:'+100*x/frame.w+'%;--chest-top:'+100*y/frame.h+'%;--chest-width:'+100*w/frame.w+'%;--chest-height:'+100*h/frame.h+'%;--print-scale:'+st.ps}
function safeStyle(st){const [x,y,w,h]=chestArea(models[st.m],garments[st.g]);return 'left:'+100*x/frame.w+'%;top:'+100*y/frame.h+'%;width:'+100*w/frame.w+'%;height:'+100*h/frame.h+'%'}
function posParam(key,legacy,dimension,fallback){return params.has(key)?paramNumber(key,fallback/dimension)*dimension:paramNumber(legacy,fallback)}
function paramNumber(k,fallback){const v=params.get(k);return v===null||v.trim()===''?fallback:Number(v)}
function installPrintCss(){const style=document.createElement('style');style.textContent=`
.dfm3-feature{display:block}
.dfm3-gallery{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr) minmax(0,.78fr);gap:clamp(.65rem,2vw,1.5rem);align-items:start}
.dfm3-gallery>*{min-width:0}
.dfm3-stage,#dfm3-modal .dfm3-stage{width:100%;max-width:495px}
.dfm3-photo-column .dfm3-stage-counter{font-size:.84rem}
.dfm3-options-column .dfm3-design-strip{margin-bottom:.8rem}
.dfm3-options-column .dfm3-garments,.dfm3-options-column .dfm3-mini-models{margin-bottom:.8rem}
.dfm3-quick-product{display:block!important;width:100%;margin-top:.65rem}
.dfm3-feature>.dfm3-detail{margin:1rem 0 0}
.dfm3-portrait .dfm3-print{pointer-events:none}
.dfm3-portrait .dfm3-print-name{font-size:calc(1.15cqw * var(--print-scale,1));text-align:center;white-space:nowrap;overflow-wrap:normal}
.dfm3-portrait .dfm3-print-domain{font-size:calc(.87cqw * var(--print-scale,1))}
.dfm3-portrait .dfm3-nsu-print .dfm3-print-name{font-size:calc(1.08cqw * var(--print-scale,1))}
.dfm3-portrait .dfm3-nsu-print .dfm3-print-domain{font-size:calc(.84cqw * var(--print-scale,1))}
.dfm3-print-touch{position:absolute;z-index:2;touch-action:none;cursor:grab;outline-offset:2px;user-select:none}
.dfm3-print-touch:active{cursor:grabbing}
.dfm3-edit-outline{position:absolute;z-index:3;pointer-events:none;border:1px dashed #e2f5d4;box-shadow:0 0 0 1px #0007;opacity:0}
.dfm3-portrait.dfm3-editing .dfm3-edit-outline,.dfm3-portrait:focus-within .dfm3-edit-outline,.dfm3-portrait:hover .dfm3-edit-outline{opacity:1}
.dfm3-resize-handle{position:absolute;right:-6px;bottom:-6px;pointer-events:auto;width:22px;height:22px;background:#a2d49c;border:2px solid #273c28;border-radius:4px;cursor:nwse-resize;touch-action:none;opacity:0}
.dfm3-portrait.dfm3-editing .dfm3-resize-handle,.dfm3-portrait:focus-within .dfm3-resize-handle,.dfm3-portrait:hover .dfm3-resize-handle{opacity:1}
.dfm3-print-controls{border:1px solid #63745d;background:#20251e;border-radius:10px;padding:.8rem;display:grid;gap:.55rem;font-size:.84rem}
.dfm3-print-controls h3{margin:0;font-size:1.05rem}
.dfm3-print-controls label{display:flex;align-items:center;justify-content:space-between;gap:.35rem;color:#f5e5c5}
.dfm3-print-controls input[type=range]{width:100%;margin:0;padding:0;accent-color:#a2d49c;background:transparent;border:0}
.dfm3-print-controls button{padding:.35rem .55rem;min-width:38px;min-height:38px;background:#172017;color:#f5e5c5;border:1px solid #75866a;border-radius:6px;line-height:1.15}
.dfm3-print-controls button:focus-visible{outline:2px solid #a2d49c;outline-offset:2px}
.dfm3-scale-row{display:flex;align-items:center;justify-content:center;gap:.7rem}
.dfm3-scale-row output{min-width:3.3em;text-align:center;font-weight:800;font-variant-numeric:tabular-nums}
.dfm3-direction-pad{display:grid;grid-template-columns:repeat(3,38px);gap:.3rem;justify-content:center}
.dfm3-direction-pad [data-move=up]{grid-column:2}.dfm3-direction-pad [data-move=left]{grid-column:1;grid-row:2}.dfm3-direction-pad [data-move=right]{grid-column:3;grid-row:2}.dfm3-direction-pad [data-move=down]{grid-column:2;grid-row:3}
.dfm3-print-controls [data-print-reset]{width:100%}
.dfm3-print-controls .dfm3-print-hint{margin:0;font-size:.75rem;color:#ccc7b7;line-height:1.35}
.dfm3-colors{overflow:visible!important;flex-wrap:wrap!important;max-height:none!important;gap:.45rem}
.dfm3-color{min-height:40px;font-size:.78rem}
.dfm3-color .dfm3-swatch{flex:0 0 19px}
.dfm3-options-title{font-size:.8rem;margin:.5rem 0 .25rem;font-weight:750;color:#e5e0d3}
@media(min-width:751px){.dfm3-feature>.dfm3-detail{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.5rem 1.5rem;align-items:start}.dfm3-detail>.dfm3-zoom-trigger{grid-row:span 4}.dfm3-detail>.dfm3-size-guide,.dfm3-detail>.dfm3-order-info{grid-column:1/-1}}
@media(max-width:900px){.dfm3-gallery{grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr)}.dfm3-print-controls{grid-column:1/-1}}
@media(max-width:600px){.dfm3-gallery{display:flex;flex-direction:column;gap:.65rem}.dfm3-gallery>*{width:100%}.dfm3-stage,#dfm3-modal .dfm3-stage{width:100%;max-width:390px}.dfm3-print-controls{padding:.7rem}.dfm3-print-controls button{min-height:42px}.dfm3-direction-pad{grid-template-columns:repeat(3,42px)}.dfm3-colors{gap:.4rem}.dfm3-color{font-size:.8rem}}

.dfm3-editor-open{display:none}
.dfm41-editor{position:fixed;inset:0;width:100%;height:100%;height:100dvh;max-width:none;max-height:none;margin:0;padding:8px 12px max(8px,env(safe-area-inset-bottom));box-sizing:border-box;border:0;background:#171b16;color:#f5e5c5;overflow:auto}
.dfm41-editor[open]{display:flex;flex-direction:column;align-items:center;gap:6px}
.dfm41-editor::backdrop{background:#10120f}
.dfm41-editor-head,.dfm41-editor-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;width:min(100%,520px);flex:none}
.dfm41-editor .dfm41-editor-head{border:0;position:static;background:none;padding:0;min-height:0}.dfm41-editor .dfm41-editor-head h2{font-size:1.05rem;line-height:1.15;margin:0;padding:0}
.dfm41-editor-actions button,.dfm41-editor-head button{font:inherit;color:#f5e5c5;background:#263528;border:1px solid #75866a;border-radius:6px;min-height:42px;padding:5px 12px}
.dfm41-editor-actions button[data-editor-apply]{background:#a2d49c;color:#172017;font-weight:800;flex:1}
.dfm41-editor .dfm3-photo-column{flex:1;min-height:0;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;overflow:hidden}
.dfm41-editor .dfm3-stage{width:min(100%,calc(max(110px,100dvh - 285px)*596/653));max-width:520px;flex:none;margin:0 auto;aspect-ratio:596/653}.dfm41-editor .dfm3-portrait{height:100%;width:100%;aspect-ratio:596/653;flex:none}.dfm41-editor .dfm3-base{object-fit:contain!important}
.dfm41-editor .dfm3-stage-counter{font-size:.7rem;line-height:1.1;margin:4px 0 0}
.dfm41-editor .dfm3-carousel-btn,.dfm41-editor .dfm3-editor-open,.dfm41-editor [data-share-config],.dfm41-editor [data-share-status]{display:none!important}
.dfm41-editor .dfm3-print-controls{width:min(100%,520px);box-sizing:border-box;flex:none}
.dfm41-editor .dfm3-print-controls,.dfm3-print-controls.dfm41-compact{display:grid;grid-template-columns:1fr;gap:5px;padding:6px 8px}
.dfm41-editor .dfm3-print-controls h3,.dfm41-editor .dfm3-print-controls>label,.dfm41-editor .dfm3-print-hint,.dfm41-compact .dfm3-print-controls h3{display:none}
.dfm41-editor .dfm3-scale-row,.dfm41-compact .dfm3-scale-row{gap:7px}
.dfm41-editor .dfm3-direction-pad,.dfm41-compact .dfm3-direction-pad{display:flex;gap:6px;justify-content:center}
.dfm41-editor .dfm3-print-controls button,.dfm41-compact button{min-height:38px;min-width:40px;padding:4px 8px}
.dfm41-editor .dfm3-print-controls [data-print-reset]{width:auto;justify-self:center}
@media(max-width:600px){
 .dfm3-gallery>.dfm3-photo-column{order:0}
 .dfm3-gallery>.dfm3-print-controls{order:1}
 .dfm3-gallery>.dfm3-options-column{order:2}
 .dfm3-gallery>.dfm3-photo-column .dfm3-stage{width:min(100%,calc(max(180px,100dvh - 240px)*596/653));margin:auto}
 .dfm3-gallery>.dfm3-print-controls{gap:5px;padding:6px 8px}
 .dfm3-gallery>.dfm3-print-controls h3{font-size:.9rem}
 .dfm3-gallery>.dfm3-print-controls>label{display:none}
 .dfm3-gallery>.dfm3-print-controls .dfm3-direction-pad{display:flex;justify-content:center;gap:6px}
 .dfm3-gallery>.dfm3-print-controls button{min-height:40px;min-width:40px;padding:4px 8px}
 .dfm3-gallery>.dfm3-print-controls .dfm3-print-hint{font-size:.68rem}
 .dfm3-gallery>.dfm3-print-controls .dfm3-print-hint:nth-last-of-type(1){display:none}
 .dfm3-gallery>.dfm3-print-controls .dfm3-editor-open{display:block;width:100%;background:#a2d49c;color:#172017;font-weight:750}
 .dfm3-gallery>.dfm3-print-controls [data-print-reset]{width:auto;justify-self:center}
 .dfm41-editor .dfm3-print-controls button{min-height:38px}
 .dfm41-editor .dfm3-stage{max-width:100%}
}
@media(max-height:500px) and (orientation:landscape){
 .dfm41-editor[open]{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr) auto;overflow:auto}
 .dfm41-editor-head,.dfm41-editor-actions{grid-column:1/-1;width:100%;max-width:none}
 .dfm41-editor .dfm3-stage{width:min(100%,calc(max(100px,100dvh - 120px)*596/653))}
}

/* Mobile: all configuration controls share the same viewport as the preview. */
.dfm3-mobile-design{display:none}
@media(max-width:600px){
 .dfm3-gallery{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:6px;align-items:start}
 .dfm3-gallery>.dfm3-photo-column{grid-column:1;grid-row:1;order:0}
 .dfm3-gallery>.dfm3-options-column{grid-column:2;grid-row:1;order:0}
 .dfm3-gallery>.dfm3-print-controls{grid-column:1/-1;grid-row:2;order:0}
 .dfm3-gallery>.dfm3-photo-column .dfm3-stage{width:100%;max-width:100%}
 .dfm3-gallery .dfm3-stage-counter{padding:3px 0;font-size:.68rem;line-height:1.15}
 .dfm3-gallery .dfm3-options-title,.dfm41-editor .dfm3-options-title{display:none}
 .dfm3-gallery .dfm3-design-strip,.dfm3-gallery .dfm3-design-label,.dfm41-editor .dfm3-design-strip,.dfm41-editor .dfm3-design-label{display:none}
 .dfm3-mobile-design{display:block;width:100%;min-width:0;height:36px;font-size:12px;background:#20251e;color:#f5e5c5;border:1px solid #75866a;border-radius:6px;padding:3px}
 .dfm3-gallery .dfm3-garments,.dfm3-gallery .dfm3-mini-models,.dfm3-gallery .dfm3-colors,.dfm41-editor .dfm3-garments,.dfm41-editor .dfm3-mini-models,.dfm41-editor .dfm3-colors{margin:4px 0!important;gap:4px}
 .dfm3-gallery .dfm3-garments button,.dfm3-gallery .dfm3-mini-models button,.dfm41-editor .dfm3-garments button,.dfm41-editor .dfm3-mini-models button{min-height:36px;padding:3px;font-size:12px}
 .dfm3-gallery .dfm3-mini-models{grid-template-columns:repeat(2,minmax(0,1fr))}
 .dfm3-gallery .dfm3-colors,.dfm41-editor .dfm3-colors{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
 .dfm3-gallery .dfm3-color,.dfm41-editor .dfm3-color{display:flex;justify-content:center;min-width:0;min-height:36px;padding:2px;border-radius:6px;gap:0}
 .dfm3-gallery .dfm3-color .dfm3-swatch,.dfm41-editor .dfm3-color .dfm3-swatch{flex:0 0 17px;width:17px;height:17px}
 .dfm3-gallery .dfm3-color .dfm3-color-label,.dfm41-editor .dfm3-color .dfm3-color-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .dfm3-gallery .dfm3-quick-product{min-height:36px;font-size:11px;padding:5px;margin:4px 0 0}
 .dfm3-gallery>.dfm3-print-controls,.dfm41-editor .dfm3-print-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:4px;padding:4px 6px}
 .dfm3-gallery>.dfm3-print-controls h3,.dfm3-gallery>.dfm3-print-controls .dfm3-print-hint,.dfm41-editor .dfm3-print-controls h3{display:none}
 .dfm3-gallery>.dfm3-print-controls input,.dfm41-editor .dfm3-print-controls input{grid-column:1/-1;min-height:20px}
 .dfm3-gallery .dfm3-scale-row,.dfm41-editor .dfm3-scale-row{gap:3px}
 .dfm3-gallery .dfm3-direction-pad,.dfm41-editor .dfm3-direction-pad{gap:3px}
 .dfm3-gallery .dfm3-print-controls button,.dfm41-editor .dfm3-print-controls button{min-width:0;min-height:36px;padding:3px 5px;font-size:12px}
 .dfm3-gallery .dfm3-scale-row button,.dfm3-gallery .dfm3-direction-pad button,.dfm41-editor .dfm3-scale-row button,.dfm41-editor .dfm3-direction-pad button{flex:1}
 .dfm3-gallery>.dfm3-print-controls [data-print-reset]{width:100%}
 .dfm3-gallery>.dfm3-print-controls [data-editor-open]{width:100%}
 .dfm3-gallery>.dfm3-print-controls [data-share-config]{grid-column:1/-1}
 .dfm3-gallery>.dfm3-print-controls [data-share-status]:not(:empty){display:block;grid-column:1/-1}
 .dfm41-editor[open]{display:flex;overflow:hidden;gap:4px;padding:4px 8px max(4px,env(safe-area-inset-bottom))}
 .dfm41-editor .dfm41-editor-head,.dfm41-editor .dfm41-editor-actions{min-height:36px}
 .dfm41-editor .dfm41-editor-head button,.dfm41-editor .dfm41-editor-actions button{min-height:36px;padding:3px 8px;font-size:13px}
 .dfm41-editor .dfm3-options-column{width:min(100%,520px);flex:none}
 .dfm41-editor .dfm3-mini-models{grid-template-columns:repeat(4,minmax(0,1fr))}
 .dfm41-editor .dfm3-quick-product{display:none!important}
 .dfm41-editor .dfm3-photo-column{min-height:0;flex:1}
 .dfm41-editor .dfm3-print-controls [data-print-reset]{grid-column:1/-1;width:100%;min-height:32px}
}
@media(max-height:500px) and (orientation:landscape){
 .dfm3-gallery>.dfm3-print-controls [data-editor-open]{display:block;width:100%;background:#a2d49c;color:#172017;font-weight:750}
 .dfm41-editor[open]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto auto;gap:3px;overflow:hidden}
 .dfm41-editor .dfm41-editor-head{grid-row:1;grid-column:1/-1}
 .dfm41-editor .dfm3-photo-column{grid-column:1;grid-row:2/4;height:100%}
 .dfm41-editor .dfm3-options-column{grid-column:2;grid-row:2;align-self:start;min-width:0}
 .dfm41-editor .dfm3-print-controls{grid-column:2;grid-row:3}
 .dfm41-editor .dfm41-editor-actions{grid-row:4;grid-column:1/-1}
 .dfm41-editor .dfm3-options-title,.dfm41-editor .dfm3-design-strip,.dfm41-editor .dfm3-design-label,.dfm41-editor .dfm3-quick-product{display:none!important}
 .dfm41-editor .dfm3-mobile-design{display:block;width:100%;height:30px}
 .dfm41-editor .dfm3-garments,.dfm41-editor .dfm3-mini-models,.dfm41-editor .dfm3-colors{margin:3px 0!important;gap:3px}
 .dfm41-editor .dfm3-garments button,.dfm41-editor .dfm3-mini-models button,.dfm41-editor .dfm3-color{min-height:30px;padding:3px;font-size:11px}
 .dfm41-editor .dfm3-colors{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}
 .dfm41-editor .dfm3-color{justify-content:center;gap:0}
 .dfm41-editor .dfm3-color-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 .dfm41-editor .dfm3-print-controls{display:grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px}
 .dfm41-editor .dfm3-print-controls input,.dfm41-editor .dfm3-print-controls [data-print-reset]{grid-column:1/-1}
 .dfm41-editor .dfm3-print-controls button{min-height:30px;min-width:0;padding:2px 4px}
}

/* v4.3: all colour variants retain exactly the same portrait canvas. */
.dfm3-portrait{position:relative;width:100%;aspect-ratio:596/653;overflow:hidden;background:#fff}
.dfm3-portrait>.dfm3-base{display:block;position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:center center;max-width:none;max-height:none;transform:none}
.dfm3-stage{margin-inline:auto}
/* v4.2: portrait-first mobile layout */
.dfm3-garments button{background:#263a2c;color:#f5e5c5;border-color:#728b70}
.dfm3-garments button[aria-pressed="true"]{background:#a2d49c;color:#172017;border-color:#a2d49c}
.dfm3-mini-models{grid-template-columns:repeat(3,minmax(0,1fr))}
.dfm3-mini-models button{background:#35302a;color:#f5e5c5;border-color:#a58e6a}
.dfm3-mini-models button[aria-pressed="true"]{background:#f5e5c5;color:#27231e;border-color:#f5e5c5}
.dfm3-portrait .dfm3-print-name,.dfm3-portrait .dfm3-print-domain{font-family:Georgia,serif;font-weight:700;white-space:nowrap;overflow-wrap:normal;text-align:right;line-height:1.1}
@media(max-width:600px) and (orientation:portrait){
.dfm3-gallery{display:flex;flex-direction:column;gap:5px;align-items:stretch}
.dfm3-gallery>.dfm3-photo-column{order:0;width:100vw;max-width:none;margin-inline:calc((100% - 100vw)/2)}
.dfm3-gallery>.dfm3-photo-column .dfm3-stage{width:100%;max-width:none;border-radius:0}
.dfm3-gallery>.dfm3-print-controls{order:1}
.dfm3-gallery>.dfm3-options-column{order:2}
.dfm3-gallery .dfm3-print-controls,.dfm41-editor .dfm3-print-controls{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 6px;padding:4px 6px}
.dfm3-gallery .dfm3-print-controls input,.dfm41-editor .dfm3-print-controls input{grid-column:2;grid-row:2;min-height:36px;align-self:center}
.dfm3-gallery .dfm3-print-controls .dfm3-scale-row,.dfm41-editor .dfm3-print-controls .dfm3-scale-row{grid-column:1;grid-row:2;gap:3px}
.dfm3-gallery .dfm3-print-controls .dfm3-direction-pad,.dfm41-editor .dfm3-print-controls .dfm3-direction-pad{display:none}
.dfm3-gallery .dfm3-print-controls button,.dfm41-editor .dfm3-print-controls button{min-height:36px;padding:3px 6px;font-size:11px}
.dfm3-gallery .dfm3-print-controls [data-print-reset],.dfm41-editor .dfm3-print-controls [data-print-reset]{grid-column:3;grid-row:2;width:auto}
.dfm3-gallery .dfm3-print-controls [data-editor-open]{grid-column:1/-1;grid-row:3}
.dfm3-gallery .dfm3-print-controls .dfm3-print-hint:first-of-type,.dfm41-editor .dfm3-print-controls .dfm3-print-hint:first-of-type{display:block;grid-column:1/-1;grid-row:1;text-align:center;color:#f5e5c5;font-size:12px}
.dfm3-gallery .dfm3-print-controls .dfm3-print-hint:nth-of-type(2),.dfm41-editor .dfm3-print-controls .dfm3-print-hint:nth-of-type(2){display:none}
.dfm3-gallery .dfm3-mini-models,.dfm41-editor .dfm3-mini-models{grid-template-columns:repeat(3,minmax(0,1fr))}
.dfm3-gallery .dfm3-options-column,.dfm41-editor .dfm3-options-column{padding:0;box-sizing:border-box}
.dfm41-editor[open]{padding-inline:0}
.dfm41-editor .dfm3-print-controls,.dfm41-editor .dfm3-options-column,.dfm41-editor .dfm41-editor-head,.dfm41-editor .dfm41-editor-actions{width:calc(100% - 12px)}
.dfm3-gallery .dfm3-stage-counter{font-size:.68rem;text-align:center}
}

/* Two approved adults; one compact configurator on all viewports. */
.dfm3-gallery{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:12px;align-items:start}
.dfm3-photo-column{grid-column:1;grid-row:1}
.dfm3-options-column{grid-column:2;grid-row:1 / span 2;display:flex;flex-direction:column;gap:8px;min-width:0}
.dfm3-gallery>.dfm3-print-controls{grid-column:1;grid-row:2}
.dfm3-options-column .dfm3-mini-models{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0}
.dfm3-options-column .dfm3-garments{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0}
.dfm3-options-column .dfm3-colors{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin:0;gap:6px}
.dfm3-options-column .dfm3-color{min-width:0;min-height:38px;justify-content:center;padding:5px}
.dfm3-color-label{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.dfm3-design-strip,.dfm3-gallery .dfm3-design-strip,.dfm41-editor .dfm3-design-strip{display:flex;flex-wrap:nowrap;overflow-x:auto;overflow-y:hidden;gap:6px;max-width:100%;margin:0;padding:4px 1px 6px;scroll-snap-type:x proximity;touch-action:pan-x pan-y;cursor:grab;user-select:none;scrollbar-width:thin}
#dfm3-feature-gallery .dfm3-design-strip{display:flex}
.dfm3-design-strip:active{cursor:grabbing}
.dfm3-design-strip button{flex:0 0 94px;min-width:0;scroll-snap-align:start;padding:4px}
.dfm3-design-strip img{height:48px;width:100%;object-fit:contain;pointer-events:none}
.dfm3-design-strip span{display:block;font-size:10px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dfm3-mini-models button,.dfm3-garments button{min-height:38px;font-size:13px;padding:5px}
.dfm3-gallery>.dfm3-print-controls{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:6px;padding:7px;align-items:center}
.dfm3-gallery>.dfm3-print-controls .dfm3-print-hint{display:block;grid-column:1/-1;grid-row:1;margin:0;text-align:center;font-size:12px}
.dfm3-gallery>.dfm3-print-controls .dfm3-scale-row{grid-column:1;grid-row:2;gap:4px}
.dfm3-gallery>.dfm3-print-controls input{grid-column:2;grid-row:2;min-height:28px}
.dfm3-gallery>.dfm3-print-controls [data-print-reset]{grid-column:3;grid-row:2;width:auto}
.dfm3-print-controls button{min-height:34px;min-width:30px;padding:4px 6px}
.dfm3-share{font-size:12px;padding:3px 0;color:#d9d4c7}.dfm3-share summary{cursor:pointer}.dfm3-share button{font:inherit;margin-top:6px;padding:6px 10px;background:#263528;color:#f5e5c5;border:1px solid #75866a;border-radius:6px}
.dfm3-photo-column .dfm3-stage{margin-inline:auto;max-width:398px}.dfm3-stage-counter{text-align:center}
@media(max-width:600px){
 .dfm3-gallery{display:flex;flex-direction:column;gap:6px;align-items:stretch}
 .dfm3-gallery>.dfm3-photo-column{order:0;width:100%}
 .dfm3-gallery>.dfm3-photo-column .dfm3-stage{width:min(56vw,240px);max-width:100%;margin-inline:auto}
 .dfm3-gallery .dfm3-stage-counter{font-size:11px;line-height:1.2;margin:2px 0;padding:0}
 .dfm3-gallery>.dfm3-options-column{display:contents}
 .dfm3-gallery .dfm3-current-design{display:none}
 .dfm3-gallery .dfm3-colors{order:1;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));width:100%;gap:5px;margin:0!important}
 .dfm3-gallery .dfm3-color{min-height:34px;height:34px;width:100%;padding:3px}
 .dfm3-gallery>.dfm3-print-controls{order:2;width:100%;margin:0;box-sizing:border-box;gap:4px;padding:4px 6px}
 .dfm3-gallery .dfm3-print-controls .dfm3-print-hint{font-size:11px}
 .dfm3-gallery .dfm3-print-controls button{min-height:32px;min-width:28px;font-size:12px}
 .dfm3-gallery .dfm3-mini-models{order:3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;margin:0!important;gap:5px}
 .dfm3-gallery .dfm3-garments{order:4;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));width:100%;margin:0!important;gap:5px}
 .dfm3-gallery .dfm3-mini-models button,.dfm3-gallery .dfm3-garments button{min-height:34px;font-size:12px;padding:3px}
 .dfm3-gallery .dfm3-design-strip{order:5;width:100%;box-sizing:border-box}
 .dfm3-gallery .dfm3-design-strip button{flex-basis:82px}.dfm3-gallery .dfm3-design-strip img{height:40px}
 .dfm3-gallery .dfm3-quick-product{order:6;margin:0!important;min-height:34px;font-size:13px}
 .dfm3-gallery .dfm3-share{order:7;font-size:11px;padding:0}
 .dfm3-gallery .dfm3-carousel-btn{width:28px;height:34px}
}

/* Keep selection text from participating in preview sizing. */
.dfm3-stage-counter{display:none!important}
.dfm3-photo-column{display:block!important;min-width:0}
.dfm3-stage{flex-shrink:0}
`;document.body.appendChild(style)}
installPrintCss();
function modelSource(m,g,c){
 return '/assets/models-final-v2/'+m.key+'-'+g.key+'.webp';
}
// Images are stored as compact base64 WebP/PNG wrapped in local SVG text files.
// Some browsers block nested raster rendering inside SVG <img>; unwrap on load.
const imageUrlCache=new Map();
function hydrateImages(root){
 root.querySelectorAll('img[src^="/assets/dfm-"][src$=".svg"]').forEach(img=>{
  const path=img.getAttribute('src');let request=imageUrlCache.get(path);
  if(!request){request=fetch(path,{cache:'force-cache'}).then(r=>{if(!r.ok)throw new Error('Asset '+path);return r.text()}).then(svg=>{const m=svg.match(/href="(data:image\/(?:webp|png|jpeg);base64,[^"]+)"/i);return m?m[1]:path});imageUrlCache.set(path,request)}
  request.then(real=>{if(img.getAttribute('src')===path)img.src=real}).catch(()=>{img.alt+=' (image unavailable)'});
 });
}

function stageHtml(p,st){
 const m=models[st.m],c=colors[st.c],g=garments[st.g];
 const src=modelSource(m,g,c);
 const ink=['black','khaki','burgundy'].includes(c.key)?'#f5e9d0':'#1d1e1b';
 return `<div class="dfm3-stage" role="group" aria-label="Swipe to view different motorcycle designs"><div class="dfm3-portrait"><img class="dfm3-base" src="${src}" alt="${m.label} wearing a ${c.label.toLowerCase()} ${g.label.toLowerCase()}" draggable="false"><div class="dfm3-print${p.fullPrint?' dfm3-full-print':p.key==='nsu'?' dfm3-nsu-print':''}" style="${printStyle(st)};--ink-on-shirt:${ink}"><img src="${p.print}" alt="" draggable="false">${p.fullPrint?'':`<span class="dfm3-print-name">${p.info}</span><span class="dfm3-print-domain">daveferrymotors.com</span>`}</div><div class="dfm3-print-touch" style="${safeStyle(st)}" tabindex="0" role="group" aria-label="Move artwork with arrow keys or drag; pinch or use size slider"></div><div class="dfm3-edit-outline" aria-hidden="true"><span class="dfm3-resize-handle"></span></div></div><button class="dfm3-carousel-btn prev" type="button" aria-label="Previous design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="dfm3-carousel-btn next" type="button" aria-label="Next design"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div><div class="dfm3-stage-counter" aria-live="polite">${m.label} · ${c.label} ${g.label}${['khaki','burgundy'].includes(c.key)?' · preview':''}</div>`;
}
function galleryHtml(p,st){
 return '<div class="dfm3-photo-column">'+stageHtml(p,st)+'</div>'+`<div class="dfm3-options-column">
 <p class="dfm3-options-title dfm3-current-design">${esc(p.title)}</p>
 <div class="dfm3-mini-models" aria-label="Choose model">${models.map((m,i)=>`<button type="button" data-model="${i}" aria-pressed="${i===st.m}">${i===0?'Man':'Woman'}</button>`).join('')}</div>
 <div class="dfm3-garments" aria-label="Choose clothing type">${garments.map((g,i)=>`<button type="button" data-garment="${i}" aria-pressed="${i===st.g}">${g.key==='tshirt'?(st.m===1?'Women’s T-shirt':'Men’s T-shirt'):g.label}</button>`).join('')}</div>
 <div class="dfm3-colors" aria-label="Choose clothing colour">${colors.map((c,i)=>`<button type="button" class="dfm3-color" aria-label="${c.label}" title="${c.label}" data-color="${i}" aria-pressed="${i===st.c}"><span class="dfm3-swatch" style="background:${c.hex}"></span><span class="dfm3-color-label">${c.label}</span></button>`).join('')}</div>
 <div class="dfm3-design-strip" role="group" tabindex="0" aria-label="Choose motorcycle design — swipe left or right">${products.map((v,i)=>`<button type="button" data-design="${i}" aria-pressed="${v.key===p.key}" aria-label="${v.title}" title="${v.title}"><img src="${v.art}" alt="" draggable="false" loading="lazy"><span>${v.title}</span></button>`).join('')}</div>
 ${!productPage?'<a class="dfm3-cta dfm3-quick-product" href="'+urlFor(p,st)+'">View product</a>':''}
 <details class="dfm3-share"><summary>Save or share this design</summary><button type="button" data-share-config>Copy configuration link</button><p class="dfm3-print-hint" data-share-status role="status"></p></details>
 </div><div class="dfm3-print-controls"><p class="dfm3-print-hint">Drag the design · Pinch or slide to resize</p><div class="dfm3-scale-row"><button type="button" data-scale="-1" aria-label="Decrease artwork size">−</button><output for="dfm4-scale">${Math.round(st.ps*100)}%</output><button type="button" data-scale="1" aria-label="Increase artwork size">+</button></div><input id="dfm4-scale" aria-label="Artwork size" type="range" min="50" max="${Math.round(maxScale(st)*100)}" step="1" value="${Math.round(st.ps*100)}"><button type="button" data-print-reset>Reset</button></div>`;
}
// Each adult garment uses ONE portrait for all colours. Only cloth pixels change.
const consistentPortraitCache=new Map();
function resolvePortrait(src){
 if(!src.endsWith('.svg'))return Promise.resolve(src);
 let request=imageUrlCache.get(src);
 if(!request){request=fetch(src,{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Portrait unavailable');return r.text()}).then(svg=>svg.match(/href="(data:image\/(?:webp|png|jpeg);base64,[^"]+)"/)?.[1]||src);imageUrlCache.set(src,request)}
 return request;
}
async function decodedPhoto(src){const im=new Image();im.src=await resolvePortrait(src);await im.decode();return im}
const garmentOutlines={
 'jack-tshirt':[[250,194],[210,217],[170,237],[146,270],[109,362],[148,377],[186,386],[193,465],[184,577],[218,608],[381,608],[414,580],[402,469],[413,386],[456,379],[488,362],[466,289],[444,248],[389,220],[347,193],[342,220],[318,232],[287,229]],
 'sophie-tshirt':[[165,289],[166,252],[182,228],[209,217],[241,211],[260,204],[267,216],[285,227],[307,230],[331,221],[342,204],[370,211],[405,220],[425,239],[432,275],[432,299],[397,316],[385,317],[380,361],[368,400],[379,446],[392,479],[367,507],[349,521],[247,522],[209,508],[196,480],[210,438],[225,400],[219,362],[207,317]],
 'jack-hoodie':[[78,177],[519,177],[519,534],[446,539],[425,563],[421,594],[178,594],[175,562],[148,541],[79,530]],
 'jack-crewneck':[[250,192],[206,217],[153,245],[108,340],[83,460],[109,531],[148,541],[176,570],[178,594],[421,594],[425,563],[446,539],[493,529],[519,459],[482,320],[443,247],[391,217],[348,192],[338,219],[314,229],[286,229]],
 'sophie-hoodie':[[192,184],[406,184],[431,236],[453,326],[455,433],[430,485],[407,489],[392,520],[206,520],[188,490],[166,482],[141,437],[146,343],[164,257]],
 'sophie-crewneck':[[252,198],[222,210],[195,221],[169,246],[147,338],[138,428],[154,477],[177,493],[195,492],[205,507],[389,507],[403,490],[424,493],[449,478],[459,428],[453,338],[431,248],[403,222],[376,211],[348,198],[337,221],[312,231],[286,230]]
};
function recolorPortrait(m,g,c){
 const src=modelSource(m,g,c);
 const key=m.key+'-'+g.key+'-'+c.key;
 if(consistentPortraitCache.has(key))return consistentPortraitCache.get(key);
 const request=decodedPhoto(src).then(im=>{
  const cv=document.createElement('canvas');cv.width=1192;cv.height=1306;const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0,1192,1306);
  if(c.key!=='black'){
   const mask=document.createElement('canvas');mask.width=1192;mask.height=1306;const mc=mask.getContext('2d');mc.scale(2,2);const poly=garmentOutlines[m.key+'-'+g.key];mc.beginPath();poly.forEach(([x,y],i)=>i?mc.lineTo(x,y):mc.moveTo(x,y));mc.closePath();mc.fillStyle='#fff';mc.fill();mc.strokeStyle='#fff';mc.lineWidth=24;mc.lineJoin='round';mc.stroke();if(m.key==='jack'&&g.key!=='tshirt'){mc.globalCompositeOperation='destination-out';for(const side of [0,1]){mc.beginPath();[[105,510],[152,498],[179,557],[155,589],[124,566]].forEach(([x,y],i)=>{x=side?596-x:x;i?mc.lineTo(x,y):mc.moveTo(x,y)});mc.closePath();mc.fill()}mc.globalCompositeOperation='source-over'}
   const data=ctx.getImageData(0,0,1192,1306),a=data.data,alpha=mc.getImageData(0,0,1192,1306).data;
   const rgb=c.hex.length===4?[255,255,255]:[1,3,5].map(i=>parseInt(c.hex.slice(i,i+2),16));
   const w=cv.width,h=cv.height,weights=new Float32Array(w*h),connected=new Uint8Array(w*h),queue=new Int32Array(w*h);
   for(let q=0;q<weights.length;q++){const i=q*4;if(!alpha[i+3])continue;const hi=Math.max(a[i],a[i+1],a[i+2]),lo=Math.min(a[i],a[i+1],a[i+2]);weights[q]=Math.max(0,Math.min(1,(150-hi)/40))*Math.max(0,Math.min(1,(40-hi+lo)/18))*alpha[i+3]/255;}
   let head=0,tail=0;const seed=600*w+596;queue[tail++]=seed;connected[seed]=1;
   while(head<tail){const q=queue[head++],x=q%w;for(const n of [x>0?q-1:-1,x<w-1?q+1:-1,q>=w?q-w:-1,q<w*(h-1)?q+w:-1])if(n>=0&&!connected[n]&&weights[n]>.08){connected[n]=1;queue[tail++]=n}}
   for(let q=0;q<weights.length;q++){if(!connected[q])continue;const i=q*4,weight=weights[q],lum=(a[i]+a[i+1]+a[i+2])/3;for(let j=0;j<3;j++){const target=Math.max(0,Math.min(255,rgb[j]*.93+(lum-24)*2));a[i+j]=Math.round(a[i+j]*(1-weight)+target*weight)}}
   ctx.putImageData(data,0,0);
  }
  return cv.toDataURL('image/webp',.94);
 }).catch(e=>{consistentPortraitCache.delete(key);throw e});consistentPortraitCache.set(key,request);return request;
}
function artwork(p){return '<button type="button" class="dfm3-zoom-trigger" data-zoom aria-label="Enlarge artwork"><img class="dfm3-art" src="'+esc(p.art)+'" alt="'+esc(p.title)+' artwork"><span>Enlarge artwork ⤢</span></button>'}
const sizeCharts={"women":{"title":"SOL’S 11502 – Imperial Women’s T-shirt","image":"https://spprint.be/image/catalog/meret1.png","rows":[["S",61,41],["M",63,44],["L",65,47],["XL",67,50],["2XL",69,53]]},"men":{"title":"SOL’S 11500 – Imperial Men’s T-shirt","image":"https://spprint.be/image/catalog/meret2.png","rows":[["XS",62,49],["S",70,50],["M",72,53],["L",74,56],["XL",76,59],["2XL",78,62],["3XL",80,64],["4XL",84,68]]},"hoodie":{"title":"SOL’S 13251 – SLAM Unisex Hooded Sweatshirt","image":"https://spprint.be/image/catalog/meret4.png","rows":[["XS",65,48],["S",67,51],["M",69,54],["L",71,57],["XL",73,60],["2XL",75,53]]}};
function chartTable(chart){return '<div class="dfm3-size-table-wrap"><table class="dfm3-size-table"><caption>'+esc(chart.title)+'</caption><thead><tr><th scope="col">Size</th><th scope="col">Length (cm)</th><th scope="col">Width (cm)</th></tr></thead><tbody>'+chart.rows.map(row=>'<tr><th scope="row">'+esc(row[0])+'</th><td>'+row[1]+'</td><td>'+row[2]+(chart===sizeCharts.hoodie&&row[0]==='2XL'?' *':'')+'</td></tr>').join('')+'</tbody></table><a class="dfm3-foot" href="'+chart.image+'" target="_blank" rel="noopener">Original SP Print measurement diagram ↗</a></div>'}
function sizeGuideHtml(st){
 if(garments[st.g].key==='crewneck')return '<details class="dfm3-size-guide"><summary>Size chart – Sweatshirt</summary><p class="dfm3-foot">Crewneck sweatshirt: measurements, fit, price and availability must be confirmed by the printing partner before ordering.</p></details>';
 const hood=garments[st.g].key==='hoodie',chart=hood?sizeCharts.hoodie:st.m===1?sizeCharts.women:sizeCharts.men;
 return '<details class="dfm3-size-guide"><summary>Size chart – '+(hood?'Hoodie':'T-shirt')+' (cm)</summary><p class="dfm3-foot">Measurements refer to the garment laid flat. Compare with a garment you own.</p>'+chartTable(chart)+(hood?'<p class="dfm3-foot">SP Print lists 53 cm for 2XL; please confirm this measurement with the printer.</p>':'')+'<p class="dfm3-foot">Reference measurements only; fit and stock must be confirmed. <a href="'+config.sizeGuide+'" target="_blank" rel="noopener">SP Print size guide</a></p></details>';
}
function detailHtml(p,st){
 const heading='<p class="dfm3-label">Original motorcycle apparel</p><h3>'+esc(p.title)+'</h3><p class="dfm3-muted">'+esc(p.story)+'</p>';
 if(!productPage)return artwork(p)+heading+'<a class="dfm3-cta dfm3-product-link" href="'+urlFor(p,st)+'">View product · sizes &amp; ordering</a>';
 const price=p.prices[garments[st.g].key],ready=st.ps===1&&Math.abs(st.px-298)<.01&&Math.abs(st.py-304)<.01&&checkoutUrl(p,st);
 return artwork(p)+heading+'<p class="dfm3-price">'+(price==null?'Price confirmed on request':esc(price))+'</p><label class="dfm3-size-label" for="dfm3-size-home">Clothing size</label><select id="dfm3-size-home" class="dfm3-size"><option value="">Select size</option>'+sizesFor(p,st).map(v=>'<option value="'+esc(v)+'" '+(v===st.size?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select><label class="dfm3-size-label" for="dfm3-qty">Quantity</label><input id="dfm3-qty" type="number" min="1" max="99" step="1" value="'+st.qty+'">'+sizeGuideHtml(st)+(['khaki','burgundy'].includes(colors[st.c].key)?'<p class="dfm3-foot">This colour is a visual preview; exact shade and availability are subject to printer confirmation.</p>':'')+'<button class="dfm3-cta" type="button" data-action="enquiry">'+(ready?'Continue to order':'Request order quote')+'</button><button class="dfm3-cta dfm3-secondary" type="button" data-action="copy">Copy order details</button><p class="dfm3-foot dfm3-order-status" role="status"></p><p class="dfm3-foot">An enquiry is not a confirmed order. No payment is taken here. The email opens in your email app and is sent only by you. The partner must confirm price, size, availability, shipping and terms.</p><details class="dfm3-order-info"><summary>Production, delivery &amp; policies</summary><p class="dfm3-foot">Printing partner: <a href="'+config.partnerHome+'">SP Print</a>. <a href="'+config.shipping+'" target="_blank" rel="noopener">Shipping and returns</a> · <a href="'+config.terms+'" target="_blank" rel="noopener">Partner terms</a>. A dedicated Dave Ferry Motors checkout is not yet available.</p></details><p class="dfm3-foot">Garment preview is a digital illustration, not a production photograph.</p>'+(p.videoUrl?'<p><a href="'+esc(p.videoUrl)+'" target="_blank" rel="noopener">Watch the original motorcycle film</a></p>':'');
}
function zoomArt(p){let d=document.getElementById('dfm3-art-zoom');if(!d){d=document.createElement('dialog');d.id='dfm3-art-zoom';d.innerHTML='<div class="dfm3-zoom-bar"><strong>Motorcycle artwork</strong><button type="button" data-grow>Zoom +</button><button type="button" data-reset>Reset</button><button type="button" data-close aria-label="Close artwork">×</button></div><div class="dfm3-zoom-scroll"><img alt=""></div>';document.body.appendChild(d);const i=d.querySelector('img');let scale=1;d.querySelector('[data-grow]').onclick=()=>{scale=Math.min(3,scale+.5);i.style.width=scale*100+'%'};d.querySelector('[data-reset]').onclick=()=>{scale=1;i.style.width='100%'};d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close()});}
 const i=d.querySelector('img');d.querySelector('[data-reset]').click();i.src=p.art;i.alt=p.title;hydrateImages(d);d.showModal();metric('artwork_zoom',p);
}
function mount(gallery,detail,p){
 const pick=(arr,key)=>Math.max(0,arr.findIndex(x=>x.key===params.get(key)));const st={m:productPage?pick(models,'model'):0,c:productPage?pick(colors,'color'):0,g:productPage?pick(garments,'garment'):0,size:params.get('size')||'',qty:bounded(Math.round(paramNumber('qty',1))||1,1,99),d:products.indexOf(p),ps:paramNumber('ps',1),px:posParam('nx','px',frame.w,298),py:posParam('ny','py',frame.h,304)};normalizeChoice(st);if(!sizesFor(p,st).includes(st.size))st.size='';fitPrint(st);stateMap.set(gallery,{p,st,detail});
 const modal=detail.closest('dialog')!==null;
 function renderDetail(){
  fitPrint(st);
  document.getElementById('latest-design-title').textContent=p.title;
  if(productPage)document.title=p.title+' | Dave Ferry Motors apparel';
  detail.innerHTML=detailHtml(p,st);hydrateImages(detail);
  detail.querySelector('[data-zoom]').onclick=()=>zoomArt(p);
  const link=detail.querySelector('.dfm3-product-link');if(link){link.onclick=()=>metric('product_open',p);return}
  const size=detail.querySelector('select'),qty=detail.querySelector('#dfm3-qty'),msg=detail.querySelector('.dfm3-order-status');size.onchange=()=>st.size=size.value;qty.oninput=()=>st.qty=Number(qty.value);
  const reference=st.reference||(st.reference='DFM-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)).toUpperCase());
  function orderText(){if(!sizesFor(p,st).includes(st.size)){msg.textContent='Please choose a size.';size.focus();return null}if(!Number.isInteger(st.qty)||st.qty<1||st.qty>99){msg.textContent='Please enter a quantity from 1 to 99.';qty.focus();return null}
  return ['Dave Ferry Motors – order quote request','Reference: '+reference,'Product ID: '+p.id,'Design: '+p.title,'Garment: '+garments[st.g].label,'Colour: '+colors[st.c].label,'Size: '+st.size,'Quantity: '+st.qty,'Print scale: '+Math.round(st.ps*100)+'% of default','Preview model: '+models[st.m].label,'Print centre (normalized): '+(st.px/frame.w).toFixed(7)+', '+(st.py/frame.h).toFixed(7)+' (x, y)','Print box (reference 596 × 653): '+fitPrint(st).map(v=>v.toFixed(2)).join(', ')+' (left, top, width, height)','Print position and size are preview values; confirm production dimensions with printer.','Product: '+location.origin+urlFor(p,st),'Please confirm availability, total price and shipping before payment.'].join('\n')}
  detail.querySelector('[data-action="enquiry"]').onclick=()=>{const t=orderText();if(!t)return;const destination=(Math.abs(st.ps-1)<.001&&Math.abs(st.px-298)<.01&&Math.abs(st.py-304)<.01)?checkoutUrl(p,st):null;if(destination){metric('partner_checkout',p);location.href=destination;return}metric('order_enquiry',p);msg.textContent='Opening your email app. Review and send the request to SP Print. No order has been placed.';location.href='mailto:'+config.enquiryEmail+'?subject='+encodeURIComponent('Dave Ferry Motors quote – '+p.id)+'&body='+encodeURIComponent(t)};
  detail.querySelector('[data-action="copy"]').onclick=async()=>{const t=orderText();if(!t)return;try{await navigator.clipboard.writeText(t);msg.textContent='Order details copied.'}catch{msg.textContent=t;msg.style.whiteSpace='pre-wrap'}};
 }
 function applyPrint(){
  fitPrint(st);const print=gallery.querySelector('.dfm3-print');if(print){for(const pair of printStyle(st).split(';')){const [k,v]=pair.split(':');print.style.setProperty(k,v)}}
  const slider=gallery.querySelector('.dfm3-print-controls input'),out=gallery.querySelector('.dfm3-print-controls output');if(slider){slider.max=Math.round(maxScale(st)*100);slider.value=Math.round(st.ps*100)}if(out)out.textContent=Math.round(st.ps*100)+'%';
  const [x,y,w,h]=fitPrint(st);const outline=gallery.querySelector('.dfm3-edit-outline');if(outline){Object.assign(outline.style,{left:100*x/frame.w+'%',top:100*y/frame.h+'%',width:100*w/frame.w+'%',height:100*h/frame.h+'%'})}
  for(const link of [detail.querySelector('.dfm3-product-link'),gallery.querySelector('.dfm3-quick-product')])if(link)link.href=urlFor(p,st);
  const button=detail.querySelector('[data-action="enquiry"]');if(button)button.textContent=checkoutUrl(p,st)&&st.ps===1&&st.px===298&&st.py===304?'Continue to order':'Request order quote';
 }
 function movePrint(direction){const steps={left:[-4,0],right:[4,0],up:[0,-4],down:[0,4]};if(!steps[direction])return;st.px+=steps[direction][0];st.py+=steps[direction][1];applyPrint()}
 function openEditor(){
  if(gallery.querySelector('.dfm41-editor'))return;
  const photo=gallery.querySelector('.dfm3-photo-column'),controls=gallery.querySelector('.dfm3-print-controls'),options=gallery.querySelector('.dfm3-options-column');
  const snapshot={...st},originalProduct=p,focus=document.activeElement,bodyOverflow=document.body.style.overflow;
  const photoSlot=document.createComment('photo'),controlSlot=document.createComment('controls'),optionsSlot=document.createComment('options');
  photo.before(photoSlot);controls.before(controlSlot);options.before(optionsSlot);
  const d=document.createElement('dialog');d.className='dfm41-editor';d.setAttribute('aria-label','Edit motorcycle artwork');
  d.innerHTML='<header class="dfm41-editor-head"><h2>Edit Design</h2><button type="button" data-editor-cancel>Cancel</button></header><div class="dfm41-editor-actions"><button type="button" data-editor-apply>Apply Design</button></div>';
  const footer=d.querySelector('.dfm41-editor-actions');footer.before(photo,controls,options);gallery.appendChild(d);const fitPhoto=()=>{const available=photo.clientHeight-photo.querySelector('.dfm3-stage-counter').offsetHeight-6;const stage=photo.querySelector('.dfm3-stage');if(available>0)stage.style.width=Math.min(photo.clientWidth,available*frame.w/frame.h,520)+'px'};const observer=new ResizeObserver(fitPhoto);observer.observe(photo);
  let applied=false;
  d.addEventListener('close',()=>{observer.disconnect();photo.querySelector('.dfm3-stage')?.style.removeProperty('width');if(!applied){Object.assign(st,snapshot);p=originalProduct;stateMap.get(gallery).p=p}photoSlot.replaceWith(photo);optionsSlot.replaceWith(options);controlSlot.replaceWith(controls);d.remove();document.body.style.overflow=bodyOverflow;renderDetail();redraw();if(focus?.isConnected)focus.focus({preventScroll:true})},{once:true});
  d.querySelector('[data-editor-cancel]').onclick=()=>d.close();
  d.querySelector('[data-editor-apply]').onclick=()=>{applied=true;d.close()};
  d.dfmFitPhoto=fitPhoto;document.body.style.overflow='hidden';d.showModal();fitPhoto();applyPrint();
 }
 function bindPrint(){
  const strip=gallery.querySelector('.dfm3-design-strip');if(strip){let drag=null;strip.onpointerdown=e=>{if(e.pointerType!=='mouse'||e.button!==0)return;drag={x:e.clientX,scroll:strip.scrollLeft,moved:false}};strip.onpointermove=e=>{if(!drag)return;if(Math.abs(e.clientX-drag.x)>5){drag.moved=true;strip.scrollLeft=drag.scroll-(e.clientX-drag.x);e.preventDefault()}};const stop=()=>{if(drag?.moved)stripClickBlockedUntil=Date.now()+250;drag=null};strip.onpointerup=stop;strip.onpointerleave=stop;strip.onpointercancel=stop;strip.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){strip.scrollBy({left:e.key==='ArrowRight'?150:-150,behavior:'smooth'});e.preventDefault()}};}

  const area=gallery.querySelector('.dfm3-print-touch'),portrait=gallery.querySelector('.dfm3-portrait'),slider=gallery.querySelector('.dfm3-print-controls input');
  if(!area||!portrait||!slider)return;
  slider.oninput=()=>{st.ps=Number(slider.value)/100;applyPrint()};
  const editor=gallery.querySelector('[data-editor-open]');if(editor)editor.onclick=openEditor;
  gallery.querySelectorAll('[data-scale]').forEach(b=>b.onclick=()=>{st.ps+=Number(b.dataset.scale)*.05;applyPrint()});
  const share=gallery.querySelector('[data-share-config]');if(share)share.onclick=async()=>{const url=location.origin+urlFor(p,st),note=gallery.querySelector('[data-share-status]');try{await navigator.clipboard.writeText(url);note.textContent='Configuration link copied.'}catch{note.textContent=url;note.style.overflowWrap='anywhere'}};
  gallery.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>movePrint(b.dataset.move));
  gallery.querySelector('[data-print-reset]').onclick=()=>{Object.assign(st,{ps:1,px:298,py:304});applyPrint()};
  area.onkeydown=e=>{const key={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}[e.key];if(key){e.preventDefault();movePrint(key)}else if(e.key==='+'||e.key==='-'){e.preventDefault();st.ps+=e.key==='+'?.05:-.05;applyPrint()}};
  const pointers=new Map();let baseline=null;const handle=portrait.querySelector('.dfm3-resize-handle');
  function local(e){const rect=portrait.getBoundingClientRect();return {x:(e.clientX-rect.left)*frame.w/rect.width,y:(e.clientY-rect.top)*frame.h/rect.height}}
  function gesture(){const a=[...pointers.values()];if(!a.length)return null;const b=a[1]||a[0];return {x:(a[0].x+b.x)/2,y:(a[0].y+b.y)/2,d:a.length>1?Math.max(1,Math.hypot(a[0].x-b.x,a[0].y-b.y)):0}}
  function resetGesture(){const q=gesture();baseline=q&&{...q,px:st.px,py:st.py,ps:st.ps}}
  area.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0||pointers.size>=2)return;e.preventDefault();portrait.classList.add('dfm3-editing');area.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));resetGesture()};
  area.onpointermove=e=>{if(!pointers.has(e.pointerId)||!baseline)return;e.preventDefault();pointers.set(e.pointerId,local(e));const q=gesture();st.ps=baseline.d?baseline.ps*q.d/baseline.d:baseline.ps;st.px=baseline.px+q.x-baseline.x;st.py=baseline.py+q.y-baseline.y;applyPrint()};
  function finish(e){if(pointers.delete(e.pointerId))resetGesture();if(!pointers.size)portrait.classList.remove('dfm3-editing')}
  area.onpointerup=finish;area.onpointercancel=finish;area.onlostpointercapture=finish;
  if(handle){let h=null;handle.onpointerdown=e=>{if(e.pointerType==='mouse'&&e.button!==0)return;e.preventDefault();e.stopPropagation();const q=local(e);h={id:e.pointerId,x:q.x,y:q.y,ps:st.ps};handle.setPointerCapture(e.pointerId);portrait.classList.add('dfm3-editing')};handle.onpointermove=e=>{if(!h||h.id!==e.pointerId)return;const q=local(e);st.ps=h.ps+((q.x-h.x)*printBase.w+(q.y-h.y)*printBase.h)*2/(printBase.w**2+printBase.h**2);applyPrint()};handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=()=>{h=null;portrait.classList.remove('dfm3-editing')}}
  applyPrint();
 }
 let redrawVersion=0,lastGood=null,stripClickBlockedUntil=0;
 function redraw(){
  fitPrint(st);const version=++redrawVersion,selected={...st},selectedProduct=p;
  const oldStrip=gallery.querySelector('.dfm3-design-strip'),left=oldStrip?oldStrip.scrollLeft:0;
  const pending=document.createElement('div');pending.innerHTML=galleryHtml(selectedProduct,selected);
  const img=pending.querySelector('.dfm3-base'),m=models[selected.m],g=garments[selected.g],c=colors[selected.c];
  gallery.setAttribute('aria-busy','true');
  recolorPortrait(m,g,c).then(async url=>{
   img.src=url;await img.decode();
   if(version!==redrawVersion||!gallery.isConnected)return;
   // One atomic DOM replacement: no intermediate old/new garment superposition.
   const editor=gallery.querySelector('.dfm41-editor');if(editor){for(const cls of ['.dfm3-photo-column','.dfm3-options-column','.dfm3-print-controls']){const target=editor.querySelector(cls),next=pending.querySelector(cls);target.replaceChildren(...next.childNodes)}editor.dfmFitPhoto?.()}else gallery.replaceChildren(...pending.childNodes);gallery.removeAttribute('aria-busy');lastGood={...selected,p:selectedProduct};
   const strip=gallery.querySelector('.dfm3-design-strip');strip.scrollLeft=left;
   const chosen=strip.querySelector('[aria-pressed="true"]');if(chosen){const b=chosen.getBoundingClientRect(),v=strip.getBoundingClientRect();if(b.left<v.left)strip.scrollLeft-=v.left-b.left+4;else if(b.right>v.right)strip.scrollLeft+=b.right-v.right+4}
   hydrateImages(gallery);bindPrint();
  }).catch(()=>{
   if(version!==redrawVersion||!gallery.isConnected)return;
   gallery.removeAttribute('aria-busy');
   // Never fall back to a different coloured photograph with mismatched pose or outline.
   if(lastGood){const {p:previous,...previousState}=lastGood;Object.assign(st,{m:previousState.m,c:previousState.c,g:previousState.g,d:previousState.d,ps:previousState.ps,px:previousState.px,py:previousState.py});p=previous;stateMap.get(gallery).p=p;renderDetail();applyPrint();}
   else {gallery.replaceChildren(...pending.childNodes);gallery.querySelector('.dfm3-base').hidden=true;gallery.querySelector('.dfm3-print').hidden=true;hydrateImages(gallery);}
   const note=gallery.querySelector('.dfm3-stage-counter');if(note)note.textContent='Selected preview unavailable — please retry.';
  });
 }
 function changeDesign(i){st.d=(i+products.length)%products.length;p=products[st.d];stateMap.get(gallery).p=p;renderDetail();redraw()}
 gallery.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.design!==undefined){if(Date.now()<stripClickBlockedUntil)return;changeDesign(+b.dataset.design);return}if(b.matches('.next')){changeDesign(st.d+1);return}if(b.matches('.prev')){changeDesign(st.d-1);return}if(b.dataset.model!==undefined){st.m=+b.dataset.model;}else if(b.dataset.color!==undefined)st.c=+b.dataset.color;else if(b.dataset.garment!==undefined){st.g=+b.dataset.garment;}else return;normalizeChoice(st);renderDetail();redraw()});
 gallery.addEventListener('change',e=>{if(e.target.matches('.dfm3-mobile-design'))changeDesign(Number(e.target.value))});
 let touch=null;gallery.addEventListener('touchstart',e=>{touch=null;if(!gallery.querySelector('.dfm41-editor')&&e.target.closest('.dfm3-stage')&&!e.target.closest('.dfm3-print-touch,.dfm3-resize-handle,button')&&e.touches.length===1)touch=[e.changedTouches[0].screenX,e.changedTouches[0].screenY]},{passive:true});
 gallery.addEventListener('touchend',e=>{if(!touch)return;if(e.target.closest('.dfm3-print-touch,.dfm3-resize-handle')){touch=null;return}const dx=e.changedTouches[0].screenX-touch[0],dy=e.changedTouches[0].screenY-touch[1];touch=null;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.3)changeDesign(st.d+(dx<0?1:-1))},{passive:true});gallery.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 renderDetail();redraw();
}
function card(p){const price=Object.values(p.prices).filter(v=>v!=null)[0];return '<article class="dfm3-card"><a class="dfm3-card-art" href="'+urlFor(p)+'"><img src="'+esc(p.art)+'" alt="'+esc(p.title)+'" loading="lazy"></a><h3>'+esc(p.title)+'</h3>'+(price?'<p>From '+esc(price)+'</p>':'')+'<a class="dfm3-cta" href="'+urlFor(p)+'">View Product</a></article>'}
const gallery=document.getElementById('dfm3-feature-gallery'),detail=document.getElementById('dfm3-feature-detail');
const f=productPage?products.find(p=>p.slug===productPage):products[0];
if(!f||!gallery||!detail)throw Error('Product catalogue unavailable');
document.getElementById('latest-design-title').textContent=f.title;mount(gallery,detail,f);
if(productPage){metric('product_view',f)}else{const list=document.getElementById('dfm3-archive'),more=document.getElementById('dfm3-show-all');let expanded=false;function renderCollection(){list.innerHTML=products.slice(1,expanded?products.length:7).map(card).join('');hydrateImages(list);more.hidden=products.length<=7;more.textContent=expanded?'Show fewer designs':'Show All Designs ('+products.length+')';more.setAttribute('aria-expanded',String(expanded))}more.onclick=()=>{expanded=!expanded;renderCollection()};renderCollection()}
})();
