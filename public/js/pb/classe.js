// En classe (TNI). Sur le modèle de « Calcul posé CM2 » :
//  • Problèmes : 1, 2 ou 3 problèmes projetés ENSEMBLE, chacun avec son chapitre et son niveau (1, 2, 3) : on différencie
//    (même chapitre, niveaux 1 · 2 · 3 ; ou chapitres différents). Deux façons de projeter :
//      – « Au tableau, étape par étape » : on choisit le schéma, on le complète, on calcule, on répond (interactif) ;
//      – « Énoncé, puis correction » : l'énoncé seul, les élèves cherchent sur l'ardoise ou le cahier.
//    La correction complète (énoncé codé, schéma, calcul posé, phrase réponse) s'affiche dans chaque carte, sans défilement :
//    la taille du texte s'adapte à la place (jamais sous 16 px).
//  • QCM de révision (qcmtni.js) : vocabulaire, méthode et codage, une question par écran.
// Touches : Espace = correction de tous les problèmes, puis écran suivant · C = afficher/masquer la correction ·
// 1, 2, 3 (ou clic, ou boutons A, B, C) = choisir la carte active · I = indice (carte active) · ← → ou Page préc./suiv. = écran précédent/suivant ·
// Z = agrandir le problème actif (ou revenir aux 2-3 problèmes) · R = vidéos · F = plein écran · Échap = quitter. Pendant la saisie dans une case, les touches écrivent dans la case.
import * as store from '../store.js';
import { NOTIONS, byId } from '../content/notions.js';
import { RESSOURCES, SITES, resLink, resGroupsHtml } from '../content/ressources.js';
import { generate, series } from '../gen/index.js';
import { mountProbleme } from './interact.js';
import { correctionHtml, phraseRep, choixRep } from './probleme.js';
import { docHtml } from './graph.js';
import { md, plain, esc } from './texte.js';
import { qcmSetupHtml, wireQcmSetup, playQcm } from './qcmtni.js';
import { loupeOuverte } from './loupe.js';

const ABC = 'ABC';
const MIN_PX = 16, MAX_PX = 44;
const nomCh = (ch) => `${byId[ch].n} · ${byId[ch].short}`;

function loadState() {
  const saved = store.getPref('classePb', null);
  const def = { n: 1, cols: [{ ch: '0', niveau: 1 }, { ch: '0', niveau: 2 }, { ch: '0', niveau: 3 }], tab: 0, count: 5, mode: 'inter' };
  if (!saved || !Array.isArray(saved.cols) || saved.cols.length !== 3) return def;
  return { ...def, ...saved, tab: 0 };
}

export function mountClasse(ctx) {
  const { setView, mount } = ctx;
  mount(null);
  const st = loadState();
  const save = () => store.setPref('classePb', st);
  const chip = (attr, v, label, on, extra = '') => `<button type="button" class="chip" ${attr}="${v}" aria-pressed="${on}"${extra}>${label}</button>`;
  const activite = store.getPref('classeAct', 'pb');
  const qst = { ids: ['0'], count: 8, sorte: 'tout', ...store.getPref('classeQcm', {}) };
  const keysQcm = '<b>Espace</b> montrer la réponse (avec « À retenir »), puis question suivante · <b>← →</b> question précédente/suivante · <b>F</b> plein écran · <b>Échap</b> quitter.';
  setView(`<h1>En classe</h1>
    <p class="lead">${activite === 'qcm' ? 'Projette un QCM de révision : vocabulaire, méthode, et problèmes à coder sans les résoudre. Les élèves répondent sur l’ardoise par une lettre.' : 'Projette 1, 2 ou 3 problèmes en même temps, chacun avec son chapitre et son niveau : tu différencies selon les élèves.'}</p>
    <div class="field"><span class="lab">Activité</span><div class="chips">${chip('data-act', 'pb', 'Problèmes', activite === 'pb')}${chip('data-act', 'qcm', 'QCM de révision', activite === 'qcm')}</div></div>
    <div class="panel" id="cfgpanel"></div>
    <div class="panel res-panel"><h2>Ressources complémentaires</h2><p class="vnote">Les vidéos de ton manuel, par chapitre (nouvel onglet). Pendant la séance : bouton « Vidéos » ou touche R.</p>${resGroupsHtml(NOTIONS)}</div>
    <div class="panel"><h2>Au tableau</h2><p class="vnote" id="keys">Clic sur une carte (ou boutons A, B, C en bas, ou touches 1, 2, 3) pour choisir le problème actif · <b>Espace</b> correction de tous les problèmes, puis écran suivant · <b>C</b> afficher ou masquer la correction · <b>I</b> indice · <b>Z</b> agrandir le problème actif · <b>← →</b> écran précédent/suivant · <b>R</b> vidéos · <b>F</b> plein écran · <b>Échap</b> quitter. Quand une case est en cours de saisie, les touches écrivent dans la case.</p></div>
    <div class="actions"><button class="btn big" id="go">▶ Projeter</button></div>`, { title: 'En classe' });
  const panel = document.getElementById('cfgpanel'), go = document.getElementById('go');
  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => { store.setPref('classeAct', b.dataset.act); mountClasse(ctx); }));
  if (activite === 'qcm') {
    document.getElementById('keys').innerHTML = keysQcm;
    panel.innerHTML = `<h2>Réglages</h2>${qcmSetupHtml(qst)}`;
    const upd = () => { go.disabled = !qst.ids.length; };
    wireQcmSetup(panel, qst, upd); upd();
    go.addEventListener('click', () => playQcm(ctx, qst, () => mountClasse(ctx)));
    return;
  }
  function drawPanel() {
    const c = st.cols[st.tab];
    panel.innerHTML = `<h2>Réglages</h2>
      <div class="field"><span class="lab">Problèmes à l’écran en même temps</span><div class="chips">${[1, 2, 3].map((v) => chip('data-n', v, v === 1 ? '1 problème' : `${v} problèmes`, st.n === v)).join('')}</div></div>
      ${st.n > 1 ? `<div class="field"><span class="lab">Différencier en un clic <small>(à partir du problème A)</small></span><div class="chips">
        <button type="button" class="chip" data-preset="levels">Même chapitre, niveaux 1 · 2 · 3</button>
        <button type="button" class="chip" data-preset="same">Même chapitre, même niveau</button>
        <button type="button" class="chip" data-preset="chs">Même niveau, chapitres qui se suivent</button></div></div>
      <div class="ctabs" role="tablist">${st.cols.slice(0, st.n).map((x, k) => `<button type="button" role="tab" class="ctab${k === st.tab ? ' on' : ''}" data-tab="${k}" aria-selected="${k === st.tab}"><b>${ABC[k]}</b><span>${esc(nomCh(x.ch))} · niveau ${x.niveau}</span></button>`).join('')}</div>` : ''}
      <div class="${st.n > 1 ? 'colsets' : ''}">
        <div class="field"><span class="lab">Chapitre${st.n > 1 ? ` du problème ${ABC[st.tab]}` : ''}</span><div class="chips">${NOTIONS.map((x) => chip('data-ch', x.id, `${x.n} · ${esc(x.short)}`, c.ch === x.id)).join('')}</div></div>
        <div class="field"><span class="lab">Niveau${st.n > 1 ? ` du problème ${ABC[st.tab]}` : ''}</span><div class="chips">${[1, 2, 3].map((v) => chip('data-niv', v, `Niveau ${v}`, c.niveau === v)).join('')}</div></div>
      </div>
      <div class="field"><span class="lab">Projection</span><div class="chips">${chip('data-mode', 'inter', 'Au tableau, étape par étape (schéma, calcul, réponse)', st.mode === 'inter')}${chip('data-mode', 'proj', 'Énoncé, puis correction', st.mode === 'proj')}</div></div>
      <div class="field"><span class="lab">Nombre d’écrans</span><div class="chips">${[3, 5, 8, 10].map((v) => chip('data-cnt', v, String(v), st.count === v)).join('')}</div></div>`;
    const on = (sel, f) => panel.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => { f(b); save(); drawPanel(); }));
    on('[data-n]', (b) => { st.n = Number(b.dataset.n); st.tab = Math.min(st.tab, st.n - 1); });
    on('[data-tab]', (b) => { st.tab = Number(b.dataset.tab); });
    on('[data-ch]', (b) => { st.cols[st.tab].ch = b.dataset.ch; });
    on('[data-niv]', (b) => { st.cols[st.tab].niveau = Number(b.dataset.niv); });
    on('[data-mode]', (b) => { st.mode = b.dataset.mode; });
    on('[data-cnt]', (b) => { st.count = Number(b.dataset.cnt); });
    on('[data-preset]', (b) => preset(b.dataset.preset));
  }
  function preset(kind) {
    const A = st.cols[0];
    if (kind === 'levels') st.cols = [1, 2, 3].map((niveau) => ({ ch: A.ch, niveau }));
    if (kind === 'same') st.cols = [0, 1, 2].map(() => ({ ...A }));
    if (kind === 'chs') st.cols = [0, 1, 2].map((k) => ({ ch: String((Number(A.ch) + k) % NOTIONS.length), niveau: A.niveau }));
    st.n = 3; st.tab = 0;
  }
  drawPanel();
  go.addEventListener('click', () => play(ctx, { ...st, cols: st.cols.slice(0, st.n).map((c) => ({ ...c })) }));
}

/** Les problèmes de la séance : une liste par carte, sans doublon entre cartes. */
export function seance(cols, count, seed0 = Date.now() % 1e9) {
  return cols.map((c, k) => series([{ ch: c.ch, niveau: c.niveau }], count, seed0 + k * 100003));
}

/** Ajuste la taille du texte d'une carte pour que tout tienne sans défilement (entre MIN_PX et MAX_PX). */
export function fitCard(box) {
  const inner = box.firstElementChild; if (!inner) return true;
  const over = () => inner.scrollHeight > box.clientHeight + 1 || inner.scrollWidth > box.clientWidth + 1;
  // plus grande taille de texte (px) qui tient, ou 0 si rien ne tient à MIN_PX
  const essai = () => {
    let lo = MIN_PX, hi = MAX_PX;
    inner.style.fontSize = `${hi}px`;
    if (!over()) return hi;
    inner.style.fontSize = `${lo}px`;
    if (over()) return 0;
    while (hi - lo > 0.5) { const m = (lo + hi) / 2; inner.style.fontSize = `${m}px`; if (over()) hi = m; else lo = m; }
    return lo;
  };
  // Mises en page possibles : normale ; correction sur deux colonnes ; document à gauche, étapes à droite (carte large).
  // Dernier recours (3 problèmes, longue chaîne de calculs) : seules les lignes de calcul, et le dernier calcul posé.
  const tc = inner.classList.contains('tcorr');
  const LAYOUTS = ['', ...(tc && box.clientWidth > 520 ? ['cols2'] : []), ...(inner.querySelector('.docs') && box.clientWidth > 1.15 * box.clientHeight ? ['wide'] : []), ...(tc && inner.querySelectorAll('.calc1').length > 2 ? ['lignes'] : [])];
  // La mise en page normale est gardée dès qu'elle tient à 20 px ou plus ; sinon on prend celle qui donne le plus grand texte.
  let best = { l: '', f: -1 };
  for (const l of LAYOUTS) {
    inner.classList.remove('cols2', 'wide', 'lignes'); if (l) inner.classList.add(l);
    const f = essai();
    if (f > best.f + 2) best = { l, f };
    if (best.f >= 20) break;
  }
  inner.classList.remove('cols2', 'wide', 'lignes'); if (best.l) inner.classList.add(best.l);
  inner.style.fontSize = `${Math.max(best.f, MIN_PX)}px`;
  const ok = best.f > 0;
  box.classList.toggle('trop', !ok);
  return ok;
}

function play(ctx, st) {
  const cols = st.cols, lists = seance(cols, st.count, st.seed);
  const nScreens = Math.min(...lists.map((l) => l.length));
  const S = { i: 0, active: 0, corr: [], ctrl: [], recap: [] };
  const app = document.getElementById('app');
  const P = (k) => lists[k][S.i];
  const fit = () => cols.forEach((_, k) => { const b = document.getElementById(`tb${k}`); if (b && b.offsetParent) fitCard(b); });
  let raf = 0; const refit = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };
  const obs = new MutationObserver(refit);
  function cardBody(k) {
    const p = P(k);
    if (S.corr[k]) return `<div class="tin tcorr">${correctionHtml(p, { anim: false })}</div>`;
    if (st.mode === 'proj') return `<div class="tin"><div class="enonce-box"><p class="enonce">${plain(p.enonce)}</p></div>${p.docs ? docHtml(p.docs) : ''}</div>`;
    return '<div class="tin" id="ti' + k + '"></div>';
  }
  function drawCard(k) {
    const box = document.getElementById(`tb${k}`);
    S.ctrl[k] = null;
    box.innerHTML = cardBody(k);
    if (!S.corr[k] && st.mode === 'inter') S.ctrl[k] = mountProbleme(box.querySelector('.tin'), P(k), { compact: true, focus: false });
    box.closest('.pcol').classList.toggle('corr', !!S.corr[k]);
    refit();
  }
  function draw() {
    obs.disconnect();
    S.corr = cols.map(() => false);
    const last = S.i === nScreens - 1;
    app.innerHTML = `<div class="flash ptni pmulti n${cols.length}${S.zoom ? ' zoom' : ''}">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion">Résolution de problèmes${cols.length > 1 ? ` · ${cols.length} problèmes` : ''}</span><span class="fcount">${S.i + 1} / ${nScreens}</span></div>
      <div class="pcols">${cols.map((c, k) => `<section class="pcol${k === S.active ? ' on' : ''}" data-col="${k}" aria-label="Problème ${ABC[k]}">
        <p class="pclab">${cols.length > 1 ? `<b>${ABC[k]}</b><span class="pct">Problème ${ABC[k]}</span>` : '<span class="pct">Problème</span>'}<span class="lvl l${c.niveau}">niveau ${c.niveau}</span></p>
        <div class="tbox" id="tb${k}"></div></section>`).join('')}</div>
      <footer class="fctrl">
        ${cols.length > 1 ? cols.map((_, k) => `<button class="btn ghost colbtn${k === S.active ? ' on' : ''}" data-col="${k}" title="Problème ${ABC[k]}">${ABC[k]}</button>`).join('') : ''}
        <button class="btn ghost" data-a="prev" ${S.i === 0 ? 'disabled' : ''} title="Écran précédent (←)">◀</button>
        <button class="btn ghost" data-a="hint" title="Indice (I)">Indice</button>
        <button class="btn ghost" data-a="corr" title="Afficher ou masquer la correction (C)">Correction</button>
        <button class="btn go" data-a="primary" title="Espace">${last ? 'Correction · fin' : 'Correction · suivant'}</button>
        <button class="btn ghost" data-a="next" ${last ? 'disabled' : ''} title="Écran suivant (→)">▶</button>
        ${cols.length > 1 ? '<button class="btn ghost" data-a="zoom" title="Agrandir le problème actif (Z)">⤢ Agrandir</button>' : ''}
        <button class="btn ghost" data-a="res" title="Vidéos du manuel (R)">Vidéos</button>
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button>
        <button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕</button>
      </footer></div>
      <dialog class="resdlg" id="resdlg"><h2>Vidéos</h2><ul class="res-list">${[...new Set(cols.map((c) => c.ch))].flatMap((ch) => RESSOURCES.filter((r) => r.notion === ch)).map(resLink).join('') || ''}${SITES.map(resLink).join('')}</ul><form method="dialog"><button class="btn">Fermer <kbd>Échap</kbd></button></form></dialog>`;
    cols.forEach((_, k) => {
      drawCard(k);
      const col = app.querySelector(`.pcol[data-col="${k}"]`);
      col.addEventListener('pointerdown', () => setActive(k));
      obs.observe(document.getElementById(`tb${k}`), { childList: true, subtree: true, attributes: true, characterData: true });
    });
    app.querySelectorAll('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
    app.querySelectorAll('.fctrl [data-col]').forEach((b) => b.addEventListener('click', () => setActive(Number(b.dataset.col))));
    cols.forEach((_, k) => { if (!S.recap.some((x) => x.k === k && x.i === S.i)) S.recap.push({ k, i: S.i }); });
    globalThis.__classe = { lists, S, cols, fit, act, draw, generate };
    requestAnimationFrame(fit);
  }
  function setActive(k) {
    S.active = k;
    app.querySelectorAll('.pcol').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k));
    app.querySelectorAll('.fctrl .colbtn').forEach((c) => c.classList.toggle('on', Number(c.dataset.col) === k));
    if (S.zoom) refit();
  }
  const showCorr = (k, on = true) => { if (S.corr[k] === on) return; S.corr[k] = on; drawCard(k); };
  function act(a) {
    const k = S.active;
    if (a === 'hint') {
      const box = document.getElementById(`tb${k}`), h = box.querySelector('#ihb');
      if (h) h.hidden = false;
      else if (!S.corr[k] && !box.querySelector('.thint')) box.querySelector('.tin').insertAdjacentHTML('beforeend', `<p class="bubble thint">💡 ${md(P(k).indice || '')}</p>`);
    } else if (a === 'corr') {
      const all = S.corr.every(Boolean);
      cols.forEach((_, j) => showCorr(j, !all));
    } else if (a === 'primary') {
      if (!S.corr.every(Boolean)) return cols.forEach((_, j) => showCorr(j, true));
      if (S.i < nScreens - 1) { S.i++; draw(); } else fin();
    } else if (a === 'next') { if (S.i < nScreens - 1) { S.i++; draw(); } }
    else if (a === 'prev') { if (S.i > 0) { S.i--; draw(); } }
    else if (a === 'zoom') { if (cols.length > 1) { S.zoom = !S.zoom; app.querySelector('.pmulti').classList.toggle('zoom', S.zoom); app.querySelector('[data-a="zoom"]').textContent = S.zoom ? '⤡ Tous les problèmes' : '⤢ Agrandir'; refit(); } }
    else if (a === 'res') { const d = document.getElementById('resdlg'); if (d && !d.open) d.showModal(); }
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); }
    else if (a === 'quit') quit();
  }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (document.getElementById('resdlg')?.open || loupeOuverte()) return;
    const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA');
    const k = e.key;
    if (typing) { if (k === 'Escape') t.blur(); return; }
    if (t && t.tagName === 'BUTTON' && k === 'Enter') return; // Entrée active le bouton qui a le focus ; Espace reste le raccourci
    if (t && t.tagName === 'BUTTON' && k === ' ') t.blur();
    if (k === ' ') { e.preventDefault(); act('primary'); }
    else if (k === 'c' || k === 'C') act('corr');
    else if (k === 'i' || k === 'I') act('hint');
    else if (k === 'z' || k === 'Z') act('zoom');
    else if (k === 'r' || k === 'R') act('res');
    else if (k === 'f' || k === 'F') act('fs');
    else if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); act('next'); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); act('prev'); }
    else if (['1', '2', '3'].includes(k) && Number(k) <= cols.length) setActive(Number(k) - 1);
    else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  function fin() {
    cleanup(false);
    const items = S.recap.map(({ k, i }) => ({ k, p: lists[k][i], i }));
    const rep = (p) => (p.phrase ? phraseRep(p) : md(choixRep(p)));
    app.innerHTML = `<div class="flash fend ptni-end"><h1>Récapitulatif de la séance</h1>
      <ol class="trecap">${items.map(({ k, p, i }) => `<li><small>Écran ${i + 1}${cols.length > 1 ? ` · problème ${ABC[k]}` : ''} · ${esc(nomCh(cols[k].ch))} · niveau ${cols[k].niveau}</small><p class="rq">${plain(p.enonce)}</p><p class="ra">${rep(p)}</p></li>`).join('')}</ol>
      <p class="vnote no-print center" id="printmsg" hidden>L’impression est bloquée dans l’aperçu : ouvre l’application dans ton navigateur pour imprimer.</p>
      <div class="actions center no-print"><button class="btn ghost" id="again">Recommencer</button><button class="btn ghost" id="print">🖨 Imprimer le récapitulatif</button><button class="btn" id="back">Terminer</button></div></div>`;
    document.getElementById('back').addEventListener('click', () => mountClasse(ctx));
    document.getElementById('again').addEventListener('click', () => play(ctx, { ...st, seed: undefined }));
    document.getElementById('print').addEventListener('click', () => {
      let bloque = window.top !== window.self; // aperçu claude.ai : l'impression est bloquée dans le cadre
      try { if (!bloque) window.print(); } catch { bloque = true; }
      document.getElementById('printmsg').hidden = !bloque;
    });
  }
  function cleanup(leave = true) {
    obs.disconnect(); cancelAnimationFrame(raf);
    document.removeEventListener('keydown', key); window.removeEventListener('resize', refit);
    if (leave) { document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  }
  function quit() { cleanup(); mountClasse(ctx); }
  document.addEventListener('keydown', key);
  window.addEventListener('resize', refit);
  ctx.mount({ destroy: () => cleanup() });
  document.body.classList.add('tni-play');
  document.title = 'En classe · Résolution de problèmes CM2';
  draw();
}
export { generate };
