(()=>{'use strict';
const cfg=window.DFM_V7,products=window.DFM_CATALOG||[];
if(!cfg||!products.length)return;
const host=document.getElementById('dfm3-feature-gallery'),detail=document.getElementById('dfm3-feature-detail');
if(!host||!detail)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search),slug=document.body.dataset.product;
const product=products.find(p=>p.slug===slug)||products[0];
const choose=(arr,k,defaultIndex=0)=>Math.max(0,arr.findIndex(x=>x.id===params.get(k)));
let st={m:choose(cfg.models,'model'),g:choose(cfg.garments,'garment'),c:choose(cfg.colors,'color'),p:Math.max(0,products.findIndex(p=>p.slug===(params.get('motor')||product.slug)))};

const photo=(m,g,c)=>{if(g.id==='crewneck')return null;if(['child','girl'].includes(m.id)&&g.id!=='tshirt')return null;if(m.id==='child')return '/assets/dfm-child-model.svg';if(m.id==='girl')return '/assets/dfm-girl-model.svg';
const garment=g.id;
const key=m.id+'-'+garment+'-'+c.id;
return ['white','gray'].includes(c.id)?'/assets/models-v41-light/'+key+'.webp?v=412':['khaki','burgundy'].includes(c.id)?'/assets/models-v32/'+key+'.webp?v=40':'/assets/dfm-model-'+key+'.svg';};
const srcToData=new Map();
function remember(){const q=new URLSearchParams(location.search);q.set('model',cfg.models[st.m].id);q.set('garment',cfg.garments[st.g].id);q.set('color',cfg.colors[st.c].id);q.set('motor',products[st.p].slug);history.replaceState(null,'',location.pathname+'?'+q+location.hash)}
async function unwrap(img){const src=img.getAttribute('src');if(!src?.endsWith('.svg'))return;
try{let pending=srcToData.get(src);if(!pending){pending=fetch(src).then(r=>r.text()).then(s=>s.match(/href="(data:image\/(?:webp|png|jpeg);base64,[^"]+)"/i)?.[1]||src);srcToData.set(src,pending)}const url=await pending;if(img.getAttribute('src')===src)img.src=url}catch(e){console.warn('Portrait failed',e)}}
// Chest zones calibrated in legacy v3 on a 596 x 653 portrait, not physical print sizes.
const chest={jack:{tshirt:[188,238,220,168],hoodie:[180,244,236,166]},sophie:{tshirt:[209,240,179,137],hoodie:[205,244,187,154]},child:{tshirt:[202,248,190,150]},girl:{tshirt:[202,248,190,150]}};
const frame={w:596,h:653};
function render(){
const m=cfg.models[st.m],g=cfg.garments[st.g],c=cfg.colors[st.c],p=products[st.p];
const raw=chest[m.id]?.[g.id],box=raw?.map((v,i)=>v/(i%2===0?frame.w:frame.h)),ink=['black','khaki','burgundy'].includes(c.id)?'#f5e9d0':'#1d1e1b';
const title=p.info||p.title;const portraitUrl=photo(m,g,c);
const label=(arr,type,current)=>arr.map((x,i)=>'<button type="button" data-'+type+'="'+i+'" aria-pressed="'+(i===current)+'">'+esc(x.label||x.name)+'</button>').join('');
const target=new URL('/shop/'+p.slug+'/',location.origin);target.search=new URLSearchParams({model:m.id,garment:g.id,color:c.id}).toString();
remember();
const verified=!!(p.garments?.includes(g.id)&&p.colors?.includes(c.id)&&p.partner?.verified&&p.sizesConfirmed);
host.innerHTML='<div class="v7"><div class="v7-preview">'+(portraitUrl?'<img class="v7-model" src="'+portraitUrl+'" alt="'+esc(m.name)+' wearing '+esc(c.label)+' '+esc(g.label)+'" width="596" height="653">':'<div class="v7-missing" role="status">Photographic '+esc(g.label)+' preview not yet available for '+esc(m.name)+'</div>')+(box&&portraitUrl?'<div class="v7-print" style="left:'+(box[0]*100)+'%;top:'+(box[1]*100)+'%;width:'+(box[2]*100)+'%;height:'+(box[3]*100)+'%;--ink:'+ink+'"><img src="'+esc(p.print)+'" alt=""><span>'+esc(title)+'</span><small>daveferrymotors.com</small></div>':'')+'</div><div class="v7-controls">'roducts=window.DFM_CATALOG||[];
if(!cfg||!products.length)return;
const host=document.getElementById('dfm3-feature-gallery'),detail=document.getElementById('dfm3-feature-detail');
if(!host||!detail)return;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search),slug=document.body.dataset.product;
const product=products.find(p=>p.slug===slug)||products[0];
const choose=(arr,k,defaultIndex=0)=>Math.max(0,arr.findIndex(x=>x.id===params.get(k)));
let st={m:choose(cfg.models,'model'),g:choose(cfg.garments,'garment'),c:choose(cfg.colors,'color'),p:Math.max(0,products.findIndex(p=>p.slug===(params.get('motor')||product.slug)))};

const photo=(m,g,c)=>{if(g.id==='crewneck')return null;if(['child','girl'].includes(m.id)&&g.id!=='tshirt')return null;if(m.id==='child')return '/assets/dfm-child-model.svg';if(m.id==='girl')return '/assets/dfm-girl-model.svg';
const garment=g.id;
const key=m.id+'-'+garment+'-'+c.id;
return ['white','gray'].includes(c.id)?'/assets/models-v41-light/'+key+'.webp?v=412':['khaki','burgundy'].includes(c.id)?'/assets/models-v32/'+key+'.webp?v=40':'/assets/dfm-model-'+key+'.svg';};
const srcToData=new Map();
function remember(){const q=new URLSearchParams(location.search);q.set('model',cfg.models[st.m].id);q.set('garment',cfg.garments[st.g].id);q.set('color',cfg.colors[st.c].id);q.set('motor',products[st.p].slug);history.replaceState(null,'',location.pathname+'?'+q+location.hash)}
async function unwrap(img){const src=img.getAttribute('src');if(!src?.endsWith('.svg'))return;
try{let pending=srcToData.get(src);if(!pending){pending=fetch(src).then(r=>r.text()).then(s=>s.match(/href="(data:image\/(?:webp|png|jpeg);base64,[^"]+)"/i)?.[1]||src);srcToData.set(src,pending)}const url=await pending;if(img.getAttribute('src')===src)img.src=url}catch(e){console.warn('Portrait failed',e)}}
// Chest zones calibrated in legacy v3 on a 596 x 653 portrait, not physical print sizes.
const chest={jack:{tshirt:[188,238,220,168],hoodie:[180,244,236,166]},sophie:{tshirt:[209,240,179,137],hoodie:[205,244,187,154]},child:{tshirt:[202,248,190,150]},girl:{tshirt:[202,248,190,150]}};
const frame={w:596,h:653};
function render(){
const m=cfg.models[st.m],g=cfg.garments[st.g],c=cfg.colors[st.c],p=products[st.p];
const raw=chest[m.id]?.[g.id],box=raw?.map((v,i)=>v/(i%2===0?frame.w:frame.h)),ink=['black','khaki','burgundy'].includes(c.id)?'#f5e9d0':'#1d1e1b';
const title=p.info||p.title;const portraitUrl=photo(m,g,c);
const label=(arr,type,current)=>arr.map((x,i)=>'<button type="button" data-'+type+'="'+i+'" aria-pressed="'+(i===current)+'">'+esc(x.label||x.name)+'</button>').join('');
const target=new URL('/shop/'+p.slug+'/',location.origin);target.search=new URLSearchParams({model:m.id,garment:g.id,color:c.id}).toString();
remember();
const verified=!!(p.garments?.includes(g.id)&&p.colors?.includes(c.id)&&p.partner?.verified&&p.sizesConfirmed);
host.innerHTML='<div class="v7"><div class="v7-preview">'+(portraitUrl?'<img class="v7-model" src="'+portraitUrl+'" alt="'+esc(m.name)+' wearing '+esc(c.label)+' '+esc(g.label)+'" width="596" height="653">':'<div class="v7-missing" role="status">Photographic '+esc(g.label)+' preview not yet available for '+esc(m.name)+'</div>')+'<div class="v7-print" style="left:'+(box[0]*100)+'%;top:'+(box[1]*100)+'%;width:'+(box[2]*100)+'%;height:'+(box[3]*100)+'%;--ink:'+ink+'"><img src="'+esc(p.print)+'" alt=""><span>'+esc(title)+'</span><small>daveferrymotors.com</small></div></div><div class="v7-controls"><div class="v7-choice v7-people" aria-label="Models">'+label(cfg.models,'model',st.m)+'</div><div class="v7-choice v7-garments" aria-label="Garments">'+label(cfg.garments,'garment',st.g)+'</div><div class="v7-choice v7-colors" aria-label="Colours">'+cfg.colors.map((x,i)=>'<button type="button" data-color="'+i+'" aria-pressed="'+(i===st.c)+'" aria-label="'+esc(x.label)+'"><span style="background:'+(x.hex||'#898989')+'"></span></button>').join('')+'</div><select class="v7-design" aria-label="Motorcycle design">'+products.map((x,i)=>'<option value="'+i+'" '+(i===st.p?'selected':'')+'>'+esc(x.title)+'</option>').join('')+'</select><a class="v7-link" href="'+target.pathname+target.search+'">View product / request quote</a></div></div>';
host.querySelectorAll('button[data-model],button[data-garment],button[data-color]').forEach(b=>b.onclick=()=>{const key=b.hasAttribute('data-model')?'m':b.hasAttribute('data-garment')?'g':'c';st[key]=Number(b.dataset[key==='m'?'model':key==='g'?'garment':'color']);render()});
host.querySelector('select').onchange=e=>{st.p=Number(e.target.value);render()};
const portrait=host.querySelector('.v7-model');if(portrait){portrait.onerror=()=>{portrait.onerror=null;portrait.style.visibility='hidden';host.querySelector('.v7-preview').setAttribute('aria-label','Portrait unavailable for this combination');};
unwrap(portrait);}
const warning=(!portraitUrl?'The selected garment has no approved model image yet. ':'')+(verified?'Partner variant verified.':'Visual preview only — availability, print dimensions and colour require SP Print confirmation.');
if(slug){
 const isChild=st.m>=2;
 const sizes=isChild?['4–6 years','7–8 years','9–10 years','11–12 years','13–14 years']:(p.sizes||[]);
 detail.innerHTML='<h2>'+esc(p.title)+'</h2><p class="v7-note">'+warning+'</p><label for="v7-size">Size</label><select id="v7-size"><option value="">Choose size</option>'+sizes.map(x=>'<option>'+esc(x)+'</option>').join('')+'</select><label for="v7-qty">Quantity</label><input id="v7-qty" type="number" min="1" max="99" value="1"><button type="button" id="v7-enquiry">Request quote by email</button><p id="v7-status" role="status"></p><p class="v7-note">No payment is taken. Sizes, stock, price and print location are subject to printer confirmation.</p>';
 detail.querySelector('#v7-enquiry').onclick=()=>{
  const size=detail.querySelector('#v7-size').value,qty=Number(detail.querySelector('#v7-qty').value),msg=detail.querySelector('#v7-status');
  if(!size||!Number.isInteger(qty)||qty<1||qty>99){msg.textContent='Select a size and quantity between 1 and 99.';return}
  const body=['Dave Ferry Motors – quote request','Design: '+p.title,'Product ID: '+p.id,'Model: '+m.name,'Garment: '+g.label,'Colour: '+c.label,'Size: '+size,'Quantity: '+qty,'Print: largest safe chest placement (subject to printer confirmation)','Please confirm availability, printing size, shipping and final price.'].join('\n');
  const email=window.DFM_ORDER_CONFIG?.enquiryEmail||'contact@spprint.be';
  location.href='mailto:'+encodeURIComponent(email)+'?subject='+encodeURIComponent('DFM quote – '+p.id)+'&body='+encodeURIComponent(body);
 };
 }else{
 detail.innerHTML='<p class="v7-note">'+warning+'</p>';
 }
 const archive=document.getElementById('dfm3-archive'),more=document.getElementById('dfm3-show-all');
 if(archive&&more){
  let expanded=more.getAttribute('aria-expanded')==='true';
  const draw=()=>{archive.innerHTML=products.slice(1,expanded?products.length:7).map(x=>'<article class="dfm3-card"><a href="/shop/'+encodeURIComponent(x.slug)+'/"><img src="'+esc(x.art)+'" alt="'+esc(x.title)+'" loading="lazy"><h3>'+esc(x.title)+'</h3></a></article>').join('');more.hidden=products.length<=7;more.textContent=expanded?'Show fewer designs':'Show all designs';more.setAttribute('aria-expanded',String(expanded))};
  more.onclick=()=>{expanded=!expanded;draw()};draw();
 }

}
render();
})();