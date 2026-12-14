// Chapitre 3 — Proportionnalité : mesures (prix, masses, quantités), vitesses, échelles.
// Contextes tirés des banques de la classe (Pro, Pro+, ProX, ProU) et de la vie de l'école.
// Chaque situation peut être posée dans les deux sens : on cherche la grandeur B (le prix, la masse…) ou la grandeur A
// (le nombre de personnes, la durée…).
// Niveau 1 : coefficient entier (× 2 à × 10, ou ÷) ou valeur pour 1 donnée (1 h, 1 cm, 1 objet).
// Niveau 2 : passage à l'unité (5 → 1 → 7) ; une donnée inutile une fois sur trois.
// Niveau 3 : somme de colonnes (20 et 10 → 30), prix unitaire décimal (5 m pour 11 € → 6 m), durée avec demi-heure
//            (4 h 30 = 4,5 h), échelle avec conversion (réponse en m ou en km), donnée inutile une fois sur deux.
import { placeInutile, ri, pick, rm, n, prenom, c2, s2, cap, T } from './outils.js';
import { fini } from './commun.js';

// A, B : en-têtes des lignes du tableau ; uv : valeur de B pour 1 unité de A ; aR : valeurs de A ; s : situation 1 ({a}, {x}) ;
// qB/pB : on cherche B pour {b} ; qA/pA : on cherche A pour {y} ; uB, uA : unités des réponses ; un : la valeur pour 1 est naturelle ;
// dec : prix au centime possible (niveau 3) ; m : multiple de uv.
const PRO = [
  { A: 'Personnes', B: 'Farine (g)', uv: [25, 60], m: 5, aR: [2, 8], uB: 'g', uA: 'personnes', s: 'Pour une recette de crêpes pour [[{a} personnes]], il faut [[{x} g]] de farine.', qB: 'Quelle masse de farine faut-il pour {b} personnes ?', pB: 'Pour {b} personnes, il faut {} de farine.', qA: 'Pour combien de personnes peut-on faire la recette avec {y} g de farine ?', pA: 'On peut faire la recette pour {} personnes.' },
  { A: 'Personnes', B: 'Lait (cl)', uv: [10, 25], m: 5, aR: [2, 8], uB: 'cl', uA: 'personnes', s: 'Pour une recette de gâteau pour [[{a} personnes]], il faut [[{x} cl]] de lait.', qB: 'Quelle quantité de lait faut-il pour {b} personnes ?', pB: 'Pour {b} personnes, il faut {} de lait.', qA: 'Pour combien de personnes peut-on faire le gâteau avec {y} cl de lait ?', pA: 'On peut faire le gâteau pour {} personnes.' },
  { A: 'Personnes', B: 'Chocolat (g)', uv: [30, 60], m: 5, aR: [2, 6], uB: 'g', uA: 'personnes', s: 'Pour une mousse au chocolat pour [[{a} personnes]], il faut [[{x} g]] de chocolat noir.', qB: 'Quelle masse de chocolat faut-il pour {b} personnes ?', pB: 'Pour {b} personnes, il faut {} de chocolat.', qA: 'Pour combien de personnes peut-on faire la mousse avec {y} g de chocolat ?', pA: 'On peut faire la mousse pour {} personnes.' },
  { A: 'Cahiers', B: 'Prix (€)', uv: [2, 4], aR: [2, 6], uB: '€', uA: 'cahiers', dec: [110, 290], s: '[[{a} cahiers]] identiques coûtent [[{x} €]].', qB: 'Combien coûtent {b} cahiers ?', pB: '{b} cahiers coûtent {}.', qA: 'Combien de cahiers peut-on acheter avec {y} € ?', pA: 'On peut acheter {} cahiers.' },
  { A: 'Places', B: 'Prix (€)', uv: [5, 9], aR: [2, 6], uB: '€', uA: 'places', dec: [550, 890], s: '[[{a} places]] de cinéma coûtent [[{x} €]].', qB: 'Combien coûtent {b} places ?', pB: '{b} places coûtent {}.', qA: 'Combien de places peut-on acheter avec {y} € ?', pA: 'On peut acheter {} places.' },
  { A: 'Tickets', B: 'Prix (€)', uv: [2, 3], aR: [2, 6], uB: '€', uA: 'tickets', dec: [120, 250], s: 'À la fête foraine, [[{a} tickets]] de manège coûtent [[{x} €]].', qB: 'Combien coûtent {b} tickets ?', pB: '{b} tickets coûtent {}.', qA: 'Combien de tickets peut-on acheter avec {y} € ?', pA: 'On peut acheter {} tickets.' },
  { A: 'Pains', B: 'Prix (€)', uv: [1, 2], aR: [2, 6], uB: '€', uA: 'pains au chocolat', dec: [110, 160], s: 'À la boulangerie, [[{a} pains au chocolat]] coûtent [[{x} €]].', qB: 'Combien coûtent {b} pains au chocolat ?', pB: '{b} pains au chocolat coûtent {}.', qA: 'Combien de pains au chocolat peut-on acheter avec {y} € ?', pA: 'On peut acheter {} pains au chocolat.' },
  { A: 'Masse (kg)', B: 'Prix (€)', uv: [2, 5], aR: [2, 5], uB: '€', uA: 'kg', dec: [180, 390], s: 'Au marché, [[{a} kg]] de pommes coûtent [[{x} €]].', qB: 'Combien coûtent {b} kg de pommes ?', pB: '{b} kg de pommes coûtent {}.', qA: 'Quelle masse de pommes peut-on acheter avec {y} € ?', pA: 'On peut acheter {} de pommes.' },
  { A: 'Longueur (m)', B: 'Prix (€)', uv: [2, 5], aR: [2, 5], uB: '€', uA: 'm', dec: [120, 480], s: 'Mamie a acheté [[{a} mètres]] de ruban et a payé [[{x} €]].', qB: 'Combien coûtent {b} mètres du même ruban ?', pB: '{b} mètres de ruban coûtent {}.', qA: 'Quelle longueur de ruban peut-on acheter avec {y} € ?', pA: 'On peut acheter {} de ruban.' },
  { A: 'Machines', B: 'Boîtes', uv: [120, 480], m: 5, aR: [2, 6], uB: 'boîtes', uA: 'machines', s: 'Dans une usine, [[{a} machines]] identiques fabriquent [[{x} boîtes]] par jour.', qB: 'Combien de boîtes fabriqueraient {b} machines ?', pB: '{b} machines fabriqueraient {} boîtes.', qA: 'Combien de machines faut-il pour fabriquer {y} boîtes par jour ?', pA: 'Il faut {} machines.' },
  { A: 'Voitures', B: 'Eau (l)', uv: [40, 60], m: 5, aR: [2, 5], uB: 'l', uA: 'voitures', s: 'Dans une station de lavage, il faut [[{x} litres]] d’eau pour laver [[{a} voitures]].', qB: 'Quelle quantité d’eau faut-il pour laver {b} voitures ?', pB: 'Pour laver {b} voitures, il faut {}.', qA: 'Combien de voitures peut-on laver avec {y} litres ?', pA: 'On peut laver {} voitures.' },
  { A: 'Eau de mer (l)', B: 'Sel (g)', uv: [30, 35], aR: [2, 6], uB: 'g', uA: 'l', s: 'Dans les marais salants, on récupère [[{x} g]] de sel avec [[{a} litres]] d’eau de mer.', qB: 'Quelle masse de sel obtient-on avec {b} litres d’eau de mer ?', pB: 'On obtient {} de sel.', qA: 'Combien de litres d’eau de mer faut-il pour obtenir {y} g de sel ?', pA: 'Il faut {} d’eau de mer.' },
  { A: 'Costumes', B: 'Tissu (m)', uv: [2, 4], aR: [2, 6], uB: 'm', uA: 'costumes', s: 'Avec [[{x} mètres]] de tissu, {qui} peut coudre [[{a} costumes]] pour le spectacle.', qB: 'Quelle longueur de tissu faut-il pour {b} costumes ?', pB: 'Il faut {} de tissu.', qA: 'Combien de costumes peut-on coudre avec {y} mètres de tissu ?', pA: 'On peut coudre {} costumes.' },
  { A: 'Élèves', B: 'Feuilles', uv: [2, 5], aR: [3, 9], uB: 'feuilles', uA: 'élèves', s: 'Pour la leçon de géométrie, la maîtresse prépare [[{x} feuilles]] pour [[{a} élèves]].', qB: 'Combien de feuilles faut-il pour {b} élèves ?', pB: 'Il faut {} feuilles.', qA: 'Pour combien d’élèves suffisent {y} feuilles ?', pA: '{y} feuilles suffisent pour {} élèves.' },
  { A: 'Briques', B: 'Hauteur (cm)', uv: [6, 9], aR: [5, 15], bMax: 40, uB: 'cm', uA: 'briques', s: 'Un maçon empile [[{a} briques]] identiques : le muret mesure [[{x} cm]] de haut.', qB: 'Quelle serait la hauteur d’un muret de {b} briques ?', pB: 'Le muret mesurerait {}.', qA: 'Combien de briques faut-il pour un muret de {y} cm ?', pA: 'Il faut {} briques.' },
  { A: 'Jours', B: 'Œufs pondus', uv: [2000, 2500], m: 100, aR: [2, 5], uB: 'œufs', uA: 'jours', s: 'Une reine des abeilles pond environ [[{x} œufs]] en [[{a} jours]], le même nombre chaque jour.', qB: 'Combien d’œufs pond-elle en {b} jours ?', pB: 'Elle pond {} œufs en {b} jours.', qA: 'En combien de jours pond-elle {y} œufs ?', pA: 'Elle les pond en {} jours.' },
  { A: 'Distance (km)', B: 'Essence (l)', uv: [5, 8], aR: [2, 3], aMul: 100, uB: 'l', uA: 'km', s: 'La voiture de {qui} consomme [[{x} litres]] d’essence pour [[{a} km]].', qB: 'Quelle quantité d’essence faut-il pour {b} km ?', pB: 'Il faut {} d’essence.', qA: 'Combien de kilomètres peut-on parcourir avec {y} litres ?', pA: 'On peut parcourir {}.' },
  { A: 'Durée (h)', B: 'Distance (km)', uv: [4, 6], aR: [1, 1], un: true, uB: 'km', uA: 'h', s: 'Le groupe de randonneurs de {qui} marche à vitesse régulière : il parcourt [[{x} km]] en [[{a} heure]].', qB: 'Quelle distance parcourt-il en {b} heures ?', pB: 'En {b} heures, il parcourt {}.', qA: 'Combien d’heures lui faut-il pour parcourir {y} km ?', pA: 'Il lui faut {} heures.' },
  { A: 'Durée (h)', B: 'Distance (km)', uv: [12, 20], aR: [1, 1], un: true, uB: 'km', uA: 'h', s: '{qui} roule à vélo à vitesse régulière : {il} parcourt [[{x} km]] en [[{a} heure]].', qB: 'Quelle distance parcourt-{il} en {b} heures ?', pB: 'En {b} heures, {qui} parcourt {}.', qA: 'Combien d’heures faut-il à {qui} pour parcourir {y} km ?', pA: 'Il lui faut {} heures.' },
  { A: 'Durée (h)', B: 'Distance (km)', uv: [45, 90], m: 5, aR: [1, 1], un: true, uB: 'km', uA: 'h', s: 'Le car de la sortie scolaire roule à vitesse régulière : il parcourt [[{x} km]] en [[{a} heure]].', qB: 'Quelle distance parcourt-il en {b} heures ?', pB: 'En {b} heures, le car parcourt {}.', qA: 'Combien d’heures faut-il au car pour parcourir {y} km ?', pA: 'Il lui faut {} heures.' },
  { A: 'Plan (cm)', B: 'Réalité (m)', uv: [2, 20], aR: [1, 1], un: true, uB: 'm', uA: 'cm', s: 'Sur le plan du musée, [[{a} cm]] représente [[{x} m]] dans la réalité.', qB: 'Sur le plan, l’entrée et la salle des dinosaures sont à {b} cm. Quelle est la distance réelle ?', pB: 'La distance réelle est de {}.', qA: 'Deux salles sont à {y} m l’une de l’autre. Quelle distance les sépare sur le plan ?', pA: 'Sur le plan, elles sont à {}.' },
  { A: 'Maquette (cm)', B: 'Réalité (m)', uv: [2, 5], aR: [1, 1], un: true, uB: 'm', uA: 'cm', s: 'Pour la maquette du château, [[{a} cm]] représente [[{x} m]] dans la réalité.', qB: 'La façade mesure {b} cm sur la maquette. Quelle est sa largeur réelle ?', pB: 'La façade mesure {} de large.', qA: 'Une tour mesure {y} m de haut. Combien mesure-t-elle sur la maquette ?', pA: 'Sur la maquette, la tour mesure {}.' },
  { A: 'Euros (€)', B: 'Yens (¥)', uv: [120, 160], m: 5, aR: [10, 40], aStep: 10, uB: 'yens', uA: '€', s: 'Lorsque {qui} se rend au Japon, {il} échange [[{a} euros]] contre [[{x} yens]].', qB: 'Combien de yens obtiendra-t-{il} avec {b} euros ?', pB: 'Avec {b} euros, {qui} obtiendra {} yens.', qA: 'Combien d’euros faut-il échanger pour obtenir {y} yens ?', pA: 'Il faut échanger {}.' },
  { A: 'Chats', B: 'Croquettes (g)', uv: [50, 80], m: 5, aR: [2, 4], uB: 'g', uA: 'chats', s: 'Au refuge, [[{a} chats]] mangent [[{x} g]] de croquettes par jour.', qB: 'Quelle masse de croquettes mangent {b} chats par jour ?', pB: '{b} chats mangent {} de croquettes par jour.', qA: 'Combien de chats peut-on nourrir par jour avec {y} g de croquettes ?', pA: 'On peut nourrir {} chats.' },
];

const DIRE = (calc) => [['Je repère les deux grandeurs et je vérifie qu’elles sont proportionnelles.'], ['Je construis le tableau de proportionnalité.'], [calc, 'Je vérifie que le résultat est vraisemblable et j’écris l’unité.'], []];
const pro = (rows, cols, fleches) => ({ t: 'pro', rows, cols, fleches });

export function gen3(r, niveau, seed) {
  const N = niveau, P1 = prenom(r);
  const withInu = N === 2 ? r() < 1 / 3 : N === 3 && r() < 0.5;
  const o = { qui: P1.p, il: P1.f ? 'elle' : 'il', Il: P1.f ? 'Elle' : 'Il', inu: withInu ? '§INU§ ' : '' };
  const finir = (P) => { const t = placeInutile(r, P, P1.p); return fini({ ...P, inutiles: [...(P.inutiles || []), ...t] }, { niveau, ch: 3, seed }); };
  const kind = N === 1 ? 'coef' : N === 2 ? 'unite' : pick(r, ['lin', 'lin', 'add2', 'add2', 'dec', 'vit45', 'ech3']);
  const sens = pick(r, ['B', 'B', 'A']); // on cherche surtout B, parfois A

  if (kind === 'coef' || kind === 'unite' || kind === 'lin') {
    const C = pick(r, PRO.filter((c) => (kind === 'coef' ? true : kind === 'lin' ? !c.un && !c.aMul : !c.un))), m = C.m || 1, k1 = C.aMul || 1;
    const uv = rm(r, C.uv[0], C.uv[1], m);
    let a = (C.un ? 1 : ri(r, C.aR[0], C.aR[1])) * k1 * (C.aStep ? C.aStep / 10 : 1);
    if (C.aStep) a = pick(r, [10, 20, 40]);
    let b, fl, cols, calc;
    if (kind === 'coef') {
      const k = pick(r, C.un ? [2, 3, 4, 5, 6, 7, 8] : [2, 3, 4, 5, 10]);
      const div = !C.un && !C.aMul && r() < 0.35 && a % 2 === 0;
      if (div) { b = a / 2; } else b = a * k;
      const kk = div ? 2 : k;
      fl = [{ de: 0, a: 1, txt: `${div ? '÷' : '×'} ${kk}` }];
      calc = (x) => [[div ? 'div' : 'mul', String(x), String(kk)]];
      o.conv = [String(kk)];
    } else if (kind === 'unite') {
      do b = ri(r, 2, 15) * k1; while (b === a || (b / k1) % (a / k1) === 0 || (a / k1) % (b / k1) === 0);
      fl = [{ de: 0, a: 1, txt: `÷ ${n(a)}` }, { de: 1, a: 2, txt: `× ${n(b)}` }];
      o.conv = ['1'];
    } else { // lin : a et a/2 → a + a/2
      if (a % 2) a *= 2;
      b = a + a / 2; fl = [{ de: 0, a: 1, txt: '÷ 2' }]; o.conv = ['2'];
    }
    if (C.bMax && b > C.bMax) return gen3(r, niveau, seed);
    const x = a * uv / k1, y = b * uv / k1; // valeurs de B
    const v = { ...o, a, x, b, y };
    if (sens === 'A' && (kind !== 'lin')) {
      // on cherche A : on connaît b (B) — on inverse les rôles dans le tableau
      const enonce = `${T(C.s, v)} ${o.inu}__${T(C.qA, v)}__`;
      const calculs = kind === 'coef' ? [[calc(a)[0][0], String(a), calc(a)[0][2]]] : [['div', String(x), String(a / k1)], ['div', String(y), String(uv)], ...(k1 > 1 ? [['mul', String(b / k1), String(k1)]] : [])];
      const rep = b;
      const colsA = kind === 'coef' ? [[{ txt: n(a) }, { txt: n(x) }], [{ txt: '?', unknown: true }, { txt: n(y) }]] : [[{ txt: n(a) }, { txt: n(x) }], [{ txt: String(k1) }, { txt: n(uv) }], [{ txt: '?', unknown: true }, { txt: n(y) }]];
      return finir({ type: `pro-${kind}A`, enonce, schema: pro([C.A, C.B], colsA, fl), calculs, conv: [...o.conv, String(uv), String(k1), String(a / k1), String(b / k1)],
        phrase: T(C.pA, v), rep: String(rep), u: C.uA,
        indice: 'Je cherche la première grandeur : je fais sur elle la même opération que sur l’autre grandeur.',
        dire: DIRE(kind === 'coef' ? `Je passe de ${n(x)} à ${n(y)} avec le même coefficient que pour la première ligne.` : `Je passe par l’unité : pour ${k1 === 1 ? '1' : n(k1)}, ${n(uv)} ; puis je cherche combien de fois ${n(uv)} dans ${n(y)}.`),
        donnees: [n(a), n(x), n(y)] });
    }
    cols = kind === 'unite' ? [[{ txt: n(a) }, { txt: n(x) }], [{ txt: String(k1) }, { txt: n(uv) }], [{ txt: n(b) }, { txt: '?', unknown: true }]]
      : kind === 'lin' ? [[{ txt: n(a) }, { txt: n(x) }], [{ txt: n(a / 2) }, { txt: n(x / 2) }], [{ txt: n(b) }, { txt: '?', unknown: true }]]
        : [[{ txt: n(a) }, { txt: n(x) }], [{ txt: n(b) }, { txt: '?', unknown: true }]];
    const calculs = kind === 'coef' ? calc(x) : kind === 'unite' ? [['div', String(x), String(a / k1)], ['mul', String(uv), String(b / k1)]] : [['div', String(x), '2'], ['add', String(x), String(x / 2)]];
    return finir({ type: `pro-${kind}`, enonce: `${T(C.s, v)} ${o.inu}__${T(C.qB, v)}__`, schema: pro([C.A, C.B], cols, fl), calculs, conv: [...o.conv, String(k1), String(a / k1), String(b / k1)],
      phrase: T(C.pB, v), rep: String(y), u: C.uB,
      indice: kind === 'coef' ? 'Je cherche le coefficient : combien de fois plus (ou moins) ?' : kind === 'unite' ? 'Je passe par l’unité : je cherche d’abord la valeur pour 1.' : `${n(b)} = ${n(a)} + ${n(a / 2)} : je cherche d’abord la valeur pour ${n(a / 2)}.`,
      dire: DIRE(kind === 'coef' ? `Je fais la même opération sur les deux lignes (${fl[0].txt}).` : kind === 'unite' ? `Pour ${k1 === 1 ? '1' : n(k1)} : ${n(x)} ÷ ${n(a / k1)} = ${n(uv)} ; puis × ${n(b / k1)}.` : `Pour ${n(a / 2)} (la moitié) : ${n(x)} ÷ 2 = ${n(x / 2)}. Puis j’additionne les deux colonnes.`),
      donnees: [n(a), n(x), n(b)] });
  }
  if (kind === 'add2') { // deux colonnes connues → leur somme
    const C = pick(r, PRO.filter((c) => !c.un && !c.aMul && !c.aStep && c.uv[0] > 1)), uv = rm(r, C.uv[0], C.uv[1], C.m || 1);
    let a1 = ri(r, 2, 6), a2; do a2 = ri(r, 3, 9); while (a2 === a1);
    const b = a1 + a2; if (C.bMax && b > C.bMax) return gen3(r, niveau, seed);
    const x1 = a1 * uv, x2 = a2 * uv, v = { ...o, a: a1, x: x1, b };
    const s2 = T(C.s, { ...v, a: a2, x: x2 });
    const enonce = `${T(C.s, v)} On sait aussi que ${s2.charAt(0).toLowerCase()}${s2.slice(1)} ${o.inu}__${T(C.qB, v)}__`.replace('que à', 'qu’à').replace('que avec', 'qu’avec').replace('que au', 'qu’au').replace('que un', 'qu’un').replace('que une', 'qu’une').replace('que il', 'qu’il').replace('que elle', 'qu’elle');
    return finir({ type: 'pro-somme', enonce,
      schema: pro([C.A, C.B], [[{ txt: n(a1) }, { txt: n(x1) }], [{ txt: n(a2) }, { txt: n(x2) }], [{ txt: n(b) }, { txt: '?', unknown: true }]], [{ de: 0, a: 2, txt: `${a1} + ${a2}` }]),
      calculs: [['add', String(x1), String(x2)]], phrase: T(C.pB, v), rep: String(x1 + x2), u: C.uB,
      indice: `${b} = ${a1} + ${a2} : j’additionne les deux colonnes.`, dire: DIRE(`${b} = ${a1} + ${a2}, donc j’additionne ${n(x1)} et ${n(x2)}.`), donnees: [n(a1), n(x1), n(a2), n(x2), n(b)] });
  }
  if (kind === 'dec') { // prix unitaire au centime
    const C = pick(r, PRO.filter((c) => c.dec));
    let a, pu; do { a = pick(r, [2, 4, 5]); pu = rm(r, C.dec[0], C.dec[1], 10); } while ((a * pu) % 100 !== 0);
    let b; do b = ri(r, 2, 9); while (b === a);
    const x = (a * pu) / 100, v = { ...o, a, x, b };
    return finir({ type: 'pro-decimal', enonce: `${T(C.s, v)} ${o.inu}__${T(C.qB, v)}__`,
      schema: pro([C.A, C.B], [[{ txt: String(a) }, { txt: String(x) }], [{ txt: '1' }, { txt: c2(pu, true) }], [{ txt: String(b) }, { txt: '?', unknown: true }]], [{ de: 0, a: 1, txt: `÷ ${a}` }, { de: 1, a: 2, txt: `× ${b}` }]),
      calculs: [['divd', String(x), String(a)], ['mul', s2(pu), String(b)]], conv: ['1'], phrase: T(C.pB, v), rep: s2(pu * b), u: '€',
      indice: 'Je cherche d’abord le prix d’une unité (le résultat a une virgule).', dire: DIRE(`Prix pour 1 : ${x} ÷ ${a} = ${c2(pu, true)} € ; puis × ${b}.`), donnees: [String(a), `${x} €`, String(b)] });
  }
  if (kind === 'vit45') {
    const C = pick(r, PRO.filter((c) => c.A === 'Durée (h)')), v0 = rm(r, C.uv[0], C.uv[1], 2), h = ri(r, 1, 5);
    const v = { ...o, a: 1, x: v0 };
    const res = v0 * h + v0 / 2;
    return finir({ type: 'pro-vitesse45', enonce: `${T(C.s, v)} La sortie dure [[${h} h 30]]. ${o.inu}__Quelle distance est parcourue pendant cette sortie ?__`, conv: [`${h},5`, '1'],
      schema: pro(['Durée (h)', 'Distance (km)'], [[{ txt: '1' }, { txt: String(v0) }], [{ txt: `${h},5` }, { txt: '?', unknown: true }]], [{ de: 0, a: 1, txt: `× ${h},5` }]),
      calculs: [['mul', String(v0), `${h},5`]], phrase: 'Pendant la sortie, la distance parcourue est de {}.', rep: String(res), u: 'km',
      indice: `${h} h 30 = ${h},5 h (30 minutes, c’est une demi-heure).`, dire: DIRE(`${h} h 30 = ${h},5 h. Distance = ${v0} × ${h},5.`), donnees: [`${v0} km`, `${h} h 30`, `${h},5 h`] });
  }
  const e = pick(r, [100, 200, 250, 500]), c = ri(r, 4, 16) * (e === 250 ? 2 : 1), mm = e * c;
  const lieu = pick(r, [['une carte de randonnée', 'Le sentier entre deux refuges mesure', 'la longueur réelle du sentier', 'La longueur réelle du sentier est de {}.', 'la carte'], ['le plan de la ville', 'Le trajet entre l’école et la piscine mesure', 'la distance réelle', 'La distance réelle est de {}.', 'le plan'], ['la carte du parc naturel', 'Le tour du lac mesure', 'la longueur réelle du tour du lac', 'Le tour du lac mesure {} en réalité.', 'la carte']]);
  return finir({ type: 'pro-echelleKm', enonce: `Sur ${lieu[0]}, [[1 cm]] représente [[${e} m]]. ${lieu[1]} [[${c} cm]] sur ${lieu[4]}. ${o.inu}__Quelle est ${lieu[2]} ?__`,
    schema: pro(['Sur la carte (cm)', 'Réalité (m)'], [[{ txt: '1' }, { txt: String(e) }], [{ txt: String(c) }, { txt: '?', unknown: true }]], [{ de: 0, a: 1, txt: `× ${c}` }]),
    calculs: [['mul', String(e), String(c)]], phrase: lieu[3], rep: String(mm), u: 'm', unites: ['m', 'km'], conv: ['1'],
    indice: 'Je multiplie, puis je peux convertir en kilomètres (1 km = 1 000 m).', dire: DIRE(`${c} × ${e} m = ${n(mm)} m${mm % 1000 === 0 ? ` = ${mm / 1000} km` : ''}.`), donnees: ['1 cm', `${e} m`, `${c} cm`] });
}
