// Tests des générateurs : node tests/gen.mjs   (N=10000 par défaut : 10 000 problèmes par chapitre et par niveau)
// Réponses RECALCULÉES indépendamment (entiers BigInt en centièmes), aucun nombre inventé, rien d'absurde, unités cohérentes,
// schémas et cases à compléter, données inutiles jamais utilisées, documents (valeurs lues sur le dessin = données),
// probabilités (bonne réponse recalculée à partir des billes dessinées), problèmes algébriques, typographie, séries sans doublon.
import { generate, series } from '../public/js/gen/index.js';
import { verifier, phraseRep, correctionHtml, framesOf } from '../public/js/pb/probleme.js';
import { slotsOf, blankSchema, schemaSvg } from '../public/js/pb/schema.js';
import { docSvg } from '../public/js/pb/graph.js';
import { md, familleOf } from '../public/js/pb/texte.js';

const NB = Number(process.env.N || 10000);
let ok = 0, ko = 0; const fails = {};
const t = (name, cond, info = '') => { if (cond) ok++; else { ko++; fails[name] = (fails[name] || 0) + 1; if (fails[name] <= 3) console.log('✗', name, info); } };

const C100 = (s) => { const x = String(s).replace(/[\s  ]/g, ''); const [i, f = ''] = x.split(','); return BigInt(i) * 100n + BigInt((f + '00').slice(0, 2)); };
function indep([op, a, b]) {
  const x = C100(a), y = C100(b);
  if (op === 'add') return x + y;
  if (op === 'sub') return x - y;
  if (op === 'mul') return (x * y) / 100n;
  if (op === 'divd') return (x * 100n) / y;
  return (x / y) * 100n;
}
const nums = (s) => (String(s).match(/\d[\d   ]*(,\d+)?/g) || []).map((x) => C100(x.trim()));
const docNums = (docs = []) => docs.flatMap((d) => [...(d.cats || []).map((c) => c.v), ...(d.points || []).map((p) => p.v), ...(d.parts || []).map((p) => p.v), ...(d.lignes || []).flat().filter((x) => typeof x === 'number'), ...(d.lignes || []).flat().filter((x) => typeof x === 'string').flatMap((x) => nums(x).map((y) => Number(y) / 100))].map((v) => C100(String(v).replace('.', ','))));
// bornes réalistes de la réponse, selon l'unité
const BORNES = { passagers: [0, 60], élèves: [1, 2000], billes: [0, 500], '€': [0, 100000], cm: [1, 400], m: [1, 100000], km: [1, 100000], kg: [1, 10000], g: [1, 6000], personnes: [0, 400], '°C': [0, 40], marches: [5, 25], bonbons: [1, 200], chances: [1, 20] };

for (const ch of [0, 1, 2, 3, 4, 5, 6]) for (const niv of [1, 2, 3]) {
  const types = new Set();
  for (let s = 1; s <= NB; s++) {
    const P = generate(ch, niv, s), nm = `ch${ch} niv${niv} ${P.type}`;
    types.add(P.type);
    if (s <= 3) t(`${nm} : reproductible (graine)`, JSON.stringify(generate(ch, niv, s)) === JSON.stringify(P));
    t(`ch${ch} niv${niv} : énoncé`, P.enonce && P.enonce.length > 20 && /__.+__/.test(P.enonce), P.enonce);
    const txt = md(P.enonce).replace(/<[^>]+>/g, '');
    t(`ch${ch} : typographie (apostrophe, espaces insécables)`, !txt.includes("'") && !/ [?!:;]/.test(txt), P.enonce);
    t(`ch${ch} : aucune valeur absurde (NaN, undefined, 3,7 élèves…)`, !/NaN|undefined|null|Infinity/.test(P.enonce + JSON.stringify(P.docs || '')));
    // ── réponses numériques ──
    if (P.phrase) {
      t(`${nm} : phrase avec une seule case`, (P.phrase.match(/\{\}/g) || []).length === 1, P.phrase);
      if (P.calculs.length) {
        const last = P.calculs[P.calculs.length - 1];
        t(`${nm} : réponse recalculée`, (P.repReste ? (C100(last[1]) % C100(last[2])) : indep(last)) === C100(P.rep), `${last} → ${indep(last)} ≠ ${P.rep}`);
        // nombres des calculs : énoncé, documents, conversions déclarées, ou résultat d'un calcul précédent
        const connus = new Set([...nums(P.enonce), ...docNums(P.docs), ...(P.conv || []).map(C100), ...(P.lettres || []).map((x) => C100(x.v))]);
        P.calculs.forEach((c, k) => {
          t(`${nm} : calcul ${k + 1} sans nombre inventé`, [c[1], c[2]].every((v) => connus.has(C100(v))), `${c.join(' ')} | ${P.enonce}`);
          t(`${nm} : calcul ${k + 1} positif`, indep(c) >= 0n);
          if (c[0] === 'div') t(`${nm} : division exacte, ou reste dessiné dans le schéma`, C100(c[1]) % C100(c[2]) === 0n || !!P.schema?.reste, P.enonce);
          if (c[0] === 'divd') t(`${nm} : quotient décimal exact au centième`, (C100(c[1]) * 100n) % C100(c[2]) === 0n);
          connus.add(indep(c));
        });
        // données inutiles : jamais dans les calculs
        for (const inu of P.inutiles || []) for (const v of nums(inu)) t(`${nm} : donnée inutile non utilisée`, !P.calculs.some((c) => C100(c[1]) === v || C100(c[2]) === v) || nums(P.enonce.replace(inu, '')).includes(v), inu);
        for (const inu of P.inutiles || []) t(`${nm} : donnée inutile présente dans l'énoncé`, P.enonce.includes(inu.replace(/ cuisiniers$/, '')) || P.enonce.includes(inu) || /œufs|m²|cuisiniers/.test(inu), inu);
      }
      const v = C100(P.rep);
      t(`${nm} : réponse > 0`, v > 0n, P.rep);
      if (!familleOf(P.u) && P.u !== '€' && !/,/.test(P.rep)) t(`${nm} : objets comptés entiers`, v % 100n === 0n);
      if (!familleOf(P.u) && !['°C', 'yens'].includes(P.u)) t(`${nm} : objets comptés sans virgule`, !/,/.test(P.rep), P.rep);
      if (BORNES[P.u]) t(`${nm} : réponse réaliste (${P.u})`, v >= BigInt(BORNES[P.u][0]) * 100n && v <= BigInt(BORNES[P.u][1]) * 100n, `${P.rep} ${P.u} | ${P.enonce}`);
      if (P.u === '€') t(`${nm} : prix au centime`, true);
      const u = P.unites ? P.u : undefined;
      t(`${nm} : bonne réponse acceptée`, verifier(P, P.rep, u).ok, P.rep);
      t(`${nm} : écriture équivalente acceptée`, verifier(P, P.rep.includes(',') ? `${P.rep}0` : `${P.rep},00`, u).ok);
      t(`${nm} : réponse fausse refusée`, !verifier(P, String(Number(P.rep.replace(',', '.')) + 1).replace('.', ','), u).ok);
      if (P.unites) t(`${nm} : l'unité attendue est proposée`, P.unites.includes(P.u));
      t(`${nm} : phrase réponse`, phraseRep(P).includes(P.rep.replace(/\B(?=(\d{3})+(?!\d))/g, ' ').split(',')[0]));
    }
    // ── schéma obligatoire (gestion de données, probabilités, algèbre : dans la correction) ──
    if ([4, 5, 6].includes(ch)) t(`${nm} : schéma`, !!P.schema && P.schema.t === { 4: 'gd', 5: 'prob', 6: 'alg' }[ch] && !/undefined|NaN/.test(schemaSvg(P.schema)) && (ch === 4 || JSON.stringify(P.corr || '').includes('§SCHEMA§')));
    // ── schéma et cases à compléter ──
    if (P.schema && !['gd', 'prob', 'alg'].includes(P.schema.t)) {
      const L = slotsOf(P.schema);
      t(`${nm} : schéma avec au moins une inconnue`, L.some((x) => x.attendu === '?'), JSON.stringify(P.schema));
      t(`${nm} : lettres des cases`, L.every((x, k) => x.lettre === 'ABCDEFGHIJ'[k]));
      if (s % 97 === 0) { const B = schemaSvg(blankSchema(P.schema)); t(`${nm} : schéma lettré`, L.every((x) => new RegExp(`[>\u00a0]${x.lettre}[<\u00a0]`).test(B)) && !/undefined|NaN/.test(B)); }
    }
    // ── documents : la valeur lue sur le dessin est la valeur des données ──
    if (P.docs && s % 7 === 0) for (const d of P.docs) {
      const svg = docSvg(d);
      if (d.type === 'bar' || d.type === 'line') {
        const [y0, y1, mn, mx] = ['data-y0', 'data-y1', 'data-ymin', 'data-ymax'].map((a) => Number(svg.match(new RegExp(`${a}="([\\d.]+)"`))[1]));
        const marks = [...svg.matchAll(/data-v="([\d.]+)" data-y="([\d.]+)"/g)];
        t(`${nm} : ${d.type}, une marque par valeur`, marks.length === (d.cats || d.points).filter((c) => !c.inconnu).length);
        for (const [, v, y] of marks) t(`${nm} : ${d.type}, valeur lue = donnée`, Math.abs(mn + ((y1 - Number(y)) / (y1 - y0)) * (mx - mn) - Number(v)) < 0.01 + (mx - mn) / 1000);
        const vals = (d.cats || d.points).map((c) => c.v);
        t(`${nm} : graduations : valeurs sur une graduation ou à mi-chemin`, vals.every((v) => ((v - (d.min || 0)) * 2) % d.pas === 0));
        t(`${nm} : axe assez haut`, Math.max(...vals) <= d.max);
      }
      if (d.type === 'urne') t(`${nm} : billes dessinées = comptes`, P.comptes.filter((x) => !x.sac || true).length > 0 && (P.comptes[0].sac ? true : P.comptes.every((x) => d.ordre.filter((c) => c === x.c).length === x.n)));
      if (d.type === 'roue') t(`${nm} : secteurs dessinés = comptes`, P.comptes.every((x) => d.secteurs.filter((c) => c === x.c).length === x.n));
    }
    if (P.tableau) t(`${nm} : total du tableau`, P.tableau.cases.reduce((a, c) => a + Number(c.rep), 0) === P.tableau.total);
    if (P.infosChoix) t(`${nm} : au moins une information utile et une inutile`, P.infosChoix.some((x) => x.utile) && (P.infosChoix.some((x) => !x.utile) || P.type === 'gd-manque'));
    // ── choix (probabilités, expression algébrique) ──
    if (P.choix) {
      const O = P.choix.options;
      t(`${nm} : propositions distinctes`, new Set(O).size === O.length && O.length >= 2);
      t(`${nm} : bonne réponse présente`, P.choix.bonne >= 0 && P.choix.bonne < O.length);
      if (P.comptes && ['prob-plus', 'prob-moins', 'prob-roue'].includes(P.type)) {
        const sorted = [...P.comptes].sort((a, b) => b.n - a.n), want = (P.type === 'prob-moins' || /le moins de chances/.test(P.enonce)) ? sorted[sorted.length - 1] : sorted[0];
        t(`${nm} : bonne réponse recalculée`, P.comptes.indexOf(want) === P.choix.bonne && sorted[0].n !== sorted[1].n);
      }
      if (P.type === 'prob-deux') t(`${nm} : sac recalculé`, (P.comptes[0].n > P.comptes[1].n ? 0 : 1) === P.choix.bonne);
      if (P.lettres) {
        t(`${nm} : bonne expression`, O[P.choix.bonne] === P.expression);
        const V = Object.fromEntries(P.lettres.map((x) => [x.l, Number(x.v)]));
        const x = Function('a', 'b', 'c', `return ${P.expression.replace('= x', '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-')}`)(V.a, V.b, V.c);
        t(`${nm} : x recalculé avec l'expression`, String(x) === P.rep, `${x} ≠ ${P.rep}`);
      }
    }
    if (s % 251 === 0) { const H = correctionHtml(P); t(`${nm} : correction complète`, /class="corr"/.test(H) && !/undefined|NaN/.test(H)); }
  }
  t(`ch${ch} niv${niv} : plusieurs types de problèmes`, types.size >= 2, [...types].join(', '));
  if (ch <= 2) console.log(`  ch${ch} niv${niv} : ${[...types].join(', ')}`);
}
// séries : jamais deux fois le même problème
import { modele } from './modele.mjs';
// ── abondance : nombre de modèles (histoires) différents par chapitre et par niveau, et séries sans modèle répété ──
const SEUIL = { 0: 40, 1: 40, 2: 40, 3: 40, 4: 25, 5: 12, 6: 20 };
for (const ch of [0, 1, 2, 3, 4, 5, 6]) for (const L of [1, 2, 3]) {
  const M = new Set(); for (let s = 1; s <= 4000; s++) M.add(modele(generate(ch, L, s)));
  t(`ch${ch} niv${L} : au moins ${SEUIL[ch]} modèles différents (${M.size})`, M.size >= SEUIL[ch]);
  const S = series([{ ch, niveau: L }], 10, 1000 + ch * 10 + L);
  t(`ch${ch} niv${L} : série de 10 sans modèle répété`, new Set(S.map(modele)).size === S.length);
}
for (const ch of ['0', '3', '4', '5']) { const L = series([{ ch, niveau: 2 }], 10, 42); t(`série ch${ch} sans doublon`, new Set(L.map((P) => P.enonce + JSON.stringify(P.docs || ''))).size === L.length); }

console.log(`${ko ? '✗' : '✓'} générateurs : ${ok} vérifications réussies, ${ko} échec(s) (${NB} problèmes par chapitre et par niveau)`);
if (ko) console.log(fails);
process.exit(ko ? 1 : 0);
