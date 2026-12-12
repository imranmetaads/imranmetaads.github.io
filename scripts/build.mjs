import {storyTools} from './stories.mjs';
import {connect} from './connect.mjs';
import {vmBrand,vmHeader} from './vemoo.mjs';
import {makeEditions} from './editions.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild';
import {makePanels} from './motion-panels.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'dist');
const config=JSON.parse(await fs.readFile(path.join(root,'data/site.json'),'utf8'));
const projects=JSON.parse(await fs.readFile(path.join(root,'data/projects.json'),'utf8'));
const release=process.env.PUBLIC_RELEASE==='1';
const origin=process.env.SITE_URL?.replace(/\/$/,'')||'';
if(release&&!/^https:\/\/[^/]+$/.test(origin)) throw new Error('Public release requires an approved HTTPS SITE_URL.');
const base=(process.env.BASE_PATH||'').replace(/\/$/,'');
if(base&&(!/^\/(?:[a-zA-Z0-9._-]+\/?)+$/.test(base)||base.split('/').some(part=>part==='.'||part==='..')))throw new Error('BASE_PATH must be a safe path such as /portfolio or /project.name.');
const siteRoot=origin+base;
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const categories=['All work','Web & ecommerce','Performance marketing','Brand identity','Creative strategy','Social & content','Research & planning','Editorial'];
const bySlug=s=>projects.find(p=>p.slug===s);
const url=p=>`/work/${p.slug}/`;
const list=items=>`<ul class="plain-list">${items.map(x=>`<li>${E(x)}</li>`).join('')}</ul>`;
const nav=[['/work/','Work'],['/about/','About'],['/services/','Services'],['/experience/','Experience']];
const media=p=>p.media||[];
const editions=JSON.parse(await fs.readFile(path.join(root,'data/editions.json'),'utf8'));
const papers=makeEditions({E,projects,editions,media,url});
for(const p of projects){
 const books=papers.books(p);
 if(books.length||media(p).some(m=>m.layout==='word'))p.keywords=[...(p.keywords||[]),'documents',...books.map(b=>b.title),...media(p).filter(m=>m.layout==='word').map(m=>m.title)];
}
const picture=(m,cls='',priority=false)=>`<img class="${cls}" src="${E(m.src)}" ${m.small?`srcset="${E(m.small)} ${m.smallWidth||640}w, ${E(m.src)} ${m.width||1400}w" sizes="${priority?'(max-width: 700px) 94vw, 1320px':'(max-width: 650px) 92vw, 650px'}"`:''} alt="${E(m.alt)}" width="${m.width||1400}" height="${m.height||1000}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const status=p=>`<span class="status">${E(p.statusLabel||p.status)}</span>`;

const ribbon = '<canvas class="ribbon" data-ribbon aria-hidden="true"></canvas>';
const stories=storyTools({E,papers,ribbon});
const support=connect({bySlug,picture,E});
function header(active){return `<a class="skip-link" href="#main">Skip to content</a><header class="site-header"><a class="identity" href="/"><span class="monogram" aria-hidden="true">mi<span>.</span></span><span>Muhammad Imran<span class="identity-sub">Creative + performance</span></span></a><button class="menu-toggle" aria-expanded="false" aria-controls="primary-nav">Menu<span aria-hidden="true">+</span></button><nav id="primary-nav" aria-label="Primary navigation">${nav.map(([u,t])=>`<a href="${u}" ${active===u?'aria-current="page"':''}>${t}</a>`).join('')}<button type="button" class="nav-search" data-open-search aria-label="Search portfolio">Search <kbd>Ctrl K</kbd></button><a class="nav-contact" href="/contact/" ${active==='/contact/'?'aria-current="page"':''}>Let’s talk</a></nav></header>`;}
function contactBand(){return `<section class="contact-band wrap">${ribbon}<p class="eyebrow">CONTACT</p><div><h2>Have a project<br><em>in mind?</em></h2><a href="/contact/" class="button accent">Let’s talk</a></div></section>`;}
function footer(){return `<footer class="site-footer wrap"><div class="footer-top"><a class="footer-name" href="/">Muhammad Imran<span>Creative strategy. Performance marketing.</span></a><nav aria-label="Footer navigation">${nav.map(([u,t])=>`<a href="${u}">${t}</a>`).join('')}<a href="/contact/">Contact</a></nav></div><div class="footer-bottom"><span>© 2026 Muhammad Imran</span><span>Built around the work.</span><a href="${E(config.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a></div></footer>`;}
const dialog=`<dialog id="search-dialog" aria-labelledby="search-title"><div class="search-dialog-heading"><h2 id="search-title">Find your next idea.</h2><button type="button" data-search-close aria-label="Close search">Close</button></div><label for="global-search">Search brands, skills or projects</label><input id="global-search" type="search" autocomplete="off" placeholder="Try brand identity or ORKA"><p class="search-hint">Use Tab to browse results. Escape to close.</p><div id="global-results" role="region" aria-label="Search results"></div><p id="global-count" role="status" aria-live="polite"></p></dialog><div class="toast" role="status" aria-live="polite"></div><a class="back-top" href="#main" hidden>Back to top</a>`;
function withBase(html){
 return html.replace(/((?:href|src|poster)=")\/(?!\/)/g,`$1${base}/`).replace(/srcset="([^"]+)"/g,(_,v)=>`srcset="${v.replace(/(^|,\s*)\/(?!\/)/g,`$1${base}/`)}"`);
}
function document(title,description,content,active='',route='/',extra=''){
 const schema={'@context':'https://schema.org','@graph':[{'@type':'Person',name:config.name,jobTitle:'Creative Digital Marketing Specialist',email:config.email,sameAs:[config.linkedin],...(origin?{url:siteRoot+'/'}:{})},{'@type':'WebSite',name:'Muhammad Imran — Selected Work',description:config.description,...(origin?{url:siteRoot+'/'}:{})}]};
 extra+=`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`;
 const reviewBanner=release?'':`<div class="review-banner"><strong>LOCAL PREVIEW</strong><span>This is a local copy of the portfolio.</span></div>`;
 return withBase(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${E(title)} | Muhammad Imran</title><meta name="description" content="${E(description)}"><meta name="robots" content="${release?'index,follow':'noindex,nofollow'}">${origin?`<link rel="canonical" href="${siteRoot}${route}">`:''}<meta property="og:type" content="website"><meta property="og:title" content="${E(title)} | Muhammad Imran"><meta property="og:description" content="${E(description)}"><meta property="og:image" content="${siteRoot}/assets/social.webp"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#17191c"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><script src="/boot.js"></script><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/app.css"><link rel="stylesheet" href="/enhancements.css"><link rel="stylesheet" href="/studio.css"><link rel="stylesheet" href="/exhibit.css"><link rel="stylesheet" href="/project-motion.css"><link rel="stylesheet" href="/editions.css?v=full-1"><link rel="stylesheet" href="/vemoo.css"><link rel="stylesheet" href="/connect.css"><link rel="stylesheet" href="/stories.css?v=full-1"><script src="/app.js?v=full-1" type="module"></script>${extra}</head><body>${header(active)}<main id="main" tabindex="-1">${content}</main>${footer()}${reviewBanner}${dialog}</body></html>`);
}
function previewFrames(p){
 const picks={'t3ch-hub':[3,6],vemoo:[1,2],momsa:[1,4],'by-raya':[1,2],'root-remedy':[1,2],'marketing-carousels':[1,2]};
 const pages=media(p);
 if(!picks[p.slug] || pages.length<3)return '';
 const frames=picks[p.slug].map(i=>({src:base+(pages[i].small||pages[i].src),alt:pages[i].alt}));
 return `data-preview-frames="${E(JSON.stringify(frames))}"`;
}
const panel=makePanels(E,media);
function cover(p,priority=false){
 if(stories.exists(p))return `<div ${previewFrames(p)} class="project-cover story-cover ${E(p.slug)}">${stories.thumb(p)}</div>`;
 if(p.slug==='vemoo')return `<div ${previewFrames(p)} class="project-cover vemoo vm-cover">${vmBrand()}</div>`;
 const image=projectImage(p);
 if(p.slug==='xcentric') {
  return `<div class="project-cover xcentric report-cover">
   ${picture(image,'trend')}
   ${picture(media(p)[1],'spend-record')}
  </div>`;
 }
 if(image)return `<div ${previewFrames(p)} class="project-cover ${E(p.slug)}${image.layout==='word'?' document-cover':image.src.includes('charge-play')?' campaign-art':''}">${picture(image,'',priority)}</div>`;
 return `<div class="project-cover type-cover ${E(p.slug)}"><span class="type-category">${E(p.categories[0])}</span><span class="type-brand">${E(p.brand)}</span><span class="type-line"></span><span class="type-caption">${E(p.coverLine||p.summary)}</span></div>`;
}
function card(p,featured=false){return `<article class="project-card" data-project data-slug="${E(p.slug)}" data-brand="${E(p.brand)}" data-search="${E([p.brand,p.summary,...(p.keywords||[]),...p.categories].join(' ').toLowerCase())}" data-categories="${E(p.categories.join('|'))}"><a href="${url(p)}" class="card-link">${cover(p)}<div class="card-heading"><h3>${E(p.brand)} <span class="card-arrow" aria-hidden="true">↗</span></h3><span class="card-tag">${E(p.categories[0])}</span></div><p>${E(p.shortSummary||p.summary)}</p></a><button type="button" class="save-project" data-save="${E(p.slug)}" aria-pressed="false" aria-label="Save ${E(p.brand)}">Save</button></article>`;}
function heroBoard() {
 const frames = [
  ['t3ch-hub',0], ['by-raya',1], ['momsa',1], ['vemoo',0], ['root-remedy',3],
  ['by-raya',2], ['xcentric',-1], ['root-remedy',5], ['marketing-carousels',0]
 ];
 const cards = frames.map(([slug,index],i) => {
  const project = bySlug(slug);
  const asset = media(project).at(index) || projectImage(project);
  if (!asset) return '';
  return `<a class="tile-${project.slug}" href="${url(project)}" draggable="false">${slug==='vemoo'?vmBrand():picture(asset,'',i>=2 && i<=6)}<span>${E(project.brand)}</span></a>`;
 }).join('');
 return `<div class="reel" data-reel role="group" aria-label="Featured projects">${cards}</div>
  <div class="reel-tools">
   <button type="button" data-prev aria-label="Previous project">←</button>
   <button type="button" data-play>Pause</button>
   <button type="button" data-next aria-label="Next project">→</button>
   <a href="/work/">All work ↗</a>
  </div>`;
}
const services=[
 {title:'Web & ecommerce',intro:'Build a clear digital home for the brand, with AI-assisted implementation.',audience:'For brands developing a website or improving a storefront.',deliverables:['Website design and AI-assisted development','Storefront structure and product presentation','Website and conversion review'],process:'Clarify the experience, build the pages, then review navigation, content and the path to enquiry or purchase.',cases:['vemoo','by-raya']},
 {title:'Performance marketing',intro:'Give campaigns a clear structure and a useful testing plan.',audience:'For brands and teams investing in paid social.',deliverables:['Meta campaign architecture','Creative variations and testing plans','Reporting and campaign operations'],process:'Define the objective, organize the campaign, develop variants, then review the evidence.',cases:['xcentric','clazona']},
 {title:'Brand & creative direction',intro:'Turn a brand’s point of view into a consistent visual world.',audience:'For emerging brands and teams refreshing their identity.',deliverables:['Brand and visual direction','Guideline and application concepts','Creative review and art direction'],process:'Clarify the positioning, establish a visual system, then apply it to real touchpoints.',cases:['by-raya','vemoo']},
 {title:'Content & social strategy',intro:'Connect the message, the format and the person it needs to reach.',audience:'For brands building a more coherent content presence.',deliverables:['Content pillars and creative briefs','Founder and influencer script concepts','Organic and community content planning'],process:'Study the audience, develop the angle, then turn the idea into a practical production brief.',cases:['momsa','little-family']},
 {title:'Research & planning',intro:'Make the creative brief stronger before production starts.',audience:'For teams entering a category or rethinking their approach.',deliverables:['Category and competitor research','Audience and messaging frameworks','Prioritized marketing plans'],process:'Audit the current picture, identify useful patterns, then map the next actions.',cases:['root-remedy','numnumm']}
];
function serviceRows(expanded=false){return `<div class="service-list">${services.map(s=>`<details ${expanded?'open':''}><summary><span>${E(s.title)}</span><span class="service-summary">${E(s.intro)}</span><span class="expand" aria-hidden="true">+</span></summary><div class="service-detail"><p>${E(s.audience)}</p>${list(s.deliverables)}<p>${E(s.process)}</p><div class="inline-links">${s.cases.map(bySlug).filter(Boolean).map(p=>`<a href="${url(p)}">${E(p.brand)}</a>`).join('')}</div></div></details>`).join('')}</div>`;}
function processSection(){
 const steps=[
 ['Discover','Understand the business, the audience and the actual brief.','numnumm','Category and audience research'],
 ['Research','Look for category patterns and useful competitive context.','root-remedy','Research translated into creative'],
 ['Plan','Give the message, channel and creative direction a clear role.','clazona','Customer journey and production planning'],
 ['Create','Develop the assets, variations and scripts the plan needs.','by-raya','An identity made tangible'],
 ['Test','Compare ideas through an agreed testing framework.','xcentric','A documented creative variation system'],
 ['Learn','Use available evidence to inform the next decision.','little-family','Review translated into new scripts']
 ];
 return `<section class="process-section wrap"><div class="section-heading"><p class="eyebrow">THE WAY I THINK</p><h2>From a good question<br>to a considered answer.</h2></div><div class="process-studio"><div class="process-grid">${steps.map(([t,d,slug,caption],i)=>`<article data-process-step="${i}"><h3>${t}</h3><p>${d}</p><a class="process-evidence" href="${url(bySlug(slug))}">${E(caption)}</a></article>`).join('')}</div><aside class="process-artifact"><div class="process-artifact-label"><span>Thinking, made tangible</span><span aria-hidden="true">+</span></div>${picture(media(bySlug('by-raya'))[0])}<div><p class="eyebrow">FROM MUHAMMAD IMRAN / PORTFOLIO</p><h3>Every decision<br>has an expression.</h3><p>The work is where strategy becomes visible. Explore the research, identity systems and creative variations behind it.</p><a class="text-link" href="/work/">Look inside the projects</a></div></aside></div><p class="section-note">The scope depends on the project. Individual cases identify whether the work is research, a concept, a produced asset or campaign execution.</p></section>`;
}
const portrait = '<img src="/assets/muhammad-imran.webp" width="1024" height="1536" fetchpriority="high" alt="Muhammad Imran in a navy suit">';

function campaignCut(homepage=false) {

 const tech=bySlug('t3ch-hub'), rebrand=bySlug('vemoo');
 const photos=media(tech).filter(m=>m.postUrl);
 if(!photos.length)return '';
 const chapters=[
   ['Sound','Audio', 'Earbuds & portable speakers', [photos[0],photos[2],photos[1]],'/work/t3ch-hub/#evidence-0'],
   ['Power','Charging','Power banks & chargers',[photos[3],photos[5],photos[4]],'/work/t3ch-hub/#evidence-1'],
   ['Detail','Accessories','Cables, storage & mice',[photos[8],photos[6],photos[7]],'/work/t3ch-hub/#evidence-2'],
   ['Vemoo','Rebrand','Charge & Play',[media(rebrand)[0]],'/work/vemoo/#selected-artifacts']
 ];
 return designReel('design-reel','T3CH HUB','SOCIAL DESIGN','T3CH HUB <em>to Vemoo.</em>',chapters,homepage?url(tech):'#selected-artifacts',homepage?'View the project':'See all 12 posts');
}
function projectReels(){

 const root=bySlug('root-remedy'), xc=bySlug('xcentric');
 const r=media(root),x=media(xc);
 return designReel('root-remedy-reel','Root & Remedy','CREATIVE STRATEGY','Root <em>&amp; Remedy.</em>',[
  ['Bundle','Bundle','The discovery offer',[r[0],r[3]],url(root)+'#format-study'],
  ['Story','Story','Feed and story layouts',[r[1],r[4]],url(root)+'#selected-artifacts'],
  ['Inside','Ingredients','Ingredient-led design',[r[2],r[5]],url(root)+'#case-study'],
  ['Mobile','Audit','Compare product pages',r.filter(m=>m.layout==='mobile-audit'),url(root)+'#mobile-comparison']
 ],url(root),'View the project')+designReel('xcentric-reel','Xcentric','PERFORMANCE MARKETING','Xcentric <em>paid social.</em>',[
  ['Create','Creative','Ad formats and variants',[x[10],x[11]],url(xc)+'#evidence-3'],
  ['Copy','Sheets','Three languages in Sheets',[x[4],x[5]],url(xc)+'#evidence-1'],
  ['Spend','Spend','Meta Ads · 1–23 July 2026',[x[0],x[3]],url(xc)+'#evidence-0'],
  ['Report','Reports','Client reporting and checks',[x[8],x[9]],url(xc)+'#evidence-2']
 ],url(xc)+'#campaign-film','Watch the full walkthrough');
}
function designReel(id,brand,discipline,title,chapters,href,link){
 return `<section class="campaign-cut" data-cut id="${id}" aria-label="${brand==='T3CH HUB'?'T3CH HUB to Vemoo':E(brand)} design reel">
  <header><div><p class="eyebrow">${discipline} / 12 S</p><h2>${title}</h2></div>
  <a href="${href}" class="text-link">${link} ↗</a></header>
  <div class="cut-stage">
   ${chapters.map(([headline,label,description,images,target],i)=>`<div class="cut-shot" data-shot="${i}" ${i?'hidden':''}>
    <svg class="cut-lines" viewBox="0 0 900 500" aria-hidden="true" fill="none" stroke="currentColor">
    ${Array.from({length:21},(_,k)=>`<ellipse cx="450" cy="250" rx="${290-k*4}" ry="${132+k*4}" transform="rotate(${k*6-58} 450 250)" />`).join('')}
    </svg>
    <div class="cut-copy"><span>0${i+1} / 04 &nbsp; — &nbsp; ${i===3&&brand==='T3CH HUB'?'NEW IDENTITY':E(brand.toUpperCase())}</span>
    <strong>${[...headline].map(c=>`<b>${c}</b>`).join('')}</strong>
    <a href="${target}">${description} ↗</a></div>
    <div class="cut-art">${images.map((m,j)=>`<img width="${m.width}" height="${m.height}" alt="${E(m.alt)}" src="${m.small||m.src}" loading="lazy" decoding="async" class="cut-piece cut-piece-${j}">`).join('')}</div>
   </div>`).join('')}
  </div>
  <div class="cut-controls">
   <button type="button" class="cut-play" aria-label="Play design reel">Play</button>
   <div class="cut-tracks">${chapters.map(([,label],i)=>`<button type="button" data-seek="${i}" aria-pressed="${i===0}">${label}</button>`).join('')}</div>
  </div>
 </section>`;
}

function posterShowcase(p) {
 const posters=media(p).filter(m=>m.group==='Posters');
 if (!posters.length) return '';
 const picks=[1,3,0,4,2].map(i=>posters[i]);
 return `<section class="poster-feature" aria-label="MomSa poster collection" data-posters>
  <div class="poster-copy">
   <p class="eyebrow">CAMPAIGN SPOTLIGHT</p><h2>MomSa</h2>
   <p>From an Urdu headline to a six-card story. Explore the posters, animated clips and outdoor concept.</p>
   <a class="button accent" href="${url(p)}">Explore MomSa ↗</a>
  </div>
  <div class="poster-show" role="group" aria-label="Browse campaign posters">
   <div class="poster-stack">${picks.map((m,i)=>`<button type="button" data-slot="${i<3?i:i-5}" data-index="${i}" tabindex="${i===0?0:-1}" aria-label="${i===0?'Open MomSa':'Show poster '+(i+1)}"><img loading="lazy" decoding="async" src="${E(m.small)}" width="${m.width}" height="${m.height}" alt="${E(m.alt)}"></button>`).join('')}</div>
   <div class="poster-tools"><button type="button" aria-label="Previous poster" data-step="-1">←</button><span aria-live="polite" aria-atomic="true">01 / 05</span><button type="button" data-step="1" aria-label="Next poster">→</button></div>
  </div>
 </section>`;
}
function caseSpotlight(){

 const covers=[
  ['digitale-ventures','Digitale Ventures','Agency strategy','Seven client briefs, from the first audit to the finished creative.',[12,1,31]],
  ['t3ch-hub','T3CH HUB','Performance marketing','How I used product ads to start conversations on WhatsApp.',[3,1,5]]
 ];
 return `<section id="case-studies" class="case-pair wrap" aria-labelledby="cases-title"><div class="library-entry"><h2 id="cases-title">Case <em>studies.</em></h2><a href="/work/#document-library">Browse the document library ↗</a></div>
 <div class="case-pair-grid">${covers.map(([slug,label,discipline,copy,tiles])=>{
  const b=editions[slug][0];
  return `<a class="case-feature" href="/work/${slug}/#case-study">
   <div class="book-art" aria-hidden="true">${tiles.map(n=>{const m=b.pages[n-1];return `<img src="${m.small}" loading="lazy" alt="" width="${m.width}" height="${m.height}">`}).join('')}</div>
   <div class="book-blurb"><span>${discipline}</span><h3>${label}</h3><p>${copy}</p><strong>Read all ${b.pages.length} pages ↗</strong></div>
  </a>`;
 }).join('')}</div></section>`;
}
function home() {
 const selected=['by-raya','vemoo','xcentric','marketing-carousels','root-remedy','t3ch-hub'].map(bySlug);
 return document('Muhammad Imran — Selected work',config.description,`
 <section class="opening">
  <div class="hero-trace" aria-hidden="true"><svg viewBox="0 0 780 510" fill="none">${Array.from({length:40},(_,i)=>`<path d="M ${-30+i*6} 585 Q ${62+i*4} ${135-i*4} 420 ${220-i*4} T 900 ${-50+i*7}"/>`).join('')}</svg></div>
  <div class="introduction wrap"><div><p class="discipline">Creative strategy &amp; paid social</p>
  <h1>Muhammad <span>Imran.</span></h1>
  <p>I build brand identities, design storefronts and run Meta campaigns.</p></div><div class="opening-actions"><a href="/work/">Explore work ↗</a><a href="/work/#document-library">Project documents ↗</a></div><a class="portrait" href="/about/">${portrait}<span>About me ↗</span></a></div>
  ${heroBoard()}
 </section>
 ${caseSpotlight()}
 <section class="selected-section wrap"><div class="section-heading split"><h2>Selected <em>projects.</em></h2><a class="text-link" href="/work/">Browse all ${projects.length} projects ↗</a></div>
 <div class="featured-grid">${selected.map(p=>card(p,true)).join('')}</div>${`<nav aria-label="Project reels" class="reel-nav"><span>Watch the work</span><a href="#design-reel">T3CH HUB → Vemoo</a><a href="#root-remedy-reel">Root &amp; Remedy</a><a href="#xcentric-reel">Xcentric</a></nav>`}${campaignCut(true)}${projectReels()}${posterShowcase(bySlug('momsa'))}</section>${contactBand()}`);
}
function work(){return document('Explore the work','Explore brand identity, creative strategy, research and performance marketing projects by Muhammad Imran.',`
 <section class="page-intro wrap index-heading">${ribbon}<h1>Work <em>index.</em></h1>${'<a class="paper-jump" href="#document-library">Browse project documents ↓</a>'}</section>
 <section class="work-section wrap" aria-label="Project explorer"><div class="explorer-tools"><div class="filters" aria-label="Filter projects">${categories.map((c,i)=>`<button type="button" data-filter="${i===0?'all':E(c)}" aria-pressed="${i===0}">${E(c)}</button>`).join('')}</div><div class="search-row"><label for="work-search">Find a project</label><input id="work-search" type="search" placeholder="Search a brand, skill or idea" autocomplete="off"><span id="result-count" role="status" aria-live="polite">${projects.length} projects</span><button type="button" data-reset class="reset-button">Reset</button></div><div class="explorer-view"><button type="button" data-saved-only aria-pressed="false">Saved work <span data-saved-count>0</span></button><label for="work-sort">Sort</label><select id="work-sort"><option value="featured">Curated order</option><option value="az">Brand A–Z</option></select><div class="view-switch" aria-label="Project layout"><button type="button" data-view="grid" aria-pressed="true">Grid</button><button type="button" data-view="list" aria-pressed="false">List</button></div></div></div><noscript><p>All projects are listed below. Search and filters are available with JavaScript enabled.</p></noscript><h2 class="sr-only">All projects</h2><div class="work-grid">${projects.map(p=>card(p)).join('')}</div><div class="empty-state" hidden><h2>No projects found.</h2><p>Try another brand or clear the filters.</p><button type="button" data-reset class="button dark">Show all work</button></div></section><div class="wrap">${papers.library()}</div>${contactBand()}`,'/work/','/work/');}
const guideMedia=p=>['by-raya','vemoo'].includes(p.slug)?media(p).filter(m=>m.src.includes('/guide-')):[];
function guide(p){
 const pages=guideMedia(p);if(!pages.length)return '';
 return `<section id="brand-guide" class="guide-section" data-guide><div class="section-heading"><p class="eyebrow">THE IDENTITY SYSTEM</p><h2>A closer look<br><em>at the guidelines.</em></h2><p class="guide-intro">Selected pages from the ${E(p.brand)} identity guide. Explore the visual principles, then open any page for a closer look.</p></div><div class="guide-toolbar" hidden><button type="button" data-guide-prev>Previous page</button><label>Selected page<select data-guide-select aria-label="Select brand guide page">${pages.map((m,i)=>`<option value="${i}">${i+1} — ${E(m.alt.split('.')[0])}</option>`).join('')}</select></label><button type="button" data-guide-next>Next page</button></div><div class="gallery-grid guide-pages">${pages.map((m,i)=>`<figure data-guide-page="${i}"><a href="${E(m.src)}" data-gallery data-pswp-width="${m.width}" data-pswp-height="${m.height}" data-caption="${E(m.caption)}" aria-label="Open and zoom guide page ${i+1}: ${E(m.alt)}">${picture(m)}<span class="image-open">Open and zoom</span></a><figcaption>${E(m.caption)}</figcaption></figure>`).join('')}</div><p class="guide-status" role="status" aria-live="polite"></p></section>`;
}
function projectImage(p) {
 const items=media(p);
 if (['little-family','clazona','mumtaz-skin','nayab','numnumm'].includes(p.slug)) {
  return items.find(m=>m.layout==='word') || items[0];
 }
 if (p.slug==='xcentric') return items.find(m=>m.src.endsWith('reporting-chart.webp')) || items[0];
 return items[0];
}
function evidenceImage(m,index) {
 const detail=m.title && m.title!=='Charge & Play' ? `<strong>${E(m.title)}</strong>` : '';
 const wide=m.width/m.height>2.45;
 return `<figure class="${wide?'panoramic':m.width>m.height?'landscape':''}">
  <a class="artifact-${E(m.layout||'standard')}" href="${E(m.src)}" data-gallery
    data-pswp-width="${m.width}" data-pswp-height="${m.height}" data-caption="${E(m.caption)}"
    aria-label="Enlarge ${E(m.alt)}">
    ${picture(m,'',index===0)}
  </a>
  <figcaption><div>${m.page?`<span class="page-number">Page ${m.page}</span>`:''}${detail}${E(m.caption)}${m.postUrl?`<a class="fb-post" target="_blank" rel="noopener noreferrer" href="${E(m.postUrl)}" aria-label="View ${E(m.title)} on Facebook">Original post ↗</a>`:''}</div><button type="button" class="enlarge" aria-label="Zoom into ${E(m.title||m.alt)}">↗</button></figcaption>
 </figure>`;
}
function wordPages(p) {
 const pages=media(p).filter(m=>m.layout==='word');
 if(!pages.length)return '';
 return `<section class="word-pages" id="documents">
  <div class="proof-heading"><h2>${E(({'little-family':'Bedding concepts','clazona':'Production scripts','mumtaz-skin':'Storefront audit','nayab':'Market research','numnumm':'Karachi launch plan','by-raya':'Scripts and storefront review','root-remedy':'Concepts and testing plan','vemoo':'Storefront SEO review','orka':'Showroom scripts'})[p.slug] || 'Word documents')}</h2><p>Open a page to read it at full size.</p></div>
  <div class="gallery-grid">${pages.map((m,i)=>evidenceImage(m,i+1)).join('')}</div>
 </section>`;
}
function compareStore(p) {
 const phones=media(p).filter(m=>m.layout==='mobile-audit');
 if(phones.length!==2)return '';
 return `<section id="mobile-comparison" class="compare-store">
 <div><p class="eyebrow">Mobile audit · August 2026</p>
 <h2>Two stores on the <em>same screen.</em></h2>
 <p>I found a desktop layout squeezed onto a phone. The product photo, price and bundle selector all competed for half the screen.</p>
 <p>The Daily Broth gave its product image the full width. I recommended a stacked layout for Root &amp; Remedy, with the bundle choice and delivery details close to the buy button.</p>
 <a class="text-link" href="#website-refinement">Read the refinement brief ↑</a></div>
 <div class="gallery-grid phone-pair">${phones.map((m,i)=>`<figure><a data-gallery href="${m.src}" data-pswp-width="${m.width}" data-pswp-height="${m.height}" data-caption="${E(m.caption)}" aria-label="Zoom ${E(m.title)} screenshot">${picture(m)}</a><figcaption><span>${i?'Competitor reference':'Site under review'}</span>${E(m.title)}</figcaption></figure>`).join('')}</div>
 </section>`;
}
function gallery(p) {
 if(p.slug==='digitale-ventures' && papers.group(p))return '';
 const items=media(p).filter(m=>m.layout!=='word' && m.layout!=='mobile-audit' && !guideMedia(p).includes(m));
 if (!items.length) return '';
 const groups=['xcentric','momsa','t3ch-hub'].includes(p.slug) ? [...new Set(items.map(m=>m.group))] : [];
 const clips=p.clips || [];
 const animation=clips.length ? `<section id="motion-samples" class="proof-group motion-samples">
   <h3>Carousel in motion</h3>
   <div class="motion-pair">${clips.map((c,i)=>`<figure>
     <video controls muted playsinline preload="none" poster="${E(c.poster)}" width="1080" height="1350" aria-label="MomSa animation ${i+1}, ${E(c.title)}" src="${E(c.src)}"></video>
     <figcaption>0${i+1} / ${E(c.title)}</figcaption></figure>`).join('')}</div>
  </section>` : '';
 const heading=p.galleryTitle;
 const links=groups.length>1 ? `<nav class="proof-links" aria-label="Campaign evidence">
  ${animation?'<a href="#motion-samples">Motion ↓</a>':''}
  ${groups.map((group,i)=>`<a href="#evidence-${i}">${E(group)} ↓</a>`).join('')}
 </nav>` : '';
 const grid=groups.length>1 ? groups.map((group,i)=>{
  const images=items.filter(m=>m.group===group);
  return `${i===1?animation:''}<section class="proof-group" id="evidence-${i}">
   <h3>${E(group)}</h3>
   <div class="gallery-grid">${images.map(m=>evidenceImage(m,items.indexOf(m))).join('')}</div>
  </section>`;
 }).join('') : `<div class="gallery-grid">${items.map(evidenceImage).join('')}</div>`;
 return `<section id="selected-artifacts" class="case-artifacts display-${E(p.slug)}">
  <div class="proof-heading"><h2>${E(heading||'Selected work')}</h2>${links}</div>
  ${grid}</section>`;
}

function film(p){return p.video?`<section id="project-film" class="film-section"><div class="section-heading"><p class="eyebrow">IN MOTION</p><h2>The rebrand film</h2></div><div class="film-layout"><video controls playsinline muted preload="none" poster="${E(p.video.poster)}" width="${p.video.width}" height="${p.video.height}" aria-label="Vemoo rebrand process film, 35 seconds"><source src="${E(p.video.src)}" type="video/mp4"><p>Your browser cannot play this video. <a href="${E(p.video.src)}">Open the film</a>.</p></video><div><p class="eyebrow">35 SECONDS · V14 PROCESS SAMPLE</p><h3>Tech Hub to Vemoo.</h3><p>${E(p.video.caption)}</p><p class="section-note">V14 is a 35-second process sample. The later brief called for a separate 17-second edit.</p><details><summary>Read visual description</summary><p>${E(p.video.description)}</p></details></div></div></section>`:'';}
function special(p){
 if(p.slug==='digitale-ventures')return `<section><p class="eyebrow">FROM THE CASEBOOK</p><h2>Three client briefs.</h2><div class="agency-links">${projects.filter(x=>['erp-implementation','agency-education','restaurant-software'].includes(x.slug)).map(x=>`<a href="${url(x)}">${E(x.brand)} ↗</a>`).join('')}</div></section>`;
 if(p.snippets?.length)return `<section class="snippet-section"><p class="eyebrow">FROM THE CREATIVE BRIEF</p><h2>Ideas with a clear purpose.</h2>${p.snippets.map(s=>`<blockquote><p>${E(s.text||s)}</p>${s.label?`<cite>${E(s.label)}</cite>`:''}${s.context?`<p class="snippet-context">${E(s.context)}</p>`:''}</blockquote>`).join('')}</section>`;
 return '';
}
function agencyBrief(p) {
 return document(p.brand,p.summary,`<article class="case-page wrap agency-brief">
  ${stories.exists(p)?stories.header(p):`<header class="case-intro">${ribbon}<a class="back-link" href="/work/">Work index</a>
   <p class="eyebrow"><a href="/work/digitale-ventures/">Digitale Ventures</a> / Agency brief</p>
   <h1>${E(p.brand)}</h1><p class="case-deck">${E(p.summary)}</p>
   <dl class="project-facts"><div><dt>My role</dt><dd>${E(p.role)}</dd></div><div><dt>Work shown</dt><dd>Proposal</dd></div></dl>
  ${papers.links(p)}</header>`}${papers.shelf(p)}${gallery(p)}
  <section class="brief-reading" id="context"><div><h2>The brief</h2><p>${E(p.context)}</p></div>
   <div><h2>My recommendation</h2><p>${E(p.strategy[0].text)}</p></div></section>
  <a class="back-link" href="/work/digitale-ventures/">Explore the agency casebook ↗</a>
 </article>${contactBand()}`,'/work/',url(p));
}
function casePage(p){
 if(p.entryType==='brief')return agencyBrief(p);
 const related=projects.filter(x=>x.slug!==p.slug&&x.categories.some(c=>p.categories.includes(c))).slice(0,2);
 if (p.slug==='t3ch-hub'||p.slug==='vemoo') {
  const pair=bySlug(p.slug==='t3ch-hub'?'vemoo':'t3ch-hub');
  if(!related.includes(pair))related.splice(1,1,pair);
 }
 const index=projects.indexOf(p),next=projects[(index+1)%projects.length];
 return document(p.brand,p.summary,`<div class="reading-progress" aria-hidden="true"><span></span></div><article class="case-page wrap case-${p.slug}">${p.slug==='root-remedy'?`<header class="root-opening"><div class="story-nav"><a href="/work/">← All work</a><span>Creative strategy</span></div><h1>Root &amp; Remedy</h1>${panel(p)}<div class="story-credit"><p><b>My role</b> ${E(p.role)}</p>${papers.links(p)}</div></header>`:stories.exists(p)?stories.header(p):p.slug==='vemoo'?vmHeader(p,E,papers.links(p)):`<header class="case-intro">${ribbon}<a class="back-link" href="/work/">All work</a><div class="case-title-row"><div><p class="eyebrow">${E(p.categories[0])}</p><h1>${E(p.brand)}</h1></div>${status(p)}</div><p class="case-credit"><strong>My role</strong> ${E(p.role)}</p>
 ${p.slug==='vemoo'?'<a class="linked-work" href="/work/t3ch-hub/#design-reel">Before Vemoo · Facebook design ↗</a>':''}
 ${papers.links(p)}</header>`}
 ${p.slug==='t3ch-hub'?papers.shelf(p)+campaignCut():p.slug==='root-remedy'?'':panel(p)}
 ${p.slug==='vemoo'?papers.readers(p,0,1):p.slug==='t3ch-hub'?'':papers.shelf(p)}${compareStore(p)}
 ${['little-family','clazona','mumtaz-skin','nayab','numnumm'].includes(p.slug)?wordPages(p)+gallery(p):gallery(p)}${papers.group(p)?'':papers.readers(p,p.slug==='vemoo'?1:0)}${['little-family','clazona','mumtaz-skin','nayab','numnumm'].includes(p.slug)?'':wordPages(p)}<div class="case-overview"><p class="case-deck">${E(p.summary)}</p><dl class="project-facts"><div><dt>Sector</dt><dd>${E(p.sector)}</dd></div><div><dt>Work shown</dt><dd>${E(p.statusLabel||p.status)}</dd></div></dl><div class="case-actions"><button class="button dark" type="button" data-save="${E(p.slug)}" aria-pressed="false">Save project</button><button class="button subtle" type="button" data-copy-link>Copy project link</button><span>${Math.max(2,Math.ceil([p.context,p.summary,p.outcome,...p.strategy.map(x=>x.text)].join(" ").split(/\s+/).length/170))} min read</span></div></div><div class="case-body"><aside class="case-contents"><p class="eyebrow">INSIDE THE PROJECT</p><nav aria-label="Case study contents"><a href="#context">The context</a><a href="#approach">The approach</a><a href="#contribution">The contribution</a>${p.slug==='digitale-ventures'&&papers.group(p)?'<a href="#case-study">Agency casebook</a>':media(p).length?'<a href="#selected-artifacts">Project gallery</a>':''}${media(p).some(m=>m.layout==='word')?'<a href="#documents">Word documents</a>':''}${(guideMedia(p).length||papers.books(p).some(b=>b.id==='brand-guide'))?'<a href="#brand-guide">Brand guidelines</a>':''}<a href="#status">Deliverables & status</a>${p.video?'<a href="#project-film">Rebrand film</a>':''}</nav></aside><div class="case-story"><section id="context"><p class="eyebrow">THE CONTEXT</p><h2>${E(p.contextTitle||'The brief')}</h2><p class="lead">${E(p.context)}</p></section><section id="approach"><p class="eyebrow">THE APPROACH</p><h2>${E(p.approachTitle||'Key decisions')}</h2><div class="strategy-list">${p.strategy.map(s=>`<article><h3>${E(s.title)}</h3><p>${E(s.text)}</p></article>`).join('')}</div></section><section id="contribution"><p class="eyebrow">THE CONTRIBUTION</p><h2>My contribution</h2>${list(p.contributions)}</section>${special(p)}${film(p)}<section id="status" class="outcome-panel"><p class="eyebrow">DELIVERABLES & STATUS</p><h2>${E(p.outcomeTitle||'Deliverables')}</h2><p>${E(p.outcome)}</p>${p.evidenceNote?`<p class="section-note">${E(p.evidenceNote)}</p>`:''}</section></div></div></article>
 <section class="related-section wrap"><div class="section-heading"><p class="eyebrow">KEEP EXPLORING</p><h2>Related projects</h2></div><div class="related-grid">${related.map(p=>card(p)).join('')}</div><a class="next-project" href="${url(next)}"><span>Next project</span><strong>${E(next.brand)}</strong></a></section>${contactBand()}`,'/work/',url(p));
}
function about(){return document('About','Meet Muhammad Imran, a creative digital marketing specialist working across strategy, paid media, content and brand direction.',`<section class="page-intro wrap">${ribbon}<p class="eyebrow">ABOUT ME</p><h1>Muhammad <em>Imran.</em></h1><p>I work across brand design, ecommerce and paid social.</p></section>${support.about? `<div class="wrap support-area">${support.about}</div>`:""}<section class="about-story wrap"><div class="about-portrait">${portrait}</div><div><h2>From artwork to Ads Manager</h2><p class="lead">I work on what customers see and how a campaign performs once it reaches them.</p><p>For By RAYA, I developed the identity across packaging and clothing labels. At Xcentric, I produced creative variants and checked their delivery in Meta and Google Sheets.</p><p>I also designed and built the Vemoo storefront from scratch with AI assistance.</p><a class="text-link" href="/experience/">Explore my experience</a></div></section><section class="capabilities wrap"><div class="section-heading"><p class="eyebrow">CONNECTED CAPABILITIES</p><h2>From the wider picture<br>to the practical details.</h2></div><div class="capability-grid">${services.map(s=>`<article><h3>${E(s.title)}</h3>${list(s.deliverables)}</article>`).join('')}</div></section>${processSection()}${contactBand()}`,'/about/','/about/');}
function experience(){const order=['xcentric','t3ch-hub','digitale-ventures','ik-group','woodworth','tmg','dunya-news'];const items=order.map(bySlug).filter(Boolean);return document('Experience','Explore documented work across performance marketing, agency strategy, organic content and newsroom publishing.',`<section class="page-intro wrap">${ribbon}<p class="eyebrow">EXPERIENCE</p><h1>Work <em>experience.</em></h1><p>My work spans a newsroom, agency teams and in-house roles across design and paid social.</p></section>${support.experience? `<div class="wrap support-area">${support.experience}</div>`:""}<section class="experience-list wrap">${items.map(p=>`<article><div><p class="eyebrow">${E(p.period||p.sector)}</p><h2><a href="${url(p)}">${E(p.brand)}</a></h2><p class="experience-role">${E(p.experienceRole||p.role)}</p>${projectImage(p)?`<a class="experience-thumb" href="${url(p)}">${picture(projectImage(p))}</a>`:''}</div><div><p>${E(p.summary)}</p>${list(p.contributions.slice(0,3))}<a class="text-link" href="${url(p)}">Explore this work</a></div></article>`).join('')}</section>${contactBand()}`,'/experience/','/experience/');}
function contact(){return document('Let’s talk','Contact Muhammad Imran about creative strategy, performance marketing, brand direction or collaboration.',`<section class="contact-page wrap"><p class="eyebrow">CONTACT</p><div class="contact-opening">${ribbon}<h1>Let’s <em>talk.</em></h1></div>${support.contact}<div class="contact-layout"><p class="lead">Tell me what you’re building, what needs to change, and where you’d like help. We can start from there.</p><div class="contact-links"><a href="mailto:${E(config.email)}"><span>Email</span><strong>${E(config.email)}</strong></a><a href="${E(config.linkedin)}" target="_blank" rel="noopener noreferrer"><span>LinkedIn</span><strong>Connect with Muhammad Imran</strong></a><a href="${E(config.whatsapp)}" target="_blank" rel="noopener noreferrer"><span>WhatsApp</span><strong>Start a conversation</strong></a></div></div><section class="brief-builder" aria-labelledby="brief-heading"><div><p class="eyebrow">A USEFUL STARTING POINT</p><h2 id="brief-heading">Tell me about<br><em>your project.</em></h2><p>Build a short brief, then open it in your email app or copy it. Your entries stay in this page until you choose to send an email.</p></div><noscript><p>Use the email link above to send your project brief.</p></noscript><form hidden id="brief-form" data-email="${E(config.email)}"><label for="brief-brand">Brand or business</label><input id="brief-brand" name="brand" required maxlength="100" placeholder="Your brand name"><fieldset><legend>Where would you like support?</legend>${services.map((x,i)=>`<label class="service-choice"><input type="checkbox" name="service" value="${E(x.title)}"><span>${E(x.title)}</span></label>`).join('')}</fieldset><label for="brief-challenge">What would you like to achieve?</label><textarea id="brief-challenge" name="challenge" required maxlength="1500" rows="4" placeholder="The challenge, the audience and what success would look like"></textarea><label for="brief-timing">Timing</label><select id="brief-timing" name="timing"><option>Exploring possibilities</option><option>Within the next month</option><option>In the next 1–3 months</option><option>Ongoing support</option></select><div class="brief-actions"><button class="button dark" type="submit">Create email draft</button><button class="button subtle" type="button" data-copy-brief>Copy brief</button></div><p class="brief-status" role="status" aria-live="polite"></p><noscript><p>Please use the email link above to send your brief.</p></noscript></form></section></section>`,'/contact/','/contact/');}
const routeMap=new Map([
 ['/',home()],['/work/',work()],['/about/',about()],['/experience/',experience()],['/contact/',contact()],
 ['/services/',document('Services','Performance marketing, brand direction, social strategy and research services by Muhammad Imran.',`<section class="page-intro wrap">${ribbon}<p class="eyebrow">SERVICES</p><h1>How I can <em>help.</em></h1><p>Explore the work behind each service, from a first campaign brief to a working storefront.</p></section>${support.services? `<div class="wrap support-area">${support.services}</div>`:""}<section class="wrap services-full">${serviceRows(true)}</section>${processSection()}${contactBand()}`,'/services/','/services/')]
]);
for(const p of projects){
 if(!/^[a-z0-9-]+$/.test(p.slug)||!p.brand||!p.context||!p.strategy?.length||!p.sourcesVerified)throw new Error(`Incomplete project record: ${p.slug}`);
 routeMap.set(url(p),casePage(p));
}
// dist is generated output. Never retain withdrawn routes or media on rebuild.
const expectedOutput=path.resolve(root,'dist');
if(out!==expectedOutput||path.relative(root,out)!=='dist')throw new Error('Refusing to clean an unexpected output directory.');
const existingOutput=await fs.lstat(out).catch(error=>{if(error.code==='ENOENT')return null;throw error;});
if(existingOutput?.isSymbolicLink())throw new Error('Refusing to clean a symlinked output directory.');
if(existingOutput)await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
await fs.cp(path.join(root,'public'),out,{recursive:true});
// The media archives contain only the rendered portfolio files, grouped by project.
const packs=path.join(root,'media');
for(const file of (await fs.readdir(packs)).filter(f=>f.endsWith('.tar')).sort()){
 const data=await fs.readFile(path.join(packs,file));
 for(let i=0;i+512<=data.length && data[i];){
  const name=data.toString('ascii',i,i+100).split('\0')[0];
  const size=parseInt(data.toString('ascii',i+124,i+136),8);
  if(!/^[a-z0-9-]+\/[a-zA-Z0-9_-]+\.(webp|mp4|jpg|png|svg)$/.test(name) || data[i+156]!==48 || !Number.isSafeInteger(size) || size<1 || i+512+size>data.length)throw Error('Invalid media entry '+file+' '+name);
  const dest=path.join(out,'assets',name);
  await fs.mkdir(path.dirname(dest),{recursive:true});
  await fs.writeFile(dest,data.subarray(i+512,i+512+size),{flag:'wx'});
  i+=512+Math.ceil(size/512)*512;
 }
}
const readers=Object.values(editions).flat();
if(readers.length<22 || readers.flatMap(b=>b.pages).length<199 || projects.flatMap(media).length<131)throw Error('Incomplete portfolio edition');
for(const item of [...readers.flatMap(b=>b.pages),...projects.flatMap(media)]){
 if(item.reviewOnly)throw Error('New media needs review');
 for(const file of [item.src,item.small,item.medium].filter(Boolean))await fs.access(path.join(out,file));
}
for(const [route,html] of routeMap){const dir=path.join(out,route);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,'index.html'),html);}
await fs.writeFile(path.join(out,'404.html'),document('Page not found','This page could not be found. Explore the portfolio or return home.',`<section class="not-found wrap"><p class="eyebrow">404 / PAGE NOT FOUND</p><h1>A little<br><em>off the brief.</em></h1><p>That page isn’t here. The work is a good place to start.</p><a href="/work/" class="button dark">Explore the work</a></section>`));
await build({entryPoints:[path.join(root,'src/client.js')],outdir:out,entryNames:'app',chunkNames:'chunks/[name]-[hash]',bundle:true,minify:true,splitting:true,format:'esm',target:['es2022'],legalComments:'linked'});
await fs.writeFile(path.join(out,'search-index.json'),JSON.stringify(projects.map(p=>({slug:p.slug,brand:p.brand,summary:p.shortSummary||p.summary,keywords:p.keywords||[],categories:p.categories,sector:p.sector,url:base+url(p)}))));
await fs.writeFile(path.join(out,'build-info.json'),JSON.stringify({base,release,pages:routeMap.size}));
await fs.writeFile(path.join(out,'.nojekyll'),'');
await fs.writeFile(path.join(out,'robots.txt'),release?`User-agent: *\nAllow: /\nSitemap: ${siteRoot}/sitemap.xml\n`:'User-agent: *\nDisallow: /\n');
await fs.writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${origin?[...routeMap.keys()].map(r=>`<url><loc>${E(siteRoot+r)}</loc></url>`).join(''):''}</urlset>`);
await fs.writeFile(path.join(root,'routes.json'),JSON.stringify([...routeMap.keys()],null,2));
console.log(`Built ${routeMap.size} pages + 404. Mode: ${release?'public release':'local review (noindex)'}.`);
