import { frame, scenes } from './xc-film.js';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const ease='cubic-bezier(.18,.75,.18,1)';

function watch(section,start,stop){
  if(!('IntersectionObserver' in window))return;
  let seen=false;
  new IntersectionObserver(([item])=>{
    if(!item.isIntersecting)stop();
    else if(item.intersectionRatio>=.23&&!seen){
      seen=true;
      if(!reduced.matches)start();
    }
  },{threshold:[0,.23]}).observe(section);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  reduced.addEventListener('change',()=>stop());
}
function xcentric(section){
 const canvas=section.querySelector('canvas');
 const imgs=[...section.querySelectorAll('.xc-media img')];
 const scrub=section.querySelector('input');
 const readout=section.querySelector('output');
 const toggle=section.querySelector('.xc-switch');
 const enlarge=section.querySelector('.xc-view');
 const chapters=[...section.querySelectorAll('[data-chapter]')];
 const caption=section.querySelector('.xc-source span');
 const source=section.querySelector('.xc-source a');
 let t=0,playing=false,auto=false,touched=false,id=0,last=0,active=-1,lastPaint=-100,mobile=false;
 function render(){
   frame(canvas,imgs,t,mobile);
   const i=Math.min(4,Math.floor(t/4));
   if(active!==i) {
     active=i;
     chapters.forEach((c,j)=>c.setAttribute('aria-pressed',String(i===j)));
     const [title,body,cta,target]=scenes[i];
     canvas.setAttribute('aria-label','Xcentric. '+title+' '+body);
     caption.textContent=body;if(!section.hasAttribute('data-home-xc')){source.innerText=cta+' ↘';source.href='#'+target;}
   }
   scrub.value=t;
   scrub.setAttribute('aria-valuetext',scenes[i][0]+' '+Math.floor(t)+' seconds of 20');
   readout.textContent='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:20';
 }
 function resize(){
   if(!canvas.clientWidth)return;
   mobile=canvas.clientHeight>canvas.clientWidth;
   const w=Math.min(Math.round(canvas.clientWidth*Math.max(1.35,devicePixelRatio)),mobile?1080:1920);
   canvas.width=w;canvas.height=Math.round(w*(mobile?1140/900:9/16));
   render();
 }
 function stop(){
   cancelAnimationFrame(id);playing=false;auto=false;
   toggle.textContent=t>=20?'Replay':'Play';
   toggle.setAttribute('aria-label',toggle.textContent+' Xcentric presentation');
 }
 function run(now){
   if(!playing)return;
   t=Math.min(20,t+Math.max(0,now-last)/1000);last=now;
   if(auto&&t>=3.45){t=3.45;stop();render();return;}
   if(t>=20){render();stop();return;}
   if(now-lastPaint>=(reduced.matches?200:30)){render();lastPaint=now;}
   id=requestAnimationFrame(run);
 }
 function play(preview=false){
   if(playing)return;
   if(t>=20)t=0;
   auto=preview;
   playing=true;last=performance.now();
   toggle.textContent='Pause';toggle.setAttribute('aria-label','Pause Xcentric presentation');
   id=requestAnimationFrame(run);
 }
 const seek=seconds=>{touched=true;stop();t=seconds;render()};
 toggle.addEventListener('click',()=>{touched=true;if(playing)stop();else play()});
 chapters.forEach((btn,i)=>btn.addEventListener('click',()=>seek(i*4+2.3)));
 scrub.addEventListener('input',()=>seek(Number(scrub.value)));
 section.addEventListener('keydown',e=>{
   if(e.target===scrub||!['ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();const i=(active+(e.key==='ArrowRight'?1:4))%5;
   seek(i*4+2.3);chapters[i].focus({preventScroll:true});
 });
 function updateView(){
   const wide=document.fullscreenElement===section;
   enlarge.setAttribute('aria-label',wide?'Exit full screen':'Expand presentation');
   enlarge.title=enlarge.getAttribute('aria-label');
   enlarge.textContent=wide?'×':'⛶';
   resize();
 }
 if(!section.requestFullscreen || !document.fullscreenEnabled)enlarge.hidden=true;
 else enlarge.addEventListener('click',async()=>{
   try {if(document.fullscreenElement)await document.exitFullscreen();else await section.requestFullscreen();}
   catch {enlarge.hidden=true;}
 });
 document.addEventListener('fullscreenchange',updateView);
 new ResizeObserver(resize).observe(canvas);
 document.fonts.ready.then(resize);
 imgs.forEach(img=>img.addEventListener('load',render));
 resize();
 watch(section,()=>{if(!touched)play(true)},stop);
}
function roots(section){
 const pairs=[...section.querySelectorAll('.bot-pair')];
 const tabs=[...section.querySelectorAll('[data-study]')];
 const button=section.querySelector('.bot-play');
 let current=0,timer=0,busy=false,played=false,remaining=0;
 let effects=[];
 const cancel=()=>{effects.forEach(a=>a.cancel());effects=[]};
 function stop(){
   clearTimeout(timer);busy=false;
   button.textContent='Play study ↗';
   button.setAttribute('aria-label','Play format study');
   if(reduced.matches)cancel();
 }
 function select(i){
   cancel();
   current=i;
   pairs.forEach((el,n)=>{el.hidden=n!==i;tabs[n].setAttribute('aria-pressed',String(n===i))});
   section.dataset.design=i;
   section.querySelector('.bot-caption').textContent=pairs[i].dataset.copy;
   if(reduced.matches)return;
   const add=(el,from,duration,delay=0)=>effects.push(el.animate([from,{transform:'none',opacity:1}],{duration,delay,easing:ease,fill:'backwards'}));
   pairs[i].querySelectorAll('button').forEach((el,k)=>{
     add(el,{transform:k?'translate3d(-33%,12%,20px) rotateY(-38deg) rotateZ(-9deg)':'translate3d(32%,5%,0) rotateY(28deg) rotateZ(8deg)',opacity:0},1020,k*150);
   });
   add(section.querySelector('.bot-caption'),{transform:'translateY(12px)',opacity:0},620,150);
   section.querySelectorAll('.bot-stems path').forEach((path,j)=>{
     const length=path.getTotalLength();
     effects.push(path.animate([{strokeDasharray:length+' '+length,strokeDashoffset:length},{strokeDasharray:length+' '+length,strokeDashoffset:0}],{duration:1900,delay:Math.min(850,j*33),easing:ease,fill:'backwards'}));
   });
 }
 function advance(){
   if(!remaining){stop();return;}
   remaining--;select((current+1)%pairs.length);
   timer=setTimeout(advance,3500);
 }
 function choose(i){played=true;stop();select(i);}
 tabs.forEach((btn,i)=>btn.addEventListener('click',()=>choose(i)));
 button.addEventListener('click',()=>{
   played=true;
   if(busy){stop();cancel();return;}
   remaining=2;busy=true;
   button.textContent='Pause study';button.setAttribute('aria-label','Pause format study');
   select(current);timer=setTimeout(advance,3100);
 });
 section.querySelectorAll('[data-enlarge]').forEach(btn=>btn.addEventListener('click',()=>{
   stop();const link=document.querySelectorAll('.display-root-remedy [data-gallery]')[+btn.dataset.enlarge];
   link?.click();
 }));
 section.addEventListener('keydown',event=>{
   if(!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();choose((current+(event.key==='ArrowRight'?1:2))%3);tabs[current].focus({preventScroll:true});
 });
 watch(section,()=>{if(!played)select(0)},stop);
}
if ('IntersectionObserver' in window) {
 const plots=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){
     entry.target.classList.add('in-frame');
     plots.unobserve(entry.target);
   }
 }),{threshold:.3});
 document.querySelectorAll('.report-cover').forEach(el=>plots.observe(el));
}
document.querySelectorAll('[data-xc]').forEach(xcentric);
document.querySelectorAll('[data-botanic]').forEach(roots);

// Animated line drawings behind each set of T3CH HUB posters.
export function techSketch(svg,index,animate){
 const path=(d,attrs='')=>'<path d="'+d+'" '+attrs+'/>';
 let content='';
 if(index===0){
   for(let i=0;i<47;i++){
     const x=375+i*12,amp=10+Math.pow(Math.sin(i*.21),2)*124+Math.cos(i*.72)*34;
     content+=path('M'+x+' '+(254-amp)+'v'+(amp*2),'stroke-width="4" stroke-linecap="round"');
   }
 }else if(index===1){
   for(let i=0;i<11;i++){
     content+=path('M180 '+(185+i*18)+'h'+(85+i*17)+'l85 -85h182l'+(125-i*4)+' 125h240','stroke-width="2"');
   }
 }else if(index===2){
   for(let i=0;i<9;i++){
     const r=92+i*22;
     content+=path('M'+(640-r)+' 258a'+r+' '+r+' 0 1 0 '+(r*2)+' 0a'+r+' '+r+' 0 1 0 '+(-r*2)+' 0','stroke-dasharray="9 5" stroke-width="2"');
   }
 }else{
   for(let j=0;j<17;j++){
     const a=240+j*12, b=230+j*16;
     content+=path('M600 250c'+a+' '+b+' '+a+' '+(-b)+' 0 0c-'+a+' '+b+' -'+a+' -'+b+' 0 0','stroke-width="1.6"');
   }
 }
 svg.innerHTML=content;
 const lines=Array.from(svg.children);
 if(!reduced.matches)lines.forEach((node,i)=>{
   if(index===0){
     node.style.transformOrigin='center';node.style.transformBox='fill-box';
     animate(node,Array.from({length:10},(_,q)=>({transform:'scaleY('+(q===9?1:.13+.91*Math.abs(Math.sin(i*.25+q*1.4)))+')'})),2530,i*6,'ease-in-out');
   }else if(index===2){
     animate(node,[{strokeDashoffset:1200},{strokeDashoffset:0}],2680,i*20);
   }else{
     const n=node.getTotalLength();
     animate(node,[{strokeDasharray:n+' '+n,strokeDashoffset:n},{strokeDasharray:n+' '+n,strokeDashoffset:0}],1900,i*42);
   }
 });
}
