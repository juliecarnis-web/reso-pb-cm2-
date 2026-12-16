// Chapitre 5 — Probabilités : observer, comparer, justifier (vocabulaire de la leçon et « x chances sur n »).
// Niveau 1 : 2 ou 3 couleurs ; quelle couleur est la plus (ou la moins) probable ?
// Niveau 2 : 3 ou 4 couleurs ou roue ; classer du plus au moins probable ; « x chances sur n » ; couleurs équiprobables.
// Niveau 3 : possible / impossible / certain ; comparer deux contenants qui ont le même nombre d'objets.
// Les objets varient (billes, bonbons, jetons, boules, crayons, chaussettes, perles, cartes…) ; sur le dessin, chaque objet
// est une pastille portant la première lettre de sa couleur.
import { ri, pick, shuffle } from './outils.js';
import { fini } from './commun.js';
import { COULEURS } from '../pb/graph.js';

const CO = ['rouge', 'bleu', 'vert', 'jaune'];
// s/p : objet au singulier/pluriel ; g : genre ; dans : le contenant ; v : verbe (« On tire… ») ; ctx : phrase d'introduction.
const OBJ = [
  { s: 'bille', p: 'billes', g: 'f', dans: 'le sac', D: 'Sac', v: 'tire', ctx: '' },
  { s: 'bonbon', p: 'bonbons', g: 'm', dans: 'le bocal', D: 'Bocal', v: 'prend', ctx: 'Pour le goûter, la maîtresse a rempli un bocal de bonbons. ' },
  { s: 'jeton', p: 'jetons', g: 'm', dans: 'la boîte', D: 'Boîte', v: 'tire', ctx: 'Pour un jeu de société, les jetons sont rangés dans une boîte. ' },
  { s: 'boule', p: 'boules', g: 'f', dans: 'l’urne', D: 'Urne', v: 'tire', ctx: 'À la kermesse, on joue à la loterie avec une urne. ' },
  { s: 'crayon', p: 'crayons', g: 'm', dans: 'la trousse', D: 'Trousse', v: 'prend', ctx: 'Sans regarder, {qui} plonge la main dans sa trousse. ' },
  { s: 'chaussette', p: 'chaussettes', g: 'f', dans: 'le tiroir', D: 'Tiroir', v: 'prend', ctx: 'Le matin, dans le noir, {qui} ouvre son tiroir à chaussettes. ' },
  { s: 'perle', p: 'perles', g: 'f', dans: 'le pot', D: 'Pot', v: 'tire', ctx: 'Pour fabriquer un bracelet, {qui} pioche des perles dans un pot. ' },
  { s: 'carte', p: 'cartes', g: 'f', dans: 'le paquet', D: 'Paquet', v: 'tire', ctx: 'Les cartes du jeu sont retournées et mélangées. ' },
  { s: 'chewing-gum', p: 'chewing-gums', g: 'm', dans: 'le distributeur', D: 'Distributeur', v: 'obtient', ctx: 'Près de la boulangerie, un distributeur contient des chewing-gums de couleurs. ' },
  { s: 'ballon', p: 'ballons', g: 'm', dans: 'le filet', D: 'Filet', v: 'prend', ctx: 'En EPS, les ballons sont rangés dans un grand filet. ' },
];
const PRENOMS = ['Inès', 'Hugo', 'Lina', 'Noah', 'Jade', 'Léo', 'Chloé', 'Adam'];
const ROUES = [
  ['On fait tourner la roue de la loterie de la kermesse.', 'la flèche'],
  ['Pour un jeu de société, on fait tourner une roue.', 'la flèche'],
  ['Au stand de la fête foraine, on fait tourner la grande roue des lots.', 'l’aiguille'],
  ['En classe, la maîtresse fait tourner une roue pour choisir l’activité du jour.', 'la flèche'],
];

export function gen5(r, niveau, seed) {
  const N = niveau;
  const O = pick(r, OBJ), qui = pick(r, PRENOMS);
  const un = O.g === 'f' ? 'une' : 'un', Un = O.g === 'f' ? 'Une' : 'Un';
  const A = (c) => (O.g === 'f' ? COULEURS[c].nom : COULEURS[c].m), AP = (c) => (O.g === 'f' ? COULEURS[c].pl : COULEURS[c].mpl);
  const NB = (c, k) => `${k} ${k > 1 ? `${O.p} ${AP(c)}` : `${O.s} ${A(c)}`}`;
  const intro = O.ctx.replace('{qui}', qui);
  const tirer = O.v === 'obtient' ? `${cap(O.dans)} donne ${un} ${O.s} au hasard.` : `On ${O.v} ${un} ${O.s} au hasard dans ${O.dans}.`;
  const finir = (P) => fini({ etapes: ['compter', 'choix'], calculs: [], u: '', objet: O.p, genre: O.g, ...P }, { niveau, ch: 5, seed });
  const kind = N === 1 ? pick(r, ['plus', 'moins']) : N === 2 ? pick(r, ['classer', 'chances', 'equi', 'roue']) : pick(r, ['pic', 'pic', 'deux']);
  const comptes = (k, { min = 1, max = 7 } = {}) => { const cs = shuffle(r, CO).slice(0, k), v = []; while (v.length < k) { const x = ri(r, min, max); if (!v.includes(x)) v.push(x); } return cs.map((c, i) => ({ c, n: v[i] })); };
  const ordre = (L) => shuffle(r, L.flatMap((x) => Array(x.n).fill(x.c)));
  const obs = (L, tot) => [`Il y a ${tot} ${O.p} : ${L.map((x) => NB(x.c, x.n)).join(', ')}.`];
  const just = (L, tot) => L.map((x) => `${Un} ${O.s} ${A(x.c)} a ${x.n} chance${x.n > 1 ? 's' : ''} sur ${tot} d’être ${O.v === 'obtient' ? 'obtenu' : 'tiré'}${O.g === 'f' ? 'e' : ''}.`);
  const tire = `${O.v === 'obtient' ? 'obtenu' : 'tiré'}${O.g === 'f' ? 'e' : ''}`;
  // schéma (document SCHEMA) : situation → événements → probabilités → comparaison et analyse
  const chaine = (tri, f) => tri.map((x, k) => `${k ? (tri[k - 1].n === x.n ? ' = ' : ' > ') : ''}${f(x)}`).join('');
  const schemaUrne = (L, tot) => { const tri = [...L].sort((a, b) => b.n - a.n); return { t: 'prob', situation: { titre: O.D, pions: L.map((x) => ({ c: x.c, n: x.n })) }, evenements: tri.map((x) => ({ txt: `${O.s} ${A(x.c)}`, proba: `${x.n} sur ${tot}` })), comparaison: { txt: chaine(tri, (x) => A(x.c)), unknown: true } }; };
  const avecSchema = (corr, S) => corr.map(([t, L], k) => (k === 1 ? [t, [...L, '§SCHEMA§']] : [t, L]));

  if (kind === 'plus' || kind === 'moins' || kind === 'classer' || kind === 'chances' || kind === 'equi') {
    const k = N === 1 ? ri(r, 2, 3) : ri(r, 3, 4);
    const L = comptes(k, { max: N === 1 ? 6 : 8 });
    if (kind === 'equi') { L[1].n = L[0].n; if (L[2] && L[2].n === L[0].n) L[2].n = L[0].n + 1; if (L[3] && (L[3].n === L[0].n || L[3].n === L[2].n)) L[3].n = Math.max(L[0].n, L[2].n) + 1; }
    const tot = L.reduce((a, x) => a + x.n, 0), tri = [...L].sort((a, b) => b.n - a.n);
    const base = { docs: [{ type: 'urne', ordre: ordre(L) }], comptes: L.map((x) => ({ c: x.c, n: x.n })), schema: schemaUrne(L, tot) };
    const corr = (concl) => avecSchema([['J’observe', obs(L, tot)], ['Je compare', [chaine(tri, (x) => NB(x.c, x.n))]], ['Je justifie', just(L, tot)], ['Je réponds', [concl]]]);
    if (kind === 'plus' || kind === 'moins') {
      const bon = kind === 'plus' ? tri[0] : tri[tri.length - 1];
      const opts = L.map((x) => `${un} ${O.s} ${A(x.c)}`);
      return finir({ type: `prob-${kind}`, ...base, enonce: `${intro}${tirer} __Quelle couleur est la ${kind} probable ?__`, choix: { q: `On ${O.v}…`, options: opts, bonne: L.indexOf(bon) },
        indice: `Je compte les ${O.p} de chaque couleur. ${kind === 'plus' ? 'Plus' : 'Moins'} il y en a d’une couleur, ${kind} c’est probable.`,
        corr: corr(`${cap(`${un} ${O.s} ${A(bon.c)}`)} est le résultat le ${kind} probable.`) });
    }
    if (kind === 'classer') {
      const ok = tri.map((x) => COULEURS[x.c].m).join(' → ');
      const rev = [...tri].reverse().map((x) => COULEURS[x.c].m).join(' → ');
      const sw = [tri[1], tri[0], ...tri.slice(2)].map((x) => COULEURS[x.c].m).join(' → ');
      const sw2 = [tri[0], ...tri.slice(1).reverse()].map((x) => COULEURS[x.c].m).join(' → ');
      const opts = shuffle(r, [...new Set([ok, rev, sw, sw2])]);
      return finir({ type: 'prob-classer', ...base, enonce: `${intro}${tirer} __Classe les couleurs de la plus probable à la moins probable.__`, choix: { q: 'Du plus probable au moins probable :', options: opts, bonne: opts.indexOf(ok) },
        indice: `Je compte les ${O.p} de chaque couleur, puis je les range de la plus nombreuse à la moins nombreuse.`, corr: corr(`Du plus probable au moins probable : ${ok}.`) });
    }
    if (kind === 'chances') {
      const t = pick(r, L);
      return finir({ type: 'prob-chances', ...base, etapes: ['compter', 'phrase'], enonce: `${intro}${tirer} __Combien ${un} ${O.s} ${A(t.c)} a-t-${O.g === 'f' ? 'elle' : 'il'} de chances sur ${tot} d’être ${tire} ?__`,
        phrase: `${Un} ${O.s} ${A(t.c)} a {} sur ${tot} d’être ${tire}.`, rep: String(t.n), u: 'chances', calculs: [],
        indice: `Il y a ${tot} ${O.p} en tout. Je compte les ${O.p} ${AP(t.c)}.`, corr: corr(`${Un} ${O.s} ${A(t.c)} a ${t.n} chance${t.n > 1 ? 's' : ''} sur ${tot} d’être ${tire}.`) });
    }
    const eq = L.filter((x) => x.n === L[0].n).map((x) => x.c);
    const pairs = []; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) pairs.push([L[i].c, L[j].c]);
    const okp = pairs.find((p) => p.includes(eq[0]) && p.includes(eq[1]));
    const M = (c) => COULEURS[c].m;
    const opts = shuffle(r, [okp, ...shuffle(r, pairs.filter((p) => p !== okp)).slice(0, 2)]).map((p) => `${M(p[0])} et ${M(p[1])}`);
    const okTxt = `${M(okp[0])} et ${M(okp[1])}`;
    return finir({ type: 'prob-equi', ...base, enonce: `${intro}${tirer} __Quelles sont les deux couleurs équiprobables ?__`, choix: { q: 'Les couleurs équiprobables :', options: opts, bonne: opts.indexOf(okTxt) },
      indice: `Équiprobable : qui a la même chance de se produire. Je cherche deux couleurs qui ont le même nombre de ${O.p}.`, corr: corr(`Le ${okTxt} sont équiprobables : il y a autant de ${O.p} de chaque couleur.`.replace(/^Le /, 'Les couleurs ')) });
  }
  if (kind === 'roue') {
    const n = pick(r, [6, 8, 10, 12]), [ctx, fl] = pick(r, ROUES);
    let L; do { L = comptes(3, { min: 1, max: n - 2 }); } while (L.reduce((a, x) => a + x.n, 0) !== n);
    const sect = shuffle(r, L.flatMap((x) => Array(x.n).fill(x.c)));
    const tri = [...L].sort((a, b) => b.n - a.n), plus = pick(r, [true, false]), bon = plus ? tri[0] : tri[2];
    const M = (c) => COULEURS[c].m, MP = (c, k) => (k > 1 ? `${k} secteurs ${COULEURS[c].mpl}` : `1 secteur ${COULEURS[c].m}`);
    const opts = L.map((x) => `le ${M(x.c)}`);
    return finir({ type: 'prob-roue', docs: [{ type: 'roue', secteurs: sect }], comptes: L.map((x) => ({ c: x.c, n: x.n })), objet: 'secteurs', genre: 'm',
      schema: { t: 'prob', situation: { titre: 'Roue', roue: sect, txt: `${n} secteurs égaux` }, evenements: tri.map((x) => ({ txt: M(x.c), proba: `${x.n} sur ${n}` })), comparaison: { txt: chaine(tri, (x) => M(x.c)), unknown: true } },
      enonce: `${ctx} Tous les secteurs ont la même taille. __Sur quelle couleur ${fl} a-t-elle le ${plus ? 'plus' : 'moins'} de chances de s’arrêter ?__`, choix: { q: `${cap(fl)} s’arrête sur…`, options: opts, bonne: L.indexOf(bon) },
      indice: 'Je compte les secteurs de chaque couleur.',
      corr: [['J’observe', [`La roue a ${n} secteurs égaux : ${L.map((x) => MP(x.c, x.n)).join(', ')}.`]], ['Je compare', [chaine(tri, (x) => MP(x.c, x.n)), '§SCHEMA§']], ['Je justifie', L.map((x) => `Le ${M(x.c)} a ${x.n} chance${x.n > 1 ? 's' : ''} sur ${n}.`)], ['Je réponds', [`${cap(fl)} a le ${plus ? 'plus' : 'moins'} de chances de s’arrêter sur le ${M(bon.c)}.`]]] });
  }
  if (kind === 'pic') {
    const sorte = pick(r, ['possible', 'impossible', 'certain']);
    let L, c;
    if (sorte === 'certain') { c = pick(r, CO); L = [{ c, n: ri(r, 4, 9) }]; }
    else { L = comptes(2, { max: 7 }); c = sorte === 'possible' ? pick(r, L).c : pick(r, CO.filter((x) => !L.some((y) => y.c === x))); }
    const tot = L.reduce((a, x) => a + x.n, 0);
    const opts = ['possible, mais pas certain', 'impossible', 'certain'];
    const bon = { possible: 0, impossible: 1, certain: 2 }[sorte];
    const k = L.find((x) => x.c === c)?.n || 0;
    const ev = `${O.v === 'obtient' ? 'Obtenir' : O.v === 'prend' ? 'Prendre' : 'Tirer'} ${un} ${O.s} ${A(c)}`;
    return finir({ type: 'prob-pic', docs: [{ type: 'urne', ordre: ordre(L) }], comptes: L.map((x) => ({ c: x.c, n: x.n })),
      schema: { t: 'prob', situation: { titre: O.D, pions: L.map((x) => ({ c: x.c, n: x.n })) }, evenements: [{ txt: `${O.s} ${A(c)}`, proba: `${k} sur ${tot}` }], comparaison: { txt: opts[bon], unknown: true } },
      enonce: `${intro}${tirer} __${ev}, c’est…__`, choix: { q: `${ev}, c’est…`, options: opts, bonne: bon },
      indice: 'Possible : peut se produire. Impossible : ne peut pas se produire. Certain : se produira forcément.',
      corr: [['J’observe', obs(L, tot)], ['Je compare', [k ? `Il y a ${NB(c, k)} sur ${tot}.` : `Il n’y a aucun${O.g === 'f' ? 'e' : ''} ${O.s} ${A(c)} dans ${O.dans}.`, '§SCHEMA§']], ['Je justifie', [sorte === 'certain' ? `${O.g === 'f' ? 'Toutes les' : 'Tous les'} ${O.p} sont de cette couleur : cela se produira forcément.` : sorte === 'impossible' ? `Il n’y en a aucun${O.g === 'f' ? 'e' : ''} : cela ne peut pas se produire.` : 'Il y en a, mais il y a aussi d’autres couleurs : cela peut se produire, mais pas forcément.']], ['Je réponds', [`${ev}, c’est ${opts[bon]}.`]]] });
  }
  const tot = ri(r, 6, 10), c = pick(r, CO), a = ri(r, 1, tot - 1);
  let b; do b = ri(r, 1, tot - 1); while (b === a);
  const autre = pick(r, CO.filter((x) => x !== c));
  const LA = [{ c, n: a }, { c: autre, n: tot - a }], LB = [{ c, n: b }, { c: autre, n: tot - b }];
  const bon = a > b ? 0 : 1, D = O.D, fem = /^(Boîte|Urne|Trousse)$/.test(D), dpl = D === 'Bocal' ? 'bocaux' : `${D.toLowerCase()}s`, le = fem ? (D === 'Urne' ? 'l’' : 'la ') : 'le ';
  return finir({ type: 'prob-deux', docs: [{ type: 'urne', ordre: ordre(LA), titre: `${D} A` }, { type: 'urne', ordre: ordre(LB), titre: `${D} B` }], comptes: [{ c, n: a, sac: 'A' }, { c, n: b, sac: 'B' }],
    enonce: `${intro}Il y a deux ${dpl} : chacun${fem ? 'e' : ''} contient ${tot} ${O.p}. __Dans quel${fem ? 'le' : ''} ${D.toLowerCase()} a-t-on le plus de chances d’obtenir ${un} ${O.s} ${A(c)} ?__`,
    choix: { q: 'Le plus de chances :', options: [`${D} A`, `${D} B`, 'autant dans les deux'], bonne: bon },
    schema: { t: 'prob', situation: { txt: `${D} A et ${D} B : ${tot} ${O.p} chacun${fem ? 'e' : ''}` }, evenements: [{ txt: `${O.s} ${A(c)} : ${D} A`, proba: `${a} sur ${tot}` }, { txt: `${O.s} ${A(c)} : ${D} B`, proba: `${b} sur ${tot}` }], comparaison: { txt: a > b ? `${D} A > ${D} B` : `${D} B > ${D} A`, unknown: true } },
    indice: `Les deux contiennent le même nombre de ${O.p} : je compare le nombre de ${O.p} ${AP(c)}.`,
    corr: [['J’observe', [`${D} A : ${NB(c, a)} sur ${tot}. ${D} B : ${NB(c, b)} sur ${tot}.`]], ['Je compare', [`${Math.max(a, b)} > ${Math.min(a, b)}`, '§SCHEMA§']], ['Je justifie', [`${D} A : ${a} chance${a > 1 ? 's' : ''} sur ${tot} ; ${D} B : ${b} chance${b > 1 ? 's' : ''} sur ${tot}.`]], ['Je réponds', [`On a le plus de chances d’obtenir ${un} ${O.s} ${A(c)} avec ${le}${D.toLowerCase()} ${bon ? 'B' : 'A'}.`]]] });
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
