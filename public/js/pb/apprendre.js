// Apprendre : choix des leçons → 1. Je retiens → 2. Ma méthode → 3. Exemple guidé (pas à pas, schéma dessiné trait par trait)
// → 4. À toi de jouer (indice, 2 essais, correction détaillée) ; ressources de la leçon en bas de chaque écran.
// « Terminer » ramène à l'accueil.
import { NOTIONS, byId } from '../content/notions.js';
import { LECONS } from '../content/lecons.js';
import { resGroupsHtml } from '../content/ressources.js';
import { md, esc, typo, plain, imgSrc } from './texte.js';
import { schemaSvg } from './schema.js';
import { framesOf, correctionHtml, phraseForm, verifier, ETAPES } from './probleme.js';
import { docHtml } from './graph.js';
import { mountProbleme } from './interact.js';
import * as store from '../store.js';
import { HUB } from '../hub.js';

// Depuis l'accueil « Je révise, je mémorise » : Apprendre = relire la leçon (sans « À toi de jouer », qui est l'activité S'entraîner).
const PH = ['Je retiens', 'Ma méthode', 'Exemple guidé', 'À toi de jouer'].slice(0, HUB ? 3 : 4);
const $ = (s) => document.querySelector(s);

export function learnList(ctx) {
  ctx.mount(null);
  ctx.setView(`<h1>Apprendre</h1>
    <p class="lead">Choisis une leçon : je retiens, je découvre la méthode, je regarde un exemple guidé pas à pas, puis je résous un problème.</p>
    <div class="picker">${NOTIONS.map((n) => n.pret
    ? `<a class="ncard" style="text-decoration:none" href="#apprendre?n=${n.id}"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${esc(n.short)}</span><span class="nstate ${store.status(n.id).cls}">${store.status(n.id).label}</span></a>`
    : `<span class="ncard soon" aria-disabled="true"><span class="nnum" aria-hidden="true">${n.n}</span><span class="ntitle">${esc(n.short)}</span><span class="nstate">Bientôt</span></span>`).join('')}</div>`, { title: 'Apprendre' });
}

export function learnNotion(ctx, id) {
  const n = byId[id], C = LECONS[n.n];
  if (!C) { learnList(ctx); return; }
  const S = { phase: 0, ex: 0, f: 0, j: 0, essais: 0, fini: false, score: 0 };
  ctx.mount(null);
  const head = () => `<div class="lhead">
      <h1>${n.n} · ${esc(n.title)}</h1><p class="lead">${md(C.intro)}</p>
      <div class="lsteps" role="list">${PH.map((p, k) => `<button class="lstep${k < S.phase ? ' done' : ''}" role="listitem" data-ph="${k}" ${k === S.phase ? 'aria-current="step"' : ''}>${k + 1}. ${p}</button>`).join('')}</div></div>`;
  const nav = (next) => `<div class="actions">${S.phase ? '<button class="btn ghost" id="prev">← Retour</button>' : ''}<span class="spacer"></span>${next ? `<button class="btn big" id="next">${next} →</button>` : ''}</div>`;
  const res = () => `<details class="panel res-panel lres"><summary><h2>Ressources de la leçon</h2></summary>${resGroupsHtml(NOTIONS, [id], { open: true })}</details>`;
  const fin = () => '<div class="actions"><span class="spacer"></span><a class="btn big" href="#accueil" id="end">Terminer ✓</a></div>';
  function wire() {
    document.querySelectorAll('.lstep').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.ph))));
    $('#prev')?.addEventListener('click', () => go(S.phase - 1));
    $('#next')?.addEventListener('click', () => go(S.phase + 1));
  }
  function go(p) {
    if (p >= PH.length) { location.hash = '#accueil'; return; }
    S.phase = p; S.f = 0; S.j = 0; S.essais = 0; S.fini = false; S.score = 0;
    if (p === 0) store.setLearned(id);
    draw();
  }

  // ───── 1. Je retiens ─────
  function retiens() {
    const blocs = C.retiens.map((b, i) => `<div class="box"><h3>${esc(b.titre)}</h3>${b.lignes.map((t) => `<p>${md(t)}</p>`).join('')}${b.variantes
      ? `<p class="vnote">L’inconnue peut être n’importe quelle donnée : clique pour voir.</p><div class="chips" role="group" aria-label="Ce que je cherche">${b.variantes.map((v, k) => `<button type="button" class="chip" data-var="${i}-${k}" aria-pressed="${k === 0}">${esc(v.label)}</button>`).join('')}</div><div class="schema-wrap small" id="var-${i}">${schemaSvg(b.variantes[0].schema)}</div>`
      : `<div class="schema-wrap small">${schemaSvg(b.schema)}</div>`}</div>`).join('');
    return `${head()}<section class="lesson">
      <div class="box mascot-box"><img class="mascot" src="${imgSrc(`${C.mascotte}.jpg`)}" alt=""><div><h2>${esc(C.vocabTitre)}</h2><dl class="vocab">${C.vocab.map(([w, d]) => `<dt>${esc(w)}</dt><dd>${typo(esc(d))}</dd>`).join('')}</dl></div></div>
      ${C.savoir ? `<div class="box"><h2>Ce que je dois savoir</h2><ul>${C.savoir.map((t) => `<li>${md(t)}</li>`).join('')}</ul>${C.relations ? `<div class="relations">${C.relations.map((t) => `<p>${md(t)}</p>`).join('')}</div>` : ''}</div>` : ''}
      <h2>Je retiens</h2>${blocs}
      <div class="box idea"><h3>⭐ À retenir</h3><p>${md(C.retenir)}</p></div></section>${nav('Ma méthode')}${res()}`;
  }
  // ───── 2. Ma méthode ─────
  function methode() {
    return `${head()}<section class="lesson">
      <div class="box"><h2>Ma démarche</h2><ol class="demarche">${(C.demarche || ETAPES).map((t, k) => `<li><span class="cnum">${k + 1}</span>${esc(t)}</li>`).join('')}</ol></div>
      <div class="box"><h2>Ma méthode</h2><ol class="sol">${C.methode.map((t) => `<li>${md(t)}</li>`).join('')}</ol></div>
      ${C.attention ? `<div class="box trap"><h3>Attention !</h3><ul>${C.attention.map((t) => `<li>${md(t)}</li>`).join('')}</ul></div>` : ''}
      ${C.competences ? `<div class="box idea"><h3>Mes compétences</h3><ul class="check">${C.competences.map((t) => `<li>✓ ${md(t)}</li>`).join('')}</ul></div>` : ''}
      </section>${nav('Exemple guidé')}${res()}`;
  }
  // ───── 3. Exemple guidé ─────
  function exemple() {
    const P = C.exemples[S.ex], F = framesOf(P);
    S.f = Math.min(S.f, F.length - 1);
    const chips = C.exemples.length > 1 ? `<div class="chips" role="group" aria-label="Exemples">${C.exemples.map((x, k) => `<button type="button" class="chip" data-ex="${k}" aria-pressed="${k === S.ex}">${esc(x.chip)}</button>`).join('')}</div>` : '';
    const dots = `<div class="gdots" aria-hidden="true">${[0, 1, 2, 3].map((k) => `<span class="${F[S.f].k === k ? 'on' : F[S.f].k > k ? 'done' : ''}">${k + 1}</span>`).join('')}</div>`;
    return `${head()}${chips}
      <div class="enonce-box"><p class="enonce coded">${md(P.enonce)}</p></div>${P.docs ? docHtml(P.docs) : ''}
      <div class="guide-pb">${dots}<div id="frame" class="frame" aria-live="polite">${F[S.f].html}</div>
        <div class="actions gctl"><button class="btn ghost" id="fp" ${S.f ? '' : 'disabled'}>← Étape</button><span class="stepno">${S.f + 1} / ${F.length}</span><button class="btn" id="fn" ${S.f < F.length - 1 ? '' : 'disabled'}>Étape suivante →</button><button class="btn ghost" id="fa">Tout montrer</button><button class="btn ghost" id="f0">↺ Recommencer</button></div></div>
      ${nav(HUB ? 'J’ai fini ma leçon ✓' : 'À toi de jouer')}${res()}`;
  }
  // ───── 4. À toi de jouer ─────
  function jouer() {
    const L = C.jouer;
    if (S.j >= L.length) {
      return `${head()}<div class="panel center"><p class="score">${S.score} / ${L.length}</p><p class="lead">${S.score === L.length ? 'Bravo, tous les problèmes sont réussis !' : 'Relis les corrections et entraîne-toi encore.'}</p></div>${fin()}${res()}`;
    }
    const P = L[S.j];
    // gestion de données, probabilités, algèbre : résolution pas à pas (schéma montré à chaque étape), comme dans S'entraîner
    if (C.interactif) return `${head()}<p class="lcount">Problème ${S.j + 1} sur ${L.length}</p><div id="ipb"></div><div id="inx"></div>${res()}`;
    return `${head()}<p class="lcount">Problème ${S.j + 1} sur ${L.length}</p>
      <div class="ex pb"><p class="ex-instr">Lis l’énoncé, fais ton schéma et ton calcul sur ton cahier, puis complète la phrase réponse.</p>
      <div class="enonce-box"><p class="enonce">${plain(P.enonce)}</p></div>
      <form id="f" class="ex-form col" autocomplete="off">${phraseForm(P)}
        <div class="ex-actions"><button class="btn" type="submit" id="ok">Valider</button><button class="btn ghost" type="button" id="hint">💡 Indice</button><span class="essais">${S.fini ? '' : `Essai ${Math.min(S.essais + 1, 2)} sur 2`}</span></div></form>
      <div id="hintbox" class="hint-line" hidden><p class="bubble">${md(P.indice)}</p></div>
      <div id="fb" class="ex-fb" aria-live="polite"></div></div>${res()}`;
  }

  function draw() {
    const V = [retiens, methode, exemple, jouer][S.phase]();
    ctx.setView(V, { title: n.short });
    wire();
    if (S.phase === 0) document.querySelectorAll('[data-var]').forEach((b) => b.addEventListener('click', () => {
      const [i, k] = b.dataset.var.split('-').map(Number);
      document.querySelectorAll(`[data-var^="${i}-"]`).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      document.getElementById(`var-${i}`).innerHTML = schemaSvg(C.retiens[i].variantes[k].schema, { anim: true });
    }));
    if (S.phase === 2) wireExemple();
    if (S.phase === 3) wireJouer();
  }
  function wireExemple() {
    const F = framesOf(C.exemples[S.ex]);
    const set = (f) => { S.f = Math.max(0, Math.min(F.length - 1, f)); draw(); $('#frame')?.scrollIntoView({ block: 'nearest' }); };
    $('#fn')?.addEventListener('click', () => set(S.f + 1));
    $('#fp')?.addEventListener('click', () => set(S.f - 1));
    $('#f0')?.addEventListener('click', () => set(0));
    $('#fa')?.addEventListener('click', () => { $('#frame').innerHTML = correctionHtml(C.exemples[S.ex], { anim: false, cw: 36 }); });
    document.querySelectorAll('[data-ex]').forEach((b) => b.addEventListener('click', () => { S.ex = Number(b.dataset.ex); S.f = 0; draw(); }));
  }
  function wireJouer() {
    const L = C.jouer;
    if (S.j >= L.length) return;
    const P = L[S.j];
    if (C.interactif) {
      mountProbleme($('#ipb'), P, { onDone: (r) => {
        if (r.ok || r.apres) S.score++;
        store.recordResult(id, r.ok || r.apres);
        $('#inx').innerHTML = `<div class="actions"><span class="spacer"></span><button class="btn big" id="nx">${S.j + 1 < L.length ? 'Problème suivant →' : 'Voir mon bilan →'}</button></div>`;
        $('#nx').addEventListener('click', () => { S.j++; draw(); });
      } });
      return;
    }
    $('#hint').addEventListener('click', () => { $('#hintbox').hidden = false; });
    $('#rep')?.focus({ preventScroll: true });
    $('#f').addEventListener('submit', (e) => {
      e.preventDefault();
      if (S.fini) return;
      const R = verifier(P, $('#rep').value, $('#rep-u')?.value || null);
      if (['vide', 'illisible'].includes(R.code) || (R.code === 'unite' && !$('#rep-u')?.value)) { $('#fb').innerHTML = `<div class="fb ko">${esc(R.msg)}</div>`; return; }
      S.essais++;
      const next = `<div class="actions"><span class="spacer"></span><button class="btn big" id="nx">${S.j + 1 < L.length ? 'Problème suivant →' : 'Voir mon bilan →'}</button></div>`;
      if (R.ok) {
        S.fini = true; S.score++; store.recordResult(id, true);
        $('#fb').innerHTML = `<div class="fb ok"><b>${esc(R.msg)}</b></div><details class="sol-wrap"><summary>Voir la correction</summary>${correctionHtml(P)}</details>${next}`;
      } else if (S.essais < 2) {
        $('#hintbox').hidden = false;
        $('#fb').innerHTML = `<div class="fb ko">${esc(R.msg)} Lis l’indice et essaie encore.</div>`;
        document.querySelector('.essais').textContent = 'Essai 2 sur 2';
      } else {
        S.fini = true; store.recordResult(id, false);
        $('#fb').innerHTML = `<div class="fb ko">${esc(R.msg)} Voici la correction.</div><div class="sol-wrap">${correctionHtml(P)}</div>${next}`;
      }
      if (S.fini) { $('#ok').disabled = true; document.querySelector('.essais').textContent = ''; $('#nx').addEventListener('click', () => { S.j++; S.essais = 0; S.fini = false; draw(); }); }
    });
  }
  store.setLearned(id);
  draw();
}
