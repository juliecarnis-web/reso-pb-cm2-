// Exercices du manuel « Résolution de problèmes » (CM2) avec leur correction — CONTENU PRIVÉ (dossier prive/, ignoré par git).
// Chiffré par `npm run chiffrer` dans public/prof/exos.bin ; ne se lit qu'avec le mot de passe de l'espace enseignant.
// Énoncés recopiés du manuel (coquilles corrigées : cas litigieux du README) ; codage : [[donnée]], __question__.
// Corrections rédigées par Claude, À VALIDER : schéma, calculs (recalculés par les tests), phrase réponse.
// Même format que les problèmes de l'appli (pb/probleme.js) : schema, calculs [op, a, b], phrase avec {}, rep, u, dire (4 étapes).

export const CHAPITRES = {
  0: { titre: 'Problèmes de partie-tout et de comparaison', consigne: 'Code l’énoncé, réalise le schéma, puis résous.' },
  1: { titre: 'Problèmes de transformation', consigne: 'Code l’énoncé, réalise le schéma, puis résous.' },
  2: { titre: 'Problèmes de partage avec ou sans reste', consigne: 'Code l’énoncé, réalise le schéma, puis résous.' },
};

const EX = (n, titre, o) => ({ n, titre, ...o });

export const EXERCICES = [
  // ───────────── Chapitre 0 : partie-tout et comparaison ─────────────
  EX('00', 'Partie-tout : une partie', {
    enonce: 'Un livreur charge [[1 400 kg]] de sacs de farine et de sucre dans son camion. Les sacs de farine pèsent [[540 kg]] en tout. __Quel est le poids total des sacs de sucre ?__',
    schema: { t: 'pt', tout: { txt: '1 400 kg' }, parts: [{ label: 'Farine', txt: '540 kg', val: 540 }, { label: 'Sucre', txt: '? kg', val: 860, unknown: true }] },
    calculs: [['sub', '1400', '540']], phrase: 'Les sacs de sucre pèsent {} en tout.', rep: '860', u: 'kg',
    dire: [['Le tout : 1 400 kg (farine et sucre). Une partie : la farine, 540 kg. Je cherche l’autre partie : le sucre.'], ['Le tout est formé de deux parties.'], ['Je cherche une partie : tout − partie connue.', 'Je vérifie : 540 + 860 = 1 400.'], []],
  }),
  EX('01', 'Comparaison en 2 étapes', {
    enonce: 'Pendant les championnats du monde d’haltérophilie, le premier athlète turc a soulevé [[1 215 kg]] et le second [[1 112 kg]]. L’équipe du Portugal a soulevé au total [[137 kg de plus]] que l’équipe turque. __Quel poids total l’équipe portugaise d’haltérophilie a-t-elle soulevé ?__',
    schema: { t: 'cmp', a: { label: 'Portugal', val: 2464, txt: '? kg', unknown: true }, b: { label: 'Turquie', val: 2327, txt: '2 327 kg' }, ecart: { txt: '137 kg' } },
    calculs: [['add', '1215', '1112'], ['add', '2327', '137']], phrase: 'L’équipe portugaise a soulevé {} au total.', rep: '2464', u: 'kg',
    dire: [['Deux étapes : je calcule d’abord le total de l’équipe turque (partie-tout), puis je compare.'], ['Turquie : 1 215 + 1 112 = 2 327 kg. Le Portugal a 137 kg de plus : c’est la grande quantité.'], ['Grande quantité = petite quantité + écart.', 'Je vérifie : 2 464 − 137 = 2 327.'], []],
  }),
  EX('02', 'Partie-tout avec une fraction', {
    enonce: 'Pour le Festival du Rire, [[969 places]] de spectacles ont été vendues. [[Le tiers]] des places a été vendu au tarif réduit. __Combien de places ont été vendues « plein tarif » ?__',
    schema: { t: 'pt', tout: { txt: '969 places' }, parts: [{ label: 'Tarif réduit (le tiers)', txt: '323', val: 1 }, { label: 'Plein tarif', txt: '?', val: 2, unknown: true }] },
    calculs: [['div', '969', '3'], ['sub', '969', '323']], conv: ['3'], phrase: '{} places ont été vendues « plein tarif ».', rep: '646', u: 'places',
    dire: [['Le tout : 969 places. Une partie : le tiers (tarif réduit). Je cherche l’autre partie.'], ['Le tiers, c’est une part sur trois parts égales.'], ['Tarif réduit : 969 ÷ 3 = 323. Plein tarif : 969 − 323.', 'Je vérifie : 323 + 646 = 969.'], []],
  }),
  EX('03', 'Comparaison : l’écart', {
    enonce: 'Mon père mesure [[1 m 82]]. Mon frère mesurait [[1 m 47]] l’année dernière, mais il a grandi, cette année, de [[15 cm]]. __Quelle est maintenant leur différence de taille ?__',
    schema: { t: 'cmp', a: { label: 'Père', val: 182, txt: '182 cm' }, b: { label: 'Frère', val: 162, txt: '162 cm' }, ecart: { txt: '? cm', unknown: true } },
    calculs: [['add', '147', '15'], ['sub', '182', '162']], conv: ['182', '147'], phrase: 'Maintenant, leur différence de taille est de {}.', rep: '20', u: 'cm',
    dire: [['Je compare deux tailles : je cherche l’écart. Je dois d’abord trouver la taille actuelle du frère.'], ['1 m 82 = 182 cm ; 1 m 47 = 147 cm. Frère maintenant : 147 + 15 = 162 cm.'], ['Écart = grande taille − petite taille.', 'Je vérifie : 162 + 20 = 182.'], []],
  }),
  EX('04', 'Partie-tout : 3 parties', {
    enonce: 'Une caravane de chameaux traverse le désert en [[3 semaines]]. Elle parcourt [[145 km]] la première semaine et [[97 km]] la deuxième semaine. Au bout de 3 semaines, elle a terminé sa traversée et elle a parcouru [[445 km]]. __Quelle distance a-t-elle parcourue la dernière semaine ?__',
    schema: { t: 'pt', tout: { txt: '445 km' }, parts: [{ label: '1re semaine', txt: '145 km', val: 145 }, { label: '2e semaine', txt: '97 km', val: 97 }, { label: '3e semaine', txt: '? km', val: 203, unknown: true }] },
    calculs: [['add', '145', '97'], ['sub', '445', '242']], phrase: 'La dernière semaine, elle a parcouru {}.', rep: '203', u: 'km',
    dire: [['Le tout : 445 km, en 3 parties (une par semaine). Je cherche la 3e partie.'], ['Le tout est formé de trois parties.'], ['J’additionne les parties connues, puis je soustrais au tout.', 'Je vérifie : 145 + 97 + 203 = 445.'], []],
  }),
  EX('05', 'Comparaison : l’écart', {
    enonce: 'La population de Voiron était de [[18 911 habitants]] en [[1982]]. En [[2015]] elle était de [[20 529 habitants]]. __Combien d’habitants y avait-il en plus à Voiron en 2015 par rapport à 1982 ?__',
    schema: { t: 'cmp', a: { label: '2015', val: 20529, txt: '20 529' }, b: { label: '1982', val: 18911, txt: '18 911' }, ecart: { txt: '?', unknown: true } },
    calculs: [['sub', '20529', '18911']], phrase: 'Il y avait {} habitants en plus à Voiron en 2015.', rep: '1618', u: 'habitants',
    dire: [['Je compare deux populations : je cherche l’écart (« en plus »).'], ['Je représente les deux quantités à partir du même point.'], ['Écart = grande quantité − petite quantité.', 'Je vérifie : 18 911 + 1 618 = 20 529.'], []],
  }),
  EX('06', 'Comparaison en plusieurs étapes', {
    enonce: 'Un bâtiment A mesure [[258 cm]] jusqu’au premier étage puis [[489 cm]] du premier étage jusqu’au toit. Un bâtiment B mesure [[3 m]] jusqu’au premier étage et [[5 m]] du premier étage jusqu’au toit. __Quelle est la différence de hauteur entre les deux bâtiments ?__',
    schema: { t: 'cmp', a: { label: 'Bâtiment B', val: 800, txt: '800 cm' }, b: { label: 'Bâtiment A', val: 747, txt: '747 cm' }, ecart: { txt: '? cm', unknown: true } },
    calculs: [['add', '258', '489'], ['add', '300', '500'], ['sub', '800', '747']], conv: ['300', '500'], phrase: 'La différence de hauteur entre les deux bâtiments est de {}.', rep: '53', u: 'cm',
    dire: [['Je calcule la hauteur de chaque bâtiment (partie-tout), puis je compare.', 'Attention aux unités : 3 m = 300 cm ; 5 m = 500 cm.'], ['A : 258 + 489 = 747 cm. B : 300 + 500 = 800 cm.'], ['Écart = grande hauteur − petite hauteur.', 'Je vérifie : 747 + 53 = 800.'], []],
  }),
  EX('07', 'Partie-tout : 4 parties', {
    enonce: 'Nina, Sami, Livia et Sandro jouent aux billes. Nina a [[40 billes]], Sami en possède [[30]]. Livia a un nombre de billes égal [[au quart]] de celles de Nina. Sandro a un nombre de billes correspondant [[à la moitié]] des billes de Sami. __Combien ont-ils de billes en tout ?__',
    schema: { t: 'pt', tout: { txt: '?', unknown: true }, parts: [{ label: 'Nina', txt: '40', val: 40 }, { label: 'Sami', txt: '30', val: 30 }, { label: 'Livia', txt: '10', val: 10 }, { label: 'Sandro', txt: '15', val: 15 }] },
    calculs: [['div', '40', '4'], ['div', '30', '2'], ['add', '40', '30'], ['add', '70', '10'], ['add', '80', '15']], conv: ['4', '2'], phrase: 'Ils ont {} billes en tout.', rep: '95', u: 'billes',
    dire: [['Je cherche le tout. Je dois d’abord trouver les billes de Livia (le quart de 40) et de Sandro (la moitié de 30).'], ['Le tout est formé de quatre parties.'], ['Livia : 40 ÷ 4 = 10. Sandro : 30 ÷ 2 = 15. Puis j’additionne les quatre parties.', 'Je vérifie : 40 + 30 + 10 + 15 = 95.'], []],
  }),
  EX('08', 'Comparaison avec une fraction', {
    enonce: 'Au relais d’endurance du collège, l’équipe rouge a parcouru [[9 600 m]] au total et l’équipe bleue a parcouru [[1/3 de cette distance en moins]]. __Cherche la distance parcourue par l’équipe bleue.__',
    schema: { t: 'cmp', a: { label: 'Équipe rouge', val: 9600, txt: '9 600 m' }, b: { label: 'Équipe bleue', val: 6400, txt: '? m', unknown: true }, ecart: { txt: '3 200 m (1/3)' } },
    calculs: [['div', '9600', '3'], ['sub', '9600', '3200']], conv: ['3'], phrase: 'L’équipe bleue a parcouru {}.', rep: '6400', u: 'm',
    dire: [['Je compare deux distances. L’écart est le tiers de 9 600 m : je le calcule d’abord.'], ['Écart : 9 600 ÷ 3 = 3 200 m. Je cherche la petite quantité.'], ['Petite quantité = grande quantité − écart.', 'Je vérifie : 6 400 + 3 200 = 9 600.'], []],
  }),
  EX('09', 'Durées et horaires', {
    enonce: 'Lucas démarre son trajet à [[7 h 33]]. Il roule pendant [[15 min]] puis s’arrête [[2 min]] au feu. Il poursuit sa route pendant [[16 min]] puis patiente [[1 h 17]] dans les embouteillages. Enfin, il roule [[6 min]] et se gare. __À quelle heure se gare-t-il ?__',
    schema: { t: 'tr', etats: [{ txt: '7 h 33', cap: 'DÉPART' }, { txt: '?', cap: 'ARRIVÉE', unknown: true }], transfos: [{ txt: '+ 1 h 56', cap: 'durée totale' }] },
    calculs: [], phrase: null, rep: null, u: '',
    corr: [
      ['Je comprends et je code', ['On connaît l’heure de départ et toutes les durées. On cherche l’heure d’arrivée.']],
      ['Je modélise', ['Heure de départ → (durée totale) → heure d’arrivée.', '§SCHEMA§']],
      ['Je calcule et je vérifie', ['Durée totale : 15 min + 2 min + 16 min + 1 h 17 min + 6 min = 1 h 56 min.', '7 h 33 + 1 h 56 = 8 h 89 = 9 h 29 (89 min = 1 h 29 min).', 'Je vérifie, étape par étape : 7 h 48 ; 7 h 50 ; 8 h 06 ; 9 h 23 ; 9 h 29.']],
      ['Je réponds', ['**Lucas se gare à 9 h 29.**']],
    ],
  }),
  // ───────────── Chapitre 1 : transformation ─────────────
  EX('10', 'Plusieurs transformations', {
    enonce: 'Yanis a acheté un mixeur de cuisine à [[499 euros]] pour réaliser ses pâtisseries. Quelque temps plus tard, il le complète avec des accessoires qui valent [[129 euros]] mais il utilise un bon d’achat de [[45 euros]]. __Quel est finalement le prix payé par Yanis pour faire sa pâtisserie ?__',
    schema: { t: 'tr', etats: [{ txt: '499 €', cap: 'DÉPART' }, { txt: '628 €', cap: 'AVANT LE BON', inter: true }, { txt: '? €', cap: 'PRIX FINAL', unknown: true }], transfos: [{ txt: '+ 129 €', cap: 'accessoires' }, { txt: '− 45 €', cap: 'bon d’achat' }] },
    calculs: [['add', '499', '129'], ['sub', '628', '45']], phrase: 'Le prix finalement payé par Yanis est de {}.', rep: '583', u: '€',
    dire: [['État initial : 499 €. Deux transformations : + 129 € (accessoires), − 45 € (bon d’achat). Je cherche l’état final.'], ['Je représente l’évolution du prix dans l’ordre de l’histoire.'], ['Je fais une addition, puis une soustraction.', 'Je vérifie : 583 + 45 = 628 ; 628 − 129 = 499.'], []],
  }),
  EX('11', 'Transformations avec une fraction', {
    enonce: 'Une brebis de [[50 kg]] prend [[10 kg]] pendant sa gestation (grossesse). Elle perd ensuite [[1/5 de son poids]] à la naissance de son agneau. __Combien pèse-t-elle juste après la naissance ?__',
    schema: { t: 'tr', etats: [{ txt: '50 kg', cap: 'DÉPART' }, { txt: '60 kg', cap: 'AVANT LA NAISSANCE', inter: true }, { txt: '? kg', cap: 'APRÈS', unknown: true }], transfos: [{ txt: '+ 10 kg', cap: 'gestation' }, { txt: '− 12 kg (1/5)', cap: 'naissance' }] },
    calculs: [['add', '50', '10'], ['div', '60', '5'], ['sub', '60', '12']], conv: ['5'], phrase: 'Juste après la naissance, la brebis pèse {}.', rep: '48', u: 'kg',
    dire: [['État initial : 50 kg. Elle prend 10 kg, puis perd 1/5 de son poids (de son nouveau poids).'], ['Avant la naissance : 50 + 10 = 60 kg. 1/5 de 60 kg = 60 ÷ 5 = 12 kg.'], ['Je calcule dans l’ordre de l’histoire.', 'Je vérifie : 48 + 12 = 60 ; 60 − 10 = 50.'], []],
  }),
  EX('12', 'Transformation : la recette', {
    enonce: 'Le fleuriste avait [[134,45 euros]] dans sa caisse ce matin, ce soir il compte [[1 432 euros et 50 centimes]]. __Calcule la recette du jour du fleuriste.__',
    schema: { t: 'tr', etats: [{ txt: '134,45 €', cap: 'CE MATIN' }, { txt: '1 432,50 €', cap: 'CE SOIR' }], transfos: [{ txt: '+ ? €', cap: 'recette', unknown: true }] },
    calculs: [['sub', '1432,5', '134,45']], conv: ['1432,5'], phrase: 'La recette du jour du fleuriste est de {}.', rep: '1298,05', u: '€',
    dire: [['État initial : 134,45 €. État final : 1 432,50 €. Je cherche la transformation (la recette).'], ['1 432 euros et 50 centimes = 1 432,50 €.'], ['Transformation = état final − état initial.', 'Je vérifie : 134,45 + 1 298,05 = 1 432,50.'], []],
  }),
  EX('13', 'Transformation : l’état initial', {
    enonce: 'J’ai parcouru [[2 671 km]] pendant les vacances. Le compteur de la voiture indique maintenant [[27 609 km]]. __Précise ce qu’indiquait le compteur de la voiture au moment du départ.__',
    schema: { t: 'tr', etats: [{ txt: '? km', cap: 'DÉPART', unknown: true }, { txt: '27 609 km', cap: 'MAINTENANT' }], transfos: [{ txt: '+ 2 671 km', cap: 'vacances' }] },
    calculs: [['sub', '27609', '2671']], phrase: 'Au moment du départ, le compteur indiquait {}.', rep: '24938', u: 'km',
    dire: [['État final : 27 609 km. Transformation : + 2 671 km. Je cherche l’état initial.'], ['Le compteur a augmenté pendant les vacances.'], ['Pour revenir au départ après une augmentation, je soustrais.', 'Je vérifie : 24 938 + 2 671 = 27 609.'], []],
  }),
  EX('14', 'Transformation : l’état initial', {
    enonce: 'Un train contient [[12 wagons]]. [[6 personnes]] descendent de chaque wagon. Il reste [[236 personnes]] dans le train. __Combien y avait-il de personnes au départ ?__',
    schema: { t: 'tr', etats: [{ txt: '?', cap: 'DÉPART', unknown: true }, { txt: '236', cap: 'APRÈS' }], transfos: [{ txt: '− 72', cap: 'descendent' }] },
    calculs: [['mul', '12', '6'], ['add', '236', '72']], phrase: 'Au départ, il y avait {} personnes dans le train.', rep: '308', u: 'personnes',
    dire: [['État final : 236 personnes. Transformation : 6 personnes descendent de chacun des 12 wagons. Je cherche l’état initial.'], ['Personnes descendues : 12 × 6 = 72.'], ['Pour revenir au départ après une diminution, j’additionne.', 'Je vérifie : 308 − 72 = 236.'], []],
  }),
  EX('15', 'Plusieurs étapes', {
    enonce: 'Un camion parcourt [[817 km]] le lundi. Le mardi, [[il double son trajet]] et le mercredi il parcourt encore [[724 km]]. __Quelle distance ce camion a-t-il parcourue les trois premiers jours de la semaine ?__',
    schema: { t: 'pt', tout: { txt: '? km', unknown: true }, parts: [{ label: 'Lundi', txt: '817 km', val: 817 }, { label: 'Mardi', txt: '1 634 km', val: 1634 }, { label: 'Mercredi', txt: '724 km', val: 724 }] },
    calculs: [['mul', '817', '2'], ['add', '817', '1634'], ['add', '2451', '724']], conv: ['2'], phrase: 'Les trois premiers jours, le camion a parcouru {}.', rep: '3175', u: 'km',
    dire: [['Je cherche la distance totale des trois jours. « Il double son trajet » : le mardi, il parcourt le double du lundi.'], ['Mardi : 817 × 2 = 1 634 km. Le tout est formé de trois parties.'], ['J’additionne les trois distances.', 'Je vérifie : 817 + 1 634 + 724 = 3 175.'], []],
  }),
  EX('16', 'Plusieurs transformations', {
    enonce: 'Un livreur a [[543 colis]] à distribuer dans sa journée. Il en distribue [[63]] entre 8 h et 9 h puis [[la moitié de ce qui lui restait]] entre 9 h 00 et midi. __Combien de colis lui restera-t-il à distribuer l’après-midi ?__',
    schema: { t: 'tr', etats: [{ txt: '543', cap: 'DÉPART' }, { txt: '480', cap: 'À 9 H', inter: true }, { txt: '?', cap: 'À MIDI', unknown: true }], transfos: [{ txt: '− 63', cap: '8 h – 9 h' }, { txt: '− 240 (la moitié)', cap: '9 h – midi' }] },
    calculs: [['sub', '543', '63'], ['div', '480', '2'], ['sub', '480', '240']], conv: ['2'], phrase: 'Il lui restera {} colis à distribuer l’après-midi.', rep: '240', u: 'colis',
    dire: [['État initial : 543 colis. Deux diminutions : 63 colis, puis la moitié de ce qui reste.'], ['À 9 h : 543 − 63 = 480 colis. La moitié de 480 : 480 ÷ 2 = 240.'], ['Je calcule dans l’ordre de l’histoire.', 'Je vérifie : 240 + 240 + 63 = 543.'], []],
  }),
  EX('17', 'Plusieurs étapes', {
    enonce: 'Yanis a ramassé [[128 tulipes]] ce matin. Cet après-midi, il en a ramassé [[le quadruple]]. [[Le quart de la cueillette totale]] s’est fané. __Combien de tulipes peuvent alors être vendues au marché ?__',
    schema: { t: 'tr', etats: [{ txt: '640', cap: 'CUEILLETTE' }, { txt: '?', cap: 'À VENDRE', unknown: true }], transfos: [{ txt: '− 160 (le quart)', cap: 'fanées' }] },
    calculs: [['mul', '128', '4'], ['add', '128', '512'], ['div', '640', '4'], ['sub', '640', '160']], conv: ['4'], phrase: '{} tulipes peuvent être vendues au marché.', rep: '480', u: 'tulipes',
    dire: [['Je calcule la cueillette totale (le matin + le quadruple l’après-midi), puis j’enlève le quart fané.'], ['Après-midi : 128 × 4 = 512. Total : 128 + 512 = 640. Le quart : 640 ÷ 4 = 160.'], ['État final = cueillette − tulipes fanées.', 'Je vérifie : 480 + 160 = 640.'], []],
  }),
  EX('18', 'Transformation : l’état initial', {
    enonce: 'La grand-mère de Fatima lui donne [[40 euros et 50 centimes]]. Maintenant, Fatima a [[218,25 €]] dans sa tirelire. __Combien Fatima avait-elle d’argent avant le cadeau de sa grand-mère ?__',
    schema: { t: 'tr', etats: [{ txt: '? €', cap: 'AVANT', unknown: true }, { txt: '218,25 €', cap: 'MAINTENANT' }], transfos: [{ txt: '+ 40,50 €', cap: 'cadeau' }] },
    calculs: [['sub', '218,25', '40,5']], conv: ['40,5'], phrase: 'Avant le cadeau, Fatima avait {}.', rep: '177,75', u: '€',
    dire: [['État final : 218,25 €. Transformation : + 40,50 € (40 euros et 50 centimes). Je cherche l’état initial.'], ['La somme a augmenté.'], ['Pour revenir au départ après une augmentation, je soustrais.', 'Je vérifie : 177,75 + 40,50 = 218,25.'], []],
  }),
  EX('19', 'Transformation : la transformation', {
    enonce: 'La bibliothèque municipale comptait [[2 785 livres]] mais on a dû supprimer des livres anciens et abîmés. Il reste maintenant [[2 496 livres]] dans la bibliothèque. __Combien de livres ont été supprimés ?__',
    schema: { t: 'tr', etats: [{ txt: '2 785', cap: 'AVANT' }, { txt: '2 496', cap: 'MAINTENANT' }], transfos: [{ txt: '− ?', cap: 'supprimés', unknown: true }] },
    calculs: [['sub', '2785', '2496']], phrase: '{} livres ont été supprimés.', rep: '289', u: 'livres',
    dire: [['État initial : 2 785 livres. État final : 2 496 livres. Je cherche la transformation (une diminution).'], ['La quantité a diminué.'], ['Transformation = état initial − état final.', 'Je vérifie : 2 496 + 289 = 2 785.'], []],
  }),
  // ───────────── Chapitre 2 : partage avec ou sans reste ─────────────
  EX('20', 'Partage : la valeur d’une part', {
    enonce: '[[5 amis]] ont joué ensemble au loto et ont gagné [[5 635 €]]. __Quelle somme revient à chacune de ces personnes ?__',
    schema: { t: 'pa', total: { txt: '5 635 €' }, n: 5, part: { txt: '? €', unknown: true } },
    calculs: [['div', '5635', '5']], phrase: 'La somme qui revient à chacune de ces personnes est de {}.', rep: '1127', u: '€',
    dire: [['Total : 5 635 €. Nombre de parts : 5. Je cherche la valeur d’une part.'], ['Le total est partagé en 5 parts égales.'], ['Je divise le total par le nombre de parts.', 'Je vérifie : 5 × 1 127 = 5 635 (reste 0).'], []],
  }),
  EX('21', 'Partage : la valeur d’une part', {
    enonce: '__Indique en combien de parts chaque gâteau doit être coupé.__ Il y a [[3 gâteaux]] à partager entre [[15 personnes]].',
    schema: { t: 'pa', total: { txt: '15 personnes' }, n: 3, part: { txt: '?', unknown: true } },
    calculs: [['div', '15', '3']], phrase: 'Chaque gâteau doit être coupé en {} parts.', rep: '5', u: 'parts',
    dire: [['15 personnes, 3 gâteaux : chaque personne reçoit une part. Je répartis les 15 parts entre les 3 gâteaux.'], ['Le total (15 parts) est partagé en 3 groupes égaux (les gâteaux).'], ['Je divise : 15 ÷ 3.', 'Je vérifie : 3 × 5 = 15.'], []],
  }),
  EX('22', 'Groupement : le nombre de parts', {
    enonce: 'Il y a [[154 élèves]] de 3e au collège. Le principal veut faire des classes de [[22 élèves]]. __Calcule le nombre de classes de 3e qu’il pourra faire.__',
    schema: { t: 'pa', total: { txt: '154 élèves' }, n: 7, nUnknown: true, groupe: true, part: { txt: '22' } },
    calculs: [['div', '154', '22']], phrase: 'Il pourra faire {} classes de 3e.', rep: '7', u: 'classes',
    dire: [['Total : 154 élèves. Valeur d’une part (une classe) : 22 élèves. Je cherche le nombre de classes.'], ['Je fais des groupes de 22.'], ['Combien de fois 22 dans 154 ? Je divise.', 'Je vérifie : 7 × 22 = 154 (reste 0).'], []],
  }),
  EX('23', 'Plusieurs étapes', {
    enonce: 'Pour clôturer l’un de ses [[6 champs]] carrés, Samantha achète [[24 rouleaux]] de grillage de [[50 m]] chacun. Elle règle la somme de [[2 040 €]]. Quand elle a fini son travail, il lui reste [[4 rouleaux]] inutilisés. __Quelle est la mesure d’un côté de son champ ?__',
    inutiles: ['6 champs', '2 040 €'],
    schema: { t: 'pa', total: { txt: '1 000 m' }, n: 4, part: { txt: '? m', unknown: true } },
    calculs: [['sub', '24', '4'], ['mul', '50', '20'], ['div', '1000', '4']], conv: ['4'], phrase: 'Un côté de son champ mesure {}.', rep: '250', u: 'm',
    dire: [['Données inutiles : 6 champs, 2 040 €. Je cherche la longueur de grillage utilisée, puis le côté du carré (4 côtés égaux).'], ['Rouleaux utilisés : 24 − 4 = 20. Longueur : 20 × 50 = 1 000 m = tour du champ. Le carré a 4 côtés égaux.'], ['Je partage 1 000 m en 4 parts égales.', 'Je vérifie : 4 × 250 = 1 000.'], []],
  }),
  EX('24', 'Groupement avec reste', {
    enonce: '__Indique le nombre de boîtes pleines qui ont été remplies.__ Dans une usine, on a produit [[12 560 crayons]] que l’on emballe par boîtes de [[100]].',
    schema: { t: 'pa', total: { txt: '12 560 crayons' }, n: 125, nTxt: '?', nUnknown: true, groupe: true, part: { txt: '100' }, reste: { txt: '60' } },
    calculs: [], phrase: '{} boîtes pleines ont été remplies.', rep: '125', u: 'boîtes',
    corr: [
      ['Je comprends et je code', ['Total : 12 560 crayons. Une boîte : 100 crayons. Je cherche le nombre de boîtes **pleines**.']],
      ['Je modélise', ['§SCHEMA§']],
      ['Je calcule et je vérifie', ['Combien de centaines dans 12 560 ? 12 560 = (125 × 100) + 60.', '12 560 ÷ 100 = 125, reste 60 : 60 crayons ne remplissent pas une boîte.', 'Je vérifie : 125 × 100 + 60 = 12 560.']],
      ['Je réponds', ['§PHRASE§']],
    ],
  }),
  EX('25', 'Plusieurs étapes', {
    enonce: 'Alice a acheté [[14 mangas]]. Elle a donné [[130 €]] au vendeur qui lui a rendu [[4 €]]. __Combien coûte chaque manga ?__',
    schema: { t: 'pa', total: { txt: '126 €' }, n: 14, part: { txt: '? €', unknown: true } },
    calculs: [['sub', '130', '4'], ['div', '126', '14']], phrase: 'Chaque manga coûte {}.', rep: '9', u: '€',
    dire: [['Je calcule d’abord le prix total payé (130 € donnés, 4 € rendus), puis le prix d’un manga.'], ['Prix total : 130 − 4 = 126 €, partagé entre 14 mangas.'], ['Je divise le prix total par le nombre de mangas.', 'Je vérifie : 14 × 9 = 126 ; 126 + 4 = 130.'], []],
  }),
  EX('26', 'Plusieurs étapes', {
    enonce: 'Le grand-père de Sami clôture son champ de [[320 m]] de périmètre. Il a déjà installé [[2 rouleaux]] de [[16 m]] de clôture. __Combien de rouleaux doit-il encore utiliser ?__',
    schema: { t: 'pa', total: { txt: '320 m' }, n: 20, nUnknown: true, groupe: true, part: { txt: '16 m' } },
    calculs: [['div', '320', '16'], ['sub', '20', '2']], phrase: 'Il doit encore utiliser {} rouleaux.', rep: '18', u: 'rouleaux',
    dire: [['Le tour du champ mesure 320 m ; un rouleau mesure 16 m. Je cherche le nombre de rouleaux, puis j’enlève ceux déjà installés.'], ['Je fais des groupes de 16 m dans 320 m.'], ['320 ÷ 16 = 20 rouleaux en tout, puis 20 − 2.', 'Je vérifie : 18 × 16 + 2 × 16 = 320.'], []],
  }),
  EX('27', 'Plusieurs étapes (pourcentages)', {
    enonce: 'Le 25 janvier, le stade affiche complet. [[54 496 spectateurs]] sont présents pour encourager leur équipe préférée. [[50 %]] sont des femmes, [[25 %]] des garçons comme des filles sont blonds, [[75 %]] portent des baskets. __Combien y a-t-il de femmes blondes dans le stade le 25 janvier ?__',
    inutiles: ['75 %'],
    schema: { t: 'pa', total: { txt: '27 248 femmes' }, n: 4, part: { txt: '? (25 %)', unknown: true } },
    calculs: [['div', '54496', '2'], ['div', '27248', '4']], conv: ['2', '4'], phrase: 'Il y a {} femmes blondes dans le stade.', rep: '6812', u: 'femmes',
    dire: [['50 %, c’est la moitié ; 25 %, c’est le quart. Les baskets (75 %) ne servent pas.'], ['Femmes : la moitié de 54 496. Blondes : le quart des femmes.'], ['54 496 ÷ 2 = 27 248 femmes, puis 27 248 ÷ 4.', 'Je vérifie : 6 812 × 4 = 27 248 ; 27 248 × 2 = 54 496.'], []],
  }),
  EX('28', 'Plusieurs étapes (décimal)', {
    enonce: 'L’école dépense [[1 564 €]] pour acheter des ramettes de papier A4 et A3 pour la photocopieuse. Les ramettes de papier A3 coûtent au total [[589 €]]. Chaque ramette de papier A4 coûte [[6,50 €]]. __Quel est le nombre de ramettes de papier A4 acheté ?__',
    schema: { t: 'pa', total: { txt: '975 €' }, n: 150, nTxt: '?', nUnknown: true, groupe: true, part: { txt: '6,50 €' } },
    calculs: [['sub', '1564', '589'], ['div', '9750', '65']], conv: ['9750', '65'], phrase: 'L’école a acheté {} ramettes de papier A4.', rep: '150', u: 'ramettes',
    dire: [['Je calcule d’abord le prix des ramettes A4 (partie-tout), puis combien de ramettes à 6,50 €.'], ['Ramettes A4 : 1 564 − 589 = 975 €. Je fais des groupes de 6,50 €.'], ['975 ÷ 6,50 : je multiplie les deux nombres par 10 pour diviser par un nombre entier : 9 750 ÷ 65.', 'Je vérifie : 150 × 6,50 = 975.'], []],
  }),
  EX('29', 'Plusieurs étapes', {
    enonce: 'Au collège, [[8 cuisiniers]] se chargent de préparer les repas du self pour les [[960 élèves]] qui y déjeunent. Les élèves se répartissent équitablement sur [[3 services]] et mangent par [[8]] sur chaque table. __Combien faut-il installer de tables dans cette cantine ?__',
    inutiles: ['8 cuisiniers'],
    schema: { t: 'pa', total: { txt: '320 élèves' }, n: 40, nTxt: '?', nUnknown: true, groupe: true, part: { txt: '8' } },
    calculs: [['div', '960', '3'], ['div', '320', '8']], phrase: 'Il faut installer {} tables dans cette cantine.', rep: '40', u: 'tables',
    dire: [['Donnée inutile : 8 cuisiniers. Les tables servent à chaque service : je calcule d’abord les élèves d’un service.'], ['Un service : 960 ÷ 3 = 320 élèves, par groupes de 8.'], ['960 ÷ 3 = 320, puis 320 ÷ 8.', 'Je vérifie : 40 × 8 × 3 = 960.'], []],
  }),
];
