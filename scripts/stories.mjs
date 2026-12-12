// Numeric frames refer to approved local gallery images. "pN" is a page
// of the first publication, numbered from one as in the public-facing reader.
const stories={
 'by-raya':['couture','Identity studies',[
  ['Packaging','I paired the black wordmark with a white box and a dusty blue hang tag.',0,2,1],
  ['Labels','I kept the same signature at the scale of a garment label.',1],
  ['Voices','I used blue and mauve to give two collections distinct voices in the feed.',4,3,5],
  ['Retail','I placed the signature on a charcoal shopping bag.',2]
 ]],
 't3ch-hub':['volt','T3CH HUB to Vemoo',[
  ['Design','I designed Facebook posts for the mobile accessories retailer that became Vemoo.',0,1,2],
  ['Charging','I used the cable and the charging display to show how the power banks work.',3,4,5],
  ['Detail','I placed three cable ends against black so a shopper could see each connector.',8,6,7],
  ['Sound','I paired close product shots with large type for the audio range.',1,9,10]
 ]],
 'digitale-ventures':['agency','Seven client briefs',[['Casebook','I brought seven agency assignments together, from offer reviews to campaign concepts.',0]]],
 momsa:['petal','Campaign concepts',[
  ['Outdoor','I built the billboard concept around a single line, “What’s inside counts.”',0],
  ['Carousel','I opened the carousel with the product range.',1]
 ]],
 orka:['oak','Proposed Meta strategy',[
  ['Structure','I mapped out how prospecting, retargeting and scaling would work together.',0],
  ['Testing','I separated early creative signals from the purchase decisions needed to scale.',1]
 ]],
 'little-family':['cotton','Production briefs',[['Script','I reviewed 57 previous ads and wrote new bedding concepts around colour, scale and gifting.',0]]],
 nayab:['loom','Growth proposal',[
  ['Orders','I proposed a shared order record and four moments to update the customer.',1],
  ['Review','I proposed checking product orders against the conversations that led to a sale.',0]
 ]],
 'mumtaz-skin':['skin','Storefront audit',[
  ['Audit','I examined what shoppers see before they scroll and what they still need to decide.',0],
  ['Priorities','I ranked fixes by likely impact and implementation effort.',1]
 ]],
 clazona:['rouge','Proposed beauty reels',[
  ['Reveal','I wrote a reveal that shows how the same shade looks in different shots.',0],
  ['Production','I mapped eight concepts by production effort and proposed duration.',1]
 ]],
 numnumm:['citrus','Launch research',[
  ['Market','I compared eleven children’s meal brands across four markets to shape a Karachi launch proposal.',0],
  ['Launch','I developed five launch ideas for parents in Karachi and mapped them to the menu.',1]
 ]],
 'dunya-news':['press','Digital media internship',[['Newsroom','I adapted headlines and story openings for Facebook, Instagram, YouTube and the web.',0]]],
 'marketing-carousels':['ink','Layout studies',[['Testing','I explored how to explain a single-variable ad test in a swipeable format.',null,'A / B'],['Platforms','I compared two store platforms using a dark editorial layout.',null,'Storefronts']]],
 'erp-implementation':['agency','Acquisition proposal',[['Channel plan','I proposed a 90-day plan, starting with website copy and tracking.',null,'90 days']]],
 'agency-education':['agency','Offer review',[['Creative brief','I planned seven ad concepts around the offer and how the programme works.',null,'07 ideas']]],
 'restaurant-software':['agency','Acquisition proposal',[['Buyer roles','I mapped buyer roles to the problems they face during a busy restaurant shift.',null,'POS']]],
 'ik-group':['signal','Organic marketing',[['Company channels','I managed company content and founder profiles for a B2B technology business.',null,'B2B']]],
 woodworth:['oak','Social & lead generation',[['Instagram','I planned shoots and Reels, managed the community and built lead campaigns for a Lahore furniture retailer.',null,'Reels']]],
 tmg:['studio','Local lead generation',[['Social channels','I managed the social accounts, set up Lahore lead campaigns and qualified interior project enquiries.',null,'Lahore']]],
 kurtlar:['signal','Strategy proposals',[
  ['Pakistan','I planned a route from industry content and local discovery to an enquiry and a consultation.',null,'PK'],
  ['International','I proposed using case studies to show overseas buyers how delivery works before a discovery call.',null,'Global']
 ]]
};
function motif(theme){
 const loop=['petal','citrus','skin','cotton'].includes(theme);
 const angles=['agency','press','studio','oak'].includes(theme);
 const path=angles?'M-80 480L270 90Q300 55 330 90L515 300Q550 335 590 290L910 -80':'M-80 460C180 -450 470 1050 880 0';
 const shape=i=>loop?`<ellipse cx="400" cy="250" rx="${175+i*6}" ry="${45+i*3}" transform="rotate(${i*11} 400 250)"/>`:
  `<path d="${path}" transform="translate(0 ${(i-12)*12})"/>`;
 return `<svg aria-hidden="true" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" class="story-ink"><g>${Array.from({length:25},(_,i)=>shape(i)).join('')}</g></svg>`;
}
export function storyTools({E,release,papers,ribbon}){
 const exists=p=>Boolean(stories[p.slug]);
 const frame=(p,key)=>typeof key==='string'?papers.books(p)[0].pages[Number(key.slice(1))-1]:p.media[key];
 function composition(p,scene,thumb=false,first=false){
   const [name,copy,...keys]=scene;
   if(keys[0]===null)return `<div class="story-route"><b>${E(keys[1])}</b><small>${E(name)}</small></div>`;
   return keys.map((key,i)=>{
     const m=frame(p,key);
     const primary=!thumb&&i===0;
     const img=`<img alt="${primary?E(m.alt):''}" src="${E(primary?(m.medium||m.src):(m.small||m.src))}" width="${m.width}" height="${m.height}" decoding="async" ${first&&primary?'fetchpriority="high"':'loading="lazy"'}>`;
     const type=m.width/m.height>1.14?'wide':m.height/m.width>1.12?'tall':'square';
     if(!primary)return `<div class="story-print ${type}" aria-hidden="true">${img}</div>`;
     return `<a class="story-print ${type}" href="${E(m.src)}" data-enlarge="${E(m.src)}" aria-label="Enlarge ${E(m.alt)}">${img}</a>`;
   }).join('');
 }
 function thumb(p){
   const [theme,,scenes]=stories[p.slug];
   return `<div class="story-art style-${theme} brand-${p.slug}" aria-hidden="true">${motif(theme)}<div class="story-stack">${composition(p,scenes[0],true)}</div></div>`;
 }
 function header(p){
   const [theme,type,scenes]=stories[p.slug],brief=p.entryType==='brief';
   const control=scenes.length>1;
   return `<header class="story-opening">
    <div class="story-nav"><a href="/work/">← All work</a>${brief?'<a href="/work/digitale-ventures/">Digitale Ventures ↗</a>':`<span>${E(p.categories[0])}</span>`}</div>
    <section class="story style-${theme} brand-${p.slug}" data-story aria-label="${E(p.brand)} project highlights">
     <div class="story-stage">
      <div class="story-info">
       <div class="story-kind">${E(type)}</div><h1>${E(p.brand)}</h1>
       <div class="story-notes">${scenes.map(([,copy],i)=>`<p aria-hidden="${i>0}">${E(copy)}</p>`).join('')}</div>
      </div>
      <div class="story-art">
       ${motif(theme)}${p.slug==='by-raya'?ribbon:''}
       ${scenes.map((scene,i)=>`<div class="story-stack" ${i?'inert':''} aria-hidden="${i>0}">${composition(p,scene,false,!i)}</div>`).join('')}
       ${!p.media.length?'':'<button type="button" class="story-zoom" aria-label="Enlarge current artwork">↗</button>'}
      </div>
     </div>
     ${control?`<div class="story-controls" hidden>
       <button type="button" class="story-play" aria-label="Play highlights"><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true"><path d="M5 2L18 10 5 18Z"/><path d="M4 3H8V17H4ZM12 3H16V17H12Z"/></svg></button>
       ${scenes.map(([label],i)=>`<button type="button" class="story-step" aria-pressed="${!i}"><span>0${i+1}</span>${E(label)}<i></i></button>`).join('')}
     </div>`:''}
    </section>
    <div class="story-credit"><p><b>My role</b> ${E(p.role)}</p>${papers.links(p)}</div>
   </header>`;
 }
 return {exists,header,thumb};
}

