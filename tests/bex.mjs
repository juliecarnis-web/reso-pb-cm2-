// Tests des BEX (Node) : pour chaque exercice du manuel, le verso « cahier » est complet (titre rouge souligné au format
// « Problèmes : {titre de la leçon} ({n°}) », schéma, tous les calculs posés, phrase réponse), tient sur la page à un zoom
// entre ×4 et ×1 (jamais en dessous), et l'écriture est posée sur les lignes du Seyès (écart ≤ 0,3 mm).
// La largeur de la cursive est estimée ici (mesure réelle dans le navigateur : tests/e2e_bex.py).
import { EXERCICES } from '../prive/exercices.mjs';
import { versoProbleme, cahierDe } from '../public/js/pb/verso.js';
import { SEY, ZOOMS } from '../public/js/pose/seyes.js';
import { byId } from '../public/js/content/notions.js';

let ok = 0; const fails = [];
const t = (nom, c) => { if (c) ok++; else fails.push(nom); };
const titre = (e) => `${byId[e.n[0]].gd ? 'Gestion de données' : 'Problèmes'} : ${byId[e.n[0]].title} (${e.n})`;
for (const e of EXERCICES) {
  const P = { ...e, ch: Number(e.n[0]) }, nm = `verso ${e.n}`, avecSchema = true;
  const C = cahierDe(P);
  t(`${nm} : schéma (non négociable)`, !!C.schema && (!Array.isArray(C.schema) || C.schema.length === 3));
  const types = { 3: 'pro', 4: 'gd', 5: 'prob', 6: 'alg' }[P.ch];
  if (types) t(`${nm} : schéma du chapitre (${types})`, [].concat(C.schema).every((S) => S.t === types));
  // probabilités (51 à 59) : une ligne-réponse par situation a, b, c (sans phrase finale)
  if (P.ch === 5 && P.n !== '50') t(`${nm} : une réponse par situation`, C.lignes.length === 3 && C.lignes.every((l, k) => l.startsWith(`${'abc'[k]}. `) && /[.!]$/.test(l)));
  else t(`${nm} : phrase réponse complète`, C.phrase.length > 10 && !C.phrase.includes('{}') && /[.!]$/.test(C.phrase));
  if (P.ch === 6) t(`${nm} : expression, substitution, résultat`, /^x = /.test(C.lignes[0]) && C.schema.numeros);
  t(`${nm} : tous les calculs posés`, C.calculs.length === e.calculs.length && C.calculs.every((L) => L.cells?.length));
  t(`${nm} : calculs en ligne quand rien n’est posé`, e.calculs.length || C.lignes.length);
  const v = versoProbleme(P, titre(e));
  t(`${nm} : tient sur le verso (zoom ×${v.z})`, !v.over && ZOOMS.includes(v.z) && v.z >= 1);
  t(`${nm} : titre rouge souligné`, v.svg.includes('fill="#c62828"') && /stroke="#c62828"/.test(v.svg) && v.svg.includes(`(${e.n})`));
  if (avecSchema) t(`${nm} : schéma dessiné sur le Seyès`, /<svg class="schema bschema"/.test(v.svg));
  const car = SEY.big * v.z;
  const ys = [...v.svg.matchAll(/<text class="bl"[^>]* y="([\d.]+)"/g)].map((m) => Number(m[1]));
  t(`${nm} : écriture posée sur les lignes (≤ 0,3 mm)`, ys.length >= 2 && ys.every((y) => { const d = car - (y % car); return d >= 0 && d <= 0.3; }));
  t(`${nm} : rien hors de la page`, ys.every((y) => y <= SEY.h));
}
t('titre du chapitre 4', titre(EXERCICES[40]) === 'Gestion de données : Tableaux et diagrammes (40)');
t('titre du chapitre 0', titre(EXERCICES[0]) === 'Problèmes : Les problèmes de parties-tout et de comparaison (00)');
if (fails.length) console.log(fails.slice(0, 30).map((f) => `✗ ${f}`).join('\n'));
console.log(`${fails.length ? '✗' : '✓'} BEX : ${ok} vérifications réussies, ${fails.length} échec(s) (${EXERCICES.length} versos)`);
process.exit(fails.length ? 1 : 0);
