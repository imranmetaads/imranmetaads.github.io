const reduced=matchMedia('(prefers-reduced-motion: reduce)');

// Each strand follows a shared cubic curve. Offset the control points to turn
// the fan edge-on twice, like the crossing lines in the Vemoo symbol.
function drawStrands(c,t){
 const w=c.canvas.width,h=c.canvas.height;
 c.clearRect(0,0,w,h);
 c.save();
 c.scale(w/1000,h/540);
 c.globalCompositeOperation='lighter';
 for(let edge=0;edge<2;edge++){
   if(edge){c.translate(1000,540);c.rotate(Math.PI)}
   const phase=t*.95+edge*2;
   const wave=30*Math.sin(phase), lift=44*Math.cos(phase*.7);
   const fade=c.createLinearGradient(0,0,1000,0);
   ['#3b27e8','#1872ff','#5edfff','#244cff','#715eff'].forEach((col,i)=>fade.addColorStop(i/4,col));
   c.strokeStyle=fade;
   function strand(s){
     c.beginPath();
     c.moveTo(-35,180+wave+s*92);
     c.bezierCurveTo(280,-145+lift-s*190,575,225+wave+s*225,1040,-25-lift-s*170);
     c.stroke();
   }
   for(const [width,alpha] of [[94,.025],[55,.05],[24,.08],[10,.14],[4,.28],[1.5,.88]]){
     c.lineWidth=width;c.globalAlpha=alpha;strand(0);
   }
   for(let i=-30;i<=35;i++){
     c.lineWidth=i%6?.8:1.25;
     c.globalAlpha=(1-Math.abs(i)/40)*.52;
     strand(i/30);
   }
   const spot=c.createLinearGradient(0,0,1000,0);
   const center=.5+.38*Math.sin(phase);
   spot.addColorStop(center-.12,'#639aff00');
   spot.addColorStop(center,'#f4fbff');
   spot.addColorStop(center+.12,'#639aff00');
   c.strokeStyle=spot;c.globalAlpha=1;c.lineWidth=3;strand(0);
   c.fillStyle='#a1caff';
   for(let i=0;i<57;i++){
     c.globalAlpha=.3+.26*Math.sin(i+phase*2);
     c.beginPath();c.arc((i*247+t*(4+i%10))%1000,(i*67)%178,.6+i%4*.28,0,Math.PI*2);c.fill();
   }
 }
 c.restore();
}

function visible(el,changed){
 let near=false;
 const sync=()=>changed(near&&!document.hidden);
 new IntersectionObserver(([entry])=>{near=entry.isIntersecting;sync()}).observe(el);
 document.addEventListener('visibilitychange',sync);
}

document.querySelectorAll('[data-vm-brand]').forEach(el=>{
 const canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)return;
 const show=el.closest('[data-showcase]');
 let on=false,raf=0,previous=0,time=0,remaining=0;
 function resize(){
   if(!on||!el.offsetWidth)return;
   const ratio=Math.min(2,devicePixelRatio,1800/el.offsetWidth);
   canvas.width=Math.round(el.offsetWidth*ratio);
   canvas.height=Math.round(el.offsetHeight*ratio);
   drawStrands(ctx,time);
 }
 function tick(now){
   if(now-previous>=30){
     const dt=Math.min(55,now-previous);
     previous=now;time+=dt/1000;remaining-=dt;
     drawStrands(ctx,time);
   }
   if(remaining>0)raf=requestAnimationFrame(tick);
 }
 function run(){
   cancelAnimationFrame(raf);
   if(!on||reduced.matches||(show&&show.dataset.touched))return;
   remaining=3600;previous=performance.now();raf=requestAnimationFrame(tick);
 }
 visible(el,active=>{on=active;resize();run()});
 new ResizeObserver(resize).observe(el);
 reduced.addEventListener('change',run);
 if(show){
   show.addEventListener('vmframe',e=>{
     cancelAnimationFrame(raf);
     time=reduced.matches?0:e.detail;
     if(on)drawStrands(ctx,time);
   });
 }else{
   const link=el.closest('a');
   link?.addEventListener('pointerenter',run);
   link?.addEventListener('focus',run);
 }
});

document.querySelectorAll('[data-showcase]').forEach(show=>{
 const button=show.querySelector('.vm-play'), screen=show.querySelector('.vm-screen');
 const choices=[...show.querySelectorAll('.vm-chapter')],scenes=[...screen.children];
 let playing=false,active=false,current=-1,elapsed=0,previous=0,raf;
 const length=4000;
 function paint(){
   const index=Math.min(Math.floor(elapsed/length),choices.length-1);
   if(current!==index){
     current=index;
     choices.forEach((choice,i)=>{
       choice.setAttribute('aria-pressed',String(i===index));
       scenes[i].setAttribute('aria-hidden',String(i!==index));
       choice.style.setProperty('--played',i<index?'1':'0');
     });
   }
   const part=elapsed-index*length;
   choices[index].style.setProperty('--played',part/length);
   if(index>0&&!reduced.matches){
     scenes[index].querySelectorAll('.vm-signal i').forEach((bar,j)=>{
       bar.style.transform='scaleY('+(.24+.76*Math.pow(Math.sin(j*.37+part/380),2))+')';
     });
   }
   if(index===0)show.dispatchEvent(new CustomEvent('vmframe',{detail:part/1000}));
 }
 function tick(now){
   if(now-previous>=30){
     elapsed+=Math.min(80,now-previous);previous=now;
     if(elapsed>=length*choices.length){
       elapsed=length*choices.length;paint();play(false);return;
     }
     paint();
   }
   raf=requestAnimationFrame(tick);
 }
 function play(value){
   cancelAnimationFrame(raf);
   playing=value;
   if(value)show.dataset.touched="true";
   if(value&&elapsed>=length*choices.length){elapsed=0;paint()}
   button.setAttribute('aria-label',value?'Pause brand reel':elapsed>=length*choices.length?'Replay brand reel':'Play brand reel');
   show.classList.toggle('vm-running',playing&&active);
   if(playing&&active){previous=performance.now();raf=requestAnimationFrame(tick)}
 }
 function jump(i,focus=false){
   show.dataset.touched="true";
   elapsed=((i+choices.length)%choices.length)*length;
   play(false);paint();
   if(focus)choices[current].focus({preventScroll:true});
 }
 button.addEventListener('click',()=>play(!playing));
 choices.forEach((choice,i)=>{
   choice.addEventListener('click',()=>jump(i));
   choice.addEventListener('keydown',e=>{
     const index={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:choices.length-1}[e.key];
     if(index!==undefined){e.preventDefault();jump(index,true)}
   });
 });
 let start;
 screen.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 screen.addEventListener('touchend',e=>{
   if(!start)return;
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
   if(Math.abs(dx)>Math.max(38,Math.abs(dy)*1.5))jump(current+(dx<0?1:-1));
   start=null;
 });
 paint();
 visible(show,value=>{active=value;play(playing)});
 reduced.addEventListener('change',()=>{play(false);paint()});
});

const entrances=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
   if(!isIntersecting)continue;
   target.classList.add('vm-enter');entrances.unobserve(target);
 }
});
document.querySelectorAll('.case-vemoo #selected-artifacts figure, .case-vemoo #project-film video').forEach((el,i)=>{
 el.style.setProperty('--vm-delay',((i%3)*65)+'ms');
 entrances.observe(el);
});
