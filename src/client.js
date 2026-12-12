import './connect.js';
import './stories.js';
import './vemoo.js';
import './studio.js';
import './editions.js';
import './movement.js';
import Fuse from 'fuse.js';
import {animate} from 'motion/mini';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import 'photoswipe/style.css';

document.documentElement.classList.add('js');
const $=(s,root=document)=>root.querySelector(s);
const $$=(s,root=document)=>[...root.querySelectorAll(s)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let toastTimer;
function notify(text){const el=$('.toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2600);}
async function copy(text){try{await navigator.clipboard.writeText(text);return true;}catch{return false;}}

// Navigation stays useful without JavaScript; the compact menu is an enhancement.
const menu=$('.menu-toggle'),nav=$('#primary-nav');
function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');document.body.classList.remove('menu-is-open');$$('main,.site-footer,.identity').forEach(e=>e.inert=false);}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open);document.body.classList.toggle('menu-is-open',open);$$('main,.site-footer,.identity').forEach(e=>e.inert=open);});
nav?.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu();});
document.addEventListener('keydown',e=>{if(menu?.getAttribute('aria-expanded')!=='true')return;if(e.key==='Escape'){closeMenu();menu.focus();}if(e.key==='Tab'){const stops=[menu,...$$('a,button',nav)];if(e.shiftKey&&document.activeElement===stops[0]){e.preventDefault();stops.at(-1).focus();}else if(!e.shiftKey&&document.activeElement===stops.at(-1)){e.preventDefault();stops[0].focus();}}});
matchMedia('(min-width:801px)').addEventListener('change',e=>{if(e.matches)closeMenu();});

// Small, local-only shortlist. No account or analytics service is involved.
let saved;
try{const value=JSON.parse(localStorage.getItem('imran.saved-work')||'[]');saved=new Set(Array.isArray(value)?value.filter(x=>typeof x==='string'):[]);}catch{saved=new Set();}
function updateSaved(){
 $$('[data-save]').forEach(b=>{const active=saved.has(b.dataset.save);b.setAttribute('aria-pressed',String(active));b.textContent=active?'Saved':(b.classList.contains('save-project')?'Save':'Save project');if(b.hasAttribute('aria-label'))b.setAttribute('aria-label',`${active?'Unsave':'Save'} ${b.closest('[data-project]')?.dataset.brand||'project'}`);});
 $$('[data-saved-count]').forEach(el=>el.textContent=String(saved.size));
 document.dispatchEvent(new Event('saved-work-change'));
}
$$('[data-save]').forEach(button=>button.addEventListener('click',()=>{
 const slug=button.dataset.save;const active=!saved.has(slug);if(active)saved.add(slug);else saved.delete(slug);
 let persisted=true;try{localStorage.setItem('imran.saved-work',JSON.stringify([...saved]));}catch{persisted=false;}
 updateSaved();notify(active?(persisted?'Project saved on this device.':'Project saved for this visit.'):'Project removed from saved work.');
}));
updateSaved();

let indexPromise;
const searchOptions={keys:[{name:'brand',weight:3},{name:'categories',weight:2},'summary','sector','keywords'],threshold:.34,ignoreLocation:true};
function loadIndex(){return indexPromise??=fetch(new URL('./search-index.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error('Search unavailable');return r.json();}).then(data=>({data,fuse:new Fuse(data,searchOptions)})).catch(error=>{indexPromise=null;throw error;});}
const search=$('#work-search');
if(search){
 const cards=$$('[data-project]'),grid=$('.work-grid'),buttons=$$('[data-filter]');
 const data=cards.map((el,i)=>({slug:el.dataset.slug,brand:el.dataset.brand,categories:el.dataset.categories.split('|'),summary:el.dataset.search,element:el,index:i}));
 const fuse=new Fuse(data,searchOptions);let category='all',onlySaved=false;
 function filter(updateUrl=true){
  const query=search.value.trim();const matches=new Set((query?fuse.search(query).map(r=>r.item):data).map(p=>p.slug));let count=0;
  for(const record of data){const show=matches.has(record.slug)&&(category==='all'||record.categories.includes(category))&&(!onlySaved||saved.has(record.slug));record.element.hidden=!show;if(show)count++;}
  $('#result-count').textContent=`${count} ${count===1?'project':'projects'}`;$('.empty-state').hidden=count!==0;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
  $('[data-saved-only]').setAttribute('aria-pressed',String(onlySaved));
  if(updateUrl){const u=new URL(location.href);for(const [k,v] of Object.entries({q:query,category:category==='all'?'':category,saved:onlySaved?'1':''})){if(v)u.searchParams.set(k,v);else u.searchParams.delete(k);}history.replaceState(null,'',u.pathname+u.search);}
 }
 function restore(){const p=new URLSearchParams(location.search);search.value=p.get('q')||'';category=buttons.some(b=>b.dataset.filter===p.get('category'))?p.get('category'):'all';onlySaved=p.get('saved')==='1';filter(false);}
 search.addEventListener('input',()=>filter());buttons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filter();}));
 $$('[data-reset]').forEach(b=>b.addEventListener('click',()=>{category='all';onlySaved=false;search.value='';filter();}));
 $('[data-saved-only]').addEventListener('click',()=>{onlySaved=!onlySaved;filter();});
 $('#work-sort').addEventListener('change',e=>{const sorted=[...data].sort(e.target.value==='az'?(a,b)=>a.brand.localeCompare(b.brand):(a,b)=>a.index-b.index);sorted.forEach(x=>grid.append(x.element));});
 $$('[data-view]').forEach(b=>b.addEventListener('click',()=>{grid.classList.toggle('list-view',b.dataset.view==='list');$$('[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));}));
 document.addEventListener('saved-work-change',()=>filter(false));addEventListener('popstate',restore);addEventListener('pageshow',restore);restore();
}

// Keyboard-accessible search is available from every page.
const searchDialog=$('#search-dialog'),globalInput=$('#global-search');let searchOpener,searchSequence=0;
async function showResults(){
 const sequence=++searchSequence;const results=$('#global-results');
 try{const {data,fuse}=await loadIndex();if(sequence!==searchSequence)return;const query=globalInput.value.trim();const records=(query?fuse.search(query).map(r=>r.item):data).slice(0,8);results.replaceChildren();
  for(const record of records){const a=document.createElement('a');a.href=record.url;const title=document.createElement('strong');title.textContent=record.brand;const detail=document.createElement('span');detail.textContent=record.categories.join(' · ');a.append(title,detail);results.append(a);}
  $('#global-count').textContent=records.length?`${records.length} ${query?'matching':'suggested'} projects`:'No projects found. Try a different brand or discipline.';
 }catch{if(sequence===searchSequence)$('#global-count').textContent='Search could not load. Browse the Work page to explore all projects.';}
}
function openSearch(opener){if(typeof searchDialog?.showModal!=='function')return;searchOpener=opener||document.activeElement;closeMenu();searchDialog.showModal();document.body.classList.add('search-is-open');globalInput.focus();showResults();}
$$('[data-open-search]').forEach(b=>b.addEventListener('click',()=>openSearch(b)));
$('[data-search-close]')?.addEventListener('click',()=>searchDialog.close());
searchDialog?.addEventListener('close',()=>{document.body.classList.remove('search-is-open');const target=searchOpener?.getClientRects().length?searchOpener:menu;target?.focus();});
globalInput?.addEventListener('input',showResults);
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(searchDialog.open)searchDialog.close();else openSearch();}});
searchDialog?.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();searchDialog.close();return;}if(!['ArrowDown','ArrowUp'].includes(e.key))return;const stops=[globalInput,...$$('#global-results a')];let i=stops.indexOf(document.activeElement);if(i<0)return;e.preventDefault();stops[(i+(e.key==='ArrowDown'?1:-1)+stops.length)%stops.length].focus();});

if($('[data-gallery]')){
 $$('.enlarge').forEach(button => {
  button.addEventListener('click', () => button.closest('figure').querySelector('[data-gallery]').click());
 });
 let storySource;
 $$('.story-print[data-enlarge]').forEach(link=>link.addEventListener('click',event=>{
   if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.shiftKey)return;
   const asset=$$('a[data-gallery]').find(a=>a.href===link.href);
   if(!asset)return;
   event.preventDefault();
   storySource=link;
   link.closest('[data-story]').dispatchEvent(new Event('inspect'));
   asset.click();
 }));
 const lightbox=new PhotoSwipeLightbox({gallery:'.gallery-grid',children:'a[data-gallery]',pswpModule:()=>import('photoswipe'),bgOpacity:.97,secondaryZoomLevel:2,maxZoomLevel:4,showHideAnimationType:reduced.matches?'none':'fade',arrowPrevTitle:'Previous image',arrowNextTitle:'Next image',closeTitle:'Close gallery',zoomTitle:'Zoom image',padding:{top:54,bottom:96,left:20,right:20}});
 lightbox.on('afterInit',()=>{lightbox.pswp.element?.setAttribute('aria-label','Project image gallery');});
 lightbox.on('uiRegister',()=>{lightbox.pswp.ui.registerElement({name:'project-caption',order:9,isButton:false,appendTo:'root',onInit:(el,pswp)=>{pswp.on('change',()=>{el.textContent=pswp.currSlide.data.element?.dataset.caption||'';});}});});
 lightbox.on('close',()=>{
  const page=lightbox.pswp.currSlide?.data.element;
  if(storySource){
   const source=storySource;
   storySource=null;
   lightbox.pswp.options.returnFocus=false;
   lightbox.pswp.on('destroy',()=>requestAnimationFrame(()=>source.focus({preventScroll:true})));
  }else if(page?.matches('[data-sheet]')){
   lightbox.pswp.options.returnFocus=false;
   lightbox.pswp.on('destroy',()=>requestAnimationFrame(()=>page.dispatchEvent(new CustomEvent('reader-close',{bubbles:true,detail:page}))));
  }
 });
 lightbox.init();
}

const contents=$$('.case-contents a');
if(contents.length&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)contents.forEach(link=>{if(link.hash===`#${entry.target.id}`)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current');});}},{rootMargin:'-15% 0px -60% 0px'});contents.forEach(link=>{const section=document.getElementById(link.hash.slice(1));if(section)observer.observe(section);});}
let scrollPending=false;
function scrollUpdate(){scrollPending=false;const max=document.documentElement.scrollHeight-innerHeight;const bar=$('.reading-progress span');if(bar)bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;$('.back-top').hidden=scrollY<900;$('.site-header').classList.toggle('scrolled',scrollY>20);}
addEventListener('scroll',()=>{if(!scrollPending){scrollPending=true;requestAnimationFrame(scrollUpdate);}},{passive:true});scrollUpdate();
$('[data-copy-link]')?.addEventListener('click',async()=>notify(await copy(location.origin+location.pathname)?'Project link copied.':'Copy the project URL from your address bar.'));

// Motion uses native animation; content is never hidden while scripts load.
if(!reduced.matches&&'IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){animate(entry.target,{opacity:[.7,1],transform:['translateY(16px)','translateY(0)']},{duration:.5,ease:'easeOut'});observer.unobserve(entry.target);}}},{threshold:.08});$$('.section-heading,.about-story,.brief-builder').forEach(el=>observer.observe(el));}

const form=$('#brief-form');
if(form){
 form.hidden=false;
 function brief(){const data=new FormData(form);return `Brand: ${data.get('brand').trim()}\n\nSupport: ${data.getAll('service').join(', ')||'Open to recommendations'}\n\nChallenge:\n${data.get('challenge').trim()}\n\nTiming: ${data.get('timing')}`;}
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const brand=new FormData(form).get('brand').trim();location.href=`mailto:${form.dataset.email}?subject=${encodeURIComponent('Project enquiry — '+brand)}&body=${encodeURIComponent(brief())}`;$('.brief-status').textContent='Your email app will open with the draft. Review it there before sending. If it does not open, use Copy brief.';});
 $('[data-copy-brief]').addEventListener('click',async()=>{if(!form.reportValidity())return;const ok=await copy(brief());$('.brief-status').textContent=ok?'Brief copied. Paste it into your preferred email or messaging app.':'Clipboard access is unavailable. Select the text below to copy it.';if(!ok){let fallback=$('#brief-copy-fallback');if(!fallback){fallback=document.createElement('textarea');fallback.id='brief-copy-fallback';fallback.readOnly=true;fallback.setAttribute('aria-label','Your project brief');form.append(fallback);}fallback.value=brief();fallback.focus();fallback.select();}});
}

document.documentElement.classList.add('app-ready');
