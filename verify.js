const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const js   = fs.readFileSync('script.js',  'utf8');

const htmlChecks = [
  ['Canvas element',       html.includes('id="bg-canvas"')],
  ['Spotlight element',    html.includes('id="spotlight"')],
  ['Grid overlay',         html.includes('id="grid-overlay"')],
  ['News container',       html.includes('id="news-container"')],
  ['Search input',         html.includes('id="search-input"')],
  ['Refresh button',       html.includes('id="btn-refresh"')],
  ['General cat btn',      html.includes('id="cat-general"')],
  ['Ticker track',         html.includes('id="ticker-track"')],
  ['Stats bar',            html.includes('id="stats-bar"')],
  ['Section label',        html.includes('id="section-lbl"')],
  ['script.js linked',     html.includes('src="script.js"')],
  ['Grid gap token',       html.includes('--card-gap')],
  ['Gap on grid',          html.includes('gap: var(--card-gap)')],
  ['Card .in CSS',         html.includes('.news-card.in')],
  ['Skeleton .skel CSS',   html.includes('.skel-img')],
  ['Read btn CSS',         html.includes('.read-btn')],
  ['Card border CSS',      html.includes('border: 1px solid var(--border)')],
  ['Hover translateY CSS', html.includes('translateY(-5px)')],
];

const jsChecks = [
  ['initParticles IIFE',   js.includes('initParticles')],
  ['initSpotlight IIFE',   js.includes('initSpotlight')],
  ['timeAgo fn',           js.includes('function timeAgo')],
  ['showSkeletons fn',     js.includes('function showSkeletons')],
  ['updateTicker fn',      js.includes('function updateTicker')],
  ['buildCard fn',         js.includes('function buildCard')],
  ['fetchNews async',      js.includes('async function fetchNews')],
  ['searchNews fn',        js.includes('function searchNews')],
  ['doRefresh fn',         js.includes('function doRefresh')],
  ['pickCat fn',           js.includes('function pickCat')],
  ['Reflow trick',         js.includes('void icon.offsetWidth')],
  ['Stagger setTimeout',   js.includes('setTimeout')],
  ['DocumentFragment',     js.includes('createDocumentFragment')],
  ['Try/catch block',      js.includes('catch')],
  ['Init IIFE',            js.includes('function init')],
  ['.in class added',      js.includes('classList.add("in")')],
  ['API_KEY set',          js.includes('API_KEY')],
  ['Ticker doubled',       js.includes('html + html')],
];

let allOk = true;

console.log('\n── index.html (' + html.length + ' bytes) ────────────────────');
htmlChecks.forEach(([name, ok]) => {
  if (!ok) allOk = false;
  console.log('  ' + (ok ? '✓' : '✗') + ' ' + name);
});

console.log('\n── script.js (' + js.length + ' bytes) ─────────────────────');
jsChecks.forEach(([name, ok]) => {
  if (!ok) allOk = false;
  console.log('  ' + (ok ? '✓' : '✗') + ' ' + name);
});

console.log('\n' + (allOk ? '✅  ALL CHECKS PASSED — files look good!' : '❌  SOME CHECKS FAILED'));
process.exit(allOk ? 0 : 1);
