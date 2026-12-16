// Un problème (exemple guidé, « À toi de jouer », plus tard exercices générés) : calculs recalculés par le code,
// correction en 4 étapes (je comprends et je code / je modélise / je calcule et je vérifie / je réponds),
// phrase réponse à compléter, vérification de la réponse (écritures équivalentes acceptées).
import { md, esc, typo, poseHtml, calc, SIGN, lireNombre, memeGrandeur, familleOf, N, imgSrc } from './texte.js';
import { fmt, isInt, scaleTo, norm } from '../pose/num.js';
import { schemaSvg, schemaSteps, inconnueDe } from './schema.js';
import { DESSIN } from '../content/lecons.js';

export const ETAPES = ['Je comprends et je code', 'Je modélise', 'Je calcule et je vérifie', 'Je réponds'];

/** Résultat et ligne de calcul « 860 − 423 = 437 » (division : « 23 ÷ 4 = 5 reste 3 »). */
export function calcLine([op, a, b, ...autres]) {
  const r = calc(op, a, b, ...autres);
  if (autres.length) return { txt: `${[a, b, ...autres].map((x) => fmt(N(x))).join(' + ')} = ${fmt(r)}`, val: r, reste: 0n };
  const A = fmt(N(a)), B = fmt(N(b));
  if (op === 'div' && r.q) return { txt: `${A} ÷ ${B} = ${fmt(r.q)}${r.r ? ` reste ${r.r}` : ''}`, val: r.q, reste: r.r };
  return { txt: `${A} ${SIGN[op]} ${B} = ${fmt(r)}`, val: r, reste: 0n };
}
/** Résultat final du problème (dernier calcul) : doit être égal à P.rep (contrôlé par les tests). */
export const resultat = (P) => {
  if (!P.calculs.length) return N(P.rep);
  const L = calcLine(P.calculs[P.calculs.length - 1]);
  return P.repReste ? { m: BigInt(L.reste), s: 0 } : L.val;
};
/** Résultats intermédiaires (pour reconnaître « la question intermédiaire prise pour la réponse finale »). */
export const intermediaires = (P) => (P.repReste ? P.calculs.map((c) => calcLine(c).val) : P.calculs.slice(0, -1).map((c) => calcLine(c).val));

/** L'unité est-elle une unité de mesure (choisie ou écrite après la case) ou un nom déjà écrit dans la phrase ? */
export const uniteMesure = (P) => !!familleOf(P.u);
const uLabel = (u) => ({ '€': '€', centimes: 'centimes' }[u] || u);

/** Phrase réponse complète (correction). */
export function phraseRep(P) {
  const x = N(P.rep), money = P.u === '€' && !isInt(x);
  const v = `${money ? fmt(scaleTo(norm(x), 2), { keep: true }) : fmt(x)}${uniteMesure(P) ? ` ${uLabel(P.u)}` : ''}`;
  return typo(P.phrase.replace('{}', v));
}
/** Phrase à compléter (élève) : une case pour le nombre, l'unité imposée ou au choix. */
export function phraseForm(P, idp = 'rep') {
  const [a, b] = P.phrase.split('{}');
  let u = '';
  if (P.unites) u = ` <select id="${idp}-u" class="unit-sel" aria-label="Unité"><option value="">unité…</option>${P.unites.map((x) => `<option value="${esc(x)}">${esc(uLabel(x))}</option>`).join('')}</select>`;
  else if (uniteMesure(P)) u = ` <span class="unit-fix">${esc(uLabel(P.u))}</span>`;
  return `<p class="phrase">${typo(esc(a))}<input id="${idp}" class="blank-in" inputmode="decimal" autocomplete="off" aria-label="Réponse" size="7">${u}${typo(esc(b))}</p>`;
}
/**
 * Vérifie la réponse. Renvoie { ok, code, msg } ; code : 'ok' | 'vide' | 'illisible' | 'unite' | 'inter' | 'faux'.
 * Écritures équivalentes acceptées : 3,5 = 3,50 ; 2 957 m = 2,957 km (si l'élève choisit l'unité).
 */
export function verifier(P, saisie, unite = null) {
  if (!String(saisie).trim()) return { ok: false, code: 'vide', msg: 'Écris ta réponse dans la case.' };
  const v = lireNombre(saisie);
  if (!v) return { ok: false, code: 'illisible', msg: 'Écris seulement un nombre dans la case (par exemple 1 127 ou 3,5).' };
  const att = N(P.rep);
  const u = P.unites ? unite : P.u;
  if (P.unites && !u) return { ok: false, code: 'unite', msg: 'Choisis l’unité.' };
  if (memeGrandeur(v, u, att, P.u)) return { ok: true, code: 'ok', msg: 'Bravo, c’est juste !' };
  if (P.unites && memeGrandeur(v, P.u, att, P.u)) return { ok: false, code: 'unite', msg: 'Le nombre est juste, mais vérifie l’unité.' };
  if (intermediaires(P).some((x) => memeGrandeur(v, u, x, P.u))) return { ok: false, code: 'inter', msg: 'C’est le résultat d’une étape intermédiaire : relis la question. Que cherches-tu ?' };
  return { ok: false, code: 'faux', msg: 'Ce n’est pas encore la bonne réponse.' };
}

const lines = (arr = []) => arr.filter(Boolean).map((t) => `<p>${md(t)}</p>`).join('');
export const calcsHtml = (P, { cw = 34 } = {}) => `<div class="calcs">${P.calculs.map((c) => {
  const L = calcLine(c);
  return `<div class="calc1"><p class="calc-l">${typo(esc(L.txt))}</p>${poseHtml(c[0], c[1], c[2], { cw, autres: c.slice(3) })}</div>`;
}).join('')}</div>`;
const titres = (P) => P.titres || ETAPES;
const schemaAt = (P) => P.schemaAt ?? 1;

/** Tableau complété (gestion de données : « compléter le tableau »). */
export const tableauHtml = (T) => `<table class="table tcomp"><thead><tr>${T.cases.map((c) => `<th>${esc(c.nom)}</th>`).join('')}<th>Total</th></tr></thead><tbody><tr>${T.cases.map((c) => `<td>${esc(c.rep)}</td>`).join('')}<td><b>${T.total}</b></td></tr></tbody></table>`;
/** Bonne réponse d'un choix. */
export const choixRep = (P) => P.choix.options[P.choix.bonne];

/** Le schéma (ou les schémas côte à côte : un par situation). */
export const schemasHtml = (P, anim = false) => (P.schemas ? `<div class="schemas-row ${P.schemas.every((S) => S.ligne) ? 'pile' : `n${P.schemas.length}`}">${P.schemas.map((S, k) => `<div class="schema-wrap"><p class="slab">${'abc'[k]}.</p>${schemaSvg(S, { anim })}</div>`).join('')}</div>` : `<div class="schema-wrap">${schemaSvg(P.schema, { anim })}</div>`);

/** Les 4 étapes de la correction : [{ titre, html }]. enonce = false : sans l'énoncé codé (TNI de l'espace enseignant). */
export function correctionEtapes(P, { anim = true, cw = 32, enonce = true } = {}) {
  const codé = enonce ? `<p class="enonce coded">${md(P.enonce)}</p>` : '';
  if (P.corr) {
    return P.corr.map(([titre, L], k) => {
      let h = (k === 0 ? codé : '') + L.map((t) => (t === '§CALC§' ? calcsHtml(P, { cw }) : t === '§PHRASE§' ? `<p class="phrase-rep">${phraseRep(P)}</p>` : t === '§SCHEMA§' ? schemasHtml(P, anim) : `<p>${md(t)}</p>`)).join('');
      if (k === P.corr.length - 1 && P.choix && !P.phrase) h += `<p class="phrase-rep">${md(choixRep(P))}</p>`;
      return { titre, html: h };
    });
  }
  const T = titres(P), d = P.dire || [];
  return [0, 1, 2, 3].map((k) => {
    let h = lines(d[k]);
    if (k === 0) h = `${codé}${h}`;
    if (k === schemaAt(P)) h += `<div class="schema-wrap">${schemaSvg(P.schema, { anim })}</div>`;
    if (k === 2) h = lines((d[2] || []).slice(0, 1)) + (P.calculs.length ? calcsHtml(P, { cw }) : '') + lines((d[2] || []).slice(1));
    if (k === 3) h += P.tableau ? tableauHtml(P.tableau) : `<p class="phrase-rep">${phraseRep(P)}</p>`;
    return { titre: T[k], html: h };
  });
}
/** Correction complète en 4 étapes (Apprendre, S'entraîner, En classe, espace enseignant). */
export function correctionHtml(P, opts = {}) {
  return `<ol class="corr">${correctionEtapes(P, opts).map((e, k) => `<li class="cstep"><span class="cnum">${k + 1}</span><h3>${esc(e.titre)}</h3>${e.html}</li>`).join('')}</ol>`;
}

/**
 * Exemple guidé : liste d'images successives (« frames »). Chaque frame : { k (étape 0-3), html }.
 * L'étape « Je modélise » dessine le schéma pas à pas (une frame par trait), avec le texte de la leçon.
 */
export function framesOf(P) {
  const T = titres(P), d = P.dire || [], F = [];
  const head = (k) => `<div class="fstep"><span class="cnum">${k + 1}</span><h2>${esc(T[k])}</h2></div>`;
  const diapo = (k) => (P.diapo ? `<details class="diapo"><summary>Voir la diapositive</summary><img src="${imgSrc(`diapo-${P.diapo}-${k + 1}.jpg`)}" alt="Diapositive ${k + 1} : ${esc(T[k])}" loading="lazy"></details>` : '');
  for (let k = 0; k < 4; k++) {
    if (k === schemaAt(P)) {
      const n = schemaSteps(P.schema);
      for (let u = 1; u <= n; u++) F.push({ k, html: `${head(k)}<p class="bubble">${esc(u === n && !['prob', 'alg', 'gd'].includes(P.schema.t) ? `Je repère l’inconnue : ${inconnueDe(P.schema)}. Je la hachure et j’écris « ? ».` : DESSIN[P.schema.t][u - 1])}</p><div class="schema-wrap">${schemaSvg(P.schema, { upto: u })}</div>` });
      F.push({ k, html: `${head(k)}${lines(d[k])}<div class="schema-wrap">${schemaSvg(P.schema)}</div>${diapo(k)}` });
    } else if (k === 2) {
      F.push({ k, html: `${head(k)}${lines((d[2] || []).slice(0, 1))}${calcsHtml(P, { cw: 40 })}${lines((d[2] || []).slice(1))}${diapo(k)}` });
    } else if (k === 3) {
      F.push({ k, html: `${head(k)}${lines(d[3])}<p class="phrase-rep big">${phraseRep(P)}</p>${P.checklist ? `<ul class="check">${P.checklist.map((t) => `<li>✓ ${md(t)}</li>`).join('')}</ul>` : ''}${diapo(k)}` });
    } else {
      F.push({ k, html: `${head(k)}${lines(d[k])}${diapo(k)}` });
    }
  }
  return F;
}
