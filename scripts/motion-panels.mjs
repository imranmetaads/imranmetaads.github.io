// Motion panels use only artwork already present in the case.
export function makePanels(E,media) {
  function xcentric(p) {

    const sources=media(p);
    const labels=['Overview','Creative','Copy','Spend','Reporting'];
    return `<section class="xc-show motion-panel" id="campaign-film" data-xc aria-label="Xcentric campaign walkthrough">
      <div class="xc-screen">
        <canvas width="1600" height="900" role="img" aria-label="Xcentric. Paid social across two Meta accounts."></canvas>
        <button type="button" class="xc-view" aria-label="Expand presentation" title="Expand presentation">⛶</button>
      </div>
      <div class="xc-player">
       <button type="button" class="xc-switch" aria-label="Play Xcentric presentation">Play</button>
       <input type="range" aria-label="Presentation time" min="0" max="20" step=".01" value="0">
       <output>0:00 / 0:20</output>
      </div>
      <div class="xc-scenes">${labels.map((x,i)=>`<button type="button" data-chapter="${i}" aria-pressed="${i===0}"><small>0${i+1}</small>${x}</button>`).join('')}</div>
      <div class="xc-source"><span>Two accounts. One campaign workflow.</span><a href="#selected-artifacts">View evidence ↘</a></div>
      <div class="xc-media" hidden>${[10,11,4,0,8,9].map(i=>`<img width="${sources[i].width}" height="${sources[i].height}" src="${E(sources[i].src)}" alt="" decoding="async">`).join('')}</div>
    </section>`;
  }
  function roots(p) {
    const items=media(p);
    const labels=['The bundle','The brand','Ingredients'];
    const captions=['I paired the two jars and brought the question to the top of the portrait layout.','The Story layout gives the headline and single jar separate space.','I used the tall frame to show the ingredients rising above the jar.'];
    const leaf=(x,y,a,k)=>`<g class="bot-leaf" transform="translate(${x} ${y}) rotate(${a}) scale(${k})"><path d="M0 0Q-34 -65 0 -119 Q40 -58 0 0Z"/><path d="M0 0V-107M0 -25L14 -53M0 -47L-14 -76M0 -60L11 -83M0 -19L-11 -38"/></g>`;
    return `<section class="root-studio motion-panel" data-botanic id="format-study" aria-label="Root and Remedy format study">
      <svg viewBox="0 0 1050 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" class="bot-art">
       <g class="bot-stems"><path d="M50 575 Q-50 240 200 -35 M420 555Q560 360 515 160Q468 44 675 -75 M835 560Q980 430 980 300Q1010 135 1110 40"/>
       ${[[55,272,34,1.3],[59,259,-19,1.6],[85,157,58,1.4],[74,406,41,1.3],[499,404,-40,2],[534,304,33,1.7],[528,201,-32,1.5],[521,130,61,1.5],[933,442,-35,1.2],[966,390,54,1.6],[980,335,-25,1.5],[1026,180,-48,1.3]].map(a=>leaf(...a)).join('')}</g>
      </svg>
      <div class="bot-intro"><p>FORMAT STUDY</p><h2>From feed<br><em>to story.</em></h2><p class="bot-caption" aria-live="polite">${captions[0]}</p><button type="button" class="bot-play" aria-label="Play format study">Play study ↗</button></div>
      <div class="bot-sheets">${labels.map((label,i)=>`<div class="bot-pair" data-copy="${E(captions[i])}" ${i?'hidden':''}>${[i,i+3].map((k,j)=>`<button type="button" data-enlarge="${k}" aria-label="Enlarge ${label} ${j?'vertical':'square'} design"><img src="${E(items[k].small)}" width="${items[k].width}" height="${items[k].height}" alt="${E(items[k].alt)}"><span>${j?(i?'9:16 · Story':'4:5 · Portrait'):'1:1 · Feed'} ↗</span></button>`).join('')}</div>`).join('')}</div>
      <div class="bot-tabs">${labels.map((t,i)=>`<button type="button" aria-pressed="${i===0}" data-study="${i}">${t}</button>`).join('')}</div>
    </section>`;
  }
  return p=>p.slug==='xcentric'?xcentric(p):p.slug==='root-remedy'?roots(p):'';
}
