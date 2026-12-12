const quiet=matchMedia('(prefers-reduced-motion: reduce)');
const stepTime=5200;
for(const show of document.querySelectorAll('[data-story]')){
 const stage=show.querySelector('.story-art');
 const slides=[...show.querySelectorAll('.story-stack')];
 const notes=[...show.querySelectorAll('.story-notes p')];
 const controls=show.querySelector('.story-controls');
 let on=false,playing=false,frame,elapsed=0,current=0,prev=0;
 const steps=[...show.querySelectorAll('.story-step')];
 const play=show.querySelector('.story-play');
 const end=steps.length*stepTime;
 function render(){
   const index=Math.min(steps.length-1,Math.floor(elapsed/stepTime));
   if(current!==index){
     current=index;
     steps.forEach((btn,i)=>{
       const active=i===index;
       btn.setAttribute('aria-pressed',active);
       btn.style.setProperty('--progress',i<index?1:0);
       slides[i].inert=!active;
       slides[i].setAttribute('aria-hidden',!active);
       notes[i].setAttribute('aria-hidden',!active);
     });
   }
   steps[index].style.setProperty('--progress',elapsed/stepTime-index);
 }
 function update(now){
   elapsed=Math.min(end,elapsed+Math.max(0,Math.min(100,now-prev)));
   prev=now;
   render();
   if(elapsed===end)setPlaying(false);
   else frame=requestAnimationFrame(update);
 }
 function setPlaying(next){
   if(!controls)return;
   cancelAnimationFrame(frame);
   playing=next;
   if(playing&&elapsed===end){elapsed=0;render()}
   show.classList.toggle('playing',playing&&on);
   play.setAttribute('aria-label',playing?'Pause highlights':elapsed===end?'Replay highlights':'Play highlights');
   if(playing&&on){prev=performance.now();frame=requestAnimationFrame(update)}
 }
 function choose(i,focus=false){
   elapsed=((i+steps.length)%steps.length)*stepTime;
   setPlaying(false);render();
   if(focus)steps[current].focus({preventScroll:true});
 }
 const sync=()=>{
   on=show.classList.contains('in-view')&&!document.hidden;
   setPlaying(playing);
 };
 new IntersectionObserver(([entry])=>{
   show.classList.toggle('in-view',entry.isIntersecting);
   sync();
 }).observe(show);
 document.addEventListener('visibilitychange',sync);
 const reset=()=>{stage.style.removeProperty('--tilt');stage.style.removeProperty('--rise')};
 stage.addEventListener('pointermove',e=>{
   if(quiet.matches||e.pointerType!=='mouse')return;
   const rect=stage.getBoundingClientRect();
   stage.style.setProperty('--tilt',((e.clientX-rect.left)/rect.width-.5)*10+'deg');
   stage.style.setProperty('--rise',(.5-(e.clientY-rect.top)/rect.height)*9+'deg');
 });
 stage.addEventListener('pointerleave',reset);
 quiet.addEventListener('change',()=>{reset();setPlaying(false)});
 show.querySelector('.story-zoom')?.addEventListener('click',()=>slides[current].querySelector('a')?.click());
 if(!controls)continue;
 controls.hidden=false;
 play.addEventListener('click',()=>setPlaying(!playing));
 show.addEventListener('inspect',()=>setPlaying(false));
 steps.forEach((btn,i)=>{
   btn.addEventListener('click',()=>choose(i));
   btn.addEventListener('keydown',e=>{
     const index={Home:0,End:steps.length-1,ArrowLeft:i-1,ArrowRight:i+1}[e.key];
     if(index!==undefined){e.preventDefault();choose(index,true)}
   });
 });
 let touch,ignoreUntil=0;
 stage.addEventListener('touchstart',e=>{ignoreUntil=0;touch=e.touches.length===1?e.touches[0]:null},{passive:true});
 stage.addEventListener('touchend',e=>{
   if(!touch)return;
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
   touch=null;
   if(Math.abs(dx)>Math.max(36,Math.abs(dy)*1.45)){
     choose(current+(dx<0?1:-1));ignoreUntil=performance.now()+350;
   }
 });
 stage.addEventListener('click',e=>{
   if(e.detail&&performance.now()<ignoreUntil){e.preventDefault();e.stopPropagation()}
 },true);
}

// Move the artwork in from the edges only when it first enters view.
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   reveal.unobserve(target);
   if(!quiet.matches)target.classList.add('draw-in');
 }
});
document.querySelectorAll('.story-cover,.case-vemoo ~ .related-section .project-card,.case-page:has(.story) .case-artifacts figure,.story-opening + .publication .pub-reader,.strategy-list article').forEach(el=>reveal.observe(el));

