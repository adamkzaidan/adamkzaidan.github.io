import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { profile, themes, papers, projects, activities } from '../content/site.mjs';

const root = new URL('../', import.meta.url);
const out = new URL('docs/', root);
const origin = 'https://adamkzaidan.github.io';
const routes = {
  '': ['Home', 'Adam Zaidan, mathematics Ph.D. student and NSF Graduate Research Fellow at Georgia Tech.'],
  research: ['Research', 'Research interests in smooth ergodic theory, random dynamical systems, and rigorous computation.'],
  papers: ['Papers', 'Publications and preprints by Adam Zaidan.'],
  projects: ['Projects', 'Research software, numerical methods, and mathematical visualization.'],
  activities: ['Activities', 'Selected teaching, mentorship, and research presentations.'],
  about: ['About', 'Biography, education, fellowships, and professional contact information.']
};

const escape = value => String(value).replace(/[&<>"']/g, char =>
  ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[char]);
const link = (label, href) => '<a href="' + escape(href) + '">' + escape(label) + '</a>';
const intro = (title, description) => `<header class="page-head"><h1>${title}</h1><p class="lead">${description}</p></header>`;
const entry = (label, title, content, id = '') =>
  `<article class="entry"${id ? ' id="' + escape(id) + '"' : ''}><div class="meta">${escape(label)}</div>
  <div><h2>${escape(title)}</h2>${content}</div></article>`;

function paperContent(paper) {
  const links = [paper.url && link('Publication', paper.url), paper.arxiv && link('arXiv', paper.arxiv)].filter(Boolean);
  return `<p>${escape(paper.authors.join(', '))}${paper.venue ? ' · ' + escape(paper.venue) : ''}</p>
  ${paper.abstract ? '<details><summary>Abstract</summary><p>' + escape(paper.abstract) + '</p></details>' : ''}
  ${links.length ? '<div class="entry-links">' + links.join('') + '</div>' : ''}
  ${paper.bibtex ? '<details><summary>BibTeX</summary><pre>' + escape(paper.bibtex) + '</pre></details>' : ''}`;
}

const portrait = `<figure class="figure" id="standard-map" aria-labelledby="map-heading">
  <div class="figure-head"><h2 id="map-heading">The standard map</h2><span class="meta">Numerical experiment</span></div>
  <div class="plot-frame">
    <div class="y-axis" aria-hidden="true"><span>π</span><span>p</span><span>−π</span></div>
    <div class="plot">
      <div class="fallback" role="img" aria-label="Standard-map phase portrait at K = 0.95. Invariant curves and chains of islands lie among scattered points."></div>
      <canvas hidden role="img" aria-describedby="map-caption"></canvas>
    </div>
    <div class="x-axis" aria-hidden="true"><span>0</span><span>x</span><span>2π</span></div>
  </div>
  <div class="controls" hidden>
    <label for="k">K = <output for="k" aria-live="off">0.95</output></label>
    <input id="k" type="range" min="0" max="6" step="0.05" value="0.95" aria-label="Forcing strength K">
    <button type="button">Play sweep</button>
  </div>
  <figcaption id="map-caption"><span class="static-k"><i>K</i> = 0.95. </span>Each portrait shows 160 trajectories at a fixed forcing strength <i>K</i>.<span class="map-instruction" hidden> Adjust <i>K</i> to see how the phase-space structure changes.</span></figcaption>
</figure>`;

const home = `
<section class="hero" aria-labelledby="name">
  <div><p class="eyebrow">Dynamical systems · Ergodic theory</p>
  <h1 id="name">Adam Zaidan</h1>
  <p class="affiliation">Mathematics Ph.D. student at Georgia Tech</p>
  <p class="fellow">NSF Graduate Research Fellow</p>
  <p class="lead">I study what happens when a dynamical system evolves over a long time, and how probability and computation can help us understand that behavior.</p>
  <div class="actions"><a class="primary" href="/research/">Explore research</a><a href="/papers/">Papers</a>${link('CV (PDF)', profile.cv)}<a href="/about/#contact">Contact</a></div></div>
  ${portrait}
</section>
<section class="band" aria-labelledby="research-heading"><div class="section-head"><h2 id="research-heading">Research themes</h2><a href="/research/">Research overview</a></div>
<div class="theme-grid">${themes.map(item => `<article><h3><a href="/research/#${item.id}">${item.title}</a></h3><p>${item.question}</p></article>`).join('')}</div></section>
${papers.length ? `<section class="band"><div class="section-head"><h2>Selected papers</h2><a href="/papers/">All papers</a></div>${papers.slice(0, 2).map(item => entry(item.year, item.title, paperContent(item))).join('')}</section>` : ''}
<section class="band" aria-labelledby="activity-heading"><div class="section-head"><h2 id="activity-heading">Recent activity</h2><a href="/activities/">All activities</a></div>
${activities.slice(0, 2).map(item => entry(item.date, item.title, '<p>' + item.detail + '</p>')).join('')}</section>`;

const pages = {
  '': home,
  research: intro('Research', 'I study the long-term behavior of dynamical systems, with interests in ergodic theory, randomness, and rigorous numerics.') + `<section class="entries" aria-label="Research themes">${themes.map(item => entry('Research theme', item.title, `<p class="question">${item.question}</p><p>${item.detail}</p>`, item.id)).join('')}
  ${entry('Related work', 'Computation and dynamics', '<p>My work on compact delay maps and validated quadrature grew out of computational research at Florida Atlantic University.</p><a href="/projects/">Research projects</a>')}</section>`,
  papers: intro('Papers', 'Publications and preprints.') + `<section class="entries" aria-label="Publications and preprints">${papers.length ? papers.map(paper => entry(paper.year, paper.title, paperContent(paper), paper.id)).join('') : entry('Research outputs', 'Publication list', '<p>No publications or preprints are listed here yet.</p><a href="/projects/">Explore projects</a> · <a href="/activities/">View research presentations</a>')}</section>`,
  projects: intro('Projects', 'Research software, numerical methods, and computational experiments.') + `<section class="entries" aria-label="Selected projects">${projects.map(project => entry(project.type, project.title, `<p class="question">${project.summary}</p><p>${project.detail}</p>
  ${project.id === 'delay-maps' ? '<figure class="archive-figure"><a href="/assets/delay-bifurcation.png"><img src="/assets/delay-bifurcation.png" loading="lazy" width="1516" height="1015" alt="Bifurcation diagram showing attractor branches splitting into dense bands as the delay-map parameter varies from about 4.6 to 5.5."></a><figcaption>Bifurcation diagram for an infinite-dimensional delay system.</figcaption></figure>' : ''}
  ${project.id === 'standard-map' ? '<p><math aria-label="Momentum update, then position update"><msub><mi>p</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>p</mi><mi>n</mi></msub><mo>+</mo><mi>K</mi><mi>sin</mi><mo>⁡</mo><msub><mi>x</mi><mi>n</mi></msub><mo>,</mo><mspace width="1em"/><msub><mi>x</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub><mo>=</mo><msub><mi>x</mi><mi>n</mi></msub><mo>+</mo><msub><mi>p</mi><mrow><mi>n</mi><mo>+</mo><mn>1</mn></mrow></msub></math></p><p>Both coordinates are taken modulo 2π.</p>' : ''}
  ${project.links.length ? '<div class="entry-links">' + project.links.map(([label, url]) => link(label, url)).join('') + '</div>' : ''}`, project.id)).join('')}</section>`,
  activities: intro('Activities', 'Selected teaching, mentorship, and research presentations.') + `<section class="entries" aria-label="Activity timeline">${activities.map(item => entry(item.date + ' · ' + item.type, item.title, '<p>' + escape(item.detail) + '</p>' + (item.url ? link(item.type === 'Mentorship' ? 'Program information' : 'Presentation (PDF)', item.url) : ''))).join('')}</section>`,
  about: intro('About', 'I am a mathematics Ph.D. student at Georgia Tech, advised by Alex Blumenthal.') + `<section class="entries" aria-label="Biography and contact">
  <section class="entry" aria-labelledby="education-heading">
    <h2 class="meta" id="education-heading">Education</h2>
    <div class="about-group">
      <section><h3>Georgia Tech</h3><p>Ph.D. in Mathematics, in progress.</p></section>
      <section><h3>Florida Atlantic University</h3><p>B.S. in Mathematics, summa cum laude, 2024. My undergraduate dynamics research was advised by Jason Mireles-James.</p></section>
    </div>
  </section>
  <section class="entry" aria-labelledby="honors-heading">
    <h2 class="meta" id="honors-heading">Honors</h2>
    <div class="about-group">
      <section><h3>Fellowships</h3><ul><li>NSF Graduate Research Fellowship (2024)</li><li>Georgia Tech President’s Fellowship (2024)</li><li>David L. Brown Fellowship (2025)</li></ul></section>
      <section><h3>Awards and Grants</h3><ul><li>College of Science Graduate Career Connect Travel Grant, Georgia Institute of Technology (2027)</li></ul></section>
    </div>
  </section>
  ${entry('Contact', 'Professional contact', '<p>' + link(profile.email, 'mailto:' + profile.email) + '</p><div class="entry-links">' + [link('CV (PDF)', profile.cv), link('GitHub', profile.github), link('ORCID', profile.orcid)].join('') + '</div>', 'contact')}
  </section>`
};

mkdirSync(out, {recursive:true});
cpSync(new URL('assets/', root), new URL('assets/', out), {recursive:true});
for (const [slug, [title, description]] of Object.entries(routes)) {
  const path = slug ? '/' + slug + '/' : '/';
  const canonical = origin + path;
  const label = slug ? title + ' | ' + profile.name : profile.name + ' | Mathematics & Research';
  const nav = Object.entries(routes).map(([key, [name]]) =>
    `<a href="/${key ? key + '/' : ''}"${key === slug ? ' aria-current="page"' : ''}>${name}</a>`).join('');
  const html = `<!doctype html>
<html lang="en" data-theme="dark"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(label)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${canonical}">
<meta property="og:title" content="${escape(label)}"><meta property="og:description" content="${escape(description)}">
<meta property="og:type" content="website"><meta property="og:url" content="${canonical}">
<script src="/assets/theme.js"></script>
<link rel="stylesheet" href="/assets/site.css"><link rel="icon" type="image/svg+xml" href="/assets/mark.svg">
${slug ? '' : '<script type="module" src="/assets/standard-map.mjs"></script>'}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="header"><div class="wrap bar"><a class="brand" href="/">Adam Zaidan</a>
<nav aria-label="Primary navigation">${nav}</nav><button id="theme" hidden type="button">Light mode</button></div></header>
<main class="wrap" id="main">${pages[slug]}</main>
<footer class="site-footer"><div class="wrap footer-inner"><span>Adam Zaidan · Georgia Tech Mathematics</span>
<div class="footer-links">${link('Email', 'mailto:' + profile.email)}${link('CV (PDF)', profile.cv)}${link('ORCID', profile.orcid)}</div></div></footer>
</body></html>`;
  const dir = new URL(slug ? slug + '/' : './', out);
  mkdirSync(dir, {recursive:true});
  writeFileSync(new URL('index.html', dir), html);
}
const sitemap = Object.keys(routes).map(slug => '<url><loc>' + origin + '/' + (slug ? slug + '/' : '') + '</loc></url>').join('\n');
writeFileSync(new URL('sitemap.xml', out), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');
writeFileSync(new URL('robots.txt', out), 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n');
writeFileSync(new URL('.nojekyll', out), '');
