// Numeric frames refer to approved local gallery images. "pN" is a page
// of the first publication, numbered from one as in the public-facing reader.
const stories={
 't3ch-hub':['volt','T3CH HUB to Vemoo',[
   ['Design','I designed the Facebook posts for the mobile accessories retailer that became Vemoo.',0,1,2],
   ['Products','I framed each product around a visible feature, from the charging display to the three cable ends.',8,1,3],
   ['Campaigns','I ran WhatsApp campaigns separately from engagement and page promotion.',13,14,12],
   ['Study','I documented the campaign setup and reporting periods in this nine-page case study.','p1','p4','p8']
 ]],
 'by-raya':['couture','Identity studies',[
   ['Packaging','I paired the black wordmark with a white box and a dusty blue hang tag.',0,2,1],
   ['Labels','I kept the same signature at the scale of a stitched garment label.',1],
   ['Voices','I used blue and mauve to give two collections distinct voices in the feed.',4,3,5],
   ['Scripts','I wrote four short film concepts around everyday choices, from getting dressed to making plans.',8,9,11]
 ]],
 'digitale-ventures':['agency','Seven client briefs',[
   ['Casebook','I brought seven agency assignments together in a 34-page case study.', 'p1','p13','p31'],
   ['Audit','For the software brief, I checked what a buyer could verify before recommending outreach.', 'p5','p4','p7'],
   ['Campaign','For Root & Remedy, I connected product positioning to the artwork and the mobile shopping journey.', 'p13','p12','p14'],
   ['Bilingual','For MomSa, I explored how the same product story could work in English and Urdu.', 'p31','p29','p30']
 ]],
 momsa:['petal','Campaign concepts',[
   ['Range','I gave each cereal its own colour and showed the three packs together in a miniature shopping trolley.',0,9,10],
   ['Urdu','I paired Urdu headlines with the pack, then tried a warmer illustrated treatment.',4,3,5],
   ['Outdoor','I built the billboard concept around a single line, “What’s inside counts.”',20],
   ['Carousel','I used the pack shot to open the story and brought the range back for the final frame.',22,23,17]
 ]],
 'marketing-carousels':['ink','Personal series',[
   ['Platforms','I set a platform comparison in oversized type so the question reads at feed size.',1,0,2],
   ['Testing','I used a lighter layout to explain how to isolate one variable in an ad test.',0],
   ['Funnels','I opened with a question about lost sales to introduce the purchase funnel.',3],
   ['Attribution','I used a worked example to explain why attribution windows change the numbers.',4]
 ]],
 orka:['oak','Proposed Meta strategy',[
   ['Structure','I mapped out how prospecting, retargeting and scaling would work together.',0,2,3],
   ['Research','I reviewed furniture ads to compare how brands show the product in context.','p4','p2','p6'],
   ['Concepts','I wrote chair concepts around two moments, a showroom test and the end of a working day.',2,3,0],
   ['Testing','I separated early creative signals from the purchase decisions needed to scale.',1]
 ]],
 'little-family':['cotton','Production briefs',[
   ['Bedding','I reviewed 57 previous ads and wrote new bedding concepts around colour, scale and gifting.',1,2,4],
   ['Product','I broke a product demonstration into an opening line and a sequence of shots.',2],
   ['Carry nest','I drafted a hands-on walkthrough to answer a question left open by the listing.',3],
   ['Sequence','I planned a 30-second overview for a single presenter to show the set together.',4]
 ]],
 nayab:['loom','Growth proposal',[
   ['Research','I compared handmade brands to find where a custom order might stall.',2],
   ['Orders','I proposed a shared order record and four moments to update the customer.',1],
   ['Review','I proposed checking product orders against the conversations that led to a sale.',0]
 ]],
 'mumtaz-skin':['skin','Storefront audit',[
   ['Audit','I examined what shoppers see before they scroll and what they still need to decide.',2,3,4],
   ['Priorities','I ranked fixes by likely impact, implementation effort and what needed to happen first.',3],
   ['Page plan','I reorganised the proposed landing page around the questions shoppers ask.',4]
 ]],
 clazona:['rouge','Proposed beauty reels',[
   ['Reveal','I wrote a reveal that shows how the same shade looks in different shots.',3,2,5],
   ['Swatches','I turned a choice between two swatches into a side-by-side demonstration.',4],
   ['Bridal','I planned three looks around three wedding functions, with a separate direction for each.',6,7,8],
   ['Lip test','I wrote the Baraat lip shade test as a short, product-led reel brief.',8]
 ]],
 numnumm:['citrus','Launch research',[
   ['Market','I compared eleven children’s meal brands across four markets to shape a Karachi launch proposal.','p1','p4','p3'],
   ['Offers','I compared first-order offers to see how brands invite parents to try a new meal service.','p2'],
   ['Copy','I looked at the promises in competing ads and how quickly each one explains the offer.','p5'],
   ['Launch','I developed five launch ideas for parents in Karachi and mapped them to the menu.',2]
 ]],
 'erp-implementation':['agency','Acquisition proposal',[
   ['Plan','I proposed a 90-day acquisition plan, starting with website copy and tracking.','p1','p2'],
   ['Outreach','I put case studies and LinkedIn retargeting ahead of direct outreach to named accounts.','p2']
 ]],
 'agency-education':['agency','Offer review',[
   ['Audit','I flagged missing details about pricing, delivery and the people behind the programme.',0],
   ['Concepts','I planned seven ads, including a labour-cost comparison and a faster lead-response demonstration.','p1']
 ]],
 'restaurant-software':['agency','Acquisition proposal',[
   ['Audience','I mapped buyer roles to the problems they face during a busy restaurant shift.',0]
 ]],
 'ik-group':['signal','Organic marketing',[
   ['Company channels','I managed company content and founder profiles for a B2B technology business.',0]
 ]],
 woodworth:['oak','Social & lead generation',[
   ['Instagram','I planned shoots and Reels, managed the community and built lead campaigns for a Lahore furniture retailer.',0]
 ]],
 tmg:['studio','Local lead generation',[
   ['Social channels','I managed the social accounts, set up Lahore lead campaigns and qualified interior project enquiries.',0]
 ]],
 'dunya-news':['press','Digital media internship',[
   ['Newsroom','I adapted headlines and story openings for Facebook, Instagram, YouTube and the web.',0]
 ]],
 kurtlar:['signal','Strategy proposals',[
   ['Pakistan','I planned a route from industry content and local discovery to an enquiry and a consultation.',null],
   ['International','I proposed using case studies to show overseas buyers how delivery works before a discovery call.',null]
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
export function storyTools({E,papers,ribbon}){
 const exists=p=>Boolean(stories[p.slug]);
 const frame=(p,key)=>typeof key==='string'?papers.books(p)[0].pages[Number(key.slice(1))-1]:p.media[key];
 function composition(p,scene,thumb=false,first=false){
   const [name,copy,...keys]=scene;
   if(keys[0]===null)return `<div class="story-route"><b>${name==='Pakistan'?'PK':'Global'}</b><small>${name==='Pakistan'?'Local discovery':'International outreach'}</small></div>`;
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
       ${p.slug==='kurtlar'?'':'<button type="button" class="story-zoom" aria-label="Enlarge current artwork">↗</button>'}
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

