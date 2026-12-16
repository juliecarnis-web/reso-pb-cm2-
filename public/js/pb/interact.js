// Résoudre un problème pas à pas, de façon interactive (S'entraîner ; En classe à l'étape 3) :
//   schema   : je choisis le schéma qui convient ;
//   cases    : je complète le schéma (chaque case : une donnée de l'énoncé, ou « ? » pour l'inconnue) ;
//   utiles   : je repère les informations utiles du document (gestion de données) ;
//   compter  : j'observe et je compte (probabilités) ;
//   expression / remplacer : je choisis l'expression algébrique, je remplace les lettres (problèmes algébriques) ;
//   calcul   : j'écris chaque calcul (nombre, opération, nombre = résultat) ;
//   phrase   : je complète la phrase réponse ; choix : je choisis la réponse ; tableau : je complète le tableau.
// Chaque étape : 2 essais (1 seul quand il n'y a que 2 ou 3 propositions), puis la correction de l'étape s'affiche.
// Mode « réponse seule » : seulement la dernière étape. Le résultat compte la réponse finale (du 1er coup ou au 2e essai).
import { md, esc, plain, typo, lireNombre, N } from './texte.js';
import { schemaSvg, blankSchema, slotsOf } from './schema.js';
import { docHtml, COULEURS } from './graph.js';
import { phraseForm, verifier, correctionHtml, calcLine, calcsHtml, phraseRep, tableauHtml, choixRep } from './probleme.js';
import { eq, fmt } from '../pose/num.js';
import { ouvrirLoupe, boutonLoupe } from './loupe.js';

export const NOM_SCHEMA = { pt: 'Partie-tout', cmp: 'Comparaison', tr: 'Transformation', pa: 'Partage / groupement', pro: 'Tableau de proportionnalité' };
export const AIDE_SCHEMA = { pt: 'Partie-tout : on connaît un tout et ses parties.', cmp: 'Comparaison : on compare deux quantités, on parle d’écart, « de plus », « de moins ».', tr: 'Transformation : une quantité change, elle augmente ou elle diminue.', pa: 'Partage ou groupement : on fait des parts égales ou des groupes.', pro: 'Proportionnalité : deux grandeurs liées par un même coefficient.' };
export const MODELES = {
  pt: { t: 'pt', tout: { txt: '' }, parts: [{ label: 'partie', txt: '', val: 3 }, { label: 'partie', txt: '', val: 2 }] },
  cmp: { t: 'cmp', a: { label: 'Grandeur 1', val: 10, txt: '' }, b: { label: 'Grandeur 2', val: 7, txt: '' }, ecart: { txt: '' } },
  tr: { t: 'tr', etats: [{ txt: '' }, { txt: '' }], transfos: [{ txt: '+ ou −' }] },
  pa: { t: 'pa', total: { txt: '' }, n: 7, part: { txt: '' } },
  pro: { t: 'pro', rows: ['Grandeur A', 'Grandeur B'], cols: [[{ txt: '' }, { txt: '' }], [{ txt: '' }, { txt: '' }]], fleches: [{ de: 0, a: 1, txt: '× ?' }] },
};
const OPS = [['add', '+'], ['sub', '−'], ['mul', '×'], ['div', '÷']];
const TITRES = { schema: 'Je choisis mon schéma', cases: 'Je complète mon schéma', utiles: 'Je repère les informations utiles', compter: 'J’observe et je compte', expression: 'Je choisis l’expression algébrique', remplacer: 'Je remplace les lettres par leur valeur', calcul: 'Je calcule', phrase: 'Je réponds par une phrase', choix: 'Je réponds', tableau: 'Je complète le tableau' };

/** Série de schémas « vierges » pour la loupe (nom + schéma, sans la description qui donnerait la réponse). */
export const loupeSchemas = (types) => types.map((t) => ({ titre: NOM_SCHEMA[t], html: schemaSvg(MODELES[t]) }));

/** Étapes effectivement jouées selon le mode. */
export function etapesDe(P, mode) {
  const E = P.etapes || ['schema', 'cases', 'calcul', 'phrase'];
  if (mode === 'reponse') return [E[E.length - 1]];
  return E;
}
/** Les étapes « calcul » sans calcul (lecture d'un document) sont retirées. */
const utilesEtapes = (P, mode) => etapesDe(P, mode).filter((e) => e !== 'calcul' || P.calculs.length);

/**
 * Monte un problème dans host. opts : { mode: 'complet'|'reponse', onDone(res), big (TNI) }.
 * res : { ok (réponse finale juste du 1er coup), apres (juste au 2e essai), erreurs: [étapes ratées] }.
 */
export function mountProbleme(host, P, { mode = 'complet', onDone = () => {}, compact = false, focus = true } = {}) {
  const E = utilesEtapes(P, mode);
  const S = { i: 0, essais: 0, erreurs: [], fini: false, res: null };
  const docs = P.docs ? docHtml(P.docs) : '';
  host.innerHTML = `<div class="pbx${compact ? ' compact' : ''}">
    <div class="enonce-box"><p class="enonce" id="en">${plain(P.enonce)}</p></div>${docs}
    <ol class="ipath" aria-label="Étapes">${E.map((e, k) => `<li data-k="${k}">${esc(TITRES[e])}</li>`).join('')}</ol>
    <div class="istep" id="istep" aria-live="polite"></div><div id="iend"></div></div>`;
  const $ = (s) => host.querySelector(s);
  const step = () => E[S.i];
  const last = () => S.i === E.length - 1;
  const fb = (cls, html) => { $('#ifb').innerHTML = `<div class="fb ${cls}">${html}</div>`; };
  const maxEssais = (e) => (['choix', 'expression', 'schema'].includes(e) && (e !== 'schema') && (P.choix?.options.length || 3) <= 3 ? 1 : 2);

  function path() { host.querySelectorAll('.ipath li').forEach((li, k) => { li.className = k < S.i ? 'done' : k === S.i ? 'on' : ''; }); }
  function render() {
    path(); S.essais = 0;
    const e = step(), body = BODY[e]();
    $('#istep').innerHTML = `<h3 class="ititre">${esc(TITRES[e])}</h3>${body}<div class="ex-actions"><button class="btn" id="iok" type="button">Valider</button><button class="btn ghost" id="ihint" type="button">💡 Indice</button><span class="essais" id="iess"></span></div><div id="ihb" hidden><p class="bubble">${md(P.indice || '')}</p></div><div id="ifb"></div>`;
    WIRE[e]?.();
    $('#iok').addEventListener('click', valider);
    $('#ihint').addEventListener('click', () => { $('#ihb').hidden = false; });
    if (focus) host.querySelector('#istep input, #istep select, #istep button.opt')?.focus({ preventScroll: true });
    $('#iess').textContent = maxEssais(e) > 1 ? 'Essai 1 sur 2' : '';
  }
  function valider() {
    if (S.fini) return;
    const e = step(), R = CHECK[e]();
    if (R.vide) { fb('ko', esc(R.msg)); return; }
    // gestion de données, probabilités, algèbre : après cette étape, l'élève voit le schéma complété
    if (['utiles', 'compter', 'remplacer'].includes(e) && P.schema) { const sv = `<p class="vnote">Mon schéma :</p><div class="schema-wrap">${schemaSvg(P.schema, { anim: true })}</div>`; R.apres = (R.apres || '') + sv; R.corr = (R.corr || '') + sv; }
    S.essais++;
    if (R.ok) {
      if (last()) return finir(S.essais === 1 ? 'ok' : 'apres', R.msg);
      fb('ok', `<b>${esc(R.msg || 'C’est juste !')}</b>${R.apres || ''}`);
      suivant();
    } else if (S.essais < maxEssais(e)) {
      $('#ihb').hidden = false;
      fb('ko', `${esc(R.msg || 'Ce n’est pas encore juste.')} Lis l’indice et essaie encore.`);
      $('#iess').textContent = 'Essai 2 sur 2';
    } else {
      S.erreurs.push(e);
      if (last()) return finir('ko', R.msg);
      fb('ko', `${esc(R.msg || 'Ce n’est pas juste.')} Voici la correction de cette étape :${R.corr || ''}`);
      suivant();
    }
  }
  function suivant() {
    $('#iok').disabled = true; $('#ihint').disabled = true; $('#iess').textContent = '';
    const b = document.createElement('div'); b.className = 'actions';
    b.innerHTML = '<span class="spacer"></span><button class="btn" id="inext" type="button">Étape suivante →</button>';
    $('#istep').append(b);
    $('#inext').addEventListener('click', () => { S.i++; render(); });
    if (focus) $('#inext').focus({ preventScroll: true });
  }
  function finir(etat, msg) {
    S.fini = true; path();
    host.querySelectorAll('.ipath li').forEach((li) => { li.className = 'done'; });
    $('#iok').disabled = true; $('#ihint').disabled = true; $('#iess').textContent = '';
    const okTxt = etat === 'ok' ? `<b>Bravo, c’est juste !</b>` : etat === 'apres' ? '<b>C’est juste maintenant !</b>' : `<b>${esc(msg || 'Ce n’est pas la bonne réponse.')}</b> Voici la correction.`;
    fb(etat === 'ko' ? 'ko' : 'ok', okTxt);
    $('#iend').innerHTML = etat === 'ko' ? `<div class="sol-wrap">${correctionHtml(P)}</div>` : `<details class="sol-wrap"><summary>Voir la correction complète</summary>${correctionHtml(P)}</details>`;
    S.res = { ok: etat === 'ok', apres: etat === 'apres', erreurs: S.erreurs };
    onDone(S.res);
  }
  /** Arrêt imposé (fin du chrono) : la réponse compte comme fausse. */
  function stop(msg = 'Le temps est écoulé.') { if (!S.fini) { S.erreurs.push(step()); finir('ko', msg); } }

  // ───── Contenu de chaque étape ─────
  const opts = (() => {
    if (!P.schema || P.schema.t === 'gd') return [];
    const att = slotsOf(P.schema).map((s) => s.attendu).filter((x) => x !== '?');
    return [...new Set([...att, ...(P.donnees || []).filter((d) => /\d/.test(d)), '?'])];
  })();
  const BODY = {
    schema: () => `<p>Quel schéma convient à ce problème ? <small class="vnote">🔍 pour agrandir un schéma.</small></p><div class="schoices">${typesProposes().map((t, i) => `<div class="sowrap"><button type="button" class="opt sopt" data-t="${t}" aria-pressed="false"><span class="sthumb" aria-hidden="true">${schemaSvg(MODELES[t])}</span><b>${NOM_SCHEMA[t]}</b></button>${boutonLoupe(i, NOM_SCHEMA[t])}</div>`).join('')}</div>`,
    cases: () => {
      const L = slotsOf(P.schema);
      return `<p>Pour chaque case, choisis la donnée qui convient, ou « ? » pour ce que je cherche.</p><div class="schema-wrap" id="bs">${schemaSvg(blankSchema(P.schema))}</div>
        <div class="slots">${L.map((s) => `<label class="slot"><b class="slet">${s.lettre}</b> <span>${esc(s.nom)}</span><select data-l="${s.lettre}"><option value="">choisir…</option>${opts.map((o) => `<option value="${esc(o)}">${esc(o)}</option>`).join('')}</select></label>`).join('')}</div>`;
    },
    utiles: () => `<p>Clique sur les informations utiles pour répondre à la question (plusieurs réponses).</p><div class="chips infos">${P.infosChoix.map((x, k) => `<button type="button" class="chip opt" data-k="${k}" aria-pressed="false">${typo(esc(x.txt))}</button>`).join('')}</div>`,
    compter: () => `<p>Compte les ${esc(P.objet || 'billes')} de chaque couleur.</p><div class="slots">${P.comptes.map((x, k) => `<label class="slot"><span class="pastille" style="background:${COULEURS[x.c].c}"></span><span>${x.sac ? `Sac ${x.sac} : ` : ''}${esc(P.objet || 'billes')} ${P.genre === 'm' || P.objet === 'secteurs' ? COULEURS[x.c].mpl : COULEURS[x.c].pl}</span><input data-k="${k}" inputmode="numeric" size="3" autocomplete="off"></label>`).join('')}</div>`,
    expression: () => `<p>${esc(P.choix.q)}</p><div class="choices">${P.choix.options.map((o, k) => `<button type="button" class="choice opt" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`,
    choix: () => `<p>${md(P.choix.q)}</p><div class="choices">${P.choix.options.map((o, k) => `<button type="button" class="choice opt" data-k="${k}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>`,
    remplacer: () => `<p>L’expression est <b>${esc(P.expression)}</b>. Remplace chaque lettre par sa valeur.</p><div class="slots">${P.lettres.map((x) => `<label class="slot"><b class="slet">${x.l}</b> = <input data-l="${x.l}" inputmode="decimal" size="6" autocomplete="off"></label>`).join('')}</div>`,
    calcul: () => `<p>Écris ${P.calculs.length > 1 ? `tes ${P.calculs.length} calculs, dans l’ordre` : 'ton calcul'}.</p><div class="clines">${P.calculs.map((c, k) => {
      const reste = c[0] === 'div' && calcLine(c).reste;
      return `<div class="cline" data-k="${k}"><span class="cnum">${k + 1}</span><input class="ca" inputmode="decimal" size="7" aria-label="premier nombre"><select class="cop" aria-label="opération"><option value=""> ? </option>${OPS.map(([v, s]) => `<option value="${v}">${s}</option>`).join('')}</select><input class="cb" inputmode="decimal" size="7" aria-label="second nombre"> = <input class="cr" inputmode="decimal" size="8" aria-label="résultat">${reste ? ' reste <input class="crr" inputmode="numeric" size="3" aria-label="reste">' : ''}<span class="cmark" aria-hidden="true"></span></div>`;
    }).join('')}</div>`,
    phrase: () => phraseForm(P, 'irep'),
    tableau: () => `<p>Lis le diagramme et complète le tableau.</p><div class="ptable-wrap"><table class="table tcomp"><thead><tr>${P.tableau.cases.map((c) => `<th>${esc(c.nom)}</th>`).join('')}<th>Total</th></tr></thead><tbody><tr>${P.tableau.cases.map((c, k) => `<td><input data-k="${k}" inputmode="numeric" size="4" aria-label="${esc(c.nom)}"></td>`).join('')}<td><input data-k="tot" inputmode="numeric" size="5" aria-label="Total"></td></tr></tbody></table></div>`,
  };
  const press = (sel, multi) => host.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => {
    if (!multi) host.querySelectorAll(sel).forEach((x) => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' && multi ? 'false' : 'true');
  }));
  const typesProposes = () => Object.keys(NOM_SCHEMA).filter((t) => (P.ch === 3 ? true : t !== 'pro'));
  const WIRE = {
    schema: () => { press('.sopt', false); host.querySelectorAll('[data-loupe]').forEach((b) => b.addEventListener('click', () => ouvrirLoupe(loupeSchemas(typesProposes()), Number(b.dataset.loupe)))); }, utiles: () => press('.infos .opt', true), choix: () => press('.choice', false), expression: () => press('.choice', false),
    cases: () => host.querySelectorAll('.slots select').forEach((s) => s.addEventListener('change', () => {
      const v = {}; host.querySelectorAll('.slots select').forEach((x) => { if (x.value) v[x.dataset.l] = x.value; });
      $('#bs').innerHTML = schemaSvg(blankSchema(P.schema, v));
    })),
    phrase: () => { $('#irep')?.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); valider(); } }); },
  };
  const pressed = (sel) => [...host.querySelectorAll(sel)].filter((b) => b.getAttribute('aria-pressed') === 'true');

  // ───── Vérification de chaque étape ─────
  const CHECK = {
    schema: () => {
      const b = pressed('.sopt')[0];
      if (!b) return { vide: true, msg: 'Clique sur un schéma.' };
      const ok = b.dataset.t === P.schema.t;
      return { ok, msg: ok ? `Oui : ${AIDE_SCHEMA[P.schema.t]}` : `Ce n’est pas un problème de ce type. ${AIDE_SCHEMA[b.dataset.t]}`, corr: `<p><b>${NOM_SCHEMA[P.schema.t]}</b> : ${esc(AIDE_SCHEMA[P.schema.t])}</p>` };
    },
    cases: () => {
      const L = slotsOf(P.schema), sel = [...host.querySelectorAll('.slots select')];
      if (sel.some((s) => !s.value)) return { vide: true, msg: 'Complète toutes les cases.' };
      let bad = 0;
      sel.forEach((s, k) => { const ok = s.value === L[k].attendu; s.closest('.slot').classList.toggle('bad', !ok); s.closest('.slot').classList.toggle('good', ok); if (!ok) bad++; });
      const full = `<div class="schema-wrap">${schemaSvg(P.schema, { anim: true })}</div>`;
      return { ok: !bad, msg: bad ? `${bad} case${bad > 1 ? 's' : ''} ne convien${bad > 1 ? 'nent' : 't'} pas (en rouge).` : 'Ton schéma est juste ! Voici le schéma, l’inconnue est hachurée.', apres: bad ? '' : full, corr: full };
    },
    utiles: () => {
      const sel = pressed('.infos .opt').map((b) => Number(b.dataset.k));
      if (!sel.length) return { vide: true, msg: 'Clique sur au moins une information.' };
      host.querySelectorAll('.infos .opt').forEach((b) => { const k = Number(b.dataset.k), u = P.infosChoix[k].utile; b.classList.toggle('good', u && sel.includes(k)); b.classList.toggle('bad', !u && sel.includes(k)); });
      const ok = P.infosChoix.every((x, k) => x.utile === sel.includes(k));
      const corr = `<ul>${P.infosChoix.filter((x) => x.utile).map((x) => `<li>${typo(esc(x.txt))}</li>`).join('')}</ul>`;
      return { ok, msg: ok ? 'Oui, ce sont les informations utiles.' : P.infosChoix.some((x, k) => !x.utile && sel.includes(k)) ? 'Tu as choisi une information inutile (en rouge).' : 'Il manque une information utile.', corr };
    },
    compter: () => {
      const ins = [...host.querySelectorAll('.slots input')];
      if (ins.some((x) => !x.value.trim())) return { vide: true, msg: 'Complète toutes les cases.' };
      let bad = 0; ins.forEach((x, k) => { const ok = Number(x.value) === P.comptes[k].n; x.closest('.slot').classList.toggle('bad', !ok); x.closest('.slot').classList.toggle('good', ok); if (!ok) bad++; });
      return { ok: !bad, msg: bad ? (P.objet === 'secteurs' ? 'Recompte les secteurs de chaque couleur.' : 'Recompte : sur le dessin, chaque objet porte la première lettre de sa couleur.') : 'Bien compté !', corr: `<p>${P.comptes.map((x) => `${x.sac ? `Sac ${x.sac} : ` : ''}${x.n} ${P.genre === 'm' || P.objet === 'secteurs' ? COULEURS[x.c].mpl : COULEURS[x.c].pl}`).join(' ; ')}.</p>` };
    },
    expression: () => checkChoix(), choix: () => checkChoix(),
    remplacer: () => {
      const ins = [...host.querySelectorAll('.slots input')];
      if (ins.some((x) => !x.value.trim())) return { vide: true, msg: 'Complète toutes les cases.' };
      let bad = 0; ins.forEach((x, k) => { const v = lireNombre(x.value), ok = !!v && eq(v, N(P.lettres[k].v)); x.closest('.slot').classList.toggle('bad', !ok); x.closest('.slot').classList.toggle('good', ok); if (!ok) bad++; });
      return { ok: !bad, msg: bad ? 'Relis l’énoncé : que représente chaque lettre ?' : 'Bien remplacé !', corr: `<p>${P.lettres.map((x) => `${x.l} = ${x.v}`).join(' ; ')}</p>` };
    },
    calcul: () => {
      const rows = [...host.querySelectorAll('.cline')];
      if (rows.some((r) => [...r.querySelectorAll('input, select')].some((x) => !x.value.trim()))) return { vide: true, msg: 'Complète tous les calculs.' };
      let bad = 0, inter = 0;
      rows.forEach((row, k) => {
        const c = P.calculs[k], L = calcLine(c), a = lireNombre(row.querySelector('.ca').value), b = lireNombre(row.querySelector('.cb').value), r = lireNombre(row.querySelector('.cr').value), op = row.querySelector('.cop').value;
        const A = N(c[1]), B = N(c[2]), opOk = op === c[0] || (op === 'div' && c[0] === 'divd');
        const comm = ['add', 'mul'].includes(c[0]);
        const nbOk = a && b && ((eq(a, A) && eq(b, B)) || (comm && eq(a, B) && eq(b, A)));
        const rOk = r && eq(r, L.val) && (!L.reste || Number(row.querySelector('.crr')?.value) === Number(L.reste));
        const ok = opOk && nbOk && rOk;
        if (!ok) { bad++; if (opOk && nbOk) inter++; }
        row.classList.toggle('bad', !ok); row.classList.toggle('good', ok);
        row.querySelector('.cmark').textContent = ok ? '✓' : '✗';
      });
      return { ok: !bad, msg: bad ? (inter === bad ? 'Ton opération est la bonne, mais le résultat est faux : pose le calcul.' : 'Vérifie les nombres et l’opération (en rouge).') : 'Tes calculs sont justes !', corr: calcsHtml(P, { cw: 30 }) };
    },
    phrase: () => {
      const R = verifier(P, $('#irep').value, $('#irep-u')?.value || null);
      if (['vide', 'illisible'].includes(R.code) || (R.code === 'unite' && P.unites && !$('#irep-u')?.value)) return { vide: true, msg: R.msg };
      return { ok: R.ok, msg: R.msg, corr: `<p class="phrase-rep">${phraseRep(P)}</p>` };
    },
    tableau: () => {
      const ins = [...host.querySelectorAll('.tcomp input')];
      if (ins.some((x) => !x.value.trim())) return { vide: true, msg: 'Complète toutes les cases du tableau.' };
      let bad = 0; ins.forEach((x) => { const k = x.dataset.k, want = k === 'tot' ? P.tableau.total : Number(P.tableau.cases[k].rep), ok = Number(x.value.replace(/\s/g, '')) === want; x.classList.toggle('bad', !ok); x.classList.toggle('good', ok); if (!ok) bad++; });
      return { ok: !bad, msg: bad ? 'Une case n’est pas juste (en rouge) : relis la hauteur de la barre avec les graduations.' : 'Ton tableau est juste !', corr: tableauHtml(P.tableau) };
    },
  };
  function checkChoix() {
    const b = pressed('.choice')[0];
    if (!b) return { vide: true, msg: 'Clique sur une réponse.' };
    const ok = Number(b.dataset.k) === P.choix.bonne;
    host.querySelectorAll('.choice').forEach((x) => { x.classList.toggle('good', Number(x.dataset.k) === P.choix.bonne && ok); x.classList.toggle('bad', x === b && !ok); });
    return { ok, msg: ok ? 'C’est juste !' : 'Ce n’est pas la bonne réponse.', corr: `<p class="phrase-rep">${md(choixRep(P))}</p>` };
  }
  render();
  return { stop, get res() { return S.res; } };
}
