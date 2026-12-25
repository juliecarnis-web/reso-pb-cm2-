// Résolution de problèmes CM2 — routeur et écrans (même architecture que Calcul posé CM2).
// Étape 5 : Accueil, Apprendre (chapitres 0 à 2), Réviser, S'entraîner et En classe (chapitres 0 à 6), hub, espace
// enseignant (#prof, protégé par mot de passe).
import { NOTIONS, byId } from './content/notions.js';
import { resGroupsHtml } from './content/ressources.js';
import { learnList, learnNotion } from './pb/apprendre.js';
import { trainSetup, runTraining } from './pb/train.js';
import { mountClasse } from './pb/classe.js';
import { reviseSetup, runQcm } from './pb/reviser.js';
import { mountProf } from './prof.js';
import { HUB, hubSend, hubDoneHtml, hubCatalogue } from './hub.js';
import { PONT } from './pont-prof.js'; // pont avec « Dans ma classe ! » : inactif hors de ce site
import * as store from './store.js';

const app = document.getElementById('app');
let current = null;
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function setView(html, { title = '', tni = false } = {}) {
  app.innerHTML = html;
  document.title = title ? `${title} · Résolution de problèmes CM2` : 'Résolution de problèmes CM2';
  document.body.classList.toggle('tni-play', tni);
  if (!tni) window.scrollTo(0, 0);
  app.focus({ preventScroll: true });
}
export const mount = (screen) => { current?.destroy?.(); current = screen; };
const params = () => new URLSearchParams(location.hash.split('?')[1] || '');

const ICONS = {
  learn: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 18.5V5.5"/><path d="M9 8h6M9 12h4"/></svg>',
  quiz: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 1 1 3.6 2.4c-.7.4-1.1.9-1.1 1.8M12 17h.01"/></svg>',
  train: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="9" width="18" height="6" rx="1"/><path d="M12 9v6M3 6h18M3 18h11"/></svg>',
  class: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/></svg>',
};

function home() {
  mount(null);
  setView(`
    <section class="hero">
      <img src="assets/logo.png" alt="Logo Résolution de problèmes : un élève qui réfléchit, entouré de pièces de puzzle">
      <div><h1>Résolution de problèmes</h1>
        <p class="lead">CM2 · Je lis et je comprends, je code l’énoncé, je modélise avec un schéma, je calcule et je vérifie, puis je réponds par une phrase.</p></div>
    </section>
    <div class="modes">
      <a class="mode" href="#apprendre"><span class="ico">${ICONS.learn}</span><h2>Apprendre</h2><p>Les leçons, la méthode et des exemples guidés pas à pas, avec le schéma.</p><span class="go">Je commence →</span></a>
      <a class="mode" href="#reviser"><span class="ico">${ICONS.quiz}</span><h2>Réviser</h2><p>Des QCM sur le vocabulaire, la méthode, et pour coder un problème sans le résoudre.</p><span class="go">Je révise →</span></a>
      <a class="mode" href="#entrainer"><span class="ico">${ICONS.train}</span><h2>S’entraîner</h2><p>Des problèmes à résoudre, de plus en plus difficiles, avec un indice et la correction.</p><span class="go">Je m’entraîne →</span></a>
      <a class="mode" href="#classe"><span class="ico">${ICONS.class}</span><h2>En classe</h2><p>Des problèmes projetés au TNI, avec le schéma et la correction.</p><span class="go">Mode enseignant →</span></a>
    </div>
    <section aria-labelledby="mn"><h2 id="mn">Mes chapitres</h2>
      <p class="lead">Clique sur un chapitre pour revoir la leçon et t’entraîner.</p>
      <div class="picker">${NOTIONS.map((n) => (n.pret
    ? `<a class="ncard" style="text-decoration:none" href="#apprendre?n=${n.id}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${n.short}</span><span class="nstate ${store.status(n.id).cls}">${store.status(n.id).label}</span></a>`
    : `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${n.short}</span><span class="nstate">Bientôt</span></span>`)).join('')}</div>
    </section>
    <details class="panel res-panel homeres"><summary><h2>Nos ressources</h2></summary><p class="vnote">Les vidéos du manuel, chapitre par chapitre, et deux sites pour s’entraîner. Ils s’ouvrent dans un nouvel onglet.</p>${resGroupsHtml(NOTIONS)}</details>`, { title: 'Accueil' });
}

// Écran d'attente des modes construits aux étapes suivantes.
const ETAPE = {};
function bientot(path) {
  mount(null);
  const [t, e] = ETAPE[path];
  setView(`<h1>${t}</h1><div class="panel center"><p class="lead">Ce mode arrive à l’étape ${e} de la construction de l’application.</p><p><a class="btn" href="#apprendre">Aller dans Apprendre →</a></p></div>`, { title: t });
}

// Démarrage direct depuis l'accueil « Je révise, je mémorise » (voir hub.js).
function hubRoute(path) {
  const ctx = { setView, mount };
  if (path === 'catalogue') { hubCatalogue(NOTIONS); return true; }
  if (path === '' || path === 'accueil') { mount(null); setView(hubDoneHtml(), { title: 'Terminé' }); hubSend('fini'); return true; }
  const p = params(), id = p.get('n');
  if (!p.has('auto') || !byId[id]) return false;
  if (path === 'apprendre') learnNotion(ctx, id);
  else if (path === 'reviser') runQcm(ctx, [id], Number(p.get('q')) || 6, 'tout', { onExit: () => { location.hash = '#accueil'; } });
  else if (path === 'entrainer') runTraining(ctx, { chs: [id], niv: 'auto', mode: 'complet', count: Number(p.get('q')) || 3, chrono: 0 }, { onExit: () => { location.hash = '#accueil'; } });
  else if (ETAPE[path]) bientot(path);
  else return false;
  return true;
}

function route() {
  const path = location.hash.replace(/^#\/?/, '').split('?')[0].replace(/\/$/, '');
  if (HUB && hubRoute(path)) return;
  $$('#nav a').forEach((a) => (a.dataset.r === path ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  document.body.classList.remove('tni-play');
  if (path === 'apprendre') { const id = params().get('n'); if (id && byId[id]?.pret) learnNotion({ setView, mount }, id); else learnList({ setView, mount }); }
  else if (path === 'classe') mountClasse({ setView, mount });
  else if (path === 'reviser') reviseSetup({ setView, mount });
  else if (path === 'prof') mountProf({ setView, mount });
  else if (path === 'entrainer') trainSetup({ setView, mount }, { preset: byId[params().get('n')] ? params().get('n') : null });
  else if (ETAPE[path]) bientot(path);
  else home();
}
window.addEventListener('hashchange', route);
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  if (a.getAttribute('href') === '#app') { e.preventDefault(); app.focus(); return; }
  if (a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
});
route();
