// A short sweep on entry. Scroll and pointer movement reshape the ribbon.
import {techSketch} from './project-motion.js';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const smooth = 'cubic-bezier(.18,.74,.24,1)';

function ribbon(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const host = canvas.parentElement;
  const footer = host.classList.contains('contact-band');
  const url = location.pathname;
  const orbit = !footer && /\/(about|services|vemoo|orka|clazona|momsa|woodworth|little-family|marketing-carousels)\/$/.test(url);
  const folded = !footer && /\/(contact|experience|xcentric|mumtaz-skin|t3ch-hub|nayab|kurtlar|digitale-ventures)\/$/.test(url);
  let width, height, frame, started;
  let visible = false;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  function render(now) {
    frame = null;
    if (!visible || !width) return;
    const phase = reduced.matches ? 1 : Math.min(1, Math.max(0, now - started) / 4300);
    const travel = reduced.matches ? 0 : host.getBoundingClientRect().top / innerHeight;
    x += (targetX - x) * .12;
    y += (targetY - y) * .12;
    const offset = Math.PI * (1 - (1 - phase) ** 2) + travel * 2 + x;
    context.clearRect(0, 0, width, height);
    for (let line = 0; line < 32; line++) {
      const depth = line / 31;
      context.beginPath();
      context.strokeStyle = (footer ? 'rgba(12,40,100,' : 'rgba(136,178,255,') + (.25 + depth * .52) + ')';
      if (orbit) {
        // The changing tilt and radii turn the ellipses into a twisted loop.
        const a = depth * Math.PI + offset * .55;
        context.ellipse(width * (.5 + .16 * Math.cos(a * 2)), height * (.5 + .09 * Math.sin(a * 2)),
          width * (.24 + .06 * Math.cos(a * 2)), height * (.26 + .1 * Math.sin(a * 2 + y)),
          Math.min(.65, height / width * .7) * Math.sin(a * 2), 0, Math.PI * 2);
        context.stroke();
        continue;
      }
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const curve = Math.sin(t * 6.4 + depth * 2.25 + offset);
        const twist = Math.sin(t * 10 - depth * 1.7 + offset * .44);
        const amplitude = Math.sin(t * Math.PI) ** .6;
        const vertical = folded
          ? .5 + amplitude * (.33 * Math.cos(9 * t + offset + depth * 4) + (depth - .5) * .22 + y * .04)
          : .5 + amplitude * (.27 * curve + .14 * twist + y * .06);
        context.lineTo(t * width, vertical * height);
      }
      context.stroke();
    }
    if (phase < 1 || Math.abs(x - targetX) + Math.abs(y - targetY) > .002) requestDraw();
  }
  function requestDraw() {
    if (visible && !frame) frame = requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const resolution = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * resolution);
    canvas.height = Math.round(height * resolution);
    context.setTransform(resolution, 0, 0, resolution, 0, 0);
    requestDraw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!started && visible) started = performance.now();
    requestDraw();
  }).observe(canvas);
  host.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType === 'touch') return;
    const box = host.getBoundingClientRect();
    targetX = (event.clientX - box.left) / box.width * 2 - 1;
    targetY = (event.clientY - box.top) / box.height * 2 - 1;
    requestDraw();
  });
  host.addEventListener('pointerleave', () => {
    targetX = targetY = 0;
    requestDraw();
  });
  window.addEventListener('scroll', () => {
    if (!reduced.matches) requestDraw();
  }, {passive:true});
  reduced.addEventListener('change', () => {
    x = y = targetX = targetY = 0;
    requestDraw();
  });
}

function enter(element, delay) {
  if (reduced.matches || element.matches(':focus-within')) return;
  const sheet = element.closest('.word-pages');
  const opening = element.matches('h1, .case-credit');
  const start = sheet ? 'perspective(900px) translateY(55px) rotateX(12deg) rotateZ(-3deg)' :
    opening ? 'translateY(22px)' : 'translateY(36px) scale(.965)';
  element.animate([
    {transform:start, opacity:.18},
    {transform:'none', opacity:1}
  ], {duration:sheet ? 930 : 700, easing:smooth, delay, fill:'backwards'});
  const image = element.querySelector('.project-cover img, .about-photo img, .experience-thumb img');
  if (image && !element.querySelector('.report-cover')) {
    image.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],
      {duration:800,delay,easing:smooth,fill:'backwards'});
  }
}

if ('IntersectionObserver' in window) {
  document.querySelectorAll('[data-ribbon]').forEach(ribbon);
  const observer = new IntersectionObserver(entries => {
    let count = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      enter(entry.target, Math.min(count++, 4) * 80);
      observer.unobserve(entry.target);
    }
  }, {threshold:.04});
  const targets = [
    '.about-portrait','.page-intro h1','.contact-page h1','.case-intro h1','.case-credit','.project-card',
    '.case-artifacts figure','.word-pages figure','.strategy-list article','.agency-links a',
    '.service-list details','.experience-list article','.contact-links a','.contact-band>div',
    '.brief-reading>div','.case-story .outcome-panel','.capability-grid article','.snippet-section blockquote'
  ];
  document.querySelectorAll(targets.join(',')).forEach(el=>observer.observe(el));
}

const profile = document.querySelector('.portrait');
if (profile) {
  profile.addEventListener('pointermove', event => {
    if (reduced.matches || event.pointerType !== 'mouse') return;
    const box = profile.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - .5;
    const y = (event.clientY - box.top) / box.height - .5;
    profile.style.setProperty('--turn', (x * 11) + 'deg');
    profile.style.setProperty('--lift', (-y * 9) + 'deg');
  });
  profile.addEventListener('pointerleave', () => {
    profile.style.removeProperty('--turn');
    profile.style.removeProperty('--lift');
  });
}

const grid = document.querySelector('.work-grid');
if (grid) {
  let queued;
  const replay = () => {
    if (reduced.matches) return;
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => {
      const cards = [...grid.querySelectorAll('.project-card:not([hidden])')];
      cards.filter(card=>card.getBoundingClientRect().top < innerHeight).slice(0,6).forEach((card,i) => {
        card.getAnimations().forEach(animation=>animation.cancel());
        enter(card,i*55);
      });
    });
  };
  const tools = document.querySelector('.explorer-tools');
  tools.addEventListener('click',e=>{
    if (e.target.closest('button')) replay();
  });
  tools.addEventListener('change',replay);
}

document.querySelectorAll('.service-list details').forEach(item=>{
  item.addEventListener('toggle',()=>{
    if (item.open && !reduced.matches) enter(item.querySelector('.service-detail'),0);
  });
});
// Poster feature and case gallery motion
const feature = document.querySelector('[data-posters]');
if (feature) {
  const stack = feature.querySelector('.poster-stack');
  const posters = [...stack.querySelectorAll('button')];
  const total = posters.length;
  const count = feature.querySelector('.poster-tools span');
  let active = 0;
  let start = null;
  let dragged = false;
  function select(index, focus) {
    active = (index + total) % total;
    posters.forEach((card,i) => {
      const slot = (i - active + total + 2) % total - 2;
      card.dataset.slot = slot;
      card.tabIndex = slot ? -1 : 0;
      card.setAttribute('aria-label',(slot ? 'Show poster ' : 'Open MomSa, ') + card.querySelector('img').alt);
    });
    count.textContent = String(active+1).padStart(2,'0') + ' / ' + String(total).padStart(2,'0');
    if (focus) posters[active].focus({preventScroll:true});
    if (!reduced.matches) count.animate([{transform:'translateY(6px)',opacity:.15},{transform:'none',opacity:1}],{duration:350,easing:smooth});
  }
  feature.querySelectorAll('[data-step]').forEach(button => button.addEventListener('click',()=>select(active + Number(button.dataset.step))));
  stack.addEventListener('pointerdown',e=>{
    if (e.button !== 0) return;
    start = e.clientX;
    dragged = false;
    e.target.setPointerCapture(e.pointerId);
  });
  stack.addEventListener('pointercancel',()=>{start=null;});
  stack.addEventListener('pointerup',e=>{
    if (start!==null && Math.abs(e.clientX-start)>32) {
      dragged=true;
      select(active+(e.clientX<start?1:-1));
    }
    start=null;
  });
  stack.addEventListener('click',e=>{
    const card=e.target.closest('button');
    if (!card || (dragged && e.detail)) return;
    if (+card.dataset.index===active) feature.querySelector('a').click();
    else select(+card.dataset.index,true);
  });
  feature.addEventListener('keydown',e=>{
    if (e.key!=='ArrowRight' && e.key!=='ArrowLeft') return;
    e.preventDefault();
    select(active + (e.key==='ArrowRight'?1:-1),stack.contains(e.target));
  });
  if (!reduced.matches) {
    const entrance = new IntersectionObserver(entries=>{
      if (!entries.some(e=>e.isIntersecting)) return;
      entrance.disconnect();
      if (reduced.matches) return;
      for (const card of posters) {
        const n = Math.abs(Number(card.dataset.slot));
        if (n) card.animate([{transform:'translateY(10px) scale(.84)'}, {transform:getComputedStyle(card).transform}], {duration:850,delay:n*60,fill:'backwards',easing:smooth});
      }
    },{threshold:.28});
    entrance.observe(stack);
    stack.addEventListener('pointerdown',()=>posters.forEach(p=>p.getAnimations().forEach(a=>a.cancel())),{once:true});
  }
}
const clips = [...document.querySelectorAll('.motion-pair video')];
clips.forEach(clip => clip.addEventListener('play',()=>clips.forEach(other=>{if (other!==clip) other.pause();})));
document.querySelectorAll('.save-project').forEach(button=>button.addEventListener('click',()=>{
  if (!reduced.matches) button.animate([{scale:1},{scale:.9,offset:.25},{scale:1.06,offset:.65},{scale:1}],{duration:390});
}));
const contentsNav = document.querySelector('.case-contents nav');
if (contentsNav) {
  const track=document.createElement('span');
  track.className='chapter-progress';
  track.setAttribute('aria-hidden','true');
  contentsNav.before(track);
  const anchors=[...contentsNav.querySelectorAll('a')].map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
  let pending = false;
  function progress() {
    pending=false;
    const top=document.querySelector('.case-page').getBoundingClientRect();
    const fraction=Math.max(0, Math.min(1, (.5*innerHeight-top.y)/top.height));
    const percent=Math.round(fraction*100);
    track.textContent=percent+'% read';
    track.style.setProperty('--progress',percent+'%');
  }
  const enqueue=()=>{if (!pending) { pending=true; requestAnimationFrame(progress); }};
  if (anchors.length && document.querySelector('.case-page')) {
    progress();
    window.addEventListener('scroll',enqueue,{passive:true});
    window.addEventListener('resize',enqueue);
  }
}


// Keep video controls unobstructed, including on short screens.
const videoArea = [...document.querySelectorAll('main video')];
if (videoArea.length && 'IntersectionObserver' in window) {
  const onScreen = new Set();
  const monitor = new IntersectionObserver(entries=>{
    for (const entry of entries) {
      if (entry.isIntersecting) onScreen.add(entry.target);
      else onScreen.delete(entry.target);
    }
    document.body.classList.toggle('video-in-view',onScreen.size>0);
  });
  videoArea.forEach(video=>monitor.observe(video));
}
document.querySelectorAll('.display-momsa .proof-group .gallery-grid, .display-t3ch-hub .proof-group:not(:last-child) .gallery-grid').forEach(strip=>{
  const heading=strip.previousElementSibling;
  const label=heading.textContent;
  const frames=[...strip.children];
  const toolbar=document.createElement('span');
  toolbar.className='strip-controls';
  toolbar.innerHTML='<button type="button">←</button><span></span><button type="button">→</button>';
  const [prev,next]=toolbar.querySelectorAll('button');
  prev.setAttribute('aria-label','Previous image in '+label);
  next.setAttribute('aria-label','Next image in '+label);
  const indicator=toolbar.querySelector('span');
  heading.after(toolbar);
  const row=document.createElement('div');
  heading.before(row);
  row.className='strip-heading';
  row.append(heading,toolbar);
  let current=0;
  function sync(){
    const offset=strip.getBoundingClientRect().left;
    const distances=frames.map(item=>Math.abs(item.getBoundingClientRect().left-offset));
    current=distances.indexOf(Math.min(...distances));
    indicator.textContent=(current+1)+' / '+frames.length;
    prev.disabled=current===0;
    next.disabled=current===frames.length-1;
  }
  function go(index) {
    const left=frames[index].getBoundingClientRect().left-strip.getBoundingClientRect().left;
    strip.scrollBy({left,behavior:reduced.matches?'instant':'smooth'});
  }
  prev.addEventListener('click',()=>go(current-1));
  next.addEventListener('click',()=>go(current+1));
  strip.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(strip);
  sync();
});

function campaignLines(svg,index,act){
 const root=svg.closest('[data-cut]').id==='root-remedy-reel';
 const shapes=[];
 if(root){
  for(let i=0;i<18;i++){
   const angle=i*20+index*9;
   shapes.push('<path transform="rotate('+angle+' 628 248)" d="M628 248 Q486 91 628 -15 Q770 91 628 248 M628 248 V-15" />');
  }
 }else{
  for(let i=0;i<22;i++){
   const y=i*10, s=40*index;
   const point=index===0?'M315 '+(10+y)+' C520 -12 652 482 945 '+(410-y)+' M315 '+(490-y)+' C520 510 652 18 945 '+(90+y)
    :index===1?'M255 '+(60+y)+' h175 l57 65 h230 l140 -100 h100'
    :index===2?'M205 '+(330+y)+' l130 -110 105 25 104 -108 108 66 130 -130 170 -43'
    :'M225 '+(180+y)+' C430 '+(600-y)+' 540 '+(y-s)+' 930 '+(215-y*.6);
   shapes.push('<path d="'+point+'"/>');
  }
 }
 svg.innerHTML=shapes.join('');
 [...svg.children].forEach((path,i)=>{
  path.setAttribute('pathLength','1');
  act(path,[{strokeDasharray:'1 1',strokeDashoffset:'1',opacity:0},{strokeDasharray:'1 1',strokeDashoffset:'0',opacity:1}],1630,30*i);
 });
}
// Four three-second shots. Keep the last frame visible when playback ends.
document.querySelectorAll('[data-cut]').forEach(section=>{
  const shots=[...section.querySelectorAll('.cut-shot')];
  const sketch=section.id==='design-reel'?techSketch:campaignLines;
  const reelName=section.id==='design-reel'?'design reel':section.getAttribute('aria-label');
  const tracks=[...section.querySelectorAll('[data-seek]')];
  const toggle=section.querySelector('.cut-play');
  const stage=section.querySelector('.cut-stage');
  const length=3000;
  let active=-1, elapsed=0, playing=false, last=0, raf=0;
  let effects=[];
  function paint(index, animate=true) {
    if (index===active) return;
    effects.forEach(a=>a.cancel());
    effects=[];
    active=index;
    shots.forEach((s,i)=>{
      s.hidden=i!==index;
      tracks[i].setAttribute('aria-pressed',String(i===index));
    });
    const shot=shots[index];
    if (reduced.matches || !animate) {
      sketch(shot.querySelector('.cut-lines'),index,()=>{});
      return;
    }
    const act=(el,frames,duration,delay=0,easing=smooth)=>{
      effects.push(el.animate(frames,{duration,delay,easing,fill:'backwards'}));
    };
    sketch(shot.querySelector('.cut-lines'),index,act);
    act(shot,[{clipPath:'inset(0 95% 0 0)'},{clipPath:'inset(0)'}],430);
    shot.querySelectorAll('b').forEach((letter,i)=>act(letter,[{transform:'translateY(65%) rotate(9deg)',opacity:0},{transform:'none',opacity:1}],560,i*40+50));
    shot.querySelectorAll('img').forEach((img,i)=>{
      const end=getComputedStyle(img).transform;
      act(img,[{transform:'translate3d(8%,20%,0) rotate(9deg) scale(.63)',opacity:.1},{transform:end,opacity:1}],850,125+85*i);
    });
    const mainArt=shot.querySelector('.cut-art');
    const rotation=['rotateY(-13deg) rotateX(7deg)','rotateX(-14deg) rotateZ(3deg)','rotateY(14deg) rotateZ(-4deg)','rotateZ(5deg)'][index];
    act(mainArt,[{transform:'perspective(950px) '+rotation+' scale(.9)'},{transform:'perspective(950px) rotateY(0) scale(1)'}],length,0,'cubic-bezier(.15,.63,.28,1)');
    act(shot.querySelector('.cut-lines'),[{transform:index===2?'rotate(-92deg)':'scale(.85)'},{transform:'none'}],length,0,'cubic-bezier(.12,.68,.16,1)');
  }
  function progress(){
    tracks.forEach((item,i)=>item.style.setProperty('--filled',Math.min(100,Math.max(0,(elapsed/length-i)*100))+'%'));
  }
  function pause(){
    cancelAnimationFrame(raf);
    playing=false;
    toggle.textContent=elapsed>=length*shots.length?'Replay':'Play';
    toggle.setAttribute('aria-label',toggle.textContent+' '+reelName);
    effects.forEach(a=>{if(a.playState==='running')a.pause()});
  }
  function step(now){
    if(!playing)return;
    elapsed=Math.min(shots.length*length,elapsed+Math.max(0,now-last));
    last=now;
    paint(Math.min(Math.floor(elapsed/length),shots.length-1));
    progress();
    if(elapsed>=shots.length*length)pause();
    else raf=requestAnimationFrame(step);
  }
  toggle.addEventListener('click',()=>{
    if(playing){pause();return;}
    if(elapsed>=shots.length*length)elapsed=0;
    section.querySelectorAll('img').forEach(i=>i.loading='eager');
    if(elapsed===0)active=-1;
    paint(Math.floor(elapsed/length));
    effects.forEach(a=>{if(a.playState==='paused')a.play()});
    last=performance.now();
    playing=true;
    toggle.textContent='Pause';
    toggle.setAttribute('aria-label','Pause '+reelName);
    raf=requestAnimationFrame(step);
  });
  function seek(i) {
    elapsed=i*length;
    last=performance.now();
    if(!playing)pause();
    if(i===active)active=-1;
    paint(i);
    progress();
  }
  tracks.forEach((btn,i)=>btn.addEventListener('click',()=>seek(i)));
  section.addEventListener('keydown',event=>{
    if(!['ArrowRight','ArrowLeft'].includes(event.key))return;
    event.preventDefault();
    seek((active+(event.key==='ArrowRight'?1:-1)+shots.length)%shots.length);
    tracks[active].focus({preventScroll:true});
  });
  let start;
  stage.addEventListener('touchstart',e=>{start=e.touches[0]},{passive:true});
  stage.addEventListener('touchend',e=>{
    if(!start)return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>50 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY))seek((active+(dx<0?1:-1)+shots.length)%shots.length);
    start=null;
  },{passive:true});
  toggle.setAttribute('aria-label','Play '+reelName);
  paint(0,false);
  let shown=false;
  new IntersectionObserver(([entry])=>{
    if(!entry.isIntersecting && playing)pause();
    if(entry.intersectionRatio>=.24 && !shown){
      shown=true;
      if(!playing&&active===0){active=-1;paint(0);}
    }
  },{threshold:[0,.24]}).observe(stage);
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause()});
  reduced.addEventListener('change',()=>{pause(); effects.forEach(a=>a.cancel())});
});


// Preview two more project assets without downloading them on first paint.
document.querySelectorAll('[data-preview-frames]').forEach(cover=>{
  const frames=JSON.parse(cover.dataset.previewFrames);
  const link=cover.closest('.card-link');
  const dots=document.createElement('span');
  dots.className='preview-meter';
  dots.setAttribute('aria-hidden','true');
  dots.innerHTML='<i class="current"></i><i></i><i></i>';
  cover.append(dots);
  link.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight');
  let current=0, overlay, intent, start, blockClick=false, request=0;
  function reveal(next){
    if (next===current || cover.closest('.list-view') && next) return;
    const id=++request;
    const previous=current;
    current=next;
    Array.from(dots.children).forEach((dot,i)=>dot.classList.toggle('current',next===i));
    const update=img=>{
      if(id!==request)return;
      const departing=overlay;
      overlay=img;
      if(img)cover.append(img);
      if(reduced.matches){departing?.remove();return;}
      const left=next>previous;
      if(img)img.animate([{clipPath:left?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0)'}],{duration:490,easing:smooth});
      if(departing){
        const end=img?[{opacity:1},{opacity:0}]:[{clipPath:'inset(0)'},{clipPath:'inset(0 0 0 100%)'}];
        const out=departing.animate(end,{duration:360,easing:smooth});
        out.finished.then(()=>departing.remove()).catch(()=>departing.remove());
      }
    };
    if(!next){update(null);return;}
    const img=new Image();
    img.className='work-preview';
    img.alt=frames[next-1].alt;
    img.src=frames[next-1].src;
    img.decode().then(()=>update(img)).catch(()=>{if(id===request)reveal(0)});
  }
  cover.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reduced.matches)return;
    const r=cover.getBoundingClientRect();
    const slot=Math.min(2,Math.max(0,Math.floor((event.clientX-r.left)/r.width*3)));
    clearTimeout(intent);
    intent=setTimeout(()=>reveal(slot),115);
  });
  cover.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){clearTimeout(intent);reveal(0)}});
  link.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key)||cover.closest('.list-view'))return;
    e.preventDefault();
    reveal((current+(e.key==='ArrowRight'?1:2))%3);
  });
  link.addEventListener('blur',()=>reveal(0));
  cover.addEventListener('touchstart',e=>{blockClick=false;start=e.touches[0]},{passive:true});
  cover.addEventListener('touchend',e=>{
    if(!start||cover.closest('.list-view'))return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    if(Math.abs(dx)>42 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)){
      blockClick=true;
      reveal((current+(dx<0?1:2))%3);
    }
    start=null;
  },{passive:true});
  link.addEventListener('click',e=>{if(e.detail&&blockClick)e.preventDefault();blockClick=false});
  document.querySelector('[data-view="list"]')?.addEventListener('click',()=>reveal(0));
});
