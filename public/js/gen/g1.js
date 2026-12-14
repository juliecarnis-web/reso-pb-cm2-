// Chapitre 1 — Problèmes de transformation (état initial → transformation → état final).
// Contextes tirés des banques de la classe (EF+, EF-, EI+, EI-, TR+, TR-, TT) et de la vie de l'école.
// Niveau 1 : une transformation, on cherche l'état final (parfois la transformation), nombres < 1 000.
// Niveau 2 : une transformation, on cherche l'état initial, la transformation ou l'état final ; donnée inutile possible.
// Niveau 3 : deux étapes — deux transformations à la suite (on cherche l'état final ou l'état initial),
//            transformation donnée par une multiplication (3 cartons de 50), sommes d'argent avec centimes.
import { placeInutile, ri, pick, rm, n, prenom, c2, s2, cap, T } from './outils.js';
import { vt, fini } from './commun.js';

// x = état initial, t = transformation, f = état final.
// X : bornes de l'état initial [N1, N2, N3] ; Tr : bornes de la transformation ; s : sens possibles (+1, −1) ;
// D : début (on connaît l'état initial) ; Dn : début neutre (on cherche l'état initial) ; P/M : transformation + / − ;
// Nn : transformation sans nombre (+ / −) ; F : état final ; qF/qI/qT : questions ; pF/pI/pT : phrases ; cp/cm : légendes.
const C1 = [
  { u: 'billes', X: [[20, 150], [40, 300], [40, 300]], Tr: [5, 60], s: [1, -1],
    D: '{qui} avait [[{x} billes]] dans son sac ce matin.', Dn: '{qui} a des billes dans son sac.',
    P: 'À la récréation, {il} en gagne [[{t}]].', M: 'À la récréation, {il} en perd [[{t}]].', Nn: ['À la récréation, {il} gagne des billes.', 'À la récréation, {il} perd des billes.'],
    F: 'Le soir, {il} a [[{f} billes]].', qF: 'Combien de billes {qui} a-t-{il} le soir ?', qI: 'Combien de billes {qui} avait-{il} ce matin ?', qT: ['Combien de billes {qui} a-t-{il} gagnées ?', 'Combien de billes {qui} a-t-{il} perdues ?'],
    pF: 'Le soir, {qui} a {} billes.', pI: 'Ce matin, {qui} avait {} billes.', pT: ['{qui} a gagné {} billes.', '{qui} a perdu {} billes.'], cp: 'gagne', cm: 'perd' },
  { u: '€', X: [[20, 150], [40, 400], [40, 400]], Tr: [5, 120], s: [1, -1],
    D: 'Dans sa tirelire, {qui} avait [[{x} €]].', Dn: '{qui} a de l’argent dans sa tirelire.',
    P: 'Pour son anniversaire, sa grand-mère lui donne [[{t} €]].', M: '{Il} dépense [[{t} €]] pour un jeu de société.', Nn: ['Pour son anniversaire, sa grand-mère lui donne de l’argent.', '{Il} achète un jeu de société.'],
    F: 'Maintenant, {il} a [[{f} €]].', qF: 'Combien d’argent {qui} a-t-{il} maintenant ?', qI: 'Combien d’argent {qui} avait-{il} avant ?', qT: ['Combien d’argent sa grand-mère lui a-t-elle donné ?', 'Combien coûte le jeu de société ?'],
    pF: 'Maintenant, {qui} a {}.', pI: 'Avant, {qui} avait {}.', pT: ['Sa grand-mère lui a donné {}.', 'Le jeu de société coûte {}.'], cp: 'cadeau', cm: 'achat' },
  { u: 'passagers', X: [[12, 50], [12, 50], [12, 50]], Tr: [3, 25], s: [1, -1], max: 60,
    D: 'Dans le bus de la sortie scolaire, il y a [[{x} passagers]].', Dn: 'Le bus de la sortie scolaire roule vers le musée.',
    P: 'À l’arrêt de l’école, [[{t} passagers]] montent.', M: 'À l’arrêt de la gare, [[{t} passagers]] descendent.', Nn: ['À l’arrêt de l’école, des passagers montent.', 'À l’arrêt de la gare, des passagers descendent.'],
    F: 'Il y a maintenant [[{f} passagers]] dans le bus.', qF: 'Combien de passagers y a-t-il maintenant dans le bus ?', qI: 'Combien de passagers y avait-il avant l’arrêt ?', qT: ['Combien de passagers sont montés ?', 'Combien de passagers sont descendus ?'],
    pF: 'Il y a maintenant {} passagers dans le bus.', pI: 'Avant l’arrêt, il y avait {} passagers.', pT: ['{} passagers sont montés.', '{} passagers sont descendus.'], cp: 'montent', cm: 'descendent' },
  { u: 'livres', X: [[300, 990], [1000, 9000], [1000, 9000]], Tr: [20, 600], s: [1, -1],
    D: 'La bibliothèque municipale comptait [[{x} livres]].', Dn: 'La bibliothèque municipale a renouvelé ses livres.',
    P: 'Elle achète [[{t} livres]] neufs.', M: 'On supprime [[{t} livres]] anciens et abîmés.', Nn: ['Elle a acheté des livres neufs.', 'On a supprimé des livres anciens et abîmés.'],
    F: 'Elle compte maintenant [[{f} livres]].', qF: 'Combien de livres compte maintenant la bibliothèque ?', qI: 'Combien de livres comptait la bibliothèque avant ?', qT: ['Combien de livres ont été achetés ?', 'Combien de livres ont été supprimés ?'],
    pF: 'La bibliothèque compte maintenant {} livres.', pI: 'Avant, la bibliothèque comptait {} livres.', pT: ['{} livres ont été achetés.', '{} livres ont été supprimés.'], cp: 'achat', cm: 'suppression' },
  { u: 'km', X: [[10000, 60000], [10000, 60000], [10000, 60000]], Tr: [50, 2900], s: [1], min: 2,
    D: 'Au départ des vacances, le compteur de la voiture indiquait [[{x} km]].', Dn: 'La famille de {qui} part en vacances en voiture.',
    P: 'Pendant les vacances, la famille a parcouru [[{t} km]].', Nn: ['La famille part en vacances en voiture.'],
    F: 'Au retour, le compteur indique [[{f} km]].', qF: 'Qu’indique le compteur au retour ?', qI: 'Qu’indiquait le compteur au départ ?', qT: ['Combien de kilomètres la famille a-t-elle parcourus ?'],
    pF: 'Au retour, le compteur indique {}.', pI: 'Au départ, le compteur indiquait {}.', pT: ['La famille a parcouru {}.'], cp: 'trajet' },
  { u: 'images', X: [[50, 500], [100, 900], [100, 900]], Tr: [10, 300], s: [1, -1],
    D: '{qui} collectionne des images. {Il} en avait [[{x}]].', Dn: '{qui} collectionne des images.',
    P: '{Il} en reçoit [[{t}]] nouvelles.', M: '{Il} en donne [[{t}]] à son cousin.', Nn: ['{Il} en reçoit de nouvelles.', '{Il} en donne à son cousin.'],
    F: 'Maintenant, {il} en a [[{f}]].', qF: 'Combien d’images {qui} a-t-{il} maintenant ?', qI: 'Combien d’images {qui} avait-{il} avant ?', qT: ['Combien d’images {qui} a-t-{il} reçues ?', 'Combien d’images {qui} a-t-{il} données ?'],
    pF: 'Maintenant, {qui} a {} images.', pI: 'Avant, {qui} avait {} images.', pT: ['{qui} a reçu {} images.', '{qui} a donné {} images.'], cp: 'reçoit', cm: 'donne' },
  { u: 'personnes', X: [[40, 200], [80, 290], [80, 290]], Tr: [10, 80], s: [1, -1], max: 300,
    D: 'Dans le tramway, il y avait [[{x} personnes]].', Dn: 'Le tramway traverse la ville.',
    P: 'À la station de la mairie, [[{t} personnes]] montent.', M: 'À la station de la mairie, [[{t} personnes]] descendent.', Nn: ['À la station de la mairie, des personnes montent.', 'À la station de la mairie, des personnes descendent.'],
    F: 'Il y a maintenant [[{f} personnes]] dans le tramway.', qF: 'Combien de personnes y a-t-il maintenant dans le tramway ?', qI: 'Combien de personnes y avait-il avant la station ?', qT: ['Combien de personnes sont montées ?', 'Combien de personnes sont descendues ?'],
    pF: 'Il y a maintenant {} personnes dans le tramway.', pI: 'Avant la station, il y avait {} personnes.', pT: ['{} personnes sont montées.', '{} personnes sont descendues.'], cp: 'montent', cm: 'descendent' },
  { u: 'cases', X: [[10, 40], [10, 40], [10, 40]], Tr: [2, 12], s: [1, -1], max: 62,
    D: 'Au jeu de l’oie, {qui} est sur la case [[{x}]].', Dn: '{qui} joue au jeu de l’oie.',
    P: '{Il} avance de [[{t} cases]].', M: '{Il} recule de [[{t} cases]].', Nn: ['{Il} avance.', '{Il} recule.'],
    F: '{Il} se trouve maintenant sur la case [[{f}]].', qF: 'Sur quelle case {qui} se trouve-t-{il} maintenant ?', qI: 'Sur quelle case {qui} était-{il} avant ?', qT: ['De combien de cases {qui} a-t-{il} avancé ?', 'De combien de cases {qui} a-t-{il} reculé ?'],
    pF: '{qui} se trouve sur la case {}.', pI: 'Avant, {qui} était sur la case {}.', pT: ['{qui} a avancé de {} cases.', '{qui} a reculé de {} cases.'], cp: 'avance', cm: 'recule' },
  { u: 'points', X: [[100, 900], [1000, 9000], [1000, 9000]], Tr: [20, 800], s: [1, -1],
    D: 'Au jeu vidéo, {qui} avait [[{x} points]].', Dn: '{qui} joue à un jeu vidéo.',
    P: '{Il} gagne [[{t} points]] en terminant un niveau.', M: '{Il} perd [[{t} points]] en tombant dans un piège.', Nn: ['{Il} gagne des points en terminant un niveau.', '{Il} perd des points en tombant dans un piège.'],
    F: '{Il} a maintenant [[{f} points]].', qF: 'Combien de points {qui} a-t-{il} maintenant ?', qI: 'Combien de points {qui} avait-{il} avant ?', qT: ['Combien de points {qui} a-t-{il} gagnés ?', 'Combien de points {qui} a-t-{il} perdus ?'],
    pF: '{qui} a maintenant {} points.', pI: 'Avant, {qui} avait {} points.', pT: ['{qui} a gagné {} points.', '{qui} a perdu {} points.'], cp: 'gagne', cm: 'perd' },
  { u: 'places', X: [[300, 900], [8000, 20000], [8000, 20000]], Tr: [50, 4000], s: [1],
    D: 'Le stade de la ville pouvait accueillir [[{x} personnes]].', Dn: 'Le stade de la ville a été agrandi.',
    P: 'Des gradins ont été ajoutés : [[{t} places]] de plus.', Nn: ['Des gradins ont été ajoutés.'],
    F: 'Le stade peut maintenant accueillir [[{f} personnes]].', qF: 'Combien de personnes le stade peut-il maintenant accueillir ?', qI: 'Combien de personnes le stade pouvait-il accueillir avant ?', qT: ['Combien de places ont été ajoutées ?'],
    pF: 'Le stade peut maintenant accueillir {} personnes.', pI: 'Avant, le stade pouvait accueillir {} personnes.', pT: ['{} places ont été ajoutées.'], cp: 'gradins' },
  { u: 'perles', X: [[50, 400], [100, 900], [100, 900]], Tr: [10, 200], s: [1, -1],
    D: 'Ce matin, {qui} avait [[{x} perles]] dans sa boîte.', Dn: '{qui} range ses perles dans une boîte.',
    P: '{Il} en achète [[{t}]] nouvelles.', M: '{Il} en utilise [[{t}]] pour faire des bracelets.', Nn: ['{Il} en achète de nouvelles.', '{Il} en utilise pour faire des bracelets.'],
    F: 'Ce soir, {il} a [[{f} perles]].', qF: 'Combien de perles {qui} a-t-{il} ce soir ?', qI: 'Combien de perles {qui} avait-{il} ce matin ?', qT: ['Combien de perles {qui} a-t-{il} achetées ?', 'Combien de perles {qui} a-t-{il} utilisées ?'],
    pF: 'Ce soir, {qui} a {} perles.', pI: 'Ce matin, {qui} avait {} perles.', pT: ['{qui} a acheté {} perles.', '{qui} a utilisé {} perles.'], cp: 'achète', cm: 'utilise' },
  { u: 'l', X: [[300, 990], [800, 3000], [800, 3000]], Tr: [20, 400], s: [1, -1],
    D: 'La citerne de l’école contient [[{x} litres]] d’eau de pluie.', Dn: 'L’école récupère l’eau de pluie dans une citerne.',
    P: 'Un orage ajoute [[{t} litres]].', M: 'Le jardinier prélève [[{t} litres]] pour arroser le potager.', Nn: ['Un orage ajoute de l’eau.', 'Le jardinier prélève de l’eau pour arroser le potager.'],
    F: 'La citerne contient maintenant [[{f} litres]].', qF: 'Quelle quantité d’eau contient maintenant la citerne ?', qI: 'Quelle quantité d’eau contenait la citerne avant ?', qT: ['Quelle quantité d’eau l’orage a-t-il ajoutée ?', 'Quelle quantité d’eau le jardinier a-t-il prélevée ?'],
    pF: 'La citerne contient maintenant {}.', pI: 'Avant, la citerne contenait {}.', pT: ['L’orage a ajouté {}.', 'Le jardinier a prélevé {}.'], cp: 'orage', cm: 'arrosage' },
  { u: 'm²', X: [[60, 150], [80, 200], [80, 200]], Tr: [10, 80], s: [1],
    D: 'La maison des parents de {qui} mesurait [[{x} m²]].', Dn: 'Les parents de {qui} agrandissent leur maison.',
    P: 'Ils font construire une véranda de [[{t} m²]].', Nn: ['Ils font construire une véranda.'],
    F: 'La maison mesure maintenant [[{f} m²]].', qF: 'Quelle est maintenant la surface de la maison ?', qI: 'Quelle était la surface de la maison avant les travaux ?', qT: ['Quelle est la surface de la véranda ?'],
    pF: 'La maison mesure maintenant {} m².', pI: 'Avant les travaux, la maison mesurait {} m².', pT: ['La véranda mesure {} m².'], cp: 'véranda' },
  { u: 'g', X: [[800, 3000], [1500, 4000], [1500, 4000]], Tr: [100, 900], s: [1, -1], m: 10,
    D: 'Le chiot de {qui} pesait [[{x} g]] le mois dernier.', Dn: '{qui} pèse son chiot chaque mois.',
    P: 'Ce mois-ci, il a grossi de [[{t} g]].', M: 'Il a été malade et a perdu [[{t} g]].', Nn: ['Ce mois-ci, il a grossi.', 'Il a été malade et a maigri.'],
    F: 'Il pèse maintenant [[{f} g]].', qF: 'Combien pèse le chiot maintenant ?', qI: 'Combien pesait le chiot le mois dernier ?', qT: ['De combien de grammes le chiot a-t-il grossi ?', 'Combien de grammes le chiot a-t-il perdus ?'],
    pF: 'Le chiot pèse maintenant {}.', pI: 'Le mois dernier, le chiot pesait {}.', pT: ['Le chiot a grossi de {}.', 'Le chiot a perdu {}.'], cp: 'grossit', cm: 'maigrit' },
  { u: 'mm', X: [[40, 200], [100, 400], [100, 400]], Tr: [5, 90], s: [1],
    D: 'En classe, nous mesurons un iris. Lundi, il mesurait [[{x} mm]].', Dn: 'En classe, nous mesurons la croissance d’un iris.',
    P: 'Dans la semaine, il a grandi de [[{t} mm]].', Nn: ['Dans la semaine, il a grandi.'],
    F: 'Vendredi, il mesure [[{f} mm]].', qF: 'Combien mesure l’iris vendredi ?', qI: 'Combien mesurait l’iris lundi ?', qT: ['De combien l’iris a-t-il grandi ?'],
    pF: 'Vendredi, l’iris mesure {}.', pI: 'Lundi, l’iris mesurait {}.', pT: ['L’iris a grandi de {}.'], cp: 'grandit' },
  { u: 'timbres', X: [[100, 600], [300, 2000], [300, 2000]], Tr: [10, 250], s: [1, -1],
    D: 'Dans son album, {qui} avait [[{x} timbres]].', Dn: '{qui} range ses timbres dans un album.',
    P: '{Il} en ajoute [[{t}]] nouveaux.', M: '{Il} enlève [[{t}]] timbres en double.', Nn: ['{Il} en ajoute de nouveaux.', '{Il} enlève des timbres en double.'],
    F: 'Il y a maintenant [[{f} timbres]] dans l’album.', qF: 'Combien de timbres y a-t-il maintenant dans l’album ?', qI: 'Combien de timbres y avait-il avant dans l’album ?', qT: ['Combien de timbres {qui} a-t-{il} ajoutés ?', 'Combien de timbres {qui} a-t-{il} enlevés ?'],
    pF: 'Il y a maintenant {} timbres dans l’album.', pI: 'Avant, il y avait {} timbres dans l’album.', pT: ['{qui} a ajouté {} timbres.', '{qui} a enlevé {} timbres.'], cp: 'ajoute', cm: 'enlève' },
  { u: 'élèves', X: [[150, 300], [150, 400], [150, 400]], Tr: [3, 25], s: [1, -1],
    D: 'En septembre, l’école comptait [[{x} élèves]].', Dn: 'Des élèves sont arrivés ou partis pendant l’année.',
    P: 'Pendant l’année, [[{t} élèves]] sont arrivés.', M: 'Pendant l’année, [[{t} élèves]] ont déménagé.', Nn: ['Pendant l’année, des élèves sont arrivés.', 'Pendant l’année, des élèves ont déménagé.'],
    F: 'En juin, l’école compte [[{f} élèves]].', qF: 'Combien d’élèves l’école compte-t-elle en juin ?', qI: 'Combien d’élèves l’école comptait-elle en septembre ?', qT: ['Combien d’élèves sont arrivés pendant l’année ?', 'Combien d’élèves ont déménagé pendant l’année ?'],
    pF: 'En juin, l’école compte {} élèves.', pI: 'En septembre, l’école comptait {} élèves.', pT: ['{} élèves sont arrivés.', '{} élèves ont déménagé.'], cp: 'arrivées', cm: 'départs' },
  { u: 'places', X: [[100, 400], [200, 800], [200, 800]], Tr: [10, 90], s: [1, -1],
    D: 'Ce matin, le parking du centre-ville avait [[{x} places]] libres.', Dn: 'Le parking du centre-ville a des places libres.',
    P: 'Pendant la matinée, des voitures partent : [[{t} places]] se libèrent.', M: 'Pendant la matinée, [[{t} voitures]] entrent dans le parking.', Nn: ['Pendant la matinée, des voitures partent.', 'Pendant la matinée, des voitures entrent dans le parking.'],
    F: 'À midi, il y a [[{f} places]] libres.', qF: 'Combien de places libres y a-t-il à midi ?', qI: 'Combien de places libres y avait-il ce matin ?', qT: ['Combien de places se sont libérées ?', 'Combien de voitures sont entrées ?'],
    pF: 'À midi, il y a {} places libres.', pI: 'Ce matin, il y avait {} places libres.', pT: ['{} places se sont libérées.', '{} voitures sont entrées.'], cp: 'départs', cm: 'arrivées' },
  { u: 'kg', X: [[5, 25], [10, 40], [10, 40]], Tr: [2, 9], s: [1, -1],
    D: 'Au début d’avril, la ruche de l’école contenait [[{x} kg]] de miel.', Dn: 'L’apiculteur surveille la ruche de l’école.',
    P: 'Les abeilles en fabriquent encore [[{t} kg]].', M: 'Pendant le mauvais temps, les abeilles en consomment [[{t} kg]].', Nn: ['Les abeilles fabriquent du miel.', 'Pendant le mauvais temps, les abeilles consomment du miel.'],
    F: 'À la fin d’avril, la ruche contient [[{f} kg]] de miel.', qF: 'Quelle quantité de miel la ruche contient-elle à la fin d’avril ?', qI: 'Quelle quantité de miel la ruche contenait-elle au début d’avril ?', qT: ['Quelle quantité de miel les abeilles ont-elles fabriquée ?', 'Quelle quantité de miel les abeilles ont-elles consommée ?'],
    pF: 'À la fin d’avril, la ruche contient {} de miel.', pI: 'Au début d’avril, la ruche contenait {} de miel.', pT: ['Les abeilles ont fabriqué {} de miel.', 'Les abeilles ont consommé {} de miel.'], cp: 'fabrication', cm: 'consommation' },
  { u: 'cahiers', X: [[40, 200], [60, 400], [60, 400]], Tr: [10, 90], s: [1, -1],
    D: 'La maîtresse a [[{x} cahiers]] dans son armoire.', Dn: 'La maîtresse range des cahiers dans son armoire.',
    P: 'Elle en reçoit [[{t}]] nouveaux.', M: 'Elle en distribue [[{t}]] aux élèves.', Nn: ['Elle en reçoit de nouveaux.', 'Elle en distribue aux élèves.'],
    F: 'Il y a maintenant [[{f} cahiers]] dans l’armoire.', qF: 'Combien de cahiers y a-t-il maintenant dans l’armoire ?', qI: 'Combien de cahiers y avait-il avant dans l’armoire ?', qT: ['Combien de cahiers la maîtresse a-t-elle reçus ?', 'Combien de cahiers la maîtresse a-t-elle distribués ?'],
    pF: 'Il y a maintenant {} cahiers dans l’armoire.', pI: 'Avant, il y avait {} cahiers dans l’armoire.', pT: ['La maîtresse a reçu {} cahiers.', 'La maîtresse a distribué {} cahiers.'], cp: 'reçoit', cm: 'distribue' },
];
const MULT = [ // la transformation est une multiplication : k paquets de c
  { u: 'cahiers', it: 'cahiers', paq: 'cartons', debut: 'La maîtresse a [[{x} cahiers]] dans son armoire. La directrice lui apporte [[{k} cartons de {c} cahiers]].', debN: 'La maîtresse a des cahiers dans son armoire. La directrice lui apporte [[{k} cartons de {c} cahiers]]. La maîtresse a maintenant [[{f} cahiers]].', qF: 'Combien de cahiers y a-t-il maintenant dans l’armoire ?', qI: 'Combien de cahiers y avait-il dans l’armoire auparavant ?', pF: 'Il y a maintenant {} cahiers dans l’armoire.', pI: 'Il y avait {} cahiers dans l’armoire.', cs: [10, 20, 25, 50] },
  { u: 'billes', it: 'billes', paq: 'sachets', debut: '{qui} a [[{x} billes]]. Son parrain lui offre [[{k} sachets de {c} billes]].', debN: 'Le parrain de {qui} lui offre [[{k} sachets de {c} billes]]. {Il} a maintenant [[{f} billes]].', qF: 'Combien de billes {qui} a-t-{il} maintenant ?', qI: 'Combien de billes {qui} avait-{il} avant ?', pF: '{qui} a maintenant {} billes.', pI: 'Avant, {qui} avait {} billes.', cs: [10, 12, 20, 25] },
  { u: 'images', it: 'images', paq: 'paquets', debut: '{qui} avait [[{x} images]] dans son album. {Il} achète [[{k} paquets de {c} images]].', debN: '{qui} achète [[{k} paquets de {c} images]] pour son album. {Il} a maintenant [[{f} images]].', qF: 'Combien d’images {qui} a-t-{il} maintenant ?', qI: 'Combien d’images {qui} avait-{il} avant ?', pF: '{qui} a maintenant {} images.', pI: 'Avant, {qui} avait {} images.', cs: [5, 6, 8, 10, 12] },
  { u: 'supporters', it: 'supporters', paq: 'cars', debut: 'Dans le stade, il y a [[{x} supporters]]. [[{k} cars de {c} supporters]] arrivent.', debN: '[[{k} cars de {c} supporters]] arrivent au stade. Il y a maintenant [[{f} supporters]] dans le stade.', qF: 'Combien de supporters y a-t-il maintenant dans le stade ?', qI: 'Combien de supporters y avait-il avant l’arrivée des cars ?', pF: 'Il y a maintenant {} supporters dans le stade.', pI: 'Avant l’arrivée des cars, il y avait {} supporters.', cs: [45, 50, 55, 60] },
  { u: 'œufs', it: 'œufs', paq: 'boîtes', debut: 'L’épicier a [[{x} œufs]] en rayon. Le fermier lui livre [[{k} boîtes de {c} œufs]].', debN: 'Le fermier livre [[{k} boîtes de {c} œufs]] à l’épicier. L’épicier a maintenant [[{f} œufs]] en rayon.', qF: 'Combien d’œufs l’épicier a-t-il maintenant en rayon ?', qI: 'Combien d’œufs l’épicier avait-il avant la livraison ?', pF: 'L’épicier a maintenant {} œufs en rayon.', pI: 'Avant la livraison, l’épicier avait {} œufs.', cs: [6, 12] },
];
const CENTS = [ // sommes d'argent avec centimes
  { k: 'T', s: 'Ce matin, il y avait [[{a} €]] dans la caisse {m}. Ce soir, il y a [[{b} €]].', q: 'Quelle est la recette de la journée ?', p: 'La recette de la journée est de {}.', capA: 'CE MATIN', capB: 'CE SOIR', tc: 'recette' },
  { k: 'I', s: 'La grand-mère de {qui} lui donne [[{t} €]]. Maintenant, {qui} a [[{b} €]] dans sa tirelire.', q: 'Combien d’argent {qui} avait-{il} avant le cadeau ?', p: 'Avant le cadeau, {qui} avait {}.', tc: 'cadeau' },
  { k: 'F', s: '{qui} avait [[{a} €]] dans son porte-monnaie. {Il} dépense [[{t} €]] à la librairie.', q: 'Combien d’argent lui reste-t-il ?', p: 'Il lui reste {}.', tc: 'achat', moins: true },
];

const DIRE = {
  F: (o) => [[`Je connais l’état initial et la transformation (${o.s > 0 ? 'une augmentation' : 'une diminution'}). Je cherche l’état final.`], [], [o.s > 0 ? 'C’est une augmentation : état final = état initial + transformation.' : 'C’est une diminution : état final = état initial − transformation.', `Je vérifie : ${o.ver}.`], []],
  I: (o) => [['Je connais la transformation et l’état final. Je cherche l’état initial.'], [], [o.s > 0 ? 'Il y a eu une augmentation : pour revenir à l’état initial, j’enlève la transformation à l’état final.' : 'Il y a eu une diminution : pour revenir à l’état initial, j’ajoute la transformation à l’état final.', `Je vérifie : ${o.ver}.`], []],
  T: (o) => [['Je connais l’état initial et l’état final. Je cherche la transformation.'], [], ['Transformation = état final − état initial (ou état initial − état final pour une diminution).', `Je vérifie : ${o.ver}.`], []],
};
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function gen1(r, niveau, seed) {
  const N = niveau, P1 = prenom(r);
  const withInu = N === 2 ? r() < 1 / 3 : N === 3 ? r() < 0.4 : false;
  const o = { r, qui: P1.p, il: P1.f ? 'elle' : 'il', Il: P1.f ? 'Elle' : 'Il', inu: withInu ? '§INU§ ' : '' };
  const finir = (P) => { const t = placeInutile(r, P, P1.p); return fini({ ...P, inutiles: [...(P.inutiles || []), ...t] }, { niveau, ch: 1, seed }); };
  const kind = N === 1 ? pick(r, ['F', 'F', 'T']) : N === 2 ? pick(r, ['I', 'I', 'T', 'T', 'F']) : pick(r, ['F2', 'F2', 'I2', 'I2', 'mul', 'cents']);
  const V = (x) => ({ ...o, ...x });

  if (kind === 'F' || kind === 'I' || kind === 'T') {
    const C = pick(r, C1.filter((c) => !c.min || N >= c.min)), [lo, hi] = C.X[N - 1], m = C.m || 1;
    o.s = pick(r, C.s);
    const x = rm(r, lo, hi, m);
    let t = rm(r, Math.max(m, C.Tr[0]), Math.max(m, o.s < 0 ? Math.min(C.Tr[1], x - Math.max(3, Math.floor(x * 0.2))) : C.Tr[1]), m);
    if (C.max && o.s > 0) t = Math.max(2, Math.min(t, C.max - x));
    const f = x + o.s * t, si = o.s > 0 ? 0 : 1, v = V({ x, t, f });
    const tr = o.s > 0 ? C.P : C.M, trN = C.Nn[si];
    const parts = { F: [C.D, tr, C.qF], I: [C.Dn, tr, C.F, C.qI], T: [C.D, trN, C.F, C.qT[si]] }[kind].map((s) => T(s, v));
    const q = parts.pop();
    const sgn = o.s > 0 ? '+' : '−';
    const sch = { t: 'tr', etats: [{ txt: vt(x, C.u), unknown: kind === 'I' }, { txt: vt(f, C.u), unknown: kind === 'F' }], transfos: [{ txt: kind === 'T' ? `${sgn} ?` : `${sgn} ${vt(t, C.u)}`, unknown: kind === 'T', cap: o.s > 0 ? C.cp : C.cm }] };
    let calculs, rep;
    if (kind === 'F') { calculs = [[o.s > 0 ? 'add' : 'sub', String(x), String(t)]]; rep = f; o.ver = o.s > 0 ? `${n(f)} − ${n(t)} = ${n(x)}` : `${n(f)} + ${n(t)} = ${n(x)}`; }
    else if (kind === 'I') { calculs = [[o.s > 0 ? 'sub' : 'add', String(f), String(t)]]; rep = x; o.ver = o.s > 0 ? `${n(x)} + ${n(t)} = ${n(f)}` : `${n(x)} − ${n(t)} = ${n(f)}`; }
    else { calculs = [['sub', String(Math.max(x, f)), String(Math.min(x, f))]]; rep = t; o.ver = `${n(x)} ${sgn} ${n(t)} = ${n(f)}`; }
    const ph = T({ F: C.pF, I: C.pI, T: C.pT[si] }[kind], v);
    return finir({
      type: `tr-${kind}`, enonce: `${parts.join(' ')} ${o.inu}__${q}__`, schema: sch, calculs, phrase: ph, rep: String(rep), u: C.u,
      indice: { F: 'Je connais l’état initial et la transformation : je cherche l’état final.', I: 'Je cherche l’état initial : je remonte l’histoire à l’envers.', T: 'Je connais l’état initial et l’état final : je cherche la transformation.' }[kind],
      dire: DIRE[kind](o),
      donnees: { F: [vt(x, C.u), vt(t, C.u)], I: [vt(t, C.u), vt(f, C.u)], T: [vt(x, C.u), vt(f, C.u)] }[kind].concat(kind !== 'T' ? [`${sgn} ${vt(t, C.u)}`] : []),
    });
  }

  if (kind === 'F2' || kind === 'I2') { // deux transformations à la suite : + puis −
    const C = pick(r, C1.filter((c) => c.s.length === 2)), [lo, hi] = C.X[Math.min(N, 2) - 1], m = C.m || 1;
    const x = rm(r, lo, hi, m), a = rm(r, Math.max(m, C.Tr[0]), C.Tr[1], m), b = rm(r, Math.max(m, C.Tr[0]), Math.min(C.Tr[1], x + a - Math.max(m, Math.floor(x * 0.2))), m);
    if (C.max && x + a > C.max) return gen1(r, niveau, seed);
    const f = x + a - b, mid = x + a, u = C.u;
    const s1 = T(C.P, V({ t: a })), s2 = `Ensuite, ${low(T(C.M, V({ t: b })))}`;
    const sch = { t: 'tr', etats: [{ txt: vt(x, u), unknown: kind === 'I2' }, { txt: '…', inter: true, cap: '' }, { txt: vt(f, u), unknown: kind === 'F2' }], transfos: [{ txt: `+ ${vt(a, u)}`, cap: C.cp }, { txt: `− ${vt(b, u)}`, cap: C.cm }] };
    if (kind === 'F2') {
      return finir({ type: 'tr-F2', enonce: `${T(C.D, V({ x }))} ${s1} ${s2} ${o.inu}__${T(C.qF, o)}__`, schema: sch,
        calculs: [['add', String(x), String(a)], ['sub', String(mid), String(b)]], phrase: T(C.pF, o), rep: String(f), u,
        indice: 'Deux transformations à la suite : je les fais dans l’ordre de l’histoire.',
        dire: [['Je connais l’état initial et deux transformations. Je cherche l’état final.'], ['Je représente l’évolution dans l’ordre de l’histoire.'], ['Je fais une addition, puis une soustraction.', `Je vérifie : ${n(f)} + ${n(b)} − ${n(a)} = ${n(x)}.`], []],
        donnees: [vt(x, u), `+ ${vt(a, u)}`, `− ${vt(b, u)}`] });
    }
    return finir({ type: 'tr-I2', enonce: `${T(C.Dn, o)} ${s1} ${s2} ${T(C.F, V({ f }))} ${o.inu}__${T(C.qI, o)}__`, schema: sch,
      calculs: [['add', String(f), String(b)], ['sub', String(f + b), String(a)]], phrase: T(C.pI, o), rep: String(x), u,
      indice: 'Je remonte l’histoire à l’envers : je pars de l’état final et je défais chaque transformation.',
      dire: [['Je connais deux transformations et l’état final. Je cherche l’état initial.'], ['Je représente l’évolution dans l’ordre de l’histoire.'], ['Je remonte l’histoire à l’envers : j’ajoute ce qui a été enlevé, puis j’enlève ce qui a été ajouté.', `Je vérifie : ${n(x)} + ${n(a)} − ${n(b)} = ${n(f)}.`], []],
      donnees: [`+ ${vt(a, u)}`, `− ${vt(b, u)}`, vt(f, u)] });
  }

  if (kind === 'mul') {
    const M = pick(r, MULT), k = ri(r, 2, 6), c = pick(r, M.cs), t = k * c, x = ri(r, 20, 250), f = x + t;
    const cherche = pick(r, ['F', 'I']), v = V({ x, k, c, f });
    const enonce = cherche === 'F' ? `${T(M.debut, v)} ${o.inu}__${T(M.qF, v)}__` : `${T(M.debN, v)} ${o.inu}__${T(M.qI, v)}__`;
    return finir({ type: `tr-mul${cherche}`, enonce,
      schema: { t: 'tr', etats: [{ txt: vt(x, M.u), unknown: cherche === 'I' }, { txt: vt(f, M.u), unknown: cherche === 'F' }], transfos: [{ txt: `+ ${n(t)}`, cap: `${k} ${M.paq} de ${c}` }] },
      calculs: [['mul', String(c), String(k)], cherche === 'F' ? ['add', String(x), String(t)] : ['sub', String(f), String(t)]],
      phrase: T(cherche === 'F' ? M.pF : M.pI, v), rep: String(cherche === 'F' ? f : x), u: M.u,
      indice: `Je calcule d’abord la transformation : combien de ${M.it} dans les ${M.paq} ?`,
      dire: [[`La transformation est une augmentation : ${k} ${M.paq} de ${c} ${M.it}. Je cherche ${cherche === 'F' ? 'l’état final' : 'l’état initial'}.`], [], [`Je calcule la transformation : ${k} × ${c} = ${t}.`, cherche === 'F' ? 'État final = état initial + transformation.' : 'Pour retrouver l’état initial, j’enlève l’augmentation à l’état final.', `Je vérifie : ${x} + ${t} = ${f}.`], []],
      donnees: [cherche === 'F' ? vt(x, M.u) : vt(f, M.u), `${k} ${M.paq}`, `${c} ${M.it}`, `+ ${n(t)}`] });
  }

  // cents : euros et centimes
  const C = pick(r, CENTS);
  const a = rm(r, C.k === 'T' ? 5000 : 1000, C.k === 'T' ? 30000 : 25000, 5), t = rm(r, C.k === 'T' ? 20000 : 500, C.k === 'T' ? 140000 : (C.moins ? a - 200 : 9000), 5), b = C.moins ? a - t : a + t;
  const v = V({ a: c2(a, true), b: c2(b, true), t: c2(t, true), m: pick(r, ['du fleuriste', 'de la boulangère', 'du libraire', 'de la marchande de jouets']) });
  const enonce = `${T(C.s, v)} ${o.inu}__${T(C.q, v)}__`;
  const etats = [{ txt: `${c2(a, true)} €`, cap: C.capA, unknown: C.k === 'I' }, { txt: `${c2(b, true)} €`, cap: C.capB, unknown: C.k === 'F' }];
  const tr = { txt: C.k === 'T' ? '+ ?' : `${C.moins ? '−' : '+'} ${c2(t, true)} €`, unknown: C.k === 'T', cap: C.tc };
  const calculs = C.k === 'T' ? [['sub', s2(b), s2(a)]] : C.k === 'I' ? [['sub', s2(b), s2(t)]] : [['sub', s2(a), s2(t)]];
  const rep = C.k === 'T' ? t : C.k === 'I' ? a : b;
  return finir({ type: `tr-${C.k}cents`, enonce, schema: { t: 'tr', etats, transfos: [tr] }, calculs, phrase: T(C.p, v), rep: s2(rep), u: '€',
    indice: 'J’aligne bien les virgules : les euros sous les euros, les centimes sous les centimes.',
    dire: [[{ T: 'Je connais l’état initial et l’état final. Je cherche la transformation.', I: 'Je connais la transformation et l’état final. Je cherche l’état initial.', F: 'Je connais l’état initial et la transformation. Je cherche l’état final.' }[C.k]], [], ['Je pose la soustraction en alignant les virgules.', `Je vérifie avec une addition.`], []],
    donnees: [`${c2(a, true)} €`, `${c2(b, true)} €`, `${c2(t, true)} €`].filter((_, k) => (C.k === 'T' ? k < 2 : C.k === 'I' ? k > 0 : k !== 1)) });
}
