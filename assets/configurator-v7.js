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
const fallback='/assets/dfm-child-model.svg';
function remember(){const q=new URLSearchParams(location.search);q.set('model',cfg.models[st.m].id);q.set('garment',cfg.garments[st.g].id);q.set('color',cfg.colors[st.c].id);q.set('motor',products[st.p].slug);history.replaceState(null,'',location.pathname+'?'+q+location.hash)}
async function unwrap(img){const src=img.getAttribute('src');if(!src?.endsWith('.svg'))return;
try{let pending=srcToData.get(src);if(!pending){pending=fetch(src).then(r=>r.text()).then(s=>s.match(/href="(data:image\/(?:webp|png|jpeg);base64,[^"]+)"/i)?.[1]||src);srcToData.set(src,pending)}const url=await pending;if(img.getAttribute('src')===src)img.src=url}catch(e){console.warn('Portrait failed',e)}}
const chest={jack:[.32,.37,.36,.25],sophie:[.35,.37,.3,.22],child:[.34,.38,.32,.23],girl:[.34,.38,.32,.23]};
function render(){
const m=cfg.models[st.m],g=cfg.garments[st.g],c=cfg.colors[st.c],p=products[st.p];
const box=chest[m.id],ink=['black','khaki','burgundy'].includes(c.id)?'#f5e9d0':'#1d1e1b';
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
detail.innerHTML='<p class="v7-note">'+(!portraitUrl?'The selected garment has no approved model image yet. ':'')+(verified?'Partner variant verified. Review size and order details on product page.':'Visual preview only — this garment/colour is not confirmed by SP Print. Request availability before ordering.')+'</p>';
}
render();
})();