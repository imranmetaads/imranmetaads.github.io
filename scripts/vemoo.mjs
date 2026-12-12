export function vmBrand() {
 return `<div class="vm-brand" data-vm-brand><canvas aria-hidden="true"></canvas>
   <div class="vm-logo"><img width="1310" height="360" src="/assets/vemoo/wordmark.svg" alt="Vemoo">
   <div>Mobile &amp; audio accessories</div></div></div>`;
}

export function vmHeader(p,E,links){
 const scenes=[
   ['Identity',null,''],
   ['Packaging',4,'Packaging · AI mockup'],
   ['Campaign',0,'Social cover'],
   ['Retail',6,'Retail · AI mockup']
 ];
 return `<header class="vm-intro">
  <div class="vm-top"><a href="/work/">← All work</a><a href="/work/t3ch-hub/#design-reel">Previously T3CH HUB ↗</a></div>
  <section class="vm-show" data-showcase aria-label="Vemoo brand reel" aria-roledescription="carousel">
   <div class="vm-screen">
    ${scenes.map(([title,index,label],i)=>{
     const m=p.media[index];
     return `<div class="vm-scene vm-scene-${i}" aria-hidden="${i!==0}">${m?
       `<img src="${E(m.src)}" width="${m.width}" height="${m.height}" alt="${E(m.alt)}" loading="eager" decoding="async">${i===2?'':'<div class="vm-design"><small>Vemoo / 0'+(i+1)+'</small><strong>'+title+'</strong><p>'+(i===1?'I used the blue ribbon on the box and kept just the wordmark on the smaller tag.':'The same mark carries across the shopping bag and insert.')+'</p><div class="vm-palette"></div></div>'}<div class="vm-signal" aria-hidden="true">${'<i></i>'.repeat(26)}</div><div class="vm-label">${E(label)}</div>`:
       vmBrand()}</div>`;
    }).join('')}
   </div>
   <div class="vm-bar">
    <button type="button" class="vm-play" aria-label="Play brand reel"><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2L18 10 5 18Z"/><path d="M4 3H8V17H4ZM12 3H16V17H12Z"/></svg></button>
    ${scenes.map(([name],i)=>`<button type="button" class="vm-chapter" aria-pressed="${i===0}"><small>0${i+1}</small>${name}<i></i></button>`).join('')}
   </div>
  </section>
  <div class="vm-about"><h1>Vemoo</h1><p>I designed the identity and built the storefront from scratch with AI assistance.</p></div>
  ${links.replace('</nav>','<a href="#project-film">Rebrand film · 35s process sample ↓</a></nav>')}
 </header>`;
}
