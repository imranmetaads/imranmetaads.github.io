// Finite, progressive motion. The content and real links work before this loads.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const reel = document.querySelector('[data-reel]');
if (reel) {
  const tiles = [...reel.querySelectorAll('a')];
  const toggle = document.querySelector('[data-play]');
  let position = 0;
  let pitch = 0;
  let frame;
  let previous = 0;
  let fling = 0;
  let drag;
  let moved = false;
  let playing = !reduced.matches;
  let onScreen = true;
  let hovering = false;
  const center = Math.floor(tiles.length / 2);

  function paint() {
    const count = tiles.length;
    tiles.forEach((tile, index) => {
      const slot = ((index - position) % count + count) % count - center;
      const bend = Math.min(1.35, Math.abs(slot * pitch) / (reel.clientWidth * .5));
      tile.style.transform = 'translate(-50%, -50%) translate(' + (slot * pitch) + 'px,' + (bend ** 2 * pitch * .22) + 'px) rotate(' + (Math.sign(slot) * bend * 7) + 'deg)';
    });
  }
  function tick(now) {
    frame = null;
    const elapsed = Math.min(40,now - previous);
    previous = now;
    if (!onScreen || drag) return;
    if (Math.abs(fling) > .00001) {
      position += fling * elapsed;
      fling *= Math.exp(-elapsed / 180);
    } else if (playing && !hovering) {
      position += elapsed / 5400;
    } else return;
    paint();
    start();
  }
  function start() {
    if (!frame && onScreen && !drag) frame = requestAnimationFrame(tick);
  }
  function setPlayback(value) {
    playing = value;
    toggle.textContent = value ? 'Pause' : 'Play';
    toggle.setAttribute('aria-label',value ? 'Pause gallery' : 'Play gallery');
    if (!value) fling = 0;
    start();
  }
  function step(amount) {
    setPlayback(false);
    position += amount;
    paint();
  }
  new ResizeObserver(() => {
    pitch = tiles[0].offsetWidth + (reel.clientWidth < 700 ? 12 : 20);
    paint();
  }).observe(reel);
  new IntersectionObserver(entries => {
    onScreen = entries[0].isIntersecting;
    start();
  }).observe(reel);
  reel.addEventListener('pointerenter', e => {hovering = e.pointerType === 'mouse';});
  reel.addEventListener('pointerleave', () => {hovering = false; start();});
  reel.addEventListener('dragstart', e => e.preventDefault());
  reel.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    moved = false;
    fling = 0;
    drag = {x:e.clientX, t:e.timeStamp, start:e.clientX};
  });
  reel.addEventListener('pointermove', e => {
    if (!drag || !pitch) return;
    if (!moved && Math.abs(e.clientX - drag.start) < 6) return;
    moved = true;
    reel.setPointerCapture(e.pointerId);
    const delta = (drag.x - e.clientX) / pitch;
    position += delta;
    fling = reduced.matches ? 0 : Math.max(-.005,Math.min(.005,delta / Math.max(8,e.timeStamp-drag.t)));
    drag.x = e.clientX;
    drag.t = e.timeStamp;
    paint();
  });
  function finishDrag() { drag = null; start(); }
  reel.addEventListener('pointerup',finishDrag);
  reel.addEventListener('pointercancel',finishDrag);
  reel.addEventListener('click',e => { if (moved && e.detail) e.preventDefault(); },true);
  reel.addEventListener('focusin',e => {
    if (!e.target.matches(':focus-visible')) return;
    setPlayback(false);
    position = tiles.indexOf(e.target) - center;
    paint();
  });
  toggle.addEventListener('click',()=>setPlayback(!playing));
  document.querySelector('[data-prev]').addEventListener('click',()=>step(-1));
  document.querySelector('[data-next]').addEventListener('click',()=>step(1));
  reduced.addEventListener('change',()=>setPlayback(!reduced.matches));
  reel.classList.add('ready');
  setPlayback(playing);
}

document.querySelectorAll('[data-guide]').forEach(guide => {
  const pages=[...guide.querySelectorAll('[data-guide-page]')];
  const select=guide.querySelector('[data-guide-select]');
  const prev=guide.querySelector('[data-guide-prev]'),next=guide.querySelector('[data-guide-next]');
  let active=0;
  function show(index) {
    active=Math.max(0,Math.min(pages.length-1,index));
    pages.forEach((page,i)=>{page.hidden=i!==active;});
    select.value=String(active);prev.disabled=active===0;next.disabled=active===pages.length-1;
    guide.querySelector('.guide-status').textContent=`Page ${active+1} of ${pages.length}. Open the image for zoom and full-screen navigation.`;
    if(!reduced.matches)pages[active].animate([{opacity:.65,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
  }
  guide.querySelector('.guide-toolbar').hidden=false;
  guide.classList.add('is-enhanced');
  select.addEventListener('change',()=>show(Number(select.value)));
  prev.addEventListener('click',()=>show(active-1));next.addEventListener('click',()=>show(active+1));
  show(0);
});

if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    if(!reduced.matches)entry.target.animate([{opacity:.75,transform:'translate3d(0,22px,0)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.2,.7,.2,1)'});
    observer.unobserve(entry.target);
  });},{threshold:.12});
  document.querySelectorAll('.process-grid article,.guide-section').forEach(el=>observer.observe(el));
}
reduced.addEventListener('change',()=>{
  if(reduced.matches){document.getAnimations().forEach(a=>a.cancel());}
});
