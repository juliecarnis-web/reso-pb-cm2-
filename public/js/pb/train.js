// S'entraîner : réglages (chapitres, niveau automatique ou choisi, étapes, nombre de problèmes, chrono),
// série de problèmes générés, résolus pas à pas (pb/interact.js), bilan, rejouer les erreurs.
// Niveau automatique : après chaque série, ≥ 80 % de réussite → niveau suivant ; < 50 % → niveau précédent (store.js).
import { NOTIONS, byId } from '../content/notions.js';
import { series } from '../gen/index.js';
import { mountProbleme } from './interact.js';
import { slotsOf } from './schema.js';
import { calcLine } from './probleme.js';
import { fmt } from '../pose/num.js';
import { esc, plain } from './texte.js';
import * as store from '../store.js';

const TYPES = { 'pt-partie': 'Partie-tout : une partie', 'pt-tout': 'Partie-tout : le tout', 'pt-partie3': 'Partie-tout : 3 parties', 'pt-fraction': 'Partie-tout : une fraction', 'cmp-ecart': 'Comparaison : l’écart', 'cmp-grand': 'Comparaison : la grande quantité', 'cmp-petit': 'Comparaison : la petite quantité', 'cmp-ecart2': 'Comparaison en 2 étapes', 'cmp-ecartU': 'Comparaison avec conversion' };
export const typeLabel = (P) => TYPES[P.type] || `${byId[P.ch].short}`;

/** Écran de réglages. */
export function trainSetup(ctx, { preset = null } = {}) {
  ctx.mount(null);
  const pref = store.getPref('trainPb', { chs: ['0'], niv: 'auto', mode: 'complet', count: 5, chrono: 0 });
  if (preset) pref.chs = [preset];
  const S = { ...pref };
  const chip = (g, v, label, on) => `<button type="button" class="chip" data-g="${g}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const draw = () => {
    ctx.setView(`<h1>S’entraîner</h1>
      <p class="lead">Choisis tes chapitres et règle ta série. Je résous chaque problème étape par étape : je choisis et je complète le schéma, je calcule, je réponds.</p>
      <div class="panel"><h2>Mes chapitres</h2><div class="picker">${NOTIONS.map((n) => `<button type="button" class="ncard" data-ch="${n.id}" aria-pressed="${S.chs.includes(n.id)}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${esc(n.short)}</span><span class="nstate">niveau ${store.level(n.id)}</span></button>`).join('')}</div>
        <div class="picker-tools"><button type="button" class="btn small ghost" id="all">Tout choisir</button><button type="button" class="btn small ghost" id="none">Tout enlever</button></div></div>
      <div class="panel"><h2>Ma série</h2>
        <div class="field"><p class="flabel">Niveau</p><div class="chips">${chip('niv', 'auto', 'Automatique (mon niveau)', S.niv === 'auto')}${[1, 2, 3].map((k) => chip('niv', k, `Niveau ${k}`, S.niv === k)).join('')}</div></div>
        <div class="field"><p class="flabel">Étapes</p><div class="chips">${chip('mode', 'complet', 'Toutes les étapes (schéma, calcul, réponse)', S.mode === 'complet')}${chip('mode', 'reponse', 'La réponse seulement', S.mode === 'reponse')}</div></div>
        <div class="field"><p class="flabel">Nombre de problèmes</p><div class="chips">${[3, 5, 10].map((k) => chip('count', k, k, S.count === k)).join('')}</div></div>
        <div class="field"><p class="flabel">Chrono (par problème)</p><div class="chips">${[[0, 'Sans chrono'], [3, '3 minutes'], [5, '5 minutes']].map(([k, l]) => chip('chrono', k, l, S.chrono === k)).join('')}</div></div></div>
      <div class="actions"><span class="spacer"></span><button class="btn big" id="go" ${S.chs.length ? '' : 'disabled'}>C’est parti →</button></div>`, { title: 'S’entraîner' });
    document.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => { const id = b.dataset.ch; S.chs = S.chs.includes(id) ? S.chs.filter((x) => x !== id) : [...S.chs, id].sort(); draw(); }));
    document.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => { const v = b.dataset.v; S[b.dataset.g] = /^\d+$/.test(v) ? Number(v) : v; draw(); }));
    document.getElementById('all').addEventListener('click', () => { S.chs = NOTIONS.map((n) => n.id); draw(); });
    document.getElementById('none').addEventListener('click', () => { S.chs = []; draw(); });
    document.getElementById('go').addEventListener('click', () => { store.setPref('trainPb', S); runTraining(ctx, S); });
  };
  draw();
}

/** Lance une série. cfg : { chs, niv, mode, count, chrono } ; items : problèmes imposés (rejouer les erreurs). */
export function runTraining(ctx, cfg, { items = null, onExit = null } = {}) {
  const plan = cfg.chs.map((ch) => ({ ch, niveau: cfg.niv === 'auto' ? store.level(ch) : cfg.niv }));
  const L = items || series(plan, cfg.count);
  const T = { i: 0, res: [], ctl: null, timer: null };
  ctx.mount({ destroy: () => clearInterval(T.timer) });

  function show() {
    clearInterval(T.timer);
    if (T.i >= L.length) return bilan();
    const P = L[T.i];
    ctx.setView(`<div class="prog"><span class="tag">${T.i + 1} / ${L.length}</span><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${L.length}" aria-valuenow="${T.i}"><i style="width:${(T.i / L.length) * 100}%"></i></div><span class="tag">Problème · niveau ${P.niveau}</span></div>
      ${cfg.chrono ? `<div class="timer"><i id="tbar"></i></div><p class="timer-txt" id="ttxt"></p>` : ''}
      <div class="ex pb" id="pbhost"></div>
      <div class="actions" id="acts"><button class="btn ghost" id="quit">Arrêter la série</button><span class="spacer"></span></div>`, { title: 'S’entraîner' });
    globalThis.__pb = P; globalThis.__pbTools = { slotsOf, calcLine, fmt }; // pour les tests automatiques
    T.ctl = mountProbleme(document.getElementById('pbhost'), P, { mode: cfg.mode, onDone: (res) => done(res) });
    document.getElementById('quit').addEventListener('click', () => { clearInterval(T.timer); bilan(); });
    if (cfg.chrono) {
      const tot = cfg.chrono * 60; let left = tot;
      const tick = () => {
        const b = document.getElementById('tbar'), t = document.getElementById('ttxt');
        if (!b) { clearInterval(T.timer); return; }
        b.style.width = `${(left / tot) * 100}%`; t.textContent = `⏱ ${Math.floor(left / 60)} min ${String(left % 60).padStart(2, '0')} s`;
        if (left-- <= 0) { clearInterval(T.timer); T.ctl.stop('Le temps est écoulé.'); }
      };
      tick(); T.timer = setInterval(tick, 1000);
    }
  }
  function done(res) {
    clearInterval(T.timer);
    T.res[T.i] = { ...res, P: L[T.i] };
    store.recordResult(String(L[T.i].ch), res.ok);
    const a = document.getElementById('acts');
    a.innerHTML = `<button class="btn ghost" id="quit">Arrêter la série</button><span class="spacer"></span><button class="btn big" id="nx">${T.i + 1 < L.length ? 'Problème suivant →' : 'Voir mon bilan →'}</button>`;
    document.getElementById('nx').addEventListener('click', () => { T.i++; show(); });
    document.getElementById('quit').addEventListener('click', bilan);
  }
  function bilan() {
    clearInterval(T.timer);
    const R = T.res.filter(Boolean), ok = R.filter((r) => r.ok).length, apres = R.filter((r) => r.apres).length, n = R.length;
    // niveau automatique : par chapitre
    if (!items) for (const ch of cfg.chs) { const rr = R.filter((r) => String(r.P.ch) === ch); store.adjustLevel(ch, rr.filter((r) => r.ok).length, rr.length); }
    const ratés = R.filter((r) => !r.ok).map((r) => r.P);
    const ETQ = { schema: 'schéma', cases: 'schéma à compléter', utiles: 'informations utiles', compter: 'comptage', expression: 'expression', remplacer: 'lettres', calcul: 'calcul', phrase: 'réponse', choix: 'réponse', tableau: 'tableau' };
    ctx.setView(`<h1>Bilan de ma série</h1><p class="score">${ok} / ${n || L.length}</p>
      <p class="lead">${ok} problème${ok > 1 ? 's' : ''} réussi${ok > 1 ? 's' : ''} du premier coup${apres ? `, ${apres} réussi${apres > 1 ? 's' : ''} au 2e essai` : ''}.</p>
      ${!items && cfg.niv === 'auto' ? `<p class="vnote">Mon niveau : ${cfg.chs.map((ch) => `chapitre ${ch} → niveau ${store.level(ch)}`).join(' · ')}.</p>` : ''}
      <div class="panel"><table class="table"><thead><tr><th>Problème</th><th>Résultat</th><th>À revoir</th></tr></thead><tbody>${R.map((r) => `<tr><td><small>Chapitre ${r.P.ch} · niv. ${r.P.niveau}</small><br>${plain(r.P.enonce)}</td><td>${r.ok ? '✔ du premier coup' : r.apres ? '↺ au 2e essai' : '✗ à revoir'}</td><td>${[...new Set(r.erreurs)].map((e) => ETQ[e]).join(', ') || '—'}</td></tr>`).join('')}</tbody></table></div>
      <div class="actions">${ratés.length ? '<button class="btn ghost" id="redo">Rejouer mes erreurs</button>' : ''}<button class="btn ghost" id="again">Une nouvelle série</button><span class="spacer"></span><button class="btn big" id="end">Terminer</button></div>`, { title: 'Bilan' });
    document.getElementById('redo')?.addEventListener('click', () => runTraining(ctx, cfg, { items: ratés, onExit }));
    document.getElementById('again').addEventListener('click', () => runTraining(ctx, cfg, { onExit }));
    document.getElementById('end').addEventListener('click', () => (onExit ? onExit() : (location.hash = '#accueil')));
  }
  show();
}
