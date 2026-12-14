// Réviser : QCM de vocabulaire, de méthode et de codage (sans résolution), un ou plusieurs chapitres ;
// « À retenir » après chaque réponse, bilan avec les questions à revoir. Même fonctionnement que Calcul posé CM2.
import { NOTIONS, byId } from '../content/notions.js';
import { QCM, buildQ, KIND_LABEL, SCHEMA_DE } from '../content/qcm.js';
import { MODELES, loupeSchemas } from './interact.js';
import { schemaSvg } from './schema.js';
import { ouvrirLoupe, boutonLoupe } from './loupe.js';
import { docHtml } from './graph.js';
import { esc, typo, plain } from './texte.js';
import * as store from '../store.js';

const shuffle = (a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
const T = (s) => typo(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const SORTES = { tout: ['vocab', 'methode', 'codage'], vocab: ['vocab', 'methode'], codage: ['codage'] };
const SORTE_LABEL = { tout: 'Toutes les questions', vocab: 'Vocabulaire et méthode', codage: 'Je code le problème (sans le résoudre)' };

/** Tirage : autant de questions de chaque chapitre, dans l'ordre vocabulaire → méthode → codage. */
export function tirage(ids, count, sorte = 'tout') {
  const pools = ids.map((id) => QCM[byId[id].n].filter((it) => SORTES[sorte].includes(it.kind)).map((it, k, a) => ({ id, it, r: k / a.length })));
  const per = Math.ceil(count / pools.length);
  const picked = pools.flatMap((p) => shuffle(p).slice(0, per));
  return shuffle(picked).sort((a, b) => a.r - b.r).slice(0, count);
}

/** Proposition d'un QCM : avec la vignette du schéma (et une loupe à côté) pour les questions « type de problème ». */
export const vignette = (Q, txt) => (Q.schemas && SCHEMA_DE[txt] ? `<span class="qthumb" aria-hidden="true">${schemaSvg(MODELES[SCHEMA_DE[txt]])}</span>` : '');
export function brancherLoupes(root, Q, order) {
  if (!Q.schemas) return;
  const types = order.map((k) => SCHEMA_DE[Q.choices[k]]);
  root.querySelectorAll('[data-loupe]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); ouvrirLoupe(loupeSchemas(types), Number(b.dataset.loupe)); }));
}

/** Bloc question : énoncé du problème (questions de codage), document, question. */
export const questionHtml = (Q) => `${Q.enonce ? `<div class="enonce-box"><p class="enonce">${plain(Q.enonce)}</p></div>` : ''}${Q.docs ? docHtml(Q.docs) : ''}<p class="ex-q qcm-q">${T(Q.q)}</p>`;

export function reviseSetup(ctx) {
  ctx.mount(null);
  const sel = new Set(store.getPref('reviseSel', ['0']));
  let count = store.getPref('reviseCount', 10), sorte = store.getPref('reviseSorte', 'tout');
  const chip = (attr, v, l, on) => `<button type="button" class="chip" ${attr}="${v}" aria-pressed="${on}">${l}</button>`;
  ctx.setView(`<h1>Réviser</h1>
    <p class="lead">Des QCM pour vérifier que je connais le vocabulaire et la méthode, et pour m’entraîner à <b>coder</b> un problème sans le résoudre : quel type de problème, que cherche-t-on, quelle donnée est inutile, quelle opération, combien de calculs…</p>
    <div class="panel"><h2>Mes chapitres</h2><div class="picker" id="pk">${NOTIONS.map((n) => `<button type="button" class="ncard" data-id="${n.id}" aria-pressed="${sel.has(n.id)}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${esc(n.short)}</span><span class="nstate">${QCM[n.n].length} questions</span></button>`).join('')}</div></div>
    <div class="panel"><div class="field"><span class="lab">Questions</span><div class="chips">${Object.keys(SORTES).map((k) => chip('data-s', k, SORTE_LABEL[k], k === sorte)).join('')}</div></div>
      <div class="field"><span class="lab">Nombre de questions</span><div class="chips">${[6, 10, 15, 20].map((v) => chip('data-c', v, v, v === count)).join('')}</div><p class="vnote" id="av"></p></div></div>
    <div class="actions"><span class="spacer"></span><button class="btn big" id="go">C’est parti →</button></div>`, { title: 'Réviser' });
  const upd = () => {
    document.querySelectorAll('#pk .ncard').forEach((b) => b.setAttribute('aria-pressed', String(sel.has(b.dataset.id))));
    const n = [...sel].reduce((t, id) => t + QCM[byId[id].n].filter((it) => SORTES[sorte].includes(it.kind)).length, 0);
    document.getElementById('av').textContent = sel.size ? `${n} questions disponibles.` : 'Choisis au moins un chapitre.';
    document.getElementById('go').disabled = !sel.size;
    store.setPref('reviseSel', [...sel]);
  };
  document.querySelectorAll('#pk .ncard').forEach((b) => b.addEventListener('click', () => { sel.has(b.dataset.id) ? sel.delete(b.dataset.id) : sel.add(b.dataset.id); upd(); }));
  document.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { count = Number(b.dataset.c); store.setPref('reviseCount', count); document.querySelectorAll('[data-c]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); }));
  document.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => { sorte = b.dataset.s; store.setPref('reviseSorte', sorte); document.querySelectorAll('[data-s]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); upd(); }));
  document.getElementById('go').addEventListener('click', () => runQcm(ctx, NOTIONS.map((n) => n.id).filter((id) => sel.has(id)), count, sorte));
  upd();
}

export function runQcm(ctx, ids, count, sorte = 'tout', { onExit = null } = {}) {
  const items = tirage(ids, count, sorte);
  const R = { i: 0, ok: 0, wrong: [] };
  ctx.mount(null);
  globalThis.__qcm = { items };
  function show() {
    if (R.i >= items.length) return end();
    const x = items[R.i], Q = buildQ(x.it), order = shuffle(Q.choices.map((c, k) => k));
    x.order = order;
    ctx.setView(`<div class="prog"><span class="tag">${R.i + 1} / ${items.length}</span><div class="bar"><i style="width:${(R.i / items.length) * 100}%"></i></div><span class="tag">${Q.kind === 'codage' ? '' : `Chapitre ${byId[x.id].n} · `}${KIND_LABEL[Q.kind]}</span></div>
      <div class="ex qcmx">${questionHtml(Q)}
      <div class="choices qcm${Q.schemas ? ' avec-schemas' : ''}">${order.map((k, j) => `<div class="chwrap"><button type="button" class="choice" data-k="${k}"><b>${'ABCD'[j]}</b> ${vignette(Q, Q.choices[k])}<span>${T(Q.choices[k])}</span></button>${Q.schemas ? boutonLoupe(j, Q.choices[k]) : ''}</div>`).join('')}</div>
      <div id="fb" aria-live="polite"></div><div class="actions" id="nx"></div></div>`, { title: 'Réviser' });
    const answer = (k) => {
      const good = k === Q.correct;
      if (good) R.ok++; else R.wrong.push({ Q, x });
      store.recordConcept(x.id, good);
      document.querySelectorAll('.choice').forEach((b) => { b.disabled = true; const kk = Number(b.dataset.k); if (kk === Q.correct) b.classList.add('good'); else if (kk === k) b.classList.add('bad'); });
      document.getElementById('fb').innerHTML = `<div class="fbk ${good ? 'ok' : 'ko'}"><b>${good ? 'Bonne réponse !' : `Réponse : ${T(Q.choices[Q.correct])}.`}</b> <span class="qwhy">À retenir : ${T(Q.why)}</span></div>`;
      document.getElementById('nx').innerHTML = `<span class="spacer"></span><button class="btn big" id="nxt">${R.i === items.length - 1 ? 'Voir mon bilan' : 'Question suivante'} →</button>`;
      document.getElementById('nxt').addEventListener('click', () => { R.i++; show(); });
      document.getElementById('nxt').focus();
    };
    document.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => answer(Number(b.dataset.k))));
    brancherLoupes(document.querySelector('.qcmx'), Q, order);
  }
  function end() {
    ctx.setView(`<h1>Bilan de mes révisions</h1><p class="score">${R.ok} / ${items.length}</p>
      ${R.wrong.length ? `<h2>À revoir</h2><div class="errlist">${R.wrong.map((w) => `<details><summary>${T(w.Q.q)} → ${T(w.Q.choices[w.Q.correct])}</summary>${w.Q.enonce ? `<p class="enonce">${plain(w.Q.enonce)}</p>` : ''}<p>${T(w.Q.why)}</p></details>`).join('')}</div>` : '<p class="lead">Sans faute, bravo !</p>'}
      <div class="actions"><button class="btn ghost" id="again">Un nouveau QCM</button><span class="spacer"></span>${onExit ? '<button class="btn big" id="fin">Terminer</button>' : '<a class="btn big" href="#accueil">Terminer</a>'}</div>`, { title: 'Bilan' });
    document.getElementById('again').addEventListener('click', () => runQcm(ctx, ids, count, sorte, { onExit }));
    document.getElementById('fin')?.addEventListener('click', onExit);
  }
  show();
}
