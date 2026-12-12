const quiet=matchMedia('(prefers-reduced-motion: reduce)');
for (const el of document.querySelectorAll('[data-publication]')) {
 const sheets=[...el.querySelectorAll('[data-sheet]')];
 const stops=[...el.querySelectorAll('[data-go]')];
 const stage=el.querySelector('.pub-stage'), image=stage.querySelector('img');
 const pick=el.querySelector('select'), prev=el.querySelector('[data-back]'), next=el.querySelector('[data-forward]');
 let index=0, animation;
 function show(i,focus=false) {
  i=Math.max(0,Math.min(sheets.length-1,i));
  const changed=i!==index, active=sheets[i];
  if(changed) {
   const dir=i>index?1:-1;
   animation?.cancel();
   sheets[index].hidden=true;
   active.hidden=false;
   active.append(image);
   image.alt=active.dataset.caption;
   image.srcset=active.dataset.srcset;
   image.src=active.href;
   if(!quiet.matches)animation=image.animate([
     {opacity:.6, transform:'perspective(1100px) translateX('+dir*4+'%) rotateY('+dir*5+'deg)'},
     {opacity:1,transform:'none'}],{duration:370,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  index=i;
  pick.selectedIndex=i;
  prev.disabled=i===0;
  next.disabled=i===sheets.length-1;
  stops.forEach((btn,k)=>btn.setAttribute('aria-pressed',String(i>=+btn.dataset.go && (!stops[k+1]||i<+stops[k+1].dataset.go))));
  el.querySelector('[role=status]').textContent=(i+1)+' / '+sheets.length+' pages';
  if(focus)active.focus({preventScroll:true});
 }
 pick.onchange=()=>show(pick.selectedIndex);
 prev.onclick=()=>show(index-1);
 next.onclick=()=>show(index+1);
 stops.forEach(btn=>btn.onclick=()=>show(+btn.dataset.go));
 el.querySelector('[data-zoom]').onclick=()=>sheets[index].click();
 el.addEventListener('keydown',e=>{
  if(e.target===pick||e.altKey||e.metaKey||e.ctrlKey)return;
  const pos={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:sheets.length-1}[e.key];
  if(pos===undefined)return;
  e.preventDefault();
  show(pos,stage.contains(e.target));
 });
 let drag;
 stage.addEventListener('pointerdown',e=>{drag=e.isPrimary?[e.clientX,e.clientY]:null;});
 stage.addEventListener('pointercancel',()=>{drag=null;});
 stage.addEventListener('pointerup',e=>{
   if(!drag)return;
   const dx=e.clientX-drag[0],dy=e.clientY-drag[1];
   drag=null;
   if(Math.abs(dx)<40||Math.abs(dx)<Math.abs(dy)*1.3)return;
   const cancel=e=>{e.preventDefault();e.stopImmediatePropagation();};
   stage.addEventListener('click',cancel,{once:true,capture:true});
   setTimeout(()=>stage.removeEventListener('click',cancel,true),380);
   show(index+(dx<0?1:-1));
 });
 el.addEventListener('reader-close',e=>show(sheets.indexOf(e.detail),true));
 el.querySelectorAll('.pub-controls,.pub-stops,[data-zoom]').forEach(n=>n.hidden=false);
 show(0);
}

if ('IntersectionObserver' in window) {
 const onScreen=new Set();
 const watch=new IntersectionObserver(entries=>{
  for(const e of entries)e.isIntersecting?onScreen.add(e.target):onScreen.delete(e.target);
  document.body.classList.toggle('reading-document',onScreen.size>0);
 });
 document.querySelectorAll('.publication,.paper-index,.word-pages,.compare-store,.campaign-cut').forEach(section=>watch.observe(section));
}

for(const shelf of document.querySelectorAll('.pub-shelf')){
 const list=[...shelf.querySelectorAll('[data-publication]')];
 const select=shelf.querySelector('.shelf-head select');
 if(!select)continue;
 const tabs=[...shelf.querySelectorAll('.shelf-head a')];
 function display(book,scroll){
  list.forEach((item,i)=>{
   item.hidden=item!==book;
   if(item===book)tabs[i].setAttribute('aria-current','true');
   else tabs[i].removeAttribute('aria-current');
  });
  select.value=book.id;
  if(scroll)shelf.scrollIntoView({block:'start',behavior:'instant'});
  if(scroll&&!quiet.matches)book.animate([{opacity:.6,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
 }
 const target=()=>list.find(el=>'#'+el.id===location.hash);
 const go=id=>{
  if(location.hash!=='#'+id)history.pushState(null,'','#'+id);
  display(list.find(b=>b.id===id),true);
 };
 select.onchange=()=>go(select.value);
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||e.defaultPrevented)return;
  const book=list.find(el=>'#'+el.id===link.hash);
  if(!book)return;
  e.preventDefault();
  go(book.id);
  if(!shelf.contains(link)){
    const control=select.offsetParent?select:tabs[list.indexOf(book)];
    control.focus({preventScroll:true});
  }
 });
 window.addEventListener('hashchange',()=>{if(target())display(target(),true)});
 display(target()||list[0],false);
 if(target())window.addEventListener('load',()=>shelf.scrollIntoView({block:'start',behavior:'instant'}),{once:true});
}

const comparison=document.querySelector('.compare-store');
if(comparison&&!quiet.matches&&'IntersectionObserver' in window){
 const once=new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)return;
  comparison.querySelectorAll('figure').forEach((node,i)=>node.animate([
   {transform:'translateY(42px) rotate('+(i?3:-3)+'deg)',opacity:.5},{transform:'none',opacity:1}
  ],{duration:680,delay:120*i,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'}));
  once.disconnect();
 },{threshold:.18});
 once.observe(comparison);
}

if(!quiet.matches&&'IntersectionObserver' in window){
 const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(!entry.isIntersecting)return;
  reveal.unobserve(entry.target);
  entry.target.querySelectorAll('img').forEach((img,i)=>img.animate([
   {transform:'translateY(18%) rotate(0deg)',opacity:.45},
   {transform:getComputedStyle(img).transform,opacity:1}
  ],{duration:810,delay:i===1?0:100,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'}));
 }),{threshold:.25});
 document.querySelectorAll('.book-art').forEach(el=>reveal.observe(el));
}
