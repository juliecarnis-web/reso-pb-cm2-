// Leçons « Apprendre » : textes recopiés des mémos de leçon (LECON_PB) ; exemples guidés tirés des leçons et des
// diapositives (SLIDE_PB) ; « À toi de jouer » : problème de la leçon, puis problèmes de la banque CM2.
// Balisage : [[donnée]] entourée, __question__ soulignée, **gras** (voir pb/texte.js).
// Les corrections des cas litigieux (README, cas 1 et 2) sont appliquées.
//
// Problème (exemple guidé ou « À toi de jouer ») :
//   enonce, schema (voir pb/schema.js), calculs [[op, a, b], …] (le résultat est recalculé par le code),
//   phrase : phrase réponse à compléter ({} = la réponse), rep : réponse attendue, u : unité attendue,
//   unites : unités proposées à l'élève (sinon l'unité est imposée et écrite dans la phrase),
//   dire : textes des 4 étapes (facultatif), titres : titres des 4 étapes (facultatif), diapo : diapositive (exemple),
//   indice, source (provenance, pour l'enseignant),
//   conv : nombres déduits de l'énoncé (conversion 1 m 82 = 182 cm ; « le quart » = partager en 4).

const SLIDE = ['Je comprends et je code', 'Je modélise', 'Je calcule et je vérifie', 'Je réponds'];

// ── Documents et fabriques des leçons 04 à 06 (problèmes interactifs, comme dans S'entraîner) ──
const SPORTS = { type: 'bar', titre: 'Nombre d’élèves', sous: 'Le sport préféré des élèves de CM2', axe: 'Élèves', cats: [['Football', 35], ['Basket', 25], ['Handball', 20], ['Tennis de table', 15], ['Badminton', 15], ['Natation', 10]].map(([label, v]) => ({ label, v })), pas: 5, max: 40 };
const NOMS = { rouge: ['rouge', 'rouges'], bleu: ['bleu', 'bleus'], vert: ['vert', 'verts'], jaune: ['jaune', 'jaunes'] };
const NOMSF = { rouge: ['rouge', 'rouges'], bleu: ['bleue', 'bleues'], vert: ['verte', 'vertes'], jaune: ['jaune', 'jaunes'] };
/** Problème de probabilités interactif : compter, puis choisir. */
function PROB({ source, objet, genre, D, comptes, ordre, roue, enonce, q, options, bonne, indice, reponse }) {
  const A = genre === 'f' ? NOMSF : NOMS, tot = comptes.reduce((a, x) => a + x[1], 0), tri = [...comptes].sort((x, y) => y[1] - x[1]);
  const sg = objet === 'secteurs' ? 'secteur' : objet.replace(/s$/, '');
  const nb = (c, k) => `${k} ${k > 1 ? `${objet} ${A[c][1]}` : `${sg} ${A[c][0]}`}`;
  return {
    source, enonce, indice, objet, genre, ch: 5, etapes: ['compter', 'choix'], calculs: [], u: '',
    docs: [roue ? { type: 'roue', secteurs: roue } : { type: 'urne', ordre }], comptes: comptes.map(([c, n]) => ({ c, n })),
    choix: { q, options, bonne },
    schema: { t: 'prob', situation: { titre: D, ...(roue ? { roue, txt: `${tot} secteurs égaux` } : { pions: comptes.map(([c, n]) => ({ c, n })) }) }, evenements: tri.map(([c, n]) => ({ txt: objet === 'secteurs' ? A[c][0] : `${sg} ${A[c][0]}`, proba: `${n} sur ${tot}` })), comparaison: { txt: tri.map(([c], k) => `${k ? ' > ' : ''}${A[c][0]}`).join(''), unknown: true } },
    corr: [['J’observe', [`Il y a ${tot} ${objet} : ${comptes.map(([c, n]) => nb(c, n)).join(', ')}.`]], ['Je compare', [tri.map(([c, n]) => nb(c, n)).join(' > '), '§SCHEMA§']], ['Je justifie', tri.map(([c, n]) => `${objet === 'secteurs' ? `Le ${A[c][0]}` : `${genre === 'f' ? 'Une' : 'Un'} ${sg} ${A[c][0]}`} a ${n} chance${n > 1 ? 's' : ''} sur ${tot}.`)], ['Je réponds', [reponse]]],
  };
}
/** Problème algébrique interactif : choisir l'expression, remplacer, calculer, répondre. */
function ALG({ source, enonce, options, bonne, lettres, calculs, phrase, rep, u }) {
  const e = options[bonne], L = Object.entries(lettres), sub = e.replace(/[abc]/g, (l) => lettres[l][0].replace(/\B(?=(\d{3})+(?!\d))/g, ' '));
  return {
    source, enonce, ch: 6, etapes: ['expression', 'remplacer', 'calcul', 'phrase'], calculs, phrase, rep, u,
    choix: { q: 'Choisis l’expression algébrique qui convient.', options, bonne }, expression: e, lettres: L.map(([l, [v]]) => ({ l, v })),
    indice: 'Je repère ce que représente chaque lettre, puis l’opération qui relie les nombres.',
    schema: { t: 'alg', ligne: true, numeros: true, lettres: L.map(([l, [v, sens]]) => ({ l, v, sens })), expression: e, remplacement: sub, x: { txt: `x = ${rep}`, unknown: true } },
    corr: [['Je choisis', [`L’expression qui convient : **${e}**.`]], ['Je remplace', [L.map(([l, [v]]) => `${l} = ${v}`).join(' ; '), sub, '§SCHEMA§']], ['Je calcule', ['§CALC§', `x = ${rep}`]], ['Je réponds', ['§PHRASE§']]],
  };
}


export const LECONS = {
  0: {
    mascotte: 'mascotte-00',
    intro: 'Pour résoudre un problème, je comprends d’abord ce que je cherche avant de choisir la bonne opération et de calculer.',
    vocabTitre: 'Je comprends',
    vocab: [['Tout', 'la quantité totale.'], ['Partie', 'une quantité connue.'], ['Inconnue', 'ce que je dois trouver.'], ['Référence', 'la quantité de départ.'], ['Comparé', 'la quantité à comparer.'], ['Écart', 'la différence (plus ou moins).']],
    retiens: [
      { titre: 'Partie-tout', lignes: ['On connaît le tout et une partie.', 'On cherche l’autre partie.'], schema: { t: 'pt', tout: { txt: '' }, parts: [{ label: 'Partie connue', txt: '', val: 3 }, { label: 'Partie inconnue', txt: '', val: 2, unknown: true }] },
        variantes: [{ label: 'Je cherche une partie', schema: { t: 'pt', tout: { txt: '' }, parts: [{ label: 'Partie connue', txt: '', val: 3 }, { label: 'Partie inconnue', txt: '?', val: 2, unknown: true }] } },
          { label: 'Je cherche le tout', schema: { t: 'pt', tout: { txt: '?', unknown: true }, parts: [{ label: 'Partie connue', txt: '', val: 3 }, { label: 'Partie connue', txt: '', val: 2 }] } }] },
      { titre: 'Comparaison', lignes: ['On compare deux quantités.', 'On cherche l’écart (la différence).'], schema: { t: 'cmp', a: { label: 'Référence', val: 10, txt: '' }, b: { label: 'Comparé', val: 7, txt: '' }, ecart: { txt: '' } },
        variantes: [{ label: 'Je cherche l’écart', schema: { t: 'cmp', a: { label: 'Référence', val: 10, txt: '' }, b: { label: 'Comparé', val: 7, txt: '' }, ecart: { txt: '?', unknown: true } } },
          { label: 'Je cherche la grande quantité', schema: { t: 'cmp', a: { label: 'Référence', val: 10, txt: '?', unknown: true }, b: { label: 'Comparé', val: 7, txt: '' }, ecart: { txt: 'écart connu' } } },
          { label: 'Je cherche la petite quantité', schema: { t: 'cmp', a: { label: 'Référence', val: 10, txt: '' }, b: { label: 'Comparé', val: 7, txt: '?', unknown: true }, ecart: { txt: 'écart connu' } } }] },
    ],
    methode: ['**Je lis** la question.', '**Je fais** le schéma.', '**Je repère** ce que je connais et ce que je cherche.', '**Je choisis** la bonne opération (addition ou soustraction).', '**Je calcule.**', '**Je vérifie** si ma réponse est logique.', '**J’écris** une phrase réponse.'],
    attention: ['Je ne choisis pas une opération grâce aux mots-clés.', 'Je réponds bien à la question.', 'Je vérifie mes unités (kg, m, €…).'],
    retenir: 'Pour résoudre un problème, je comprends d’abord ce que je cherche avant de choisir la bonne opération et de calculer.',
    exemples: [
      {
        id: 'l00', chip: 'Partie-tout (leçon)', source: 'Leçon 00, exemple guidé',
        titres: ['Je fais le schéma', 'Je choisis l’opération', 'Je calcule', 'J’écris la phrase réponse'],
        enonce: 'Dans une école, il y a [[860 élèves]]. [[423]] sont des filles. __Combien y a-t-il de garçons ?__',
        schema: { t: 'pt', tout: { txt: '860 élèves' }, parts: [{ label: 'filles', txt: '423', val: 423 }, { label: 'garçons', txt: '?', val: 437, unknown: true }] },
        schemaAt: 0,
        dire: [[], ['Je cherche une partie : 860 − 423.'], [], []],
        calculs: [['sub', '860', '423']], phrase: 'Il y a {} garçons.', rep: '437', u: 'garçons',
      },
      {
        id: 'd00', chip: 'Partie-tout (diapo)', source: 'Diapositive, exercice 00', diapo: '00', titres: SLIDE,
        enonce: 'Un livreur charge [[1 400 kg]] de sacs de farine et de sucre dans son camion. Les sacs de farine pèsent [[540 kg]] en tout. __Quel est le poids total des sacs de sucre ?__',
        schema: { t: 'pt', tout: { txt: '1 400 kg' }, parts: [{ label: 'Farine', txt: '540 kg', val: 540 }, { label: 'Sucre', txt: '? kg', val: 860, unknown: true }] },
        dire: [['J’imagine la scène et je repère ce que je cherche.', '1 400 kg en tout : la farine (540 kg) et le sucre (? kg).'],
          ['Je connais le tout et une partie. Je cherche l’autre partie.', 'Farine + sucre = tout', '**Pour trouver une partie, je soustrais l’autre partie au tout.**'],
          ['Je cherche le poids des sacs de sucre : je fais une soustraction.', 'Je vérifie avec l’addition : 540 + 860 = 1 400.', '860 kg est inférieur à 1 400 kg : c’est cohérent.'],
          ['Je reprends les mots de la question et j’indique l’unité.']],
        calculs: [['sub', '1400', '540']], phrase: 'Le poids total des sacs de sucre est de {}.', rep: '860', u: 'kg',
        checklist: ['Une phrase complète', 'Le résultat', 'L’unité : kg'],
      },
      {
        id: 'd05', chip: 'Comparaison (diapo)', source: 'Diapositive, exercice 05', diapo: '05', titres: SLIDE,
        enonce: 'Mon père mesure [[1 m 82]]. Mon frère mesurait [[1 m 47]] l’année dernière, mais il a grandi, cette année, de [[15 cm]]. __Quelle est **maintenant** leur **différence de taille** ?__',
        schema: { t: 'cmp', a: { label: 'Père', val: 182, txt: '182 cm' }, b: { label: 'Frère', val: 162, txt: '162 cm' }, ecart: { txt: '? cm' } },
        dire: [['Je compare la taille de deux personnes : je cherche leur écart.', '**Attention :** je dois d’abord trouver la taille actuelle du frère.'],
          ['Je représente les deux tailles à partir du même point.', 'Préparation : 1 m 82 = 182 cm ; 1 m 47 = 147 cm.', 'Frère maintenant : 147 + 15 = 162 cm.', 'Petite taille + écart = grande taille'],
          ['Je calcule d’abord la taille actuelle du frère, puis la différence.', 'L’écart est de 20 cm.', 'Je vérifie : 162 + 20 = 182. Le frère reste plus petit que le père.'],
          ['Je reprends les mots de la question et je précise l’unité.', '**Mémo :** comparer, c’est chercher ce qui sépare deux quantités.']],
        conv: ['182', '147'], calculs: [['add', '147', '15'], ['sub', '182', '162']], phrase: 'Maintenant, leur différence de taille est de {}.', rep: '20', u: 'cm',
      },
    ],
    jouer: [
      {
        source: 'Banque CM2, période 1, semaine 2',
        enonce: 'Sami a économisé [[120 €]] en trois mois : [[27 €]] en janvier, [[40 €]] en février. __Combien a-t-il économisé en mars, le troisième mois ?__',
        indice: 'Je connais le tout (120 €) et deux parties (janvier et février). Je cherche la partie de mars.',
        schema: { t: 'pt', tout: { txt: '120 €' }, parts: [{ label: 'janvier', txt: '27 €', val: 27 }, { label: 'février', txt: '40 €', val: 40 }, { label: 'mars', txt: '? €', val: 53, unknown: true }] },
        dire: [['Je connais le tout et deux parties. Je cherche la troisième partie.'], [], ['J’additionne d’abord les parties connues, puis je soustrais leur somme au tout.', 'Je vérifie : 27 + 40 + 53 = 120.'], []],
        calculs: [['add', '27', '40'], ['sub', '120', '67']], phrase: 'En mars, Sami a économisé {}.', rep: '53', u: '€', unites: ['€', 'centimes'],
      },
      {
        source: 'Banque CM2, période 1, semaine 4',
        enonce: 'Le Mont Everest culmine à [[8 849 m]] et le Kilimandjaro à [[5 892 m]]. __Combien de mètres le Kilimandjaro mesure-t-il de moins que le Mont Everest ?__',
        indice: 'Je compare deux hauteurs : je cherche l’écart entre le Mont Everest et le Kilimandjaro.',
        schema: { t: 'cmp', a: { label: 'Everest', val: 8849, txt: '8 849 m' }, b: { label: 'Kilimandjaro', val: 5892, txt: '5 892 m' }, ecart: { txt: '? m' } },
        dire: [['Je compare deux quantités : je cherche l’écart.'], [], ['Pour trouver l’écart, je soustrais la petite hauteur à la grande.', 'Je vérifie : 5 892 + 2 957 = 8 849.'], []],
        calculs: [['sub', '8849', '5892']], phrase: 'Le Kilimandjaro mesure {} de moins que le Mont Everest.', rep: '2957', u: 'm', unites: ['m', 'km', 'cm'],
      },
      {
        source: 'Banque CM2, période 1, semaine 2',
        enonce: 'Un agriculteur entretient avec soin ses [[288 cerisiers]]. [[Le quart]] des cerisiers, dans un champ très bien exposé, est déjà fleuri. __Combien de cerisiers ne sont pas encore fleuris ?__',
        indice: 'Je cherche d’abord combien de cerisiers sont fleuris (le quart de 288), puis l’autre partie.',
        schema: { t: 'pt', tout: { txt: '288 cerisiers' }, parts: [{ label: 'fleuris', txt: '72', val: 72 }, { label: 'pas fleuris', txt: '?', val: 216, unknown: true }] },
        dire: [['Je connais le tout. Je dois d’abord trouver une partie : le quart des cerisiers.', 'Le quart, c’est 288 partagé en 4.'], [], ['Je calcule le quart, puis je soustrais cette partie au tout.', 'Je vérifie : 72 + 216 = 288.'], []],
        conv: ['4'], calculs: [['div', '288', '4'], ['sub', '288', '72']], phrase: '{} cerisiers ne sont pas encore fleuris.', rep: '216', u: 'cerisiers',
      },
    ],
  },
  1: {
    mascotte: 'mascotte-01',
    intro: 'On décrit l’évolution d’une quantité qui augmente ou qui diminue. On cherche l’état initial, l’état final ou la transformation.',
    vocabTitre: 'Vocabulaire',
    vocab: [['État initial', 'la quantité de départ.'], ['Transformation', 'la variation (augmentation ou diminution).'], ['État final', 'la quantité à l’arrivée.'], ['Augmentation', 'une quantité augmente quand elle devient plus grande.'], ['Diminution', 'une quantité diminue quand elle devient plus petite.']],
    savoir: ['La quantité change entre le départ et l’arrivée.', 'On connaît toujours deux éléments parmi les trois : état initial, transformation, état final.', 'Pour trouver l’élément inconnu, on utilise une addition ou une soustraction.'],
    relations: ['État final = État initial + Transformation', 'Transformation = État final − État initial'],
    retiens: [
      { titre: 'Transformation', lignes: ['La quantité change entre le départ et l’arrivée.', 'On connaît toujours deux éléments parmi les trois : on cherche le troisième.'], schema: { t: 'tr', etats: [{ txt: '' }, { txt: '' }], transfos: [{ txt: '+ ou −' }] },
        variantes: [{ label: 'Je cherche l’état final', schema: { t: 'tr', etats: [{ txt: 'connu' }, { txt: '?', unknown: true }], transfos: [{ txt: '+ ou − connu' }] } },
          { label: 'Je cherche l’état initial', schema: { t: 'tr', etats: [{ txt: '?', unknown: true }, { txt: 'connu' }], transfos: [{ txt: '+ ou − connu' }] } },
          { label: 'Je cherche la transformation', schema: { t: 'tr', etats: [{ txt: 'connu' }, { txt: 'connu' }], transfos: [{ txt: '?', unknown: true }] } }] },
    ],
    methode: ['Je lis attentivement l’énoncé.', 'Je repère : l’état initial (départ), la transformation (augmentation ou diminution), l’état final (arrivée).', 'J’identifie ce qui est connu et ce qui est inconnu.', 'Je choisis l’opération adaptée : addition → augmentation ; soustraction → diminution.', 'Je pose l’opération et j’effectue le calcul.', 'J’écris la réponse en phrase.', 'Je vérifie : ma réponse est-elle logique ?'],
    competences: ['Je repère les trois éléments : état initial, transformation, état final.', 'Je choisis l’opération adaptée.', 'J’effectue correctement le calcul.', 'J’écris une réponse complète.', 'Je vérifie la cohérence de ma réponse.'],
    retenir: 'État final = État initial + Transformation. Transformation = État final − État initial. Toujours vérifier que ta réponse est logique !',
    exemples: [
      {
        id: 'l01', chip: 'Gagner des billes (leçon)', source: 'Leçon 01, exemple guidé',
        titres: ['Je repère', 'Je fais le schéma', 'Je calcule', 'J’écris la réponse'],
        enonce: 'Léo avait [[48 billes]] dans son sac. Il en gagne [[15]] à la récréation. __Combien de billes a-t-il maintenant ?__',
        schema: { t: 'tr', etats: [{ txt: '48 billes' }, { txt: '? billes', unknown: true }], transfos: [{ txt: '+ 15 billes' }] },
        dire: [['État initial : 48 billes. Transformation : il en gagne 15 (augmentation). État final : je le cherche.'], [], ['C’est une augmentation : je fais une addition.'], []],
        calculs: [['add', '48', '15']], phrase: 'Léo a {} billes maintenant.', rep: '63', u: 'billes',
      },
      {
        id: 'd10', chip: 'Plusieurs transformations (diapo)', source: 'Diapositive, exercice 10', diapo: '10', titres: SLIDE,
        enonce: 'Yanis a acheté un mixeur de cuisine à [[499 euros]] pour réaliser ses pâtisseries. Quelque temps plus tard, il le complète avec des accessoires qui valent [[129 euros]] mais il utilise un bon d’achat de [[45 euros]]. __Quel est finalement le prix payé par Yanis pour faire sa pâtisserie ?__',
        schema: { t: 'tr', etats: [{ txt: '499 €', cap: 'DÉPART' }, { txt: '… €', cap: 'AVANT LE BON' }, { txt: '? €', cap: 'PRIX FINAL', unknown: true }], transfos: [{ txt: '+ 129 €', cap: 'accessoires' }, { txt: '− 45 €', cap: 'bon d’achat' }] },
        dire: [['J’imagine les achats et la réduction.', 'Je cherche le prix finalement payé.'],
          ['Je représente l’évolution du montant, dans l’ordre de l’histoire.', 'Ajouter les accessoires augmente le montant.', 'Utiliser le bon d’achat diminue le montant à payer.', 'Je repère ce qui change et la place de l’inconnue.'],
          ['Je fais une addition, puis une soustraction.', 'Je contrôle : 583 + 45 = 628 ; 628 − 129 = 499.', '500 + 130 − 50 = 580 : 583 € est vraisemblable.', '499 € < 583 € < 628 €'],
          ['Je reprends les mots de la question et j’indique l’unité.', '**Mémo :** je comprends → je schématise → je calcule → je réponds.']],
        calculs: [['add', '499', '129'], ['sub', '628', '45']], phrase: 'Le prix finalement payé par Yanis pour faire sa pâtisserie est de {}.', rep: '583', u: '€',
      },
    ],
    jouer: [
      {
        source: 'Leçon 01, « À toi de jouer »',
        enonce: 'Dans sa tirelire, Maëlys avait [[72 euros]]. Elle dépense [[28 euros]] pour un jeu. __Combien d’argent lui reste-t-il ?__',
        indice: 'État initial : 72 euros. La transformation est une diminution (elle dépense 28 euros). Je cherche l’état final.',
        schema: { t: 'tr', etats: [{ txt: '72 euros' }, { txt: '? euros', unknown: true }], transfos: [{ txt: '− 28 euros' }] },
        dire: [['Je connais l’état initial et la transformation (une diminution). Je cherche l’état final.'], [], ['C’est une diminution : je fais une soustraction.', 'Je vérifie : 44 + 28 = 72.'], []],
        calculs: [['sub', '72', '28']], phrase: 'Il reste {} à Maëlys.', rep: '44', u: '€', unites: ['€', 'centimes'],
      },
      {
        source: 'Banque CM2, période 1, semaine 6',
        enonce: 'Mohamed collectionne des images. Il en avait [[316]]. Il en reçoit de nouvelles, maintenant il en a [[405]]. __Quel est le nombre d’images reçues ?__',
        indice: 'Je connais l’état initial (316) et l’état final (405). Je cherche la transformation.',
        schema: { t: 'tr', etats: [{ txt: '316 images' }, { txt: '405 images' }], transfos: [{ txt: '+ ?', unknown: true }] },
        dire: [['Je connais l’état initial et l’état final. Je cherche la transformation.'], [], ['Transformation = État final − État initial.', 'Je vérifie : 316 + 89 = 405.'], []],
        calculs: [['sub', '405', '316']], phrase: 'Mohamed a reçu {} images.', rep: '89', u: 'images',
      },
      {
        source: 'Banque CM2, période 2, semaine 4',
        enonce: '__Quelle quantité de cahiers y avait-il dans l’armoire auparavant ?__ La maîtresse a des cahiers dans son armoire. La directrice lui apporte [[3 cartons de 50 cahiers]]. La maîtresse a maintenant [[219 cahiers]].',
        indice: 'Je cherche l’état initial. Je calcule d’abord combien de cahiers la directrice apporte.',
        schema: { t: 'tr', etats: [{ txt: '? cahiers', unknown: true }, { txt: '219 cahiers' }], transfos: [{ txt: '+ 150 cahiers' }] },
        dire: [['Je cherche l’état initial. La transformation est une augmentation : 3 cartons de 50 cahiers.'], [], ['Je calcule la transformation : 3 × 50 = 150.', 'Pour retrouver l’état initial, j’enlève l’augmentation à l’état final.', 'Je vérifie : 69 + 150 = 219.'], []],
        calculs: [['mul', '50', '3'], ['sub', '219', '150']], phrase: 'Il y avait {} cahiers dans l’armoire.', rep: '69', u: 'cahiers',
      },
    ],
  },
  2: {
    mascotte: 'mascotte-02',
    intro: 'On partage une quantité en parts égales. On cherche le **nombre de parts**, la **valeur d’une part** ou le **reste**.',
    vocabTitre: 'Vocabulaire',
    vocab: [['Part', 'une partie de la quantité partagée.'], ['Nombre de parts', 'le nombre de parts égales.'], ['Valeur d’une part', 'ce que reçoit chaque part.'], ['Reste', 'ce qui reste après le partage.']],
    savoir: ['On partage une quantité en parts égales.', 'On cherche l’une de ces informations : le nombre de parts, la valeur d’une part, la valeur du reste (s’il y en a un).', 'S’il y a un reste, il est toujours inférieur au diviseur (le nombre de parts, ou la valeur d’une part quand on cherche le nombre de parts).'],
    relations: ['TOTAL = (NOMBRE DE PARTS × VALEUR D’UNE PART) + RESTE', 'Si reste = 0, alors TOTAL = NOMBRE DE PARTS × VALEUR D’UNE PART.'],
    retiens: [
      { titre: 'Schéma de résolution', lignes: ['Le total (quantité à partager) et N parts égales.', 'On cherche le nombre de parts, la valeur d’une part ou le reste.'], schema: { t: 'pa', total: { txt: 'TOTAL (quantité à partager)' }, n: 8, part: { txt: '' } },
        variantes: [{ label: 'Je cherche la valeur d’une part', schema: { t: 'pa', total: { txt: 'TOTAL connu' }, n: 8, nTxt: 'N connu :', part: { txt: '?', unknown: true } } },
          { label: 'Je cherche le nombre de parts', schema: { t: 'pa', total: { txt: 'TOTAL connu' }, n: 8, nUnknown: true, groupe: true, part: { txt: 'connue' } } },
          { label: 'Je cherche le reste', schema: { t: 'pa', total: { txt: 'TOTAL connu' }, n: 8, nTxt: 'N connu :', part: { txt: 'connue' }, reste: { txt: '?', unknown: true } } }] },
    ],
    methode: ['Lire attentivement l’énoncé. Repérer : le total, les parts égales et ce que l’on cherche.', 'Identifier ce qui est connu et ce qui est inconnu.', 'Choisir l’opération adaptée : division → partager en parts égales. Vérifier s’il reste des éléments non distribués (reste).', 'Poser l’opération et effectuer le calcul.', 'Écrire la réponse dans une phrase. Indiquer la valeur d’une part, le nombre de parts ou le reste.'],
    competences: ['Je repère le total, les parts égales et ce que je cherche.', 'Je comprends ce que je cherche.', 'J’utilise la division pour partager en parts égales.', 'Je vérifie s’il y a un reste et sa valeur.', 'J’écris une réponse complète et claire.'],
    retenir: 'TOTAL = (NOMBRE DE PARTS × VALEUR D’UNE PART) + RESTE. Si reste = 0, alors TOTAL = NOMBRE DE PARTS × VALEUR D’UNE PART. Toujours vérifier que le reste est inférieur au diviseur !',
    exemples: [
      {
        id: 'l02', chip: 'Partage avec reste (leçon)', source: 'Leçon 02, exemple guidé',
        titres: ['Je repère', 'Je fais le schéma', 'Je calcule', 'J’écris la réponse'],
        enonce: '[[23 bonbons]] sont répartis équitablement entre [[4 enfants]]. __Combien de bonbons reçoit chaque enfant ? Y a-t-il un reste ?__',
        schema: { t: 'pa', total: { txt: '23 bonbons' }, n: 4, part: { txt: '?', unknown: true }, reste: { txt: '?', unknown: true } },
        dire: [['Le total : 23 bonbons. Les parts égales : 4 enfants. Je cherche la valeur d’une part et le reste.'], [], ['Je partage en parts égales : je fais une division.', 'Je vérifie : (4 × 5) + 3 = 23 et 3 < 4.'], ['Il reste 3 bonbons.']],
        calculs: [['div', '23', '4']], phrase: 'Chaque enfant reçoit {} bonbons.', rep: '5', u: 'bonbons',
      },
      {
        id: 'd20', chip: 'Partager équitablement (diapo)', source: 'Diapositive, exercice 20', diapo: '20', titres: ['Je comprends et je code', 'Je modélise le partage', 'Je calcule et je vérifie', 'Je réponds et j’interprète le reste'],
        enonce: '[[5 amis]] ont joué ensemble au loto et ont gagné [[5 635 €]]. __Quelle somme revient à chacune de ces personnes ?__',
        schema: { t: 'pa', total: { txt: '5 635 €' }, n: 5, part: { txt: '? €', unknown: true } },
        dire: [['On suppose qu’ils partagent équitablement : chacun reçoit la même somme.', 'Total connu : 5 635 €. Nombre de parts connu : 5. Valeur d’une part : ? €'],
          ['Je représente le total partagé en 5 parts égales.', 'Je connais le nombre de parts et je cherche combien vaut chaque part.', '5 × ? = 5 635'],
          ['Je divise le total par le nombre de parts.', 'Contrôle : 5 × 1 127 = 5 635 : le reste est 0.', 'Estimation : 5 635 est proche de 5 500 ; 5 500 ÷ 5 = 1 100. 1 127 € par personne est vraisemblable.'],
          ['**Et s’il reste des objets entiers ?** Je partage 23 jetons entre 5 enfants : 23 = 5 × 4 + 3. Chaque enfant reçoit 4 jetons. Il reste 3 jetons.', 'Total = nombre de parts × part de chacun + reste. Le reste est inférieur au nombre de parts : 3 < 5.', '**Mémo :** reste nul : partage exact. Sinon, j’explique ce que devient le reste selon la situation.']],
        calculs: [['div', '5635', '5']], phrase: 'La somme qui revient à chacune de ces personnes est de {}.', rep: '1127', u: '€',
      },
    ],
    jouer: [
      {
        source: 'Banque CM2, période 2, semaine 1',
        enonce: 'Un producteur de jus de pommes veut transvaser [[64 litres]] de jus dans des bonbonnes de [[8 litres]] chacune. __Combien de bonbonnes pourra-t-il remplir ?__',
        indice: 'Je connais le total (64 litres) et la valeur d’une part (8 litres par bonbonne). Je cherche le nombre de parts.',
        schema: { t: 'pa', total: { txt: '64 litres' }, n: 8, part: { txt: '8 litres' }, nUnknown: true, groupe: true },
        dire: [['Je connais le total et la valeur d’une part. Je cherche le nombre de parts (de bonbonnes).'], [], ['Je cherche combien de fois 8 litres dans 64 litres : je fais une division.', 'Je vérifie : 8 × 8 = 64, le reste est 0.'], []],
        calculs: [['div', '64', '8']], phrase: 'Il pourra remplir {} bonbonnes.', rep: '8', u: 'bonbonnes',
      },
      {
        source: 'Banque CM2, période 2, semaine 1',
        enonce: '__Quel est le nombre de marches par étage ?__ Pour monter [[7 étages]], Sami compte [[119 marches]] d’escalier.',
        indice: 'Je connais le total (119 marches) et le nombre de parts (7 étages). Je cherche la valeur d’une part.',
        schema: { t: 'pa', total: { txt: '119 marches' }, n: 7, part: { txt: '?', unknown: true } },
        dire: [['Je connais le total et le nombre de parts. Je cherche la valeur d’une part.'], [], ['Je partage 119 en 7 parts égales : je fais une division.', 'Je vérifie : 7 × 17 = 119.'], []],
        calculs: [['div', '119', '7']], phrase: 'Il y a {} marches par étage.', rep: '17', u: 'marches',
      },
      {
        source: 'Banque CM2, période 2, semaine 1',
        enonce: 'On range [[75 œufs]] dans des boîtes de [[12 œufs]]. __Combien de boîtes seront totalement remplies ?__',
        indice: 'Je cherche combien de fois 12 œufs dans 75 œufs. Attention : la question porte sur les boîtes **totalement** remplies.',
        schema: { t: 'pa', total: { txt: '75 œufs' }, n: 6, part: { txt: '12 œufs' }, nUnknown: true, groupe: true, reste: { txt: '?', unknown: true } },
        dire: [['Je connais le total et la valeur d’une part (12 œufs par boîte). Je cherche le nombre de boîtes pleines.'], [], ['Je fais une division : 75 = (12 × 6) + 3.', 'Le reste (3 œufs) est inférieur à 12 : il ne remplit pas une boîte.'], ['Il reste 3 œufs, qui ne remplissent pas une boîte.']],
        calculs: [['div', '75', '12']], phrase: '{} boîtes seront totalement remplies.', rep: '6', u: 'boîtes',
      },
    ],
  },
  // ───────────── Leçon 03 : proportionnalité ─────────────
  3: {
    mascotte: 'mascotte-03',
    intro: 'Deux grandeurs sont **proportionnelles** quand elles sont liées par un **même coefficient** : si l’une est multipliée par un nombre, l’autre est multipliée par le même nombre.',
    vocabTitre: 'Vocabulaire',
    vocab: [['Grandeur', 'ce que l’on mesure ou ce que l’on calcule.'], ['Coefficient', 'le nombre par lequel on multiplie.'], ['Mesures', 'prix, masse, distance, temps…'], ['Vitesse', 'distance parcourue en une unité de temps.'], ['Échelle', 'rapport entre une longueur sur le plan et la longueur réelle.']],
    savoir: ['Si la grandeur A est multipliée par un nombre **k**, la grandeur B est aussi multipliée par **k**.', 'Le coefficient **k** permet de passer de la situation 1 à la situation 2.', '**Astuce :** on peut utiliser un coefficient multiplicateur, le retour à l’unité ou le produit en croix.'],
    relations: ['Relation : a × d = b × c', 'avec a et b pour la grandeur A, c et d pour la grandeur B.'],
    retiens: [
      { titre: 'Tableau de proportionnalité', lignes: ['Une grandeur par ligne ; chaque colonne est une situation.', 'Je cherche la valeur manquante d : je passe d’une colonne à l’autre avec le même coefficient.'],
        schema: { t: 'pro', rows: ['Grandeur A', 'Grandeur B'], cols: [[{ txt: 'a' }, { txt: 'c' }], [{ txt: 'b' }, { txt: 'd', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× k' }] },
        variantes: [
          { label: 'Mesures', schema: { t: 'pro', rows: ['Prix (€)', 'Yens (¥)'], cols: [[{ txt: '20' }, { txt: '2 500' }], [{ txt: '30' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 1,5' }] } },
          { label: 'Vitesse', schema: { t: 'pro', rows: ['Durée (h)', 'Distance (km)'], cols: [[{ txt: '1' }, { txt: '80' }], [{ txt: '3' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 3' }] } },
          { label: 'Échelle', schema: { t: 'pro', rows: ['Plan (cm)', 'Réalité (m)'], cols: [[{ txt: '1' }, { txt: '200' }], [{ txt: '5' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 5' }] } }] },
    ],
    methode: ['**Lire attentivement l’énoncé.** Repérer les deux grandeurs et ce que l’on cherche.', '**Vérifier que les grandeurs sont proportionnelles.** Chercher le coefficient qui permet de passer de la situation 1 à la situation 2.', '**Compléter le tableau de proportionnalité.** Utiliser le coefficient multiplicateur, le retour à l’unité ou le produit en croix (a × d = b × c).', '**Effectuer le calcul.** Calculer la valeur manquante.', '**Écrire la réponse.** Répondre par une phrase complète avec l’unité.'],
    attention: ['Toujours vérifier les unités et que les grandeurs sont bien proportionnelles !', 'Une vitesse qui change ne permet pas d’utiliser cette méthode.'],
    competences: ['Je repère les deux grandeurs et ce que je cherche.', 'Je vérifie qu’il y a une situation de proportionnalité.', 'J’utilise un coefficient multiplicateur, le retour à l’unité ou un produit en croix.', 'Je réalise un tableau de proportionnalité.', 'J’effectue le calcul correctement.', 'J’écris une réponse complète avec l’unité.'],
    retenir: 'a × d = b × c, avec a et b pour une grandeur, c et d pour l’autre.',
    exemples: [
      {
        id: 'l03', chip: 'Vitesse (leçon)', source: 'Leçon 03, exemple guidé',
        titres: ['Je repère les deux grandeurs', 'Je fais le tableau', 'Je calcule', 'Je réponds'],
        enonce: 'Une voiture parcourt [[120 km en 2 h]]. __Combien de kilomètres parcourt-elle en 5 h, à la même vitesse ?__',
        schema: { t: 'pro', rows: ['Temps (h)', 'Distance (km)'], cols: [[{ txt: '2' }, { txt: '120' }], [{ txt: '5' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 2,5' }] },
        dire: [['Les deux grandeurs : le temps (en heures) et la distance (en km).', 'À la même vitesse, elles sont proportionnelles.'], ['Pour passer de 2 h à 5 h, je multiplie par 2,5 (2 × 2,5 = 5).', 'Je multiplie la distance par le même coefficient.'], ['Je calcule la valeur manquante.', 'Je vérifie : 300 km en 5 h, c’est 60 km par heure, comme 120 km en 2 h.'], ['Je réponds par une phrase complète avec l’unité.']],
        conv: ['2,5'], calculs: [['mul', '120', '2,5']], phrase: 'La voiture parcourt {} en 5 h.', rep: '300', u: 'km',
      },
      {
        id: 'd30', chip: 'Mesures (diapo)', source: 'Diapositive, exercice 30', diapo: '30', titres: ['Je comprends et je code', 'Je modélise', 'Je calcule et je vérifie', 'Je réponds et je réutilise'],
        enonce: 'Lorsque Samantha se rend au Japon, elle échange [[20 euros]] contre [[2 500 yens]]. __Indique combien de yens elle obtiendra__ avec [[30 euros]].',
        schema: { t: 'pro', rows: ['Euros (€)', 'Yens (¥)'], cols: [[{ txt: '20' }, { txt: '2 500' }], [{ txt: '1' }, { txt: '125' }], [{ txt: '30' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '÷ 20' }, { de: 1, a: 2, txt: '× 30' }] },
        dire: [['J’imagine l’échange. Je repère les deux grandeurs, leurs unités et l’inconnue.', '20 € ↔ 2 500 yens ; 30 € ↔ ? yens.', 'On suppose le même taux de change, sans frais.'], ['Je construis un tableau de proportionnalité. Chaque colonne associe deux quantités correspondantes.', 'Je fais la même opération sur les deux lignes.'], ['Je passe par l’unité : pour 1 €, 2 500 ÷ 20 = 125 yens. Pour 30 € : 125 × 30.', 'Autre chemin : 30 = 20 + 10 ; 10 € → 1 250 yens ; 2 500 + 1 250 = 3 750.', 'C’est vraisemblable : 30 € est entre 20 € et 40 €, donc le résultat est entre 2 500 et 5 000 yens.'], ['Je reprends les mots de la question et j’écris le résultat avec son unité.']],
        calculs: [['div', '2500', '20'], ['mul', '125', '30']], phrase: 'Avec 30 euros, Samantha obtiendra {} yens.', rep: '3750', u: 'yens',
      },
    ],
    jouer: [
      {
        source: 'Banque CM2, période 2, semaine 3',
        enonce: '[[4 paquets]] de riz pèsent [[2 kilos]]. __Cherche la masse de 8 paquets.__',
        indice: 'Le nombre de paquets et la masse sont proportionnels. 8 paquets, c’est 2 fois 4 paquets.',
        schema: { t: 'pro', rows: ['Paquets', 'Masse (kg)'], cols: [[{ txt: '4' }, { txt: '2' }], [{ txt: '8' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 2' }] },
        dire: [['Les deux grandeurs : le nombre de paquets et la masse.'], [], ['8 paquets, c’est 2 fois 4 paquets : je multiplie la masse par 2.', 'Je vérifie : 1 paquet pèse 0,5 kg ; 8 × 0,5 = 4.'], []],
        conv: ['2'], calculs: [['mul', '2', '2']], phrase: '8 paquets de riz pèsent {}.', rep: '4', u: 'kg', unites: ['kg', 'g'],
      },
      {
        source: 'Banque CM2, période 3, semaine 4',
        enonce: 'Alice achète [[3 plants]] de fleurs. Elle paye [[2,40 €]]. Yanis achète [[15 plants]] de ces mêmes fleurs. __Combien va-t-il payer ?__',
        indice: 'Le nombre de plants et le prix sont proportionnels. Par combien faut-il multiplier 3 pour obtenir 15 ?',
        schema: { t: 'pro', rows: ['Plants', 'Prix (€)'], cols: [[{ txt: '3' }, { txt: '2,40' }], [{ txt: '15' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '× 5' }] },
        dire: [['Les deux grandeurs : le nombre de plants et le prix payé.'], [], ['15 plants, c’est 5 fois 3 plants : je multiplie le prix par 5.', 'Je vérifie : 1 plant coûte 0,80 € ; 15 × 0,80 = 12.'], []],
        conv: ['5'], calculs: [['mul', '2,4', '5']], phrase: 'Yanis va payer {}.', rep: '12', u: '€',
      },
      {
        source: 'Banque CM2, période 3, semaine 4',
        enonce: 'Une voiture roule à vitesse constante. Elle parcourt [[80 km en une heure]]. __Quelle distance parcourt-elle en un quart d’heure ?__',
        indice: 'Un quart d’heure, c’est une heure partagée en 4.',
        schema: { t: 'pro', rows: ['Durée', 'Distance (km)'], cols: [[{ txt: '1 h' }, { txt: '80' }], [{ txt: '¼ h' }, { txt: '?', unknown: true }]], fleches: [{ de: 0, a: 1, txt: '÷ 4' }] },
        dire: [['Vitesse constante : la durée et la distance sont proportionnelles.'], [], ['Un quart d’heure, c’est 4 fois moins qu’une heure : je divise la distance par 4.', 'Je vérifie : 20 × 4 = 80.'], []],
        conv: ['4'], calculs: [['div', '80', '4']], phrase: 'En un quart d’heure, elle parcourt {}.', rep: '20', u: 'km', unites: ['km', 'm'],
      },
    ],
  },
  // ───────────── Leçon 04 : tableaux et diagrammes ─────────────
  4: {
    mascotte: 'mascotte-04', interactif: true,
    intro: 'Un tableau ou un diagramme donne des informations. Pour résoudre le problème, il faut d’abord retrouver les bonnes données, puis effectuer le calcul demandé.',
    vocabTitre: 'Mon outil',
    vocab: [['Tableau', 'des lignes et des colonnes : je croise la bonne ligne et la bonne colonne.'], ['Diagramme', 'des barres : je lis leur hauteur avec les graduations.'], ['Données', 'toutes les informations du document.'], ['Données utiles', 'celles qui servent à répondre à la question.'], ['Valeur recherchée', 'ce que je cherche.']],
    savoir: ['Je repère les données.', 'Je choisis les données vraiment utiles.', 'Je calcule la réponse.', 'J’écris une phrase réponse.', '**Toutes les informations du document ne sont pas toujours utiles.**'],
    retiens: [
      { titre: 'Schéma de gestion de données', lignes: ['Je lis un tableau ou un graphique pour retrouver une information.', 'Données → informations utiles → valeur recherchée.'],
        schema: { t: 'gd', doc: 'Tableau – Graphique – Diagramme', infos: ['Information utile 1', 'Information utile 2', 'Information utile 3'], valeur: { txt: 'Valeur recherchée', unknown: true } } },
    ],
    demarche: ['Je comprends et je code', 'Je modélise la recherche', 'Je calcule et je vérifie', 'Je réponds et je contrôle la lecture'],
    methode: ['**Observer le document.** Lire le titre, les colonnes, les axes et la légende.', '**Repérer les données utiles.** Souligner ou entourer les informations importantes.', '**Choisir le calcul.** Addition, soustraction, multiplication, division.', '**Effectuer le calcul.** Vérifier qu’il répond bien à la question.', '**Rédiger la réponse.** Utiliser l’unité demandée.'],
    attention: ['Toujours vérifier que ta réponse a du sens !', 'Sur un diagramme, je lis la hauteur des barres avec les graduations.', 'Si deux informations se contredisent, je le signale avant de conclure.'],
    retenir: 'Un tableau ou un diagramme donne des informations. Il faut repérer les bonnes données et utiliser le bon calcul pour répondre à la question.',
    exemples: [
      {
        id: 'l04', chip: 'Diagramme (leçon)', source: 'Leçon 04, exemple guidé',
        titres: ['J’observe le diagramme', 'Je repère les données utiles', 'Je choisis le calcul et je vérifie', 'Je rédige la réponse'],
        docs: [SPORTS],
        enonce: 'Au total, [[120 élèves]] de CM2 ont répondu au sondage. __Quel est le sport préféré des élèves de CM2 ?__',
        schema: { t: 'gd', ligne: true, doc: 'Diagramme : nombre d’élèves', infos: ['Football 35 · Basket 25 · Handball 20', 'Tennis de table 15 · Badminton 15 · Natation 10'], valeur: { txt: 'Sport préféré : ?', unknown: true } },
        dire: [['Je lis le titre, les axes et la légende du diagramme.'], ['Je relève la valeur de chaque barre. La plus haute barre est celle du football.'], ['Ici, je n’ai pas besoin de calculer : je compare les hauteurs.', 'Je vérifie : 35 + 25 + 20 + 15 + 15 + 10 = 120 élèves.'], ['Je rédige la réponse avec les mots de la question.']],
        calculs: [], lecture: true, phrase: 'Le sport préféré des élèves de CM2 est le football, avec {} élèves.', rep: '35', u: 'élèves',
      },
      {
        id: 'd40', chip: 'Tableau (diapo)', source: 'Diapositive, exercice 40', diapo: '40', titres: ['Je comprends et je code', 'Je modélise la recherche', 'Je calcule et je vérifie', 'Je réponds et je contrôle la lecture'],
        docs: [{ type: 'table', titre: 'Livres empruntés', entetes: ['Jour', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Total'], lignes: [['Livres', 90, 110, 130, '?', 70, 510]] }],
        enonce: 'Le club de lecture de l’école a organisé une semaine de prêt de livres. Chaque jour, la bibliothécaire a compté le nombre de livres empruntés. Autre information : le jeudi, [[40 livres de plus]] que le vendredi. __Combien de livres ont été empruntés le jeudi ?__',
        schema: { t: 'gd', ligne: true, doc: 'Tableau des livres empruntés', infos: ['Total : 510 livres', 'Lun. 90 · mar. 110 · mer. 130 · ven. 70', 'Jeudi : 40 de plus que vendredi'], valeur: { txt: 'Livres du jeudi : ?', unknown: true } },
        dire: [['Je lis le titre, les en-têtes et les unités. Je repère ce que je cherche : les livres du jeudi.'], ['Je sélectionne les données utiles et je représente ce que je cherche.', 'Livres du jeudi = total − autres jours.', 'Je peux aussi comparer : jeudi = vendredi + 40.'], ['J’effectue les opérations jusqu’au résultat, puis je contrôle avec l’autre information.', 'Vérification avec l’autre méthode : 70 + 40 = 110.', 'Les deux méthodes donnent 110 : les données sont cohérentes.'], ['Je reprends les mots de la question et j’indique l’unité.']],
        conv: ['90', '110', '130', '70', '510'], calculs: [['add', '90', '110', '130', '70'], ['sub', '510', '400']], phrase: 'Le jeudi, {} livres ont été empruntés.', rep: '110', u: 'livres',
      },
    ],
    jouer: [
      {
        source: 'Leçon 04, à toi de jouer', docs: [SPORTS], etapes: ['tableau', 'phrase'],
        enonce: 'Complète le tableau en utilisant le diagramme. __Vérifie que le total est juste.__',
        tableau: { titre: 'Récapitulatif', cases: [['Football', 35], ['Basket', 25], ['Handball', 20], ['Tennis de table', 15], ['Badminton', 15], ['Natation', 10]].map(([nom, v]) => ({ nom, rep: String(v) })), total: 120 },
        indice: 'Les graduations vont de 5 en 5. Pour chaque barre, je lis sa hauteur sur l’axe.',
        schema: { t: 'gd', ligne: true, doc: 'Diagramme : nombre d’élèves', infos: ['La hauteur de chaque barre', 'Les graduations : de 5 en 5'], valeur: { txt: 'Le tableau complété', unknown: true } },
        dire: [['J’observe le diagramme : le titre, l’axe et les graduations.'], [], ['Je lis la hauteur de chaque barre et je l’écris dans le tableau.', 'Je vérifie : 35 + 25 + 20 + 15 + 15 + 10 = 120.'], []],
        calculs: [], lecture: true, phrase: 'Le total est de {} élèves.', rep: '120', u: 'élèves',
      },
      {
        source: 'Rédigé d’après la leçon 04', docs: [SPORTS], etapes: ['utiles', 'calcul', 'phrase'],
        enonce: 'Observe le diagramme. __Combien d’élèves préfèrent le basket ou le handball ?__',
        infosChoix: [{ txt: 'Football : 35 élèves', utile: false }, { txt: 'Basket : 25 élèves', utile: true }, { txt: 'Natation : 10 élèves', utile: false }, { txt: 'Handball : 20 élèves', utile: true }],
        indice: 'Je lis les deux barres utiles, puis j’additionne.',
        schema: { t: 'gd', ligne: true, doc: 'Diagramme : nombre d’élèves', infos: ['Basket : 25 élèves', 'Handball : 20 élèves'], valeur: { txt: 'Basket ou handball : ?', unknown: true } },
        dire: [['Je cherche le total de deux catégories.'], [], ['Je lis les deux valeurs, puis je les additionne.', 'Les autres barres sont des informations inutiles ici.'], []],
        conv: ['25', '20'], calculs: [['add', '25', '20']], phrase: '{} élèves préfèrent le basket ou le handball.', rep: '45', u: 'élèves',
      },
      {
        source: 'Rédigé d’après la leçon 04', docs: [SPORTS], etapes: ['utiles', 'calcul', 'phrase'],
        enonce: 'Observe le diagramme. __Combien d’élèves de plus préfèrent le football plutôt que la natation ?__',
        infosChoix: [{ txt: 'Football : 35 élèves', utile: true }, { txt: 'Badminton : 15 élèves', utile: false }, { txt: 'Natation : 10 élèves', utile: true }, { txt: 'Total : 120 élèves', utile: false }],
        indice: 'Je compare deux valeurs : je cherche l’écart.',
        schema: { t: 'gd', ligne: true, doc: 'Diagramme : nombre d’élèves', infos: ['Football : 35 élèves', 'Natation : 10 élèves'], valeur: { txt: 'Combien de plus : ?', unknown: true } },
        dire: [['Je compare deux valeurs : je cherche l’écart.'], [], ['Je lis les deux valeurs, puis je soustrais la petite à la grande.', 'Je vérifie : 10 + 25 = 35.'], []],
        conv: ['35', '10'], calculs: [['sub', '35', '10']], phrase: '{} élèves de plus préfèrent le football plutôt que la natation.', rep: '25', u: 'élèves',
      },
    ],
  },
  // ───────────── Leçon 05 : probabilités ─────────────
  5: {
    mascotte: 'mascotte-05', interactif: true,
    intro: 'En probabilités, on cherche à savoir quel résultat a le plus ou le moins de chances de se produire.',
    vocabTitre: 'Vocabulaire',
    vocab: [['Plus probable', 'a le plus de chances de se produire.'], ['Moins probable', 'a le moins de chances de se produire.'], ['Équiprobable', 'a la même chance de se produire.'], ['Possible', 'peut se produire.'], ['Impossible', 'ne peut pas se produire.'], ['Certain', 'se produira forcément.']],
    savoir: ['On étudie une situation aléatoire.', 'Tous les résultats ne sont pas équiprobables.', 'On compare les chances de chaque résultat en comptant ou en estimant.', 'On conclut en utilisant le vocabulaire des probabilités.'],
    relations: ['Plus il y a d’issues favorables, plus l’événement est probable.', 'Moins il y a d’issues favorables, moins l’événement est probable.'],
    retiens: [
      { titre: 'Schéma des probabilités', lignes: ['Observer, comparer et analyser des événements.', 'Situation → événements → probabilités → comparaison et analyse.'],
        schema: { t: 'prob', situation: { titre: 'Urne', pions: [{ c: 'rouge', n: 4 }, { c: 'bleu', n: 2 }, { c: 'vert', n: 1 }], txt: 'Urne ou expérience aléatoire (éléments possibles)' }, evenements: [{ txt: 'Événement A', proba: 'la plus grande' }, { txt: 'Événement B', proba: 'intermédiaire' }, { txt: 'Événement C', proba: 'la plus petite' }], comparaison: { txt: 'Je compare les probabilités et je classe les événements', unknown: true } } },
    ],
    demarche: ['J’observe', 'Je compare', 'Je justifie', 'Je réponds'],
    methode: ['**Observer** la situation : ce qui peut sortir.', '**Compter** (ou estimer) les issues de chaque événement.', '**Comparer** les quantités (ou les issues).', '**Justifier** son raisonnement avec le vocabulaire des probabilités.', '**Répondre** par une phrase claire.'],
    attention: ['Plus il y a d’issues favorables, plus c’est probable !', 'Le plus probable n’est pas certain : cela peut ne pas se produire.'],
    competences: ['J’observe attentivement la situation.', 'Je repère les informations utiles.', 'Je compare les quantités ou les issues.', 'J’utilise le vocabulaire des probabilités.', 'Je justifie ma réponse.', 'J’écris une réponse claire.'],
    retenir: 'Observer – Comparer – Justifier, et utiliser le vocabulaire des probabilités.',
    exemples: [
      {
        id: 'l05', chip: 'Billes (leçon)', source: 'Leçon 05, exemple guidé',
        titres: ['J’observe', 'Je compare', 'Je justifie', 'Je réponds'],
        docs: [{ type: 'urne', ordre: ['rouge', 'bleu', 'rouge', 'vert', 'rouge', 'bleu', 'rouge'] }],
        enonce: 'Dans un sac, il y a [[4 billes rouges]], [[2 billes bleues]] et [[1 bille verte]]. __Quelle couleur de bille est la plus probable ? Et la moins probable ?__',
        schema: { t: 'prob', situation: { titre: 'Sac', pions: [{ c: 'rouge', n: 4 }, { c: 'bleu', n: 2 }, { c: 'vert', n: 1 }] }, evenements: [{ txt: 'bille rouge', proba: '4 sur 7' }, { txt: 'bille bleue', proba: '2 sur 7' }, { txt: 'bille verte', proba: '1 sur 7' }], comparaison: { txt: 'rouge > bleue > verte', unknown: true } },
        dire: [['J’observe la situation : il y a 7 billes dans le sac.'], ['Je compare les quantités : 4 rouges > 2 bleues > 1 verte.'], ['Une bille rouge a 4 chances sur 7 d’être tirée.', 'Une bille bleue a 2 chances sur 7 d’être tirée.', 'Une bille verte a 1 chance sur 7 d’être tirée.'], ['J’utilise le vocabulaire des probabilités.']],
        calculs: [], phrase: 'La bille rouge est la plus probable ({} chances sur 7). La bille verte est la moins probable.', rep: '4', u: 'chances',
      },
      {
        id: 'r05', chip: 'Roue', source: 'Rédigé d’après la leçon 05',
        titres: ['J’observe', 'Je compare', 'Je justifie', 'Je réponds'],
        docs: [{ type: 'roue', secteurs: ['jaune', 'rouge', 'jaune', 'bleu', 'jaune', 'rouge', 'jaune', 'rouge'] }],
        enonce: 'On fait tourner la roue de la loterie. Elle a [[8 secteurs égaux]] : [[4 jaunes]], [[3 rouges]] et [[1 bleu]]. __Sur quelle couleur la flèche a-t-elle le plus de chances de s’arrêter ?__',
        schema: { t: 'prob', situation: { titre: 'Roue', roue: ['jaune', 'rouge', 'jaune', 'bleu', 'jaune', 'rouge', 'jaune', 'rouge'], txt: '8 secteurs égaux' }, evenements: [{ txt: 'jaune', proba: '4 sur 8' }, { txt: 'rouge', proba: '3 sur 8' }, { txt: 'bleu', proba: '1 sur 8' }], comparaison: { txt: 'jaune > rouge > bleu', unknown: true } },
        dire: [['J’observe la roue : 8 secteurs de même taille.'], ['Je compare : 4 secteurs jaunes > 3 rouges > 1 bleu.'], ['Le jaune a 4 chances sur 8 ; le rouge, 3 chances sur 8 ; le bleu, 1 chance sur 8.'], ['Je réponds avec le vocabulaire des probabilités.']],
        calculs: [], phrase: 'La flèche a le plus de chances de s’arrêter sur le jaune : {} chances sur 8.', rep: '4', u: 'chances',
      },
    ],
    jouer: [
      PROB({ source: 'Leçon 05, à toi de jouer (exercice 50)', objet: 'billes', genre: 'f', D: 'Sac', comptes: [['rouge', 3], ['bleu', 2]], ordre: ['rouge', 'bleu', 'rouge', 'bleu', 'rouge'],
        enonce: 'On tire une bille au hasard dans le sac. __Quel événement est le plus probable ?__', q: 'Le plus probable :', options: ['tirer une bille rouge', 'tirer une bille bleue'], bonne: 0,
        indice: 'Je compte les billes de chaque couleur. Plus il y en a, plus c’est probable.', reponse: 'Tirer une bille rouge est le plus probable : 3 chances sur 5.' }),
      PROB({ source: 'Rédigé d’après la leçon 05', objet: 'secteurs', genre: 'm', D: 'Roue', roue: ['vert', 'rouge', 'vert', 'jaune', 'vert', 'rouge'], comptes: [['vert', 3], ['rouge', 2], ['jaune', 1]],
        enonce: 'On fait tourner une roue. Tous les secteurs ont la même taille. __Sur quelle couleur la flèche a-t-elle le moins de chances de s’arrêter ?__', q: 'La flèche s’arrête…', options: ['sur le vert', 'sur le rouge', 'sur le jaune'], bonne: 2,
        indice: 'Je compte les secteurs de chaque couleur. Moins il y en a, moins c’est probable.', reponse: 'La flèche a le moins de chances de s’arrêter sur le jaune : 1 chance sur 6.' }),
      PROB({ source: 'Rédigé d’après la leçon 05', objet: 'bonbons', genre: 'm', D: 'Bocal', comptes: [['vert', 5], ['jaune', 3], ['rouge', 2]], ordre: ['vert', 'jaune', 'rouge', 'vert', 'vert', 'jaune', 'vert', 'rouge', 'jaune', 'vert'],
        enonce: 'Pour le goûter, la maîtresse a rempli un bocal de bonbons. On prend un bonbon au hasard. __Classe les couleurs de la plus probable à la moins probable.__', q: 'Du plus probable au moins probable :', options: ['jaune → vert → rouge', 'vert → jaune → rouge', 'rouge → jaune → vert', 'vert → rouge → jaune'], bonne: 1,
        indice: 'Je compte les bonbons de chaque couleur, puis je les range du plus nombreux au moins nombreux.', reponse: 'Du plus probable au moins probable : vert, jaune, rouge.' }),
    ],
  },
  // ───────────── Leçon 06 : problèmes algébriques ─────────────
  6: {
    mascotte: 'mascotte-06', interactif: true,
    intro: 'Les problèmes algébriques utilisent des lettres pour représenter des nombres ou des résultats que l’on cherche.',
    vocabTitre: 'Vocabulaire',
    vocab: [['a, b', 'lettres qui représentent des nombres.'], ['x', 'le résultat que l’on cherche.'], ['Expression algébrique', 'une suite d’opérations avec des lettres et des nombres.'], ['a + b = x', 'on additionne a et b pour trouver x.'], ['a × b = x', 'on multiplie a par b pour trouver x.'], ['a − b = x', 'on soustrait b à a pour trouver x.']],
    savoir: ['Je choisis la bonne expression algébrique.', 'Je remplace les lettres par les nombres donnés dans l’énoncé.', 'Je calcule pour trouver x.'],
    relations: ['x est toujours le résultat que l’on cherche.'],
    retiens: [
      { titre: 'Schéma du problème algébrique', lignes: ['Choisir – Remplacer – Calculer : 3 étapes essentielles !', 'Les lettres → l’expression → le remplacement → x.'],
        schema: { t: 'alg', ligne: true, lettres: [{ l: 'a', v: '2 €', sens: 'le prix d’un ticket' }, { l: 'b', v: '5', sens: 'le nombre de personnes' }], expression: 'a × b = x', remplacement: '2 × 5 = x', x: { txt: 'x = ?', unknown: true } } },
    ],
    demarche: ['Je choisis l’expression', 'Je remplace les lettres', 'Je calcule', 'Je réponds'],
    methode: ['**Lire** l’énoncé : que représente chaque lettre ?', '**Choisir** l’expression algébrique qui convient.', '**Remplacer** les lettres par les nombres donnés.', '**Calculer** pour trouver x.', '**Écrire** une réponse claire, avec l’unité.'],
    attention: ['x est toujours le résultat que l’on cherche.', 'Je vérifie que l’expression correspond bien à l’histoire.'],
    competences: ['Je lis et je comprends l’énoncé.', 'Je choisis la bonne expression algébrique.', 'Je remplace les lettres par les nombres.', 'Je calcule pour trouver le résultat.', 'J’écris des réponses claires.'],
    retenir: 'Dans un problème algébrique, on utilise des lettres pour représenter des nombres et on calcule pour trouver le résultat.',
    exemples: [
      {
        id: 'l06', chip: 'Tickets (leçon)', source: 'Leçon 06, exemple guidé',
        titres: ['Je choisis l’expression', 'Je remplace les lettres', 'Je calcule', 'Je réponds'],
        enonce: 'À la fête de l’école, chaque ticket coûte [[2 €]]. [[5 personnes]] ont acheté un ticket. On note **a** le prix d’un ticket. On note **b** le nombre de personnes. __On cherche la somme d’argent gagnée par l’école.__',
        schema: { t: 'alg', ligne: true, numeros: true, lettres: [{ l: 'a', v: '2 €', sens: 'le prix d’un ticket' }, { l: 'b', v: '5', sens: 'le nombre de personnes' }], expression: 'a × b = x', remplacement: '2 × 5 = x', x: { txt: 'x = 10', unknown: true } },
        dire: [['Chaque personne paie un ticket : je multiplie le prix d’un ticket par le nombre de personnes.', 'Expression algébrique : **a × b = x**.'], ['Je remplace : a = 2 et b = 5.', '2 × 5 = x'], ['Je calcule : x = 10.'], ['x est le résultat que l’on cherche : je l’écris avec son unité.']],
        calculs: [['mul', '2', '5']], phrase: 'L’école a gagné {}.', rep: '10', u: '€',
      },
      {
        id: 'r06', chip: 'Trois lettres', source: 'Rédigé d’après la leçon 06',
        titres: ['Je choisis l’expression', 'Je remplace les lettres', 'Je calcule', 'Je réponds'],
        enonce: 'Pour une sortie, chaque élève paie [[9 €]]. [[24 élèves]] participent. Le car coûte [[120 €]] en plus. On note **a** le prix payé par un élève. On note **b** le nombre d’élèves. On note **c** le prix du car. __On cherche x, le coût total de la sortie.__',
        schema: { t: 'alg', ligne: true, numeros: true, lettres: [{ l: 'a', v: '9 €', sens: 'le prix payé par un élève' }, { l: 'b', v: '24', sens: 'le nombre d’élèves' }, { l: 'c', v: '120 €', sens: 'le prix du car' }], expression: 'a × b + c = x', remplacement: '9 × 24 + 120 = x', x: { txt: 'x = 336', unknown: true } },
        dire: [['Je calcule ce que paient les élèves (a × b), puis j’ajoute le prix du car (c).', 'Expression algébrique : **a × b + c = x**.'], ['Je remplace : a = 9, b = 24, c = 120.', '9 × 24 + 120 = x'], ['Je calcule d’abord la multiplication, puis l’addition.', 'x = 336'], ['Je réponds avec l’unité.']],
        calculs: [['mul', '24', '9'], ['add', '216', '120']], phrase: 'La sortie coûte {} en tout.', rep: '336', u: '€',
      },
    ],
    jouer: [
      ALG({ source: 'Rédigé d’après la leçon 06', enonce: 'Un car transporte [[48 élèves]] par voyage. Il fait [[3 voyages]]. On note **a** le nombre d’élèves par voyage. On note **b** le nombre de voyages. __On cherche x, le nombre d’élèves transportés.__',
        options: ['a + b = x', 'a × b = x', 'a − b = x'], bonne: 1, lettres: { a: ['48', 'le nombre d’élèves par voyage'], b: ['3', 'le nombre de voyages'] }, calculs: [['mul', '48', '3']], phrase: 'Le car a transporté {} élèves.', rep: '144', u: 'élèves' }),
      ALG({ source: 'Rédigé d’après la leçon 06', enonce: 'Une citerne contient [[850 litres]] d’eau. Le jardinier en utilise [[175 litres]]. On note **a** la quantité d’eau au départ. On note **b** la quantité utilisée. __On cherche x, la quantité d’eau qui reste dans la citerne.__',
        options: ['a + b = x', 'a − b = x', 'a × b = x'], bonne: 1, lettres: { a: ['850', 'la quantité d’eau au départ'], b: ['175', 'la quantité utilisée'] }, calculs: [['sub', '850', '175']], phrase: 'Il reste {} dans la citerne.', rep: '675', u: 'l' }),
      ALG({ source: 'Rédigé d’après la leçon 06', enonce: 'Dans le bus, il y a [[32 passagers]]. À l’arrêt, [[9 passagers]] montent et [[14 passagers]] descendent. On note **a** le nombre de passagers au départ. On note **b** le nombre de passagers qui montent. On note **c** le nombre de passagers qui descendent. __On cherche x, le nombre de passagers dans le bus après l’arrêt.__',
        options: ['a − b + c = x', 'a + b − c = x', 'a × b − c = x'], bonne: 1, lettres: { a: ['32', 'le nombre de passagers au départ'], b: ['9', 'le nombre de passagers qui montent'], c: ['14', 'le nombre de passagers qui descendent'] }, calculs: [['add', '32', '9'], ['sub', '41', '14']], phrase: 'Il y a {} passagers dans le bus après l’arrêt.', rep: '27', u: 'passagers' }),
    ],
  },
};

/** Textes génériques des étapes de dessin d'un schéma (exemple guidé, étape « Je modélise »). */
export const DESSIN = {
  pt: ['Je trace une barre : c’est le tout.', 'Je partage la barre : une case par partie.', 'J’écris le tout au-dessus et les parties au-dessous.', 'Je hachure la partie que je cherche : c’est l’inconnue.'],
  cmp: ['Je trace la barre de la grande quantité.', 'Je trace la barre de la petite quantité, à partir du même point.', 'Je repère ce qui dépasse : c’est l’écart.', 'J’indique l’écart à trouver.'],
  tr: ['J’écris l’état initial (le départ).', 'Je dessine la transformation : une flèche, + ou −.', 'J’écris l’état final (l’arrivée).', 'Je repère la place de l’inconnue.'],
  pa: ['Je trace une barre : c’est le total à partager.', 'Je dessine les parts égales.', 'J’ajoute le reste s’il y en a un.', 'Je repère l’inconnue.'],
  pro: ['J’écris les deux grandeurs, une par ligne.', 'Je place les données : chaque colonne associe deux quantités qui vont ensemble.', 'Je cherche le coefficient (ou le passage) d’une colonne à l’autre.', 'Je repère la valeur manquante : c’est l’inconnue.'],
  gd: ['J’écris le document : tableau, graphique ou diagramme.', 'Je sélectionne les informations utiles.', 'Je repère la valeur recherchée : c’est l’inconnue.'],
  prob: ['Je dessine la situation : ce qui peut sortir.', 'J’écris les événements possibles.', 'J’écris la probabilité de chaque événement.', 'Je compare les probabilités et je classe les événements.'],
  alg: ['J’écris ce que représente chaque lettre.', 'Je choisis l’expression algébrique qui convient.', 'Je remplace les lettres par leur valeur.', 'x est le résultat que je cherche : je le hachure.'],
};
