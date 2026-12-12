export function makeEditions({E,projects,editions,media,url}) {
 const books=p=>editions[p.slug]||[];
 const group=p=>books(p).some(b=>b.agencyEdition);
 const words=p=>media(p).filter(m=>m.layout==='word');
 const sources=x=>[x.small+' '+x.smallWidth+'w',x.medium?x.medium+' '+(x.mediumWidth||1400)+'w':'',x.src+' '+x.width+'w'].filter(Boolean).join(', ');
 const count=n=>String(n).padStart(2,'0');
 function links(p) {
  const items=(group(p)?books(p).slice(0,p.slug==="root-remedy"?2:1):books(p)).map(b=>`<a href="#${b.id}">${p.slug==='digitale-ventures'?'Open agency case study':E(b.title)} · ${b.pages.length} ${b.pages.length===1?"page":"pages"} ↓</a>`);
  if(p.slug==='root-remedy'&&group(p))items.push('<a href="#mobile-comparison">Compare mobile screens ↓</a>');
  if(group(p)&&books(p).length>1)items.push(`<a href="#project-files">All ${books(p).length} documents ↓</a>`);
  if(words(p).length)items.push(`<a href="#documents" class="word-link">${p.slug==='vemoo'?'SEO audit':'Word documents'} · ${words(p).length} ${words(p).length===1?'page':'pages'} ↓</a>`);
  return items.length?`<nav class="paper-links" aria-label="Project documents">${items.join('')}</nav>`:'';
 }
 function reader(p,b){
  const m=b.pages[0];
  return `<section class="publication" id="${b.id}" data-publication aria-label="${E(p.brand+' '+b.title)}">
   <div class="pub-info"><p class="pub-edition">${E(b.edition)}</p>
   <h2>${p.slug==='digitale-ventures'?'The audit comes before the ad':E(b.title)}</h2>${b.credit?`<p class="pub-credit">By ${E(b.credit)}</p>`:''}<p class="pub-description">${E(b.intro)}</p>
   <div class="pub-stops" hidden>${b.stops.map(([num,label])=>`<button type="button" data-go="${b.pages.findIndex(x=>x.page===num)}"><span>${count(num)}</span> ${E(label)}</button>`).join('')}</div></div>
   <div class="pub-reader">
    <div class="gallery-grid pub-stage">
    ${b.pages.map((x,i)=>`<a href="${x.src}" data-gallery data-sheet data-srcset="${sources(x)}" data-pswp-width="${x.width}" data-pswp-height="${x.height}" data-caption="${E(x.caption)}" aria-label="Enlarge ${E(x.caption)}"${i?' hidden':''}>${i?'':`<img class="pub-print" width="${m.width}" height="${m.height}" alt="${E(m.alt)}" src="${m.src}" srcset="${sources(m)}" sizes="(max-width: 940px) 92vw, 60vw" loading="lazy" decoding="async">`}</a>`).join('')}
    </div>
    <div class="pub-controls" hidden><button type="button" aria-label="Previous page" data-back>←</button>
     <select aria-label="Select page of ${E(b.title)}">${b.pages.map(x=>`<option value="${x.page}">${count(x.page)} · ${E(x.title)}</option>`).join('')}</select>
     <button type="button" aria-label="Next page" data-forward>→</button></div>
    <div class="pub-bottom"><span role="status"></span><button type="button" data-zoom hidden>Open and zoom ↗</button></div>
    <noscript>${b.pages.map(x=>`<a href="${x.src}">${count(x.page)} · ${E(x.title)}</a>`).join(' ')}</noscript>
   </div>
  </section>`;
 }
 function library(){
   const items=projects.filter(p=>books(p).length||words(p).length);
   if(!items.length)return '';
   const topic={'by-raya':'Campaign scripts and store review','vemoo':'SEO audit','root-remedy':'Ad concepts and testing plan','little-family':'Product demonstration scripts','clazona':'Creative playbook and bridal shoots','mumtaz-skin':'Storefront audit','orka':'Chair campaign scripts','nayab':'Market research','numnumm':'Menu and launch concepts'};
   return `<section id="document-library" class="paper-index"><h2>Document <em>library.</em></h2><div>${items.map(p=>`<section><h3>${E(p.brand)}</h3>${[...books(p).map(b=>[b.id,p.slug==='digitale-ventures'?'Agency case study':b.title,b.pages.length]),...(words(p).length?[['documents',topic[p.slug]||'Word documents',words(p).length]]:[])].map(([id,title,n])=>`<a href="${url(p)}#${id}">${E(title)} <span>${n} ${n===1?'page':'pages'} ↗</span></a>`).join('')}</section>`).join('')}</div></section>`;
 }
 function shelf(p){
  const list=books(p);
  if(!group(p))return '';
  const controls=list.length<2?'':`<div class="shelf-head">
    <label>Choose a document<select aria-label="Choose a document">${list.map((b,i)=>`<option value="${b.id}">${count(i+1)} · ${E(b.title)}</option>`).join('')}</select></label>
    <nav aria-label="Browse documents">${list.map((b,i)=>`<a href="#${b.id}"><span>${count(i+1)}</span>${E(b.title)}</a>`).join('')}</nav></div>`;
  return `<div id="project-files" class="pub-shelf">${controls}${list.map(b=>reader(p,b)).join('')}</div>`;
 }
 return {books,links,library,group,shelf,readers:(p,start=0,end)=>books(p).slice(start,end).map(b=>reader(p,b)).join('')};
}
