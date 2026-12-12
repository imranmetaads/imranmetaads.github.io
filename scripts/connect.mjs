/** Compact case references for the four supporting pages. */
export function connect({bySlug, picture, E, release}) {
  function sample(slug, suffix) {
    const candidates = (bySlug(slug)?.media || []).filter(item => !release || !item.reviewOnly);
    return candidates.find(item => item.src.endsWith(suffix)) || candidates[0];
  }

  function print(slug, suffix) {
    const item = sample(slug, suffix);
    return item ? picture({...item, alt: ''}, 'cn-art', true) : '';
  }

  const arrow = '<span class="cn-arrow" aria-hidden="true">↗</span>';
  const work = (slug, anchor = '') => '/work/' + slug + '/' + (release ? '' : anchor);

  const about = `<div class="cn-profile"><a href="${work('by-raya','#brand-guide')}">
    <span class="cn-profile-pair" aria-hidden="true">${print('by-raya','garment-label.webp')}${print('by-raya','shopping-bag.webp')}</span>
    <span class="cn-label"><small>Inside my design process</small><strong>One wordmark, from garment label to shopping bag.</strong></span>${arrow}
  </a></div>`;

  const examples = [
    ['root-remedy','discovery-square.webp','#format-study','Creative production','One campaign, two formats'],
    ['by-raya','packaging.webp','#brand-guide','Brand direction','A working identity guide'],
    ['orka','strategy-account-structure.png','#strategy-deck','Paid social strategy','A campaign structure for furniture']
  ];
  const services = `<section class="cn-samples" aria-label="Service examples">${examples.map(([slug,img,anchor,service,title]) =>
    `<a class="cn-sample" href="${work(slug,anchor)}"><span class="cn-sample-image">${print(slug,img)}</span><span class="cn-label"><small>${E(service)}</small><strong>${E(title)}</strong></span>${arrow}</a>`
  ).join('')}</section>`;

  const experience = `<a class="cn-fieldwork" href="${work('xcentric','#campaign-film')}">
    <span class="cn-fieldwork-art" aria-hidden="true">${'<img class="cn-art" src="/assets/xcentric/identity.svg" width="1000" height="740" alt="">'}${print('xcentric','creative-library-detail.webp')}</span>
    <span class="cn-label"><small>Xcentric · Campaign operations</small><strong>How I built and reviewed campaigns.</strong>
    <span>Explore the creative formats, build sheets and campaign reporting.</span></span><span class="cn-play" aria-hidden="true">▶</span></a>`;

  const topics = [
    ['Web & ecommerce','A storefront'],
    ['Brand & creative direction','A brand identity'],
    ['Performance marketing','A paid campaign']
  ];
  const contact = `<div class="cn-brief" data-connect-brief hidden><p>Start a brief for</p><div>${topics.map(([service,label]) =>
    `<a href="#brief-heading" data-brief-topic="${E(service)}">${E(label)}<span aria-hidden="true">↘</span></a>`
  ).join('')}</div></div>`;

  return {about, services, experience, contact};
}
