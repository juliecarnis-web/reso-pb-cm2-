// QCM de révision : 40 questions par chapitre (Réviser, En classe · QCM, espace enseignant).
//   • vocabulaire et méthode : questions rédigées (qcm-textes.js) ;
//   • codage (« tâches de codage », sans résolution) : fabriquées à partir des générateurs avec des graines fixes,
//     donc toujours les mêmes, et dont la bonne réponse est recalculée à partir du problème : type de problème, ce que l'on
//     cherche, donnée inutile, opération qui convient, nombre de calculs, grandeurs, coefficient, information utile,
//     probabilités, expression algébrique, sens d'une lettre…
// Chaque question : { kind: 'vocab' | 'methode' | 'codage', q, enonce?, docs?, choix: [bonne, …3 distracteurs], why }.
// Ordre : vocabulaire → méthode → codage (difficulté progressive).
import { TEXTES, MOTS_CLES } from './qcm-textes.js';
import { generate } from '../gen/index.js';
import { COULEURS } from '../pb/graph.js';

export { MOTS_CLES };
const OPN = { add: 'une addition', sub: 'une soustraction', mul: 'une multiplication', div: 'une division', divd: 'une division' };
const OPS = ['une addition', 'une soustraction', 'une multiplication', 'une division'];
const TYPE = { pt: 'partie-tout', cmp: 'comparaison', tr: 'transformation', pa: 'partage ou groupement', pro: 'proportionnalité' };
const TYPES = Object.values(TYPE);
const AIDE = {
  pt: 'Plusieurs parties forment un tout : c’est un problème de partie-tout.',
  cmp: 'On compare deux quantités (« de plus », « de moins », écart) : c’est un problème de comparaison.',
  tr: 'Une quantité change entre le départ et l’arrivée : c’est un problème de transformation.',
  pa: 'On fait des parts égales ou des groupes égaux : c’est un problème de partage ou de groupement.',
  pro: 'Deux grandeurs sont liées par un même coefficient : c’est un problème de proportionnalité.',
};
const C = (q, P, choix, why, extra = {}) => ({ kind: 'codage', q, enonce: P.enonce, docs: P.docs, choix, why, ...extra });
const dataOf = (P) => [...P.enonce.matchAll(/\[\[(.+?)\]\]/g)].map((m) => m[1]);
const sansInutile = (P) => ({ ...P, enonce: P.enonce.replace(/\s*(C’est un|Il est \d|L’école se trouve|\S+ a \d+ ans|\S+ habite)[^.]*\./g, '') });

/** Ce que l'on cherche, précisément (les comparaisons distinguent la grande et la petite quantité). */
function cherche(S) {
  if (S.t === 'pt') return S.tout.unknown ? 'le tout' : 'une partie';
  if (S.t === 'cmp') { if (S.ecart.unknown) return 'l’écart'; const [u, k] = S.a.unknown ? [S.a, S.b] : [S.b, S.a]; return u.val > k.val ? 'la plus grande quantité' : 'la plus petite quantité'; }
  if (S.t === 'tr') { const k = S.etats.findIndex((e) => e.unknown); return k === 0 ? 'l’état initial' : k > 0 ? 'l’état final' : 'la transformation'; }
  if (S.t === 'pa') return S.total.unknown ? 'le total' : S.nUnknown ? 'le nombre de parts (de groupes)' : S.part.unknown ? 'la valeur d’une part' : 'le reste';
  return null;
}
const CHOIX_CHERCHE = {
  pt: ['le tout', 'une partie', 'l’écart', 'l’état final'],
  cmp: ['l’écart', 'la plus grande quantité', 'la plus petite quantité', 'le tout'],
  tr: ['l’état initial', 'la transformation', 'l’état final', 'l’écart'],
  pa: ['la valeur d’une part', 'le nombre de parts (de groupes)', 'le reste', 'le total'],
};
const avecBonne = (bonne, liste) => [bonne, ...liste.filter((x) => x !== bonne)].slice(0, 4);

// ───── Fabriques de questions de codage ─────
const F = {
  type: (P) => C('Quel est le type de ce problème ? Quel schéma convient ?', sansInutile(P), avecBonne(TYPE[P.schema.t], TYPES), AIDE[P.schema.t], { schemas: true }),
  cherche: (P) => { const b = cherche(P.schema); return b && C('Que cherche-t-on dans ce problème ?', sansInutile(P), avecBonne(b, CHOIX_CHERCHE[P.schema.t]), `Je lis la question : on cherche ${b}. Dans le schéma, je le marque d’un « ? ».`); },
  operation: (P) => P.calculs.length === 1 && C('Quelle opération permet de répondre ?', sansInutile(P), avecBonne(OPN[P.calculs[0][0]], OPS), `${(P.dire?.[0]?.[0] || '').replace(/\.$/, '')}${P.dire?.[0]?.[0] ? ' : ' : ''}il faut faire ${OPN[P.calculs[0][0]]}.`.replace(/^ : /, '').replace(/^il/, 'Il')),
  premier: (P) => P.calculs.length === 2 && C('Il faut deux calculs. Quelle est la première opération à faire ?', sansInutile(P), avecBonne(OPN[P.calculs[0][0]], OPS), `${P.indice || ''} Premier calcul : ${OPN[P.calculs[0][0]]}.`.trim()),
  etapes: (P) => { const k = P.calculs.length; return k >= 1 && k <= 3 && C('Combien de calculs faut-il faire pour répondre ?', sansInutile(P), avecBonne(k === 1 ? 'un seul calcul' : `${k} calculs`, ['un seul calcul', '2 calculs', '3 calculs', '4 calculs']), k === 1 ? 'Une seule opération suffit : la question porte directement sur les données.' : `Il faut d’abord trouver un résultat intermédiaire : ${k} calculs.`); },
  inutile: (P) => {
    const inu = P.inutiles?.[0]; if (!inu) return null;
    const txtInu = inu.replace(/\.$/, '');
    const utiles = dataOf(P).filter((d) => !inu.includes(d));
    if (utiles.length < 2) return null;
    return C('Quelle information est inutile pour répondre ?', P, [`« ${txtInu} »`, ...utiles.slice(0, 3).map((d) => `« ${d} »`), 'aucune : toutes les informations sont utiles'].slice(0, 4), `« ${txtInu} » ne sert à aucun calcul : c’est une donnée inutile. Je la barre.`);
  },
  grandeurs: (P) => { const R = P.schema.rows; if (!R) return null; const g = (x) => `« ${x} »`; const b = `${g(R[0])} et ${g(R[1])}`; return C('Quelles sont les deux grandeurs proportionnelles ?', sansInutile(P), [b, `${g(R[0])} et « Âge »`, `« Prénom » et ${g(R[1])}`, '« Jour » et « Heure »'], `Les deux grandeurs liées par un même coefficient sont ${b} : je les écris dans le tableau de proportionnalité.`); },
  coefficient: (P) => {
    const f = P.schema.fleches?.[0]; if (!f || P.schema.cols.length !== 2 || !/^[×÷] \d+$/.test(f.txt)) return null;
    const k = Number(f.txt.slice(2)), s = f.txt[0];
    const autres = [s === '×' ? `÷ ${k}` : `× ${k}`, `${s} ${k + 1}`, `+ ${k}`];
    return C('Quel coefficient permet de passer de la situation 1 à la situation 2 ?', sansInutile(P), [f.txt, ...autres], `Les deux grandeurs sont multipliées (ou divisées) par le même nombre : ${f.txt}.`);
  },
  infos: (P) => { const U = P.infosChoix?.filter((x) => x.utile), N = P.infosChoix?.filter((x) => !x.utile); if (!U?.length || N.length < 3) return null; return C('Quelle information du document est utile pour répondre ?', P, [U[0].txt, ...N.slice(0, 3).map((x) => x.txt)], `Je repère les données utiles : ${U.map((x) => x.txt).join(' ; ')}.`); },
  calculDoc: (P) => { if (P.tableau) return null; const k = P.calculs.length; const b = k === 0 ? 'aucun calcul : je lis le document' : k === 1 ? OPN[P.calculs[0][0]] : 'plusieurs calculs'; return C('Quel calcul faut-il faire ?', P, avecBonne(b, ['aucun calcul : je lis le document', 'une addition', 'une soustraction', 'plusieurs calculs']), k === 0 ? 'La réponse se lit directement dans le document.' : `Je choisis le calcul : ${b}.`); },
  expression: (P) => P.choix && C('Quelle expression algébrique convient ?', P, [P.expression, ...P.choix.options.filter((o) => o !== P.expression), ...['b − a = x', 'a + b = x', 'a × b = x', 'a ÷ b = x', 'a + b + c = x', 'a × (b + c) = x'].filter((o) => !P.choix.options.includes(o))].slice(0, 4), `Je choisis l’expression qui relie les lettres comme dans l’énoncé : ${P.expression}.`),
  lettre: (P) => {
    const L = [...P.enonce.matchAll(/On note \*\*(\w)\*\* ([^.]+)\./g)].map((m) => m[2]);
    const lx = P.enonce.match(/On cherche x, ([^.]+)\./)?.[1];
    if (L.length < 2 || !lx) return null;
    const en = P.enonce.replace(/\s*__On cherche x, [^_]+__/, '');
    return C(`On écrit l’expression ${P.expression}. Que représente x ?`, { ...P, enonce: en }, [lx, ...L, 'le signe de l’opération'].slice(0, 4), `x est toujours le résultat que l’on cherche : ${lx}.`);
  },
  remplacer: (P) => {
    if (!P.lettres) return null;
    const v = Object.fromEntries(P.lettres.map((x) => [x.l, x.v]));
    const sub = (e, w = v) => e.replace(/[abc]/g, (l) => w[l]);
    const val = (e) => Function(`return ${e.replace(/ = x$/, '').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/,/g, '.')}`)();
    const bon = sub(P.expression), vb = val(bon);
    const cands = [sub(P.expression.replace(/a/g, '§').replace(/b/g, 'a').replace(/§/g, 'b')), ...P.choix.options.filter((o) => o !== P.expression).map((o) => sub(o)),
      sub(P.expression, { ...v, a: v.b, b: v.a, c: v.c }), sub(P.expression, { ...v, a: String(Number(v.a) + 10) }), sub(P.expression, { ...v, b: String(Number(v.b) + 1) })];
    const f = [...new Set(cands)].filter((e) => e !== bon && Math.abs(val(e) - vb) > 1e-9).slice(0, 3);
    return f.length === 3 && C(`L’expression est ${P.expression}. Quelle écriture est juste quand on remplace les lettres ?`, P, [bon, ...f], `Je remplace chaque lettre par sa valeur : ${P.lettres.map((x) => `${x.l} = ${x.v}`).join(', ')}.`);
  },
};

// Probabilités : questions fabriquées à partir des comptes du générateur, énoncées en texte (sans dessin).
const nomC = (c, k, P) => { const m = P.genre === 'm'; return k > 1 ? (m ? COULEURS[c].mpl : COULEURS[c].pl) : (m ? COULEURS[c].m : COULEURS[c].nom); };
const compo = (P) => P.comptes.map((x) => `${x.n} ${x.n > 1 ? P.objet : P.objet.replace(/s$/, '')} ${nomC(x.c, x.n, P)}`).join(', ');
const PROB = {
  plusMoins: (P, plus) => {
    const tri = [...P.comptes].sort((a, b) => b.n - a.n); if (tri.length < 3 || tri[0].n === tri[1].n || tri.at(-1).n === tri.at(-2).n) return null;
    const b = plus ? tri[0] : tri[tri.length - 1], o = (x) => `le ${COULEURS[x.c].m}`;
    const tot = P.comptes.reduce((a, x) => a + x.n, 0);
    return { kind: 'codage', q: `Il y a ${compo(P)}. On en tire ${P.genre === 'm' ? 'un' : 'une'} au hasard. Quelle couleur est la ${plus ? 'plus' : 'moins'} probable ?`, choix: [o(b), ...P.comptes.filter((x) => x !== b).map(o), 'toutes les couleurs ont la même chance'].slice(0, 4), why: `${b.n} chance${b.n > 1 ? 's' : ''} sur ${tot} : c’est la couleur qui a le ${plus ? 'plus' : 'moins'} d’issues favorables.` };
  },
  chances: (P) => {
    const t = P.comptes[0], tot = P.comptes.reduce((a, x) => a + x.n, 0), o = P.objet.replace(/s$/, '');
    if (t.n === tot - t.n) return null;
    const fx = [...new Set([`${tot - t.n} chances sur ${tot}`, `${t.n} chances sur ${tot - t.n}`, `${tot} chances sur ${t.n}`, `1 chance sur ${tot}`])].filter((x) => x !== `${t.n} chance${t.n > 1 ? 's' : ''} sur ${tot}`);
    return { kind: 'codage', q: `Il y a ${compo(P)}. On en tire ${P.genre === 'm' ? 'un' : 'une'} au hasard. Combien de chances a-t-on d’obtenir ${P.genre === 'm' ? 'un' : 'une'} ${o} ${nomC(t.c, 1, P)} ?`, choix: [`${t.n} chance${t.n > 1 ? 's' : ''} sur ${tot}`, ...fx.slice(0, 3)], why: `Il y a ${tot} ${P.objet} en tout, dont ${t.n} ${nomC(t.c, t.n, P)} : ${t.n} chance${t.n > 1 ? 's' : ''} sur ${tot}.`, _o: o };
  },
  pic: (P) => {
    const bon = P.choix.options[P.choix.bonne];
    return { kind: 'codage', q: `Il y a ${compo(P)}. ${P.choix.q.replace(/…$/, '')}…`, choix: [bon, ...P.choix.options.filter((x) => x !== bon), 'équiprobable'], why: P.corr[2][1][0] };
  },
};

// ───── Programme de chaque chapitre : [fabrique, niveau, nombre] (les graines sont cherchées dans l'ordre : 1, 2, 3…) ─────
const PLAN = {
  0: [['type', 1, 2], ['type', 2, 2], ['type', 3, 1], ['cherche', 1, 2], ['cherche', 2, 3], ['cherche', 3, 1], ['operation', 1, 2], ['operation', 2, 3], ['premier', 3, 1], ['inutile', 2, 1], ['inutile', 3, 1], ['etapes', 3, 1]],
  1: [['type', 1, 1], ['type', 2, 2], ['type', 3, 1], ['cherche', 1, 2], ['cherche', 2, 3], ['cherche', 3, 1], ['operation', 1, 2], ['operation', 2, 4], ['etapes', 3, 2], ['inutile', 2, 1], ['inutile', 3, 1]],
  2: [['type', 1, 2], ['type', 2, 2], ['cherche', 1, 2], ['cherche', 2, 3], ['operation', 1, 2], ['operation', 2, 2], ['premier', 3, 2], ['etapes', 3, 2], ['inutile', 2, 1], ['inutile', 3, 2]],
  3: [['type', 1, 2], ['type', 2, 2], ['grandeurs', 1, 3], ['grandeurs', 2, 2], ['coefficient', 1, 5], ['premier', 2, 2], ['inutile', 2, 2], ['inutile', 3, 2]],
  4: [['infos', 1, 2], ['infos', 2, 4], ['infos', 3, 2], ['calculDoc', 1, 3], ['calculDoc', 2, 4], ['calculDoc', 3, 2], ['etapes', 3, 3]],
  5: [['plus', 1, 3], ['moins', 1, 3], ['plus', 2, 2], ['chances', 2, 4], ['pic', 3, 6]],
  6: [['expression', 1, 3], ['expression', 2, 3], ['expression', 3, 3], ['lettre', 1, 2], ['lettre', 2, 2], ['lettre', 3, 2], ['remplacer', 1, 2], ['remplacer', 2, 2], ['remplacer', 3, 1]],
};
const KIND5 = { plus: ['prob-plus', 'prob-classer', 'prob-chances', 'prob-equi'], moins: ['prob-moins', 'prob-classer', 'prob-chances'], chances: ['prob-chances', 'prob-classer'], pic: ['prob-pic'] };

function fabriquer(ch, nom, niveau, n, vus) {
  const out = [];
  for (let s = 1; out.length < n && s < 4000; s++) {
    // « Quel est le type ? » : le problème vient aussi des autres chapitres 0 à 3, pour que la question ait du sens.
    const src = nom === 'type' && ch <= 3 ? [ch, (ch + 1) % 4, ch, (ch + 3) % 4, (ch + 2) % 4][out.length % 5] : ch;
    const P = generate(src, niveau, s * 13 + ch);
    let Q = null;
    if (ch === 5) {
      if (!KIND5[nom].includes(P.type) || !P.comptes || P.comptes.some((x) => x.sac)) continue;
      Q = nom === 'plus' ? PROB.plusMoins(P, true) : nom === 'moins' ? PROB.plusMoins(P, false) : PROB[nom](P);
    } else Q = F[nom](P);
    if (!Q) continue;
    const cle = Q.q + (Q.enonce || '');
    if (vus.has(cle) || vus.has(`${nom}|${P.type}|${(Q.enonce || Q.q).replace(/\d[\d\s]*/g, '#')}`)) continue;
    vus.add(cle); vus.add(`${nom}|${P.type}|${(Q.enonce || Q.q).replace(/\d[\d\s]*/g, '#')}`);
    out.push({ ...Q, fab: nom, niveau, seed: s * 13 + ch, src });
  }
  return out;
}

function construire() {
  const QCM = {};
  for (const ch of [0, 1, 2, 3, 4, 5, 6]) {
    const vus = new Set();
    const cod = PLAN[ch].flatMap(([nom, niv, n]) => fabriquer(ch, nom, niv, n, vus));
    QCM[ch] = [...TEXTES[ch].filter((x) => x.kind === 'vocab'), ...TEXTES[ch].filter((x) => x.kind === 'methode'), ...cod].map((x, k) => ({ ...x, n: `${ch}.${String(k + 1).padStart(2, '0')}` }));
  }
  return QCM;
}
export const QCM = construire();

/** Question prête à afficher : { q, enonce, docs, choices, correct (= 0), why, kind }. L'ordre est mélangé à l'affichage. */
export const buildQ = (it) => ({ schemas: !!it.schemas, q: it.q, enonce: it.enonce || null, docs: it.docs || null, choices: [...it.choix], correct: 0, why: it.why, kind: it.kind, n: it.n });
/** Pour les questions « type de problème » : le schéma qui correspond à chaque proposition. */
export const SCHEMA_DE = Object.fromEntries(Object.entries(TYPE).map(([k, v]) => [v, k]));
export const KIND_LABEL = { vocab: 'Vocabulaire', methode: 'Méthode', codage: 'Je code le problème' };
