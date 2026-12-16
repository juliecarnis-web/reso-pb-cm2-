// Tests Node (aucune dépendance) : node tests/run.mjs
// Étape 1 : chapitres, leçons 0 à 2 (exemples guidés et « À toi de jouer »), réponses RECALCULÉES indépendamment,
// vérification des réponses (écritures équivalentes), unités, schémas, typographie, ressources, sécurité du dépôt.
import { readFileSync, existsSync } from 'node:fs';
import { NOTIONS } from '../public/js/content/notions.js';
import { LECONS, DESSIN } from '../public/js/content/lecons.js';
import { RESSOURCES, SITES } from '../public/js/content/ressources.js';
import { resultat, verifier, phraseRep, correctionHtml, framesOf, calcLine } from '../public/js/pb/probleme.js';
import { schemaSvg, schemaSteps } from '../public/js/pb/schema.js';
import { md, typo, memeGrandeur, N } from '../public/js/pb/texte.js';
import { fmt } from '../public/js/pose/num.js';

let ok = 0, ko = 0;
const t = (name, cond, info = '') => { if (cond) ok++; else { ko++; console.log('✗', name, info); } };

// ── Recalcul indépendant (entiers BigInt en centièmes ; aucune fonction de l'appli) ──
const C100 = (s) => { const [i, f = ''] = String(s).replace(/\s/g, '').split(','); return BigInt(i) * 100n + BigInt((f + '00').slice(0, 2)); };
function indep([op, a, b, ...autres]) {
  const x = C100(a), y = C100(b);
  if (op === 'add') return x + y + autres.reduce((s2, v) => s2 + C100(v), 0n);
  if (op === 'sub') return x - y;
  if (op === 'mul') return (x * y) / 100n;
  return ((x / y) * 100n); // division entière (quotient)
}

// ── Chapitres ──
t('7 chapitres numérotés 0 à 6', NOTIONS.length === 7 && NOTIONS.every((n, k) => n.n === k && n.id === String(k)));
t('chapitres prêts = 0 à 6', NOTIONS.filter((n) => n.pret).map((n) => n.id).join() === '0,1,2,3,4,5,6');
t('titres de la progression', NOTIONS[0].title === 'Les problèmes de parties-tout et de comparaison' && NOTIONS[3].title === 'Proportionnalité et mesures, et vitesses, et échelles');

// ── Leçons ──
const textes = [];
for (const n of NOTIONS.filter((x) => x.pret)) {
  const C = LECONS[n.n];
  t(`leçon ${n.n} présente`, !!C);
  t(`leçon ${n.n} : vocabulaire, méthode, à retenir`, C.vocab.length >= 4 && C.methode.length >= 5 && C.retenir.length > 20);
  t(`leçon ${n.n} : mascotte`, existsSync(`public/assets/img/${C.mascotte}.jpg`));
  textes.push(C.intro, C.retenir, ...C.vocab.flat(), ...C.methode, ...(C.attention || []), ...(C.savoir || []), ...(C.relations || []), ...(C.competences || []));
  for (const b of C.retiens) { const svg = schemaSvg(b.schema); t(`leçon ${n.n} : schéma « ${b.titre} »`, svg.startsWith('<svg') && !/undefined|NaN/.test(svg)); textes.push(b.titre, ...b.lignes); }
  t(`leçon ${n.n} : au moins 2 exemples guidés`, C.exemples.length >= 2);
  t(`leçon ${n.n} : au moins 3 problèmes « À toi de jouer »`, C.jouer.length >= 3);
  t(`leçon ${n.n} : schéma dans chaque problème`, [...C.exemples, ...C.jouer].every((P) => P.schema && schemaSvg(P.schema).startsWith('<svg')));
  if (C.interactif) for (const P of C.jouer) {
    t(`${n.n} · ${P.source} : étapes interactives`, P.etapes?.length >= 1 && P.etapes.every((e) => ['tableau', 'utiles', 'compter', 'choix', 'expression', 'remplacer', 'calcul', 'phrase'].includes(e)));
    if (P.choix) t(`${n.n} · ${P.source} : bonne réponse parmi les choix`, P.choix.options[P.choix.bonne] != null && new Set(P.choix.options).size === P.choix.options.length);
    if (P.comptes) t(`${n.n} · ${P.source} : les comptes correspondent au document`, P.comptes.every((x) => (P.docs[0].ordre || P.docs[0].secteurs).filter((c) => c === x.c).length === x.n));
    if (P.expression) { const v = Object.fromEntries(P.lettres.map((x) => [x.l, x.v])); const ex = P.expression.replace(/ = x$/, '').replace(/[abc]/g, (k) => v[k]).replace(/×/g, '*').replace(/−/g, '-').replace(/÷/g, '/'); t(`${n.n} · ${P.source} : l’expression donne la réponse`, String(Function(`return ${ex}`)()) === P.rep); }
    if (P.tableau) t(`${n.n} · ${P.source} : total du tableau`, P.tableau.cases.reduce((a, c) => a + Number(c.rep), 0) === P.tableau.total);
  }
  for (const P of [...C.exemples, ...C.jouer]) {
    const nom = `${n.n} · ${P.source || P.id}`;
    const H0 = correctionHtml(P);
    t(`${nom} : correction en 4 étapes avec le schéma`, (H0.match(/class="cstep"/g) || []).length === 4 && /<svg class="schema/.test(H0) && !/undefined|NaN/.test(H0));
    if (!P.phrase) continue; // probabilités : réponse à choisir (vérifiée plus haut)
    if (!P.calculs.length) { t(`${nom} : lecture du document (réponse sur le document)`, JSON.stringify(P.docs || '').includes(P.rep) || P.tableau?.total === Number(P.rep) || new RegExp(`\\b${P.rep}\\b`).test(P.enonce)); }
    // réponse recalculée indépendamment, égale à la réponse écrite et au résultat du code
    const last = P.calculs[P.calculs.length - 1];
    if (last) t(`${nom} : réponse recalculée`, indep(last) === C100(P.rep), `${indep(last)} ≠ ${P.rep}`);
    t(`${nom} : résultat du code`, fmt(resultat(P)) === fmt(N(P.rep)));
    // chaque calcul intermédiaire utilise des nombres de l'énoncé ou d'un calcul précédent
    const connus = new Set([...(P.enonce.match(/\d[\d ]*(,\d+)?/g) || []), ...(P.conv || [])].map((s) => C100(s.trim())));
    P.calculs.forEach((c, k) => {
      t(`${nom} : calcul ${k + 1} sans nombre inventé`, c.slice(1).every((v) => connus.has(C100(v))), c.join(' '));
      connus.add(indep(c));
    });
    t(`${nom} : pas de résultat négatif`, P.calculs.every((c) => indep(c) >= 0n));
    t(`${nom} : divisions exactes sauf partage avec reste annoncé`, P.calculs.every((c) => c[0] !== 'div' || C100(c[1]) % C100(c[2]) === 0n || /reste|totalement/.test(P.enonce + (P.dire || []).flat().join(' '))));
    // vérification de la réponse
    const u = P.unites ? P.u : undefined;
    t(`${nom} : bonne réponse acceptée`, verifier(P, P.rep, u).ok);
    t(`${nom} : écriture équivalente acceptée (${P.rep},0)`, verifier(P, `${P.rep},0`, u).ok);
    t(`${nom} : espace des milliers acceptée`, verifier(P, fmt(N(P.rep)), u).ok);
    t(`${nom} : réponse fausse refusée`, !verifier(P, String(Number(P.rep) + 1), u).ok);
    if (P.calculs.length > 1) t(`${nom} : étape intermédiaire reconnue`, verifier(P, fmt(calcLine(P.calculs[0]).val), u).code === 'inter');
    if (P.unites) {
      t(`${nom} : unité obligatoire`, verifier(P, P.rep, '').code === 'unite');
      const autre = P.unites.find((x) => x !== P.u);
      if (autre) t(`${nom} : nombre juste, unité fausse`, verifier(P, P.rep, autre).code === 'unite' || verifier(P, P.rep, autre).ok === false);
    }
    t(`${nom} : phrase réponse contient la réponse`, phraseRep(P).includes(fmt(N(P.rep))));
    t(`${nom} : phrase réponse avec {}`, (P.phrase.match(/\{\}/g) || []).length === 1);
    // correction et exemple guidé
    const H = correctionHtml(P);
    t(`${nom} : correction en 4 étapes`, (H.match(/class="cstep"/g) || []).length === 4 && !/undefined|NaN/.test(H));
    if (C.interactif && C.jouer.includes(P)) { textes.push(P.enonce, P.phrase, P.indice || ''); continue; }
    const F = framesOf(P);
    t(`${nom} : images de l'exemple guidé`, F.length === 4 + schemaSteps(P.schema) && F.every((f) => !/undefined|NaN/.test(f.html)));
    if (P.diapo) for (let k = 1; k <= 4; k++) t(`${nom} : diapositive ${k}`, existsSync(`public/assets/img/diapo-${P.diapo}-${k}.jpg`));
    for (let u2 = 1; u2 <= schemaSteps(P.schema); u2++) t(`${nom} : schéma étape ${u2}`, !/undefined|NaN/.test(schemaSvg(P.schema, { upto: u2 })));
    textes.push(P.enonce, P.phrase, P.indice || '', ...(P.dire || []).flat());
  }
}
for (const k of Object.keys(DESSIN)) t(`textes de dessin ${k}`, DESSIN[k].length === schemaSteps({ t: k }));

// ── Unités et écritures équivalentes ──
t('3,5 = 3,50', memeGrandeur(N('3,5'), 'm', N('3,50'), 'm'));
t('2 957 m = 2,957 km', memeGrandeur(N('2,957'), 'km', N('2957'), 'm'));
t('1,82 m = 182 cm', memeGrandeur(N('1,82'), 'm', N('182'), 'cm'));
t('1,5 h = 90 min', memeGrandeur(N('1,5'), 'h', N('90'), 'min'));
t('53 € = 5 300 centimes', memeGrandeur(N('5300'), 'centimes', N('53'), '€'));
t('2 kg ≠ 2 g', !memeGrandeur(N('2'), 'g', N('2'), 'kg'));
t('m et kg incomparables', !memeGrandeur(N('5'), 'kg', N('5'), 'm'));

// ── Typographie française (textes rendus) ──
for (const s of textes.filter(Boolean)) {
  const r = md(s).replace(/<[^>]+>/g, '');
  t('apostrophe courbe', !r.includes("'"), s);
  t('espace insécable avant ? ! : ;', !/ [?!:;]/.test(r) && !/[^\s\u00a0\u202f(][?!;]/.test(r.replace(/&\w+;/g, '')), s);
}
t('typo : milliers', typo('5 635 €') === '5\u202f635\u00a0€');

// ── Ressources ──
for (const k of ['0', '1', '2', '3', '4', '5']) t(`vidéo du chapitre ${k}`, RESSOURCES.filter((r) => r.notion === k && r.type === 'video').length === 1);
t('pas de vidéo au chapitre 6', !RESSOURCES.some((r) => r.notion === '6'));
t('liens en https, sans suivi', [...RESSOURCES, ...SITES].every((r) => r.url.startsWith('https://') && !/[?&]si=/.test(r.url)));
t('2 sites complémentaires', SITES.length === 2);

// ── Sécurité du dépôt ──
const gi = readFileSync('.gitignore', 'utf8').split('\n').map((s) => s.trim());
for (const x of ['prive/', 'dist/', '__pycache__/']) t(`.gitignore contient ${x}`, gi.includes(x));

console.log(`${ko ? '✗' : '✓'} ${ok} tests réussis, ${ko} échec(s)`);
process.exit(ko ? 1 : 0);
