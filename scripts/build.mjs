import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { initialK, orbitCount, steps } from '../assets/orbits.mjs';
import { profile, themes, papers, projects, activities } from '../content/site.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('docs/', root);
const siteUrl = new URL('https://adamzaidan.com/');
const routes = {
  '': ['Home', 'Adam Zaidan, mathematics Ph.D. student and NSF Graduate Research Fellow at Georgia Tech.'],
  research: ['Research', 'Adam Zaidan’s research on Lyapunov exponents, Banach space cocycles, coupled standard maps, and rigorous computation.'],
  papers: ['Papers', 'Publications and preprints by Adam Zaidan.'],
  projects: ['Projects', 'DelayMaps.jl, Gauss–Legendre quadrature, and an interactive phase portrait of the standard map.'],
  activities: ['Activities', 'Teaching and mentoring at Georgia Tech and Florida Atlantic University, and presentations on delay maps.'],
  about: ['About', 'Adam Zaidan’s education, fellowships, awards, and contact information at Georgia Tech.']
};

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const link = (label, href) => '<a href="' + escape(href) + '">' + escape(label) + '</a>';
const contactLinks = [
  link(profile.email, 'mailto:' + profile.email), link('CV (PDF)', profile.cv),
  link('GitHub', profile.github), link('ORCID', profile.orcid)
].join('');

function paperContent(paper) {
  const links = [
    paper.url && link('Publication', paper.url),
    paper.arxiv && link('arXiv:' + paper.arxiv.split('/abs/').pop(), paper.arxiv)
  ].filter(Boolean);
  return `<article class="paper" id="${escape(paper.id)}">
    <h2>${escape(paper.title)}</h2>
    <p class="citation">${escape(paper.authors.join(', '))}. ${paper.venue ? escape(paper.venue) + ', ' : ''}${paper.year}. ${links.join(' ')}</p>
    ${paper.summary ? '<p>' + escape(paper.summary) + '</p>' : ''}
    ${paper.abstract ? '<details><summary>Abstract</summary><p>' + escape(paper.abstract) + '</p></details>' : ''}
    ${paper.bibtex ? '<details><summary>BibTeX</summary><pre>' + escape(paper.bibtex) + '</pre></details>' : ''}
  </article>`;
}

const portrait = `<figure id="standard-map" aria-labelledby="map-caption">
  <div class="plot-frame">
    <div class="y-axis" aria-hidden="true"><span>π</span><span>p</span><span>−π</span></div>
    <div class="plot">
      <div class="fallback" role="img" aria-label="Standard-map phase portrait at K = ${initialK}. Curves and chains of islands lie among scattered points."></div>
      <canvas hidden role="img" aria-describedby="map-caption"></canvas>
    </div>
    <div class="x-axis" aria-hidden="true"><span>0</span><span>x</span><span>2π</span></div>
  </div>
  <div class="controls" hidden>
    <label for="k">K = <output for="k" aria-live="off">${initialK.toFixed(2)}</output></label>
    <input id="k" type="range" min="0" max="6" step="0.05" value="${initialK}" aria-label="Forcing strength K">
    <button type="button" aria-label="Play sweep of K">Play</button>
  </div>
  <figcaption id="map-caption">The <a id="map-heading" href="/projects/#standard-map">standard map</a><span class="static-k"> at <i>K</i> = ${initialK}</span>, iterated ${steps} times from each of ${orbitCount} initial points.</figcaption>
</figure>`;

const home = `
<section class="profile" aria-labelledby="name">
  <div class="bio">
    <h1 id="name">${escape(profile.name)}</h1>
    <p>I’m a Ph.D. student in mathematics at Georgia&nbsp;Tech and an NSF Graduate Research Fellow. My advisor is Alex&nbsp;Blumenthal.</p>
    <p>My <a href="/research/">research</a> is in smooth ergodic theory and random dynamical systems. I’m currently studying how weak noise affects the Lyapunov exponents of coupled standard maps.</p>
    <div class="contact-links">${contactLinks}</div>
  </div>
  ${portrait}
</section>
${papers.length ? `<section class="latest">
  <h2>${papers[0].venue === 'Preprint' ? 'Preprint' : 'Recent paper'}</h2>
  <div><p>${link(papers[0].title, papers[0].url || papers[0].arxiv || '/papers/#' + papers[0].id)} (${papers[0].year})</p>
  ${papers[0].summary ? '<p>' + escape(papers[0].summary) + '</p>' : ''}</div>
</section>` : ''}`;

const projectFigures = {
  'delay-maps': `<figure class="archive-figure">
    <a href="/assets/delay-bifurcation.png"><img src="/assets/delay-bifurcation.png" loading="lazy" width="1516" height="1015" alt="Attractor branches split and spread into dense bands as the parameter varies from about 4.6 to 5.5."></a>
    <figcaption>Bifurcation diagram for an infinite-dimensional delay system.</figcaption>
  </figure>`,
  'standard-map': `<div class="equations">
    <math aria-label="p sub n plus one equals p sub n plus K times the sine of x sub n">
      <msub><mi>p</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub>
      <mo>=</mo><msub><mi>p</mi><mi>n</mi></msub><mo>+</mo><mi>K</mi><mspace width="0.17em"/><mi>sin</mi><mo>&#x2061;</mo><mo>(</mo><msub><mi>x</mi><mi>n</mi></msub><mo>)</mo><mo>,</mo>
    </math>
    <math aria-label="x sub n plus one equals x sub n plus p sub n plus one">
      <msub><mi>x</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub>
      <mo>=</mo><msub><mi>x</mi><mi>n</mi></msub><mo>+</mo><msub><mi>p</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>.</mo>
    </math>
  </div>`
};

function entry(item, figure = '') {
  let detail = escape(item.detail);
  if (item.reference) {
    const [label, href] = item.reference;
    detail = detail.replace(escape(label), () => link(label, href));
  }
  return `<section class="entry" id="${escape(item.id)}">
    <h2>${escape(item.title)}</h2>
    <div><p>${detail}</p>
      ${figure}
      ${item.link ? link(...item.link) : ''}
    </div>
  </section>`;
}

function activityGroup({title, items}) {
  return `<section class="activities"><h2>${escape(title)}</h2>
    <ul>${items.map(item => `<li>
      <span class="date">${escape(item.date)}</span>
      <div>${escape(item.title)}
        <p>${item.detail ? escape(item.detail) : ''}${item.link && item.detail ? ', ' : ''}${item.link ? link(...item.link) : ''}</p>
      </div>
    </li>`).join('')}</ul>
  </section>`;
}

const pages = {
  '': home,
  research: themes.map(item => entry(item)).join(''),
  papers: papers.map(paperContent).join(''),
  projects: projects.map(item => entry(item, projectFigures[item.id])).join(''),
  activities: activities.map(activityGroup).join(''),
  about: `
  <section class="entry" aria-labelledby="education-heading">
    <h2 id="education-heading">Education</h2>
    <div class="education">
      <section><h3>Georgia Tech</h3><p>Ph.D. in Mathematics, in progress.</p></section>
      <section><h3>Florida Atlantic University</h3><p>B.S. in Mathematics, summa cum laude, 2024. My undergraduate dynamics research was advised by Jason Mireles-James.</p></section>
    </div>
  </section>
  <section class="entry">
    <h2 id="honors-heading">Honors</h2>
    <div>
      <h3>Fellowships</h3>
      <ul>
        <li>NSF Graduate Research Fellowship (2024)</li>
        <li>Georgia Tech President’s Fellowship (2024)</li>
        <li>David L. Brown Fellowship (2025)</li>
      </ul>
      <h3>Awards and grants</h3>
      <ul><li>College of Science Graduate Career Connect Travel Grant, Georgia Institute of Technology (2027)</li></ul>
    </div>
  </section>`
};

mkdirSync(out, {recursive:true});
cpSync(new URL('assets/', root), new URL('assets/', out), {recursive:true});
for (const [slug, [title, description]] of Object.entries(routes)) {
  const path = slug ? '/' + slug + '/' : '/';
  const canonical = new URL(path, siteUrl).href;
  const label = slug ? title + ' | ' + profile.name : profile.name + ' | Mathematics';
  const websiteId = new URL('#website', siteUrl).href;
  const personId = new URL('#person', siteUrl).href;
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': websiteId, url: siteUrl.href, name: profile.name, author: { '@id': personId } },
      { '@type': 'Person', '@id': personId, url: siteUrl.href, name: profile.name, sameAs: [profile.orcid, profile.github] },
      { '@type': 'WebPage', '@id': canonical + '#webpage', url: canonical, name: label, description, isPartOf: { '@id': websiteId } }
    ]
  };
  const nav = Object.entries(routes).map(([key, [name]]) =>
    `<a href="/${key ? key + '/' : ''}"${key === slug ? ' aria-current="page"' : ''}>${name}</a>`).join('');
  const html = `<!doctype html>
<html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(label)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escape(label)}"><meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website"><meta property="og:url" content="${canonical}">
<script type="application/ld+json">${JSON.stringify(structuredData).replaceAll('<', '\\u003c')}</script>
<script src="/assets/theme.js"></script>
<link rel="stylesheet" href="/assets/site.css"><link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
${slug ? '' : '<script type="module" src="/assets/standard-map.mjs"></script>'}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="header wrap">
  <nav aria-label="Primary navigation">${nav}</nav>
  <button id="theme" hidden type="button">
    <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g>
      <path class="moon" d="M21 13A9.2 9.2 0 0 1 11 3a9.1 9.1 0 1 0 10 10Z"/>
    </svg>
    <span>Light mode</span>
  </button>
</header>
<main class="wrap" id="main">
  ${slug ? '<h1>' + escape(title) + '</h1>' : ''}
  ${pages[slug]}
</main>
${slug ? `<footer class="wrap" id="contact" aria-label="Contact">
  <a href="/">${escape(profile.name)}</a>
  <div class="contact-links">${contactLinks}</div>
</footer>` : ''}
</body></html>`;
  const dir = new URL(slug ? slug + '/' : './', out);
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html', dir), html.replace(/^ +$/gm, ''));
}
const sitemap = Object.keys(routes).map(slug => '<url><loc>' + new URL(slug ? slug + '/' : '', siteUrl).href + '</loc></url>').join('\n');
writeFileSync(new URL('sitemap.xml', out), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');
writeFileSync(new URL('robots.txt', out), 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', siteUrl).href + '\n');
writeFileSync(new URL('CNAME', out), siteUrl.hostname + '\n');
writeFileSync(new URL('.nojekyll', out), '');
