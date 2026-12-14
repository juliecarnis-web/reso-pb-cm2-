// Espace enseignant (#prof), protégé par mot de passe — même fonctionnement que Calcul posé CM2 et Histoire CM2 :
//   • le manuel d'exercices complet (PDF) : ouvrir dans un nouvel onglet ou télécharger ;
//   • les exercices du manuel, un par un, avec leur correction (schéma, calcul posé, phrase réponse) ;
//   • une sélection d'exercices de chapitres différents : « 00, 13, 25 », « 20-25 », « ch1 », ou clic dans la liste ;
//   • la projection au TNI (énoncé, puis la correction étape par étape) ;
//   • le PDF de la sélection, prêt à imprimer, SANS correction (la correction au verso arrive avec la BEX).
// Le contenu (prive/) est chiffré par `npm run chiffrer` dans public/prof/ ; il ne se lit qu'avec le mot de passe.
import { unlock, resume, lock, unlocked, readJson, readBlob, remembered } from './coffre.js';
import * as store from './store.js';
import { esc, typo, plain, md } from './pb/texte.js';
import { docHtml } from './pb/graph.js';
import { correctionEtapes } from './pb/probleme.js';
import { fitCard } from './pb/classe.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = () => document.getElementById('app');
let DATA = null; // { CHAPITRES, EXERCICES } une fois déchiffré
export const chapOf = (n) => n[0];
const MAX_N = 69; // le manuel numérote ses exercices de 00 à 69 (chapitres 0 à 6)

// ───────────────────────── Sélection : « 00, 13, 25 », « 20-25 », « ch1 » (= chapitre 1 entier) ─────────────────────────
export function parseSelection(text, all) {
  const nums = all.map((e) => e.n), out = [], unknown = [], later = [];
  const add = (n) => {
    if (nums.includes(n)) { if (!out.includes(n)) out.push(n); }
    else if (Number(n) <= MAX_N) { if (!later.includes(n)) later.push(n); }
    else if (!unknown.includes(n)) unknown.push(n);
  };
  for (const raw of String(text).split(/[\s,;]+/).filter(Boolean)) {
    const r = raw.match(/^(\d{1,2})\s*[-–àÀ]\s*(\d{1,2})$/);
    if (r) { const a = Number(r[1]), b = Number(r[2]); for (let k = Math.min(a, b); k <= Math.max(a, b); k++) add(String(k).padStart(2, '0')); continue; }
    const ch = raw.match(/^ch?(\d)$/i);
    if (ch) { const inChap = nums.filter((n) => chapOf(n) === ch[1]); if (inChap.length) inChap.forEach(add); else if (Number(ch[1]) <= 6) later.push(`chapitre ${ch[1]}`); else unknown.push(`chapitre ${ch[1]}`); continue; }
    if (/^\d{1,2}$/.test(raw)) add(raw.padStart(2, '0')); else unknown.push(raw);
  }
  return { list: out, unknown, later };
}

// ───────────────────────── Rendu commun ─────────────────────────
const chap = (ex) => DATA.CHAPITRES[chapOf(ex.n)];
const chapLabel = (ex) => `Chapitre ${chapOf(ex.n)} · ${chap(ex).titre}`;
const consigne = (ex) => ex.consigne || chap(ex).consigne;
const P = (ex) => ({ ...ex, ch: Number(chapOf(ex.n)) });

// ───────────────────────── Écran principal ─────────────────────────
export async function mountProf(ctx) {
  ctx.mount(null);
  if (!unlocked()) await resume();
  if (!unlocked()) return loginView(ctx);
  if (!DATA) {
    ctx.setView('<h1>Espace enseignant</h1><p class="lead">Ouverture du coffre…</p>', { title: 'Espace enseignant' });
    try { DATA = await readJson('exos.bin'); } catch { lock(); return loginView(ctx, 'Le contenu n’a pas pu être ouvert. Relancez « npm run chiffrer », puis reconnectez-vous.'); }
  }
  homeView(ctx);
}

function loginView(ctx, msg = '') {
  ctx.setView(`<h1>Espace enseignant <span aria-hidden="true">🔒</span></h1>
    <p class="lead">Le manuel d’exercices, les exercices à projeter avec leur correction, et vos fiches à imprimer.</p>
    <form class="panel plogin" id="plogin" autocomplete="on">
      <input type="text" name="username" value="enseignant" autocomplete="username" hidden>
      <label class="lab" for="pw">Mot de passe</label>
      <div class="pwrow"><input id="pw" name="password" type="password" autocomplete="current-password" required minlength="1" autocapitalize="off" autocorrect="off" spellcheck="false">
        <button type="button" class="btn ghost pweye" id="pweye" aria-pressed="false" aria-label="Afficher le mot de passe" title="Afficher le mot de passe">👁</button></div>
      <p class="xmsg" id="pcaps" hidden>⇪ La touche Verr. Maj (majuscules) est activée.</p>
      <label class="premember"><input type="checkbox" id="premember"> Rester connectée sur cet ordinateur <span class="vnote">(pas sur un ordinateur partagé)</span></label>
      <div class="actions"><button class="btn big" type="submit" id="pgo">Ouvrir</button></div>
      <p class="vnote" id="pmsg" role="alert">${msg}</p>
      <p class="vnote">Le contenu est chiffré : sans le mot de passe, il est illisible, même pour qui connaît l’adresse des fichiers. Sans « Rester connectée », le mot de passe est oublié quand vous fermez l’onglet.</p>
    </form>`, { title: 'Espace enseignant' });
  $('#pw').focus();
  $('#pweye').addEventListener('click', () => {
    const show = $('#pw').type === 'password';
    $('#pw').type = show ? 'text' : 'password';
    $('#pweye').setAttribute('aria-pressed', String(show));
    $('#pweye').setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
    $('#pw').focus();
  });
  const caps = (e) => { if (e.getModifierState) $('#pcaps').hidden = !e.getModifierState('CapsLock'); };
  $('#pw').addEventListener('keydown', caps);
  $('#pw').addEventListener('keyup', caps);
  $('#plogin').addEventListener('submit', async (e) => {
    e.preventDefault();
    const b = $('#pgo'); b.disabled = true; $('#pmsg').textContent = 'Vérification…';
    try {
      if (await unlock($('#pw').value, $('#premember').checked)) { $('#pw').value = ''; return mountProf(ctx); }
      $('#pmsg').textContent = `Mot de passe incorrect (${[...$('#pw').value].length} caractères tapés). Vérifiez avec 👁, puis réessayez.`;
    } catch (err) {
      $('#pmsg').textContent = err.message === 'absent' ? 'L’espace enseignant n’est pas encore créé sur ce site : lancez « npm run chiffrer » sur votre ordinateur, puis publiez (voir README).' : 'Ouverture impossible (connexion ?). Réessayez.';
    }
    b.disabled = false; $('#pw').select();
  });
}

function homeView(ctx) {
  ctx.mount(null);
  const all = DATA.EXERCICES;
  const cfg = { sel: [], order: 'sel', layout: 'suite', lines: true, ...store.getPref('profCfg', {}) };
  cfg.sel = cfg.sel.filter((n) => all.some((e) => e.n === n));
  const save = () => store.setPref('profCfg', cfg);
  const chaps = Object.keys(DATA.CHAPITRES);
  const ordered = () => (cfg.order === 'num' ? [...cfg.sel].sort() : cfg.sel);
  const manuelOk = globalThis.__PROF ? !!globalThis.__PROF['manuel.bin'] : true;

  ctx.setView(`<h1>Espace enseignant</h1>
    <div class="actions ptop"><span class="vnote">${all.length} exercices du manuel avec leur correction (chapitres ${chaps.join(', ')}).</span><span class="spacer"></span>${remembered() ? '<span class="vnote">Connectée sur cet ordinateur.</span>' : ''}<button class="btn ghost" id="plock" title="Verrouiller (et oublier le mot de passe sur cet ordinateur)">🔒 Verrouiller</button></div>
    <section class="panel"><h2>Le manuel d’exercices</h2>
      ${manuelOk ? `<p>Le manuel complet, en PDF.</p><div class="actions"><button class="btn" id="pman">📖 Ouvrir dans un nouvel onglet</button><button class="btn ghost" id="pdl">⬇ Télécharger</button><span class="vnote" id="pmanmsg" aria-live="polite"></span></div>`
        : '<p class="vnote">Le manuel complet n’est pas inclus dans l’aperçu (fichier trop lourd) ; il est bien disponible sur le site.</p>'}
    </section>
    <section class="panel"><h2>Choisir des exercices</h2>
      <p class="vnote">Tapez des numéros, des plages ou des chapitres : « 00, 13, 25 », « 20-25 », « ch1 ». Ou cliquez dans la liste.</p>
      <form class="psel" id="psel"><label class="sr-only" for="pnums">Numéros des exercices</label><input id="pnums" placeholder="00, 13, 25" autocomplete="off"><button class="btn" type="submit">Ajouter</button><span class="vnote" id="punk" aria-live="polite"></span></form>
      <div class="pchaps">${chaps.map((c) => { const exs = all.filter((e) => chapOf(e.n) === c); return `<div class="pchap"><div class="pchap-h"><b>Chapitre ${c}</b> ${esc(DATA.CHAPITRES[c].titre)}
        <button type="button" class="chip" data-chap="${c}">Tout le chapitre</button></div>
        <div class="chips">${exs.map((e) => `<button type="button" class="chip pex" data-n="${e.n}" aria-pressed="false" title="${esc(e.titre)}"><b>${e.n}</b> ${esc(e.titre)}</button>`).join('')}</div></div>`; }).join('')}</div>
    </section>
    <section class="panel" aria-labelledby="pcart-h"><h2 id="pcart-h">Ma sélection</h2>
      <ol class="pcart" id="pcart"></ol>
      <div class="field"><span class="lab">Ordre</span><div class="chips"><button type="button" class="chip" data-g="order" data-v="sel">Ordre de ma sélection</button><button type="button" class="chip" data-g="order" data-v="num">Ordre des numéros</button></div></div>
      <div class="actions"><button class="btn big" id="pplay">▶ Projeter au TNI</button><button class="btn ghost" id="pprint">🖨 Préparer le PDF</button><button class="btn ghost" id="pclear">Tout retirer</button></div>
    </section>`, { title: 'Espace enseignant' });

  function refresh() {
    $$('.pex').forEach((b) => b.setAttribute('aria-pressed', String(cfg.sel.includes(b.dataset.n))));
    $$('[data-g="order"]').forEach((b) => b.setAttribute('aria-pressed', String(cfg.order === b.dataset.v)));
    const list = ordered();
    $('#pcart').innerHTML = list.length ? list.map((n) => { const e = all.find((x) => x.n === n); return `<li><b>${n}</b> <span>${esc(e.titre)} · ${esc(chap(e).titre)}</span> <button type="button" class="pdel" data-del="${n}" aria-label="Retirer l’exercice ${n}">✕</button></li>`; }).join('') : '<li class="vnote">Aucun exercice choisi.</li>';
    $$('#pcart [data-del]').forEach((b) => b.addEventListener('click', () => { cfg.sel = cfg.sel.filter((x) => x !== b.dataset.del); save(); refresh(); }));
    $('#pplay').disabled = $('#pprint').disabled = !list.length;
  }
  $('#psel').addEventListener('submit', (e) => {
    e.preventDefault();
    const { list, unknown, later } = parseSelection($('#pnums').value, all);
    list.forEach((n) => { if (!cfg.sel.includes(n)) cfg.sel.push(n); });
    const msg = [];
    if (list.length) msg.push(`${list.length} ajouté${list.length > 1 ? 's' : ''}.`);
    if (later.length) msg.push(`Pas encore dans l’espace : ${later.join(', ')}.`);
    if (unknown.length) msg.push(`Numéro inconnu : ${unknown.join(', ')} (le manuel va de 00 à ${MAX_N}).`);
    $('#punk').textContent = msg.join(' ');
    $('#pnums').value = ''; save(); refresh();
  });
  $$('.pex').forEach((b) => b.addEventListener('click', () => { const n = b.dataset.n; cfg.sel = cfg.sel.includes(n) ? cfg.sel.filter((x) => x !== n) : [...cfg.sel, n]; save(); refresh(); }));
  $$('[data-chap]').forEach((b) => b.addEventListener('click', () => { const ns = all.filter((e) => chapOf(e.n) === b.dataset.chap).map((e) => e.n); const allIn = ns.every((n) => cfg.sel.includes(n)); cfg.sel = allIn ? cfg.sel.filter((n) => !ns.includes(n)) : [...cfg.sel, ...ns.filter((n) => !cfg.sel.includes(n))]; save(); refresh(); }));
  $$('[data-g="order"]').forEach((b) => b.addEventListener('click', () => { cfg.order = b.dataset.v; save(); refresh(); }));
  $('#pclear').addEventListener('click', () => { cfg.sel = []; save(); refresh(); });
  $('#plock').addEventListener('click', () => { lock(); DATA = null; location.hash = '#accueil'; });
  $('#pplay').addEventListener('click', () => play(ctx, ordered().map((n) => all.find((e) => e.n === n))));
  $('#pprint').addEventListener('click', () => printView(ctx, ordered().map((n) => all.find((e) => e.n === n)), cfg, save));
  const manual = async (download) => {
    const w = download ? null : window.open('', '_blank');
    $('#pmanmsg').textContent = 'Ouverture…';
    try {
      const url = URL.createObjectURL(await readBlob('manuel.bin', 'application/pdf'));
      if (download) { const a = Object.assign(document.createElement('a'), { href: url, download: 'Manuel-exercices-Resolution-de-problemes-CM2.pdf' }); document.body.append(a); a.click(); a.remove(); }
      else if (w) w.location = url; else location.href = url;
      $('#pmanmsg').textContent = '';
      setTimeout(() => URL.revokeObjectURL(url), 120000);
    } catch { w?.close(); $('#pmanmsg').textContent = 'Le manuel n’a pas pu être ouvert.'; }
  };
  $('#pman')?.addEventListener('click', () => manual(false));
  $('#pdl')?.addEventListener('click', () => manual(true));
  refresh();
}

// ───────────────────────── Projection au TNI ─────────────────────────
// À gauche : la consigne et l'énoncé (codé dès l'étape 1). À droite : la correction, étape par étape (Espace).
// Aucun défilement : la taille du texte s'adapte à l'écran (jamais sous 16 px).
function play(ctx, list) {
  const S = { i: 0, shown: 0 };
  function draw() {
    const ex = list[S.i], E = correctionEtapes(P(ex), { anim: false, enonce: false }), n = E.length, last = S.i === list.length - 1, allShown = S.shown >= n;
    app().innerHTML = `<div class="flash pplay ppb ptni">
      <div class="ftop"><span class="logo" aria-hidden="true"></span><span class="fnotion"><b aria-hidden="true">${ex.n}</b>${esc(chapLabel(ex))}</span><span class="fcount">${S.i + 1} / ${list.length}</span></div>
      <div class="tbox" id="pbox"><div class="tin ppin${S.shown ? ' avec-corr' : ''}">
        <section class="pen"><p class="pconsigne">${typo(esc(consigne(ex)))}</p><div class="enonce-box"><p class="enonce${S.shown ? ' coded' : ''}">${S.shown ? md(ex.enonce) : plain(ex.enonce)}</p></div>${ex.docs ? docHtml(ex.docs) : ''}</section>
        ${S.shown ? `<section class="pcorrs">${[[0, 2], [1, 3]].map((ks) => `<ol class="corr">${ks.filter((k) => k < S.shown).map((k) => `<li class="cstep" value="${k + 1}"><span class="cnum">${k + 1}</span><h3>${esc(E[k].titre)}</h3>${E[k].html}</li>`).join('')}</ol>`).join('')}</section>` : ''}
      </div></div>
      <footer class="fctrl">
        <button class="btn ghost" data-a="prev" ${S.i === 0 ? 'disabled' : ''} title="Exercice précédent (←)">◀</button>
        <button class="btn go" data-a="primary">${allShown ? (last ? 'Terminer' : 'Exercice suivant →') : `Correction : étape ${S.shown + 1} / ${n}`} <kbd>Espace</kbd></button>
        <button class="btn ghost" data-a="corr" aria-pressed="${allShown}" title="Toute la correction (C)">${allShown ? 'Masquer la correction' : '✔ Toute la correction'}</button>
        <button class="btn ghost" data-a="next" ${last ? 'disabled' : ''} title="Exercice suivant (→)">▶</button>
        <button class="btn ghost" data-a="fs" title="Plein écran (F)">⛶</button>
        <button class="btn ghost" data-a="quit" title="Quitter (Échap)">✕ Quitter</button>
      </footer></div>`;
    $$('.fctrl [data-a]').forEach((b) => b.addEventListener('click', () => act(b.dataset.a)));
    globalThis.__profPlay = { S, list, act, draw };
    fit(); requestAnimationFrame(() => setTimeout(fit, 60));
  }
  // Petit écran : si rien ne tient à 16 px, la zone de l'exercice défile (le texte ne descend jamais sous 16 px).
  function fit() { const b = $('#pbox'); if (!b) return; b.style.overflowY = 'hidden'; if (!fitCard(b)) b.style.overflowY = 'auto'; }
  function act(a) {
    const n = correctionEtapes(P(list[S.i]), { enonce: false }).length;
    if (a === 'primary') { if (S.shown < n) S.shown++; else if (S.i < list.length - 1) return go(S.i + 1); else return quit(); }
    else if (a === 'corr') S.shown = S.shown >= n ? 0 : n;
    else if (a === 'next') return go(S.i + 1);
    else if (a === 'prev') return go(S.i - 1);
    else if (a === 'fs') { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {}); return; }
    else if (a === 'quit') return quit();
    draw();
  }
  function go(i) { if (i < 0 || i >= list.length) return; S.i = i; S.shown = 0; draw(); }
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (k === ' ' || k === 'Enter') { if (k === 'Enter' && e.target.closest?.('button')) return; e.preventDefault(); act('primary'); }
    else if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); act('next'); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); act('prev'); }
    else if (k === 'c' || k === 'C') act('corr');
    else if (k === 'f' || k === 'F') act('fs');
    else if (k === 'Escape' && !document.fullscreenElement) quit();
  }
  let t = 0; const refit = () => { clearTimeout(t); t = setTimeout(fit, 80); };
  function cleanup() { document.removeEventListener('keydown', key); window.removeEventListener('resize', refit); document.body.classList.remove('tni-play'); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  function quit() { cleanup(); homeView(ctx); }
  document.addEventListener('keydown', key);
  window.addEventListener('resize', refit);
  ctx.mount({ destroy: cleanup });
  document.body.classList.add('tni-play');
  document.title = 'Exercices du manuel · Résolution de problèmes CM2';
  draw();
}

// ───────────────────────── PDF prêt à imprimer (sans correction) ─────────────────────────
// L'aperçu publié sur claude.ai s'affiche dans un cadre protégé qui interdit l'impression : on le signale.
const framed = () => { try { return !!globalThis.__PROF && window.top !== window; } catch { return true; } };
const BLOCKED = '<b>L’impression est bloquée dans l’aperçu de claude.ai</b> (protection de l’aperçu). Sur votre site, ce bouton ouvre la fenêtre d’impression. Pour essayer avant de publier : dans le terminal de VS Code, <code>npm start</code>, puis ouvrez l’adresse affichée suivie de <code>#prof</code>.';
const PAGE_PX = 257 * 96 / 25.4; // hauteur utile d'une page A4 portrait, en pixels CSS

export function printView(ctx, list, cfg, save) {
  const today = new Date().toLocaleDateString('fr-FR');
  const head = () => `<header class="xtop"><span class="logo" aria-hidden="true"></span><div><b>Résolution de problèmes CM2</b><span>Exercices du manuel</span></div><div class="xname">Prénom : ____________________ &nbsp; Date : ____________</div></header>`;
  // Zones de travail de l'élève : je code (sur l'énoncé), je fais le schéma, je calcule, je réponds.
  const zones = () => `<div class="xzones" aria-hidden="true"><div class="xz"><span>Mon schéma</span></div><div class="xz"><span>Mes calculs</span></div></div><div class="xlines">${'<div class="xline"></div>'.repeat(2)}</div>`;
  const exHtml = (ex) => `<article class="xex" data-n="${ex.n}">
      <header class="xh"><span class="xn">${ex.n}</span><span class="xsf">${esc(chap(ex).titre)}</span></header>
      <p class="xcons">${typo(esc(consigne(ex)))}</p>
      <p class="xtexte">${plain(ex.enonce)}</p>${ex.docs ? `<div class="xdocs">${docHtml(ex.docs)}</div>` : ''}
      ${cfg.lines ? zones() : ''}
    </article>`;
  const body = `<section class="xsheet">${head()}${list.map(exHtml).join('')}</section>`;
  ctx.setView(`<div class="no-print pbar">
      <h1>Aperçu avant impression</h1>
      <p class="lead">${list.length} exercice${list.length > 1 ? 's' : ''} : ${list.map((e) => e.n).join(', ')}. <b>Sans correction.</b></p>
      <div class="field"><span class="lab">Mise en page</span><div class="chips">
        <button type="button" class="chip" data-g="layout" data-v="suite">Fiche A4 portrait : à la suite (sans couper un exercice)</button>
        <button type="button" class="chip" data-g="layout" data-v="page">Fiche A4 portrait : un exercice par page</button></div></div>
      <label class="switch"><input type="checkbox" id="xlines" ${cfg.lines ? 'checked' : ''}> Cadres « Mon schéma », « Mes calculs » et lignes pour la phrase réponse</label>
      <p class="vnote">La banque d’exercices (A4 paysage, correction au verso en cursive sur Seyès) arrive à l’étape suivante.</p>
      <div class="actions"><button class="btn big" id="xprint">🖨 Imprimer / Enregistrer en PDF</button><button class="btn ghost" id="xback">← Retour</button></div>
      <p class="vnote">Dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » comme imprimante pour obtenir le fichier.</p>
      <p class="xmsg" id="xmsg" role="alert"${framed() ? '' : ' hidden'}>${framed() ? BLOCKED : ''}</p>
    </div>
    <div class="xpaper ${cfg.layout === 'page' ? 'perpage' : ''}" id="xpaper">${body}<p class="xfoot">Résolution de problèmes CM2 · ${today}</p></div>`, { title: 'Impression' });
  ctx.mount(null);
  document.body.classList.add('printing');
  let ps = document.getElementById('xpagesize');
  if (!ps) { ps = document.createElement('style'); ps.id = 'xpagesize'; document.head.append(ps); }
  ps.textContent = '@page { size: A4 portrait; margin: 10mm 10mm 12mm; }';
  const re = () => printView(ctx, list, cfg, save);
  $$('[data-g="layout"]').forEach((b) => { b.setAttribute('aria-pressed', String(cfg.layout === b.dataset.v)); b.addEventListener('click', () => { cfg.layout = b.dataset.v; save(); re(); }); });
  $('#xlines').addEventListener('change', (e) => { cfg.lines = e.target.checked; save(); re(); });
  const paper = $('#xpaper');
  // Logo en image (et non en fond CSS) : il s'imprime aussi quand le navigateur n'imprime pas les fonds.
  paper.querySelectorAll('.logo').forEach((el) => {
    const m = getComputedStyle(el).backgroundImage.match(/url\(["']?(.*?)["']?\)$/);
    if (m) el.outerHTML = `<img class="logo-img" src="${m[1]}" alt="" width="54" height="40" style="width:54px;height:40px;max-width:54px;max-height:40px;object-fit:contain">`;
  });
  requestAnimationFrame(() => { $$('.xex').forEach((x) => x.classList.toggle('xlong', x.scrollHeight > PAGE_PX)); });
  $('#xprint').addEventListener('click', () => {
    let fired = false;
    const on = () => { fired = true; };
    window.addEventListener('beforeprint', on, { once: true });
    try { window.print(); } catch { /* refusé */ }
    setTimeout(() => {
      window.removeEventListener('beforeprint', on);
      if (!fired) { const m = $('#xmsg'); if (m) { m.hidden = false; m.innerHTML = BLOCKED; } }
    }, 700);
  });
  const leave = () => { document.body.classList.remove('printing'); ps.textContent = ''; };
  $('#xback').addEventListener('click', () => { leave(); homeView(ctx); });
  ctx.mount({ destroy: leave });
}
