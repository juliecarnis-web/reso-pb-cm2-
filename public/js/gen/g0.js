// Chapitre 0 — Problèmes de parties-tout et de comparaison.
// Contextes tirés des banques de problèmes de la classe (CM1 .xlsm et CM2 data_CM2.js : catégories P, T, C+, C-, CE)
// et de la vie de l'école ; les nombres sont tirés par le code.
// Niveau 1 : partie-tout en une étape (on cherche une partie OU le tout), nombres < 1 000.
// Niveau 2 : partie-tout ou comparaison (on cherche l'écart, la grande ou la petite quantité), nombres < 10 000,
//            une donnée inutile une fois sur trois.
// Niveau 3 : deux étapes — trois parties ; partie-tout puis comparaison ; comparaison en chaîne (3 personnes) ;
//            une partie donnée par une fraction (la moitié, le tiers, le quart) ; comparaison après une transformation ;
//            conversion m/cm ; une donnée inutile une fois sur deux.
import { placeInutile, ri, pick, rm, n, deux, prenom, cap, T, de } from './outils.js';
import { vt, fini } from './commun.js';

// ───── Partie-tout ─────
// u : unité (mesure ou nom compté) ; R : bornes du tout [N1, N2, N3] ; m : multiple ; sp : part de la 1re partie ;
// lab : étiquettes des parties (schéma) ; P : énoncé quand on cherche la 2e partie ({T}, {a}) ; Tt : quand on cherche le tout ({a}, {b}) ;
// qP/qT : questions ; pP/pT : phrases réponses ; d : noms des deux parties (pour « combien de plus », objets comptés) ;
// t3 : [énoncé à trois parties ({T}, {a}, {b}), question, phrase, étiquette de la 3e partie].
const PT = [
  { u: 'élèves', R: [[120, 480], [400, 950], [400, 950]], sp: [0.42, 0.58], lab: ['filles', 'garçons'], d: ['filles', 'garçons'],
    P: 'Dans l’école, il y a [[{T} élèves]]. [[{a}]] sont des filles.', qP: 'Combien y a-t-il de garçons ?', pP: 'Il y a {} garçons.',
    Tt: 'Dans l’école, il y a [[{a} filles]] et [[{b} garçons]].', qT: 'Combien y a-t-il d’élèves en tout ?', pT: 'Il y a {} élèves en tout.',
    t3: ['L’école compte [[{T} élèves]]. Il y a [[{a} élèves]] en CP-CE1 et [[{b} élèves]] en CE2-CM1. Les autres sont en CM2.', 'Combien y a-t-il d’élèves de CM2 ?', 'Il y a {} élèves de CM2.', 'CM2'], l3: ['CP-CE1', 'CE2-CM1'] },
  { u: 'kg', R: [[400, 990], [1000, 6000], [1000, 9000]], m: 10, lab: ['farine', 'sucre'],
    P: 'Un livreur charge [[{T} kg]] de sacs de farine et de sucre dans son camion. Les sacs de farine pèsent [[{a} kg]] en tout.', qP: 'Quel est le poids total des sacs de sucre ?', pP: 'Le poids total des sacs de sucre est de {}.',
    Tt: 'Un livreur charge [[{a} kg]] de sacs de farine et [[{b} kg]] de sacs de sucre dans son camion.', qT: 'Quel poids le livreur a-t-il chargé en tout ?', pT: 'Le livreur a chargé {} en tout.',
    t3: ['Un livreur charge en tout [[{T} kg]] de sacs de farine, de sucre et de sel. Il y a [[{a} kg]] de farine et [[{b} kg]] de sucre.', 'Quel est le poids des sacs de sel ?', 'Les sacs de sel pèsent {}.', 'sel'] },
  { u: 'livres', R: [[200, 990], [1000, 9000], [2000, 9900]], lab: ['romans', 'bandes dessinées'], d: ['romans', 'bandes dessinées'],
    P: 'La bibliothèque possède [[{T} livres]] : des romans et des bandes dessinées. Il y a [[{a} romans]].', qP: 'Combien y a-t-il de bandes dessinées ?', pP: 'Il y a {} bandes dessinées.',
    Tt: 'La bibliothèque possède [[{a} romans]] et [[{b} bandes dessinées]].', qT: 'Combien de livres la bibliothèque possède-t-elle en tout ?', pT: 'La bibliothèque possède {} livres en tout.',
    t3: ['La bibliothèque possède [[{T} livres]] : des romans, des albums et des documentaires. Il y a [[{a} romans]] et [[{b} albums]].', 'Combien y a-t-il de documentaires ?', 'Il y a {} documentaires.', 'documentaires'], l3: ['romans', 'albums'] },
  { u: 'cartes', R: [[100, 900], [300, 2500], [300, 2500]], lab: ['dorées', 'argentées'], d: ['cartes dorées', 'cartes argentées'],
    P: '{qui} a [[{T} cartes]] dans sa collection : des dorées et des argentées. [[{a}]] cartes sont dorées.', qP: 'Combien de cartes sont argentées ?', pP: '{} cartes sont argentées.',
    Tt: '{qui} a [[{a} cartes dorées]] et [[{b} cartes argentées]] dans sa collection.', qT: 'Combien de cartes a-t-{il} en tout ?', pT: '{qui} a {} cartes en tout.' },
  { u: '€', R: [[150, 900], [400, 2900], [400, 2900]], m: 5, lab: ['car', 'entrées'],
    P: 'La sortie au musée de la classe coûte [[{T} €]] en tout. Le car coûte [[{a} €]].', qP: 'Combien coûtent les entrées du musée ?', pP: 'Les entrées du musée coûtent {}.',
    Tt: 'Pour la sortie au musée, l’école paie [[{a} €]] pour le car et [[{b} €]] pour les entrées.', qT: 'Combien coûte la sortie en tout ?', pT: 'La sortie coûte {} en tout.',
    t3: ['La sortie de fin d’année coûte [[{T} €]] en tout : le car, les entrées et le goûter. Le car coûte [[{a} €]] et les entrées [[{b} €]].', 'Combien coûte le goûter ?', 'Le goûter coûte {}.', 'goûter'] },
  { u: 'm', R: [[400, 990], [1000, 9000], [1000, 9000]], m: 50, lab: ['1er relais', '2e relais'],
    P: 'Au relais de l’école, deux élèves parcourent [[{T} m]] en tout. {qui} court le premier relais : [[{a} m]].', qP: 'Quelle distance court le second relayeur ?', pP: 'Le second relayeur court {}.',
    Tt: 'Au relais de l’école, {qui} court [[{a} m]] et son équipier court [[{b} m]].', qT: 'Quelle distance l’équipe parcourt-elle en tout ?', pT: 'L’équipe parcourt {} en tout.',
    t3: ['Trois élèves parcourent [[{T} m]] en relais. Le premier court [[{a} m]], le deuxième [[{b} m]].', 'Quelle distance court le troisième relayeur ?', 'Le troisième relayeur court {}.', '3e relais'] },
  { u: 'places', R: [[150, 600], [300, 990], [300, 990]], lab: ['occupées', 'libres'], d: ['places occupées', 'places libres'],
    P: 'La salle de cinéma où va la classe compte [[{T} places]]. [[{a}]] places sont occupées.', qP: 'Combien de places sont libres ?', pP: '{} places sont libres.',
    Tt: 'Dans une salle de cinéma, [[{a} places]] sont occupées et [[{b} places]] sont libres.', qT: 'Combien de places compte la salle ?', pT: 'La salle compte {} places.' },
  { u: 'habitants', R: [[200, 990], [2000, 9900], [10000, 99000]], lab: ['nord', 'sud'],
    P: 'Un village compte [[{T} habitants]] répartis dans deux quartiers. Le quartier nord compte [[{a} habitants]].', qP: 'Combien d’habitants vivent dans le quartier sud ?', pP: 'Le quartier sud compte {} habitants.',
    Tt: 'Le quartier nord d’un village compte [[{a} habitants]] et le quartier sud [[{b} habitants]].', qT: 'Combien d’habitants compte le village ?', pT: 'Le village compte {} habitants.',
    t3: ['Une ville compte [[{T} habitants]] répartis en trois quartiers. Le quartier nord compte [[{a} habitants]] et le centre [[{b} habitants]].', 'Combien d’habitants vivent dans le quartier sud ?', 'Le quartier sud compte {} habitants.', 'sud'], l3: ['nord', 'centre'] },
  { u: 'voitures', R: [[200, 990], [1000, 3000], [1000, 3000]], lab: ['parking 1', 'parking 2'],
    P: 'Pour le match, [[{T} voitures]] sont garées dans les deux parkings du stade. [[{a} voitures]] sont dans le parking n° 1.', qP: 'Combien de voitures sont garées dans le parking n° 2 ?', pP: '{} voitures sont garées dans le parking n° 2.',
    Tt: '[[{a} voitures]] sont garées dans le parking n° 1 et [[{b}]] dans le parking n° 2.', qT: 'Quel est le nombre total de voitures ?', pT: 'Il y a {} voitures en tout.',
    t3: ['Pour le match, [[{T} voitures]] sont garées dans les trois parkings du stade. Il y en a [[{a}]] dans le parking n° 1 et [[{b}]] dans le parking n° 2.', 'Combien de voitures sont garées dans le parking n° 3 ?', '{} voitures sont garées dans le parking n° 3.', 'parking 3'], l3: ['parking 1', 'parking 2'] },
  { u: 'places', R: [[150, 480], [300, 900], [300, 900]], lab: ['Les Genêts', 'La Fontaine'],
    P: 'Le théâtre a réservé [[{T} places]] pour deux écoles. L’école Les Genêts a [[{a} places]].', qP: 'Combien de places sont réservées pour l’école La Fontaine ?', pP: '{} places sont réservées pour l’école La Fontaine.',
    Tt: 'Au théâtre, [[{a} places]] sont réservées pour l’école Les Genêts et [[{b} places]] pour l’école La Fontaine.', qT: 'Combien de places sont réservées en tout ?', pT: '{} places sont réservées en tout.',
    t3: ['Le théâtre a réservé [[{T} places]] pour trois écoles. L’école Les Genêts a [[{a} places]] et l’école La Fontaine [[{b} places]].', 'Combien de places a l’école des Trembles ?', 'L’école des Trembles a {} places.', 'Les Trembles'], l3: ['Les Genêts', 'La Fontaine'] },
  { u: 'chaises', R: [[60, 300], [300, 900], [300, 900]], lab: ['jaunes', 'bleues'], d: ['chaises jaunes', 'chaises bleues'],
    P: 'Dominique range les [[{T} chaises]] de la salle des fêtes : des jaunes et des bleues. Il y a [[{a} chaises]] jaunes.', qP: 'Combien y a-t-il de chaises bleues ?', pP: 'Il y a {} chaises bleues.',
    Tt: 'Dans la salle des fêtes, il y a [[{a} chaises]] jaunes et [[{b} chaises]] bleues.', qT: 'Combien y a-t-il de chaises en tout ?', pT: 'Il y a {} chaises en tout.',
    t3: ['Dominique range [[{T} chaises]] par couleur : il y a [[{a} chaises]] jaunes, [[{b} chaises]] bleues et des chaises vertes.', 'Combien y a-t-il de chaises vertes ?', 'Il y a {} chaises vertes.', 'vertes'], l3: ['jaunes', 'bleues'] },
  { u: 'sapins', R: [[100, 600], [400, 2000], [400, 2000]], lab: ['grands', 'petits'], d: ['grands sapins', 'petits sapins'],
    P: 'Pour les fêtes, un pépiniériste a vendu [[{T} sapins]] de deux tailles. [[{a}]] sont grands.', qP: 'Combien de petits sapins a-t-il vendus ?', pP: 'Il a vendu {} petits sapins.',
    Tt: 'Pour les fêtes, un pépiniériste a vendu [[{a} grands sapins]] et [[{b} petits sapins]].', qT: 'Combien de sapins a-t-il vendus en tout ?', pT: 'Il a vendu {} sapins en tout.' },
  { u: 'l', R: [[40, 300], [100, 900], [100, 900]], lab: ['jus concentré', 'eau'],
    P: 'Un fabricant prépare [[{T} litres]] de jus de raisin dilué en mélangeant du jus concentré et de l’eau. Il utilise [[{a} litres]] de jus concentré.', qP: 'Combien de litres d’eau utilise-t-il ?', pP: 'Il utilise {} d’eau.',
    Tt: 'Un fabricant mélange [[{a} litres]] de jus concentré de raisin avec [[{b} litres]] d’eau.', qT: 'Quelle quantité de jus dilué obtient-il ?', pT: 'Il obtient {} de jus dilué.' },
  { u: 'paires', R: [[200, 990], [800, 2500], [800, 2500]], lab: ['nordiques', 'alpins'], d: ['paires de skis nordiques', 'paires de skis alpins'],
    P: 'Un magasin de location propose [[{T} paires de skis]], nordiques ou alpins. [[{a} paires]] sont des skis nordiques.', qP: 'Combien de paires de skis alpins le magasin propose-t-il ?', pP: 'Le magasin propose {} paires de skis alpins.',
    Tt: 'Un magasin de location propose [[{a} paires]] de skis nordiques et [[{b} paires]] de skis alpins.', qT: 'Combien de paires de skis propose-t-il en tout ?', pT: 'Il propose {} paires de skis en tout.' },
  { u: 'licenciés', R: [[60, 300], [150, 900], [150, 900]], lab: ['benjamins', 'minimes'], d: ['benjamins', 'minimes'],
    P: 'Le club de ski compte [[{T} licenciés]] : des benjamins et des minimes. Il y a [[{a} benjamins]].', qP: 'Combien y a-t-il de minimes ?', pP: 'Il y a {} minimes.',
    Tt: 'Le club de ski compte [[{a} benjamins]] et [[{b} minimes]].', qT: 'Combien y a-t-il de licenciés en tout ?', pT: 'Il y a {} licenciés en tout.',
    t3: ['Le club de ski compte [[{T} licenciés]]. Il y a [[{a} benjamins]], [[{b} minimes]] et des cadets.', 'Combien y a-t-il de cadets ?', 'Il y a {} cadets.', 'cadets'], l3: ['benjamins', 'minimes'] },
  { u: 'caisses', R: [[300, 990], [1000, 3000], [1000, 3000]], lab: ['1er magasin', '2e magasin'],
    P: 'Un transporteur doit livrer [[{T} caisses]] de jus de pomme dans deux magasins. Il en décharge [[{a}]] dans le premier magasin.', qP: 'Combien en déchargera-t-il dans le deuxième ?', pP: 'Il déchargera {} caisses dans le deuxième magasin.',
    Tt: 'Un transporteur décharge [[{a} caisses]] de jus de pomme dans un premier magasin et [[{b} caisses]] dans un second.', qT: 'Combien de caisses a-t-il livrées en tout ?', pT: 'Il a livré {} caisses en tout.',
    t3: ['Un transporteur doit livrer [[{T} caisses]] dans trois magasins. Il en décharge [[{a}]] dans le premier et [[{b}]] dans le deuxième.', 'Combien de caisses déchargera-t-il dans le troisième magasin ?', 'Il déchargera {} caisses dans le troisième magasin.', '3e magasin'], l3: ['1er magasin', '2e magasin'] },
  { u: 'm', R: [[300, 990], [500, 2000], [500, 2000]], lab: ['déjà posé', 'à poser'],
    P: 'Il faut [[{T} mètres]] de grillage pour clôturer la cour de l’école. [[{a} mètres]] ont déjà été posés.', qP: 'Combien de mètres de grillage doit-on encore poser ?', pP: 'On doit encore poser {} de grillage.',
    Tt: 'Les ouvriers ont posé [[{a} mètres]] de grillage autour de la cour. Il leur reste [[{b} mètres]] à poser.', qT: 'Quelle longueur de grillage faut-il pour toute la cour ?', pT: 'Il faut {} de grillage pour toute la cour.' },
  { u: '€', R: [[80, 400], [200, 900], [200, 900]], lab: ['gâteaux', 'boissons'],
    P: 'Pour la fête de l’école, la directrice a dépensé [[{T} €]] en boissons et en gâteaux. Les gâteaux ont coûté [[{a} €]].', qP: 'Quelle somme a été dépensée pour les boissons ?', pP: 'Les boissons ont coûté {}.',
    Tt: 'Pour la fête de l’école, la directrice a dépensé [[{a} €]] pour les gâteaux et [[{b} €]] pour les boissons.', qT: 'Combien a-t-elle dépensé en tout ?', pT: 'Elle a dépensé {} en tout.',
    t3: ['Pour la fête de l’école, la directrice a dépensé [[{T} €]] : des gâteaux, des boissons et des ballons. Les gâteaux ont coûté [[{a} €]] et les boissons [[{b} €]].', 'Combien ont coûté les ballons ?', 'Les ballons ont coûté {}.', 'ballons'], l3: ['gâteaux', 'boissons'] },
  { u: 'm', R: [[2000, 9000], [4000, 12000], [4000, 12000]], m: 5, lab: ['matin', 'après-midi'],
    P: 'Pendant la randonnée de la classe, les élèves parcourent [[{T} m]] dans la journée. Le matin, ils parcourent [[{a} m]].', qP: 'Quelle distance parcourent-ils l’après-midi ?', pP: 'L’après-midi, ils parcourent {}.',
    Tt: 'Pendant la randonnée de la classe, les élèves parcourent [[{a} m]] le matin et [[{b} m]] l’après-midi.', qT: 'Quelle distance parcourent-ils dans la journée ?', pT: 'Ils parcourent {} dans la journée.', n1: false },
  { u: 'g', R: [[300, 990], [1000, 3000], [1000, 3000]], m: 5, lab: ['pâte', 'amandes'],
    P: 'Le boulanger prépare [[{T} g]] de pâte d’amande. Il utilise [[{a} g]] de poudre d’amande et du sucre.', qP: 'Quelle masse de sucre utilise-t-il ?', pP: 'Il utilise {} de sucre.',
    Tt: 'Le boulanger mélange [[{a} g]] de poudre d’amande et [[{b} g]] de sucre.', qT: 'Quelle masse de pâte obtient-il ?', pT: 'Il obtient {} de pâte.' },
  { u: 'l', R: [[300, 990], [1000, 3000], [1000, 3000]], lab: ['se laver', 'vaisselle'],
    P: 'En deux semaines, une famille a consommé [[{T} litres]] d’eau pour se laver et faire la vaisselle. Elle a utilisé [[{a} litres]] pour se laver.', qP: 'Combien de litres a-t-elle utilisés pour la vaisselle ?', pP: 'Elle a utilisé {} pour la vaisselle.',
    Tt: 'En deux semaines, une famille a consommé [[{a} litres]] d’eau pour se laver et [[{b} litres]] pour la vaisselle.', qT: 'Combien de litres d’eau a-t-elle consommés en tout ?', pT: 'Elle a consommé {} en tout.',
    t3: ['En deux semaines, une famille a consommé [[{T} litres]] d’eau : [[{a} litres]] pour se laver, [[{b} litres]] pour le linge et le reste pour la vaisselle.', 'Combien de litres a-t-elle utilisés pour la vaisselle ?', 'Elle a utilisé {} pour la vaisselle.', 'vaisselle'], l3: ['se laver', 'linge'] },
  { u: 'kg', R: [[50, 90], [50, 90], [50, 90]], lab: [null, null], bal: true,
    P: '{qui} pèse [[{a} kg]]. Quand {il} se pèse avec son petit frère dans les bras, la balance affiche [[{T} kg]].', qP: 'Combien pèse son petit frère ?', pP: 'Son petit frère pèse {}.',
    Tt: '{qui} pèse [[{a} kg]] et son petit frère [[{b} kg]].', qT: 'Que va afficher la balance s’ils se pèsent ensemble ?', pT: 'La balance va afficher {}.' },
];

// ───── Comparaison ───── (A : la plus grande quantité ; d : l'écart)
// E/G/Pq : énoncés quand on cherche l'écart, la grande, la petite ; pE/pG/pP : phrases ; chaine : comparaison à 3 (niveau 3)
const CMP = [
  { u: 'cm', R: [[125, 160], [125, 160], [125, 160]], e: [2, 25], perso: true, lab: (o) => [o.A, o.B],
    E: '{A} mesure [[{va} cm]] et {B} mesure [[{vb} cm]].', qE: 'Quelle est leur différence de taille ?', pE: 'Leur différence de taille est de {}.',
    G: '{B} mesure [[{vb} cm]]. {A} mesure [[{d} cm]] de plus.', qG: 'Combien mesure {A} ?', pG: '{A} mesure {}.',
    Pq: '{A} mesure [[{va} cm]]. {B} mesure [[{d} cm]] de moins.', qP: 'Combien mesure {B} ?', pP: '{B} mesure {}.' },
  { u: 'points', R: [[120, 990], [1000, 9900], [1000, 9900]], e: [20, 800], perso: true, lab: (o) => [o.A, o.B],
    E: 'Au jeu vidéo, {A} a marqué [[{va} points]] et {B} [[{vb} points]].', qE: 'Combien de points {B} a-t-{ilB} de moins que {A} ?', pE: '{B} a {} points de moins que {A}.',
    G: 'Au jeu vidéo, {B} a marqué [[{vb} points]]. {A} a marqué [[{d} points]] de plus.', qG: 'Combien de points {A} a-t-{ilA} marqués ?', pG: '{A} a marqué {} points.',
    Pq: 'Au jeu vidéo, {A} a marqué [[{va} points]]. {B} a marqué [[{d} points]] de moins.', qP: 'Combien de points {B} a-t-{ilB} marqués ?', pP: '{B} a marqué {} points.' },
  { u: '€', R: [[150, 900], [150, 900], [150, 900]], e: [15, 300], lab: () => ['rouge', 'bleu'],
    E: 'Au magasin de sport, un vélo rouge coûte [[{va} €]] et un vélo bleu [[{vb} €]].', qE: 'Quelle est la différence de prix entre les deux vélos ?', pE: 'La différence de prix est de {}.',
    G: 'Au magasin de sport, un vélo bleu coûte [[{vb} €]]. Le vélo rouge coûte [[{d} €]] de plus.', qG: 'Combien coûte le vélo rouge ?', pG: 'Le vélo rouge coûte {}.',
    Pq: 'Au magasin de sport, un vélo rouge coûte [[{va} €]]. Le vélo bleu coûte [[{d} €]] de moins.', qP: 'Combien coûte le vélo bleu ?', pP: 'Le vélo bleu coûte {}.' },
  { u: 'm', R: [[600, 990], [1000, 4000], [1000, 4000]], e: [50, 900], m: 50, perso: true, lab: (o) => [o.A, o.B],
    E: 'Au courseton, {A} a parcouru [[{va} m]] et {B} [[{vb} m]].', qE: 'Combien de mètres {B} a-t-{ilB} parcourus de moins ?', pE: '{B} a parcouru {} de moins.',
    G: 'Au courseton, {B} a parcouru [[{vb} m]]. {A} a parcouru [[{d} m]] de plus.', qG: 'Quelle distance {A} a-t-{ilA} parcourue ?', pG: '{A} a parcouru {}.',
    Pq: 'Au courseton, {A} a parcouru [[{va} m]]. {B} a parcouru [[{d} m]] de moins.', qP: 'Quelle distance {B} a-t-{ilB} parcourue ?', pP: '{B} a parcouru {}.' },
  { u: 'habitants', R: [[300, 990], [2000, 9900], [10000, 99000]], e: [100, 9000], lab: () => ['Beauval', 'Clairmont'],
    E: 'Le village de Beauval compte [[{va} habitants]] et celui de Clairmont [[{vb} habitants]].', qE: 'Combien d’habitants Clairmont a-t-il de moins que Beauval ?', pE: 'Clairmont a {} habitants de moins que Beauval.',
    G: 'Le village de Clairmont compte [[{vb} habitants]]. Beauval en compte [[{d}]] de plus.', qG: 'Combien d’habitants compte Beauval ?', pG: 'Beauval compte {} habitants.',
    Pq: 'Le village de Beauval compte [[{va} habitants]]. Clairmont en compte [[{d}]] de moins.', qP: 'Combien d’habitants compte Clairmont ?', pP: 'Clairmont compte {} habitants.' },
  { u: 'billes', R: [[30, 200], [60, 400], [60, 400]], e: [5, 80], perso: true, lab: (o) => [o.A, o.B],
    E: '{A} a [[{va} billes]] et {B} [[{vb} billes]].', qE: 'Combien de billes {B} a-t-{ilB} de moins que {A} ?', pE: '{B} a {} billes de moins que {A}.',
    G: '{B} a [[{vb} billes]]. {A} en a [[{d}]] de plus.', qG: 'Combien de billes a {A} ?', pG: '{A} a {} billes.',
    Pq: '{A} a [[{va} billes]]. {B} en a [[{d}]] de moins.', qP: 'Combien de billes a {B} ?', pP: '{B} a {} billes.' },
  { u: 'm', R: [[20, 330], [20, 330], [20, 330]], e: [10, 200], lab: () => ['tour', 'immeuble'],
    E: 'La tour de la ville mesure [[{va} m]] de hauteur et l’immeuble voisin [[{vb} m]].', qE: 'Quelle est la différence de hauteur entre les deux bâtiments ?', pE: 'La différence de hauteur est de {}.',
    G: 'L’immeuble mesure [[{vb} m]] de hauteur. La tour mesure [[{d} m]] de plus.', qG: 'Quelle est la hauteur de la tour ?', pG: 'La tour mesure {}.',
    Pq: 'La tour mesure [[{va} m]] de hauteur. L’immeuble mesure [[{d} m]] de moins.', qP: 'Quelle est la hauteur de l’immeuble ?', pP: 'L’immeuble mesure {}.' },
  { u: 'places', R: [[150, 900], [150, 900], [150, 900]], e: [30, 400], lab: () => ['salle 2', 'salle 1'],
    E: 'Dans un cinéma, la salle 1 peut accueillir [[{vb} spectateurs]] et la salle 2 [[{va} spectateurs]].', qE: 'Combien de places la salle 1 a-t-elle de moins que la salle 2 ?', pE: 'La salle 1 a {} places de moins que la salle 2.',
    G: 'Dans un cinéma, la salle 1 a [[{vb} places]]. La salle 2 en a [[{d}]] de plus.', qG: 'Combien de places a la salle 2 ?', pG: 'La salle 2 a {} places.',
    Pq: 'Dans un cinéma, la salle 2 a [[{va} places]]. La salle 1 en a [[{d}]] de moins.', qP: 'Combien de places a la salle 1 ?', pP: 'La salle 1 a {} places.' },
  { u: '€', R: [[100, 990], [800, 3000], [800, 3000]], e: [20, 400], lab: () => ['CM1', 'CM2'],
    E: 'Pour la classe de CM1, les enseignants ont commandé [[{va} €]] de fournitures et pour la classe de CM2 [[{vb} €]].', qE: 'Combien la commande des CM2 coûte-t-elle de moins ?', pE: 'La commande des CM2 coûte {} de moins.',
    G: 'La commande de fournitures des CM2 coûte [[{vb} €]]. Celle des CM1 coûte [[{d} €]] de plus.', qG: 'Combien coûte la commande des CM1 ?', pG: 'La commande des CM1 coûte {}.',
    Pq: 'La commande de fournitures des CM1 coûte [[{va} €]]. Celle des CM2 coûte [[{d} €]] de moins.', qP: 'Combien coûte la commande des CM2 ?', pP: 'La commande des CM2 coûte {}.' },
  { u: 'timbres', R: [[100, 900], [300, 2000], [300, 2000]], e: [20, 300], perso: true, lab: (o) => [o.A, o.B],
    E: '{A} collectionne les timbres : {ilA} en a [[{va}]]. {B} en a [[{vb}]].', qE: 'Combien de timbres {B} a-t-{ilB} de moins que {A} ?', pE: '{B} a {} timbres de moins que {A}.',
    G: '{B} a [[{vb} timbres]]. {A} en a [[{d}]] de plus.', qG: 'Combien de timbres a {A} ?', pG: '{A} a {} timbres.',
    Pq: '{A} a [[{va} timbres]]. {B} en a [[{d}]] de moins.', qP: 'Combien de timbres a {B} ?', pP: '{B} a {} timbres.' },
  { u: 'cm', R: [[180, 330], [180, 330], [180, 330]], e: [5, 60], perso: true, lab: (o) => [o.A, o.B],
    E: 'Au saut en longueur, {A} a sauté [[{va} cm]] et {B} [[{vb} cm]].', qE: 'De combien de centimètres {A} a-t-{ilA} sauté plus loin ?', pE: '{A} a sauté {} plus loin.',
    G: 'Au saut en longueur, {B} a sauté [[{vb} cm]]. {A} a sauté [[{d} cm]] plus loin.', qG: 'Quelle longueur {A} a-t-{ilA} sautée ?', pG: '{A} a sauté {}.',
    Pq: 'Au saut en longueur, {A} a sauté [[{va} cm]]. {B} a sauté [[{d} cm]] moins loin.', qP: 'Quelle longueur {B} a-t-{ilB} sautée ?', pP: '{B} a sauté {}.' },
  { u: 'visiteurs', R: [[300, 990], [2000, 9900], [10000, 60000]], e: [100, 5000], lab: () => ['cette année', 'l’an dernier'],
    E: 'L’an dernier, l’exposition a reçu [[{vb} visiteurs]]. Cette année, elle en a reçu [[{va}]].', qE: 'Combien de visiteurs de plus y a-t-il eu cette année ?', pE: 'Il y a eu {} visiteurs de plus cette année.',
    G: 'L’an dernier, l’exposition a reçu [[{vb} visiteurs]]. Cette année, elle en a reçu [[{d}]] de plus.', qG: 'Combien de visiteurs a-t-elle reçus cette année ?', pG: 'Cette année, elle a reçu {} visiteurs.',
    Pq: 'Cette année, l’exposition a reçu [[{va} visiteurs]]. L’an dernier, elle en avait reçu [[{d}]] de moins.', qP: 'Combien de visiteurs avait-elle reçus l’an dernier ?', pP: 'L’an dernier, elle avait reçu {} visiteurs.' },
  { u: 'pages', R: [[60, 400], [100, 600], [100, 600]], e: [10, 150], perso: true, lab: (o) => [o.A, o.B],
    E: 'Ce mois-ci, {A} a lu [[{va} pages]] et {B} [[{vb} pages]].', qE: 'Combien de pages {B} a-t-{ilB} lues de moins que {A} ?', pE: '{B} a lu {} pages de moins que {A}.',
    G: 'Ce mois-ci, {B} a lu [[{vb} pages]]. {A} a lu [[{d} pages]] de plus.', qG: 'Combien de pages {A} a-t-{ilA} lues ?', pG: '{A} a lu {} pages.',
    Pq: 'Ce mois-ci, {A} a lu [[{va} pages]]. {B} a lu [[{d} pages]] de moins.', qP: 'Combien de pages {B} a-t-{ilB} lues ?', pP: '{B} a lu {} pages.' },
  { u: 'm', R: [[800, 3000], [800, 3000], [800, 3000]], e: [100, 900], lab: () => ['refuge du Lac', 'refuge des Pins'],
    E: 'Le refuge du Lac est à [[{va} m]] d’altitude et le refuge des Pins à [[{vb} m]].', qE: 'Quelle est la différence d’altitude entre les deux refuges ?', pE: 'La différence d’altitude est de {}.',
    G: 'Le refuge des Pins est à [[{vb} m]] d’altitude. Le refuge du Lac est [[{d} m]] plus haut.', qG: 'À quelle altitude est le refuge du Lac ?', pG: 'Le refuge du Lac est à {} d’altitude.',
    Pq: 'Le refuge du Lac est à [[{va} m]] d’altitude. Le refuge des Pins est [[{d} m]] plus bas.', qP: 'À quelle altitude est le refuge des Pins ?', pP: 'Le refuge des Pins est à {} d’altitude.' },
];
const CHAINE = [ // comparaison en chaîne (niveau 3) : A ; B = A + d ; C = B − e
  { u: 'billes', R: [40, 300], s: '{A} a [[{a} billes]]. {B} en a [[{d}]] de plus que {A}, et {C} en a [[{e}]] de moins que {B}.', q: 'Combien de billes a {C} ?', p: '{C} a {} billes.' },
  { u: 'points', R: [200, 2000], s: 'Au jeu vidéo, {A} a marqué [[{a} points]]. {B} a marqué [[{d} points]] de plus que {A}, et {C} [[{e} points]] de moins que {B}.', q: 'Combien de points {C} a-t-{ilC} marqués ?', p: '{C} a marqué {} points.' },
  { u: 'cm', R: [125, 150], s: '{A} mesure [[{a} cm]]. {B} mesure [[{d} cm]] de plus que {A}, et {C} [[{e} cm]] de moins que {B}.', q: 'Combien mesure {C} ?', p: '{C} mesure {}.' },
  { u: 'timbres', R: [100, 900], s: '{A} a [[{a} timbres]]. {B} en a [[{d}]] de plus que {A}, et {C} en a [[{e}]] de moins que {B}.', q: 'Combien de timbres a {C} ?', p: '{C} a {} timbres.' },
  { u: '€', R: [20, 200], s: '{A} a [[{a} €]] dans sa tirelire. {B} a [[{d} €]] de plus que {A}, et {C} a [[{e} €]] de moins que {B}.', q: 'Combien d’argent a {C} ?', p: '{C} a {}.' },
  { u: 'cm', R: [180, 300], s: 'Au saut en longueur, {A} a sauté [[{a} cm]]. {B} a sauté [[{d} cm]] de plus que {A}, et {C} [[{e} cm]] de moins que {B}.', q: 'Quelle longueur {C} a-t-{ilC} sautée ?', p: '{C} a sauté {}.' },
  { u: 'pages', R: [60, 300], s: 'Ce mois-ci, {A} a lu [[{a} pages]]. {B} a lu [[{d} pages]] de plus que {A}, et {C} [[{e} pages]] de moins que {B}.', q: 'Combien de pages {C} a-t-{ilC} lues ?', p: '{C} a lu {} pages.' },
];
const FRACS = [['la moitié', 2], ['le tiers', 3], ['le quart', 4]];
const FRAC = [
  { u: 'élèves', R: [30, 120], s: 'Dans un collège, il y a [[{T} élèves]]. [[{F}]] des élèves mangent à la cantine.', q: 'Combien d’élèves ne mangent pas à la cantine ?', p: '{} élèves ne mangent pas à la cantine.', la: ['cantine', 'pas à la cantine'] },
  { u: 'places', R: [40, 300], s: 'Pour le spectacle de fin d’année, [[{T} places]] ont été vendues. [[{F}]] des places ont été vendues au tarif réduit.', q: 'Combien de places ont été vendues au plein tarif ?', p: '{} places ont été vendues au plein tarif.', la: ['tarif réduit', 'plein tarif'] },
  { u: '€', R: [20, 150], s: '{qui} a économisé [[{T} €]]. {Il} dépense [[{f}]] de ses économies pour un jeu.', q: 'Combien lui reste-t-il ?', p: 'Il lui reste {}.', la: ['jeu', 'il reste'] },
  { u: 'cerisiers', R: [30, 100], s: 'Un agriculteur a [[{T} cerisiers]]. [[{F}]] des cerisiers sont déjà fleuris.', q: 'Combien de cerisiers ne sont pas encore fleuris ?', p: '{} cerisiers ne sont pas encore fleuris.', la: ['fleuris', 'pas fleuris'] },
  { u: 'cousins', R: [5, 10], s: '{qui} a [[{T} cousins]]. {Il} en invite [[{f}]] à son anniversaire.', q: 'Combien de cousins ne sont pas invités ?', p: '{} cousins ne sont pas invités.', la: ['invités', 'pas invités'] },
  { u: 'pages', R: [20, 80], s: 'Le livre de {qui} compte [[{T} pages]]. {Il} en a déjà lu [[{f}]].', q: 'Combien de pages lui reste-t-il à lire ?', p: 'Il lui reste {} pages à lire.', la: ['lues', 'à lire'] },
  { u: 'ballons', R: [20, 80], s: 'Pour l’anniversaire de {qui}, maman a gonflé [[{T} ballons]]. [[{F}]] des ballons ont éclaté.', q: 'Combien de ballons restent gonflés ?', p: '{} ballons restent gonflés.', la: ['éclatés', 'gonflés'] },
  { u: 'fleurs', R: [20, 120], s: 'Le jardinier a planté [[{T} fleurs]]. [[{F}]] des fleurs sont des tulipes.', q: 'Combien de fleurs ne sont pas des tulipes ?', p: '{} fleurs ne sont pas des tulipes.', la: ['tulipes', 'autres'] },
];

const DIRE = {
  partie: (o) => [['Je connais le tout et une partie. Je cherche l’autre partie.'], [], ['Pour trouver une partie, je soustrais la partie connue au tout.', `Je vérifie : ${o.ver}.`], []],
  tout: (o) => [['Je connais les parties. Je cherche le tout.'], [], ['Pour trouver le tout, j’additionne les parties.', `Je vérifie : ${o.ver}.`], []],
  ecart: (o) => [['Je compare deux quantités. Je cherche l’écart.'], [], ['Pour trouver l’écart, je soustrais la petite quantité à la grande.', `Je vérifie : ${o.ver}.`], []],
  grand: (o) => [['Je connais la petite quantité et l’écart. Je cherche la grande quantité.'], [], ['La grande quantité = la petite quantité + l’écart.', `Je vérifie : ${o.ver}.`], []],
  petit: (o) => [['Je connais la grande quantité et l’écart. Je cherche la petite quantité.'], [], ['La petite quantité = la grande quantité − l’écart.', `Je vérifie : ${o.ver}.`], []],
};
const Q = (enonce, q, inu) => `${enonce} ${inu}__${q}__`;
const capF = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function gen0(r, niveau, seed) {
  const N = niveau;
  const withInu = N === 2 ? r() < 1 / 3 : N === 3 ? r() < 0.5 : false;
  const P1 = prenom(r);
  const o = { r, qui: P1.p, il: P1.f ? 'elle' : 'il', Il: P1.f ? 'Elle' : 'Il', inu: withInu ? '§INU§ ' : '' };
  const finir = (P) => { const t = placeInutile(r, P, P1.p); return fini({ ...P, inutiles: [...(P.inutiles || []), ...t] }, { niveau, ch: 0, seed }); };
  const kind = N === 1 ? 'pt' : N === 2 ? pick(r, ['pt', 'cmp', 'cmp']) : pick(r, ['pt3', 'ptcmp', 'chaine', 'frac', 'cmpT', 'cmpU']);

  if (kind === 'pt' || kind === 'pt3' || kind === 'ptcmp') {
    const L = PT.filter((c) => (kind === 'pt3' ? c.t3 : kind === 'ptcmp' ? c.d : N > 1 || c.n1 !== false));
    const C = pick(r, L), [lo, hi] = C.R[N - 1], m = C.m || 1;
    if (kind === 'pt3') {
      const Tt = rm(r, lo, hi, m), a = rm(r, Math.floor(Tt * 0.15), Math.floor(Tt * 0.4), m), b = rm(r, Math.floor(Tt * 0.15), Math.floor(Tt * 0.4), m), c = Tt - a - b;
      const [s3, q3, p3, lab3] = C.t3, labs = C.l3 || C.lab;
      o.ver = `${n(a)} + ${n(b)} + ${n(c)} = ${n(Tt)}`;
      return finir({ type: 'pt-partie3', enonce: Q(T(s3, { ...o, T: Tt, a, b }), q3, o.inu),
        schema: { t: 'pt', tout: { txt: vt(Tt, C.u) }, parts: [{ label: labs[0], txt: vt(a, C.u), val: a }, { label: labs[1], txt: vt(b, C.u), val: b }, { label: lab3, txt: vt(c, C.u), val: c, unknown: true }] },
        calculs: [['add', String(a), String(b)], ['sub', String(Tt), String(a + b)]], phrase: p3, rep: String(c), u: C.u,
        indice: 'Je connais le tout et deux parties. J’additionne d’abord les parties connues.',
        dire: [['Je connais le tout et deux parties. Je cherche la troisième partie.'], [], ['J’additionne les parties connues, puis je soustrais leur somme au tout.', `Je vérifie : ${o.ver}.`], []],
        donnees: [vt(Tt, C.u), vt(a, C.u), vt(b, C.u)] });
    }
    const [s0, s1] = C.sp || [0.2, 0.8];
    let Tt, a;
    if (C.bal) { a = ri(r, 30, 48); Tt = a + ri(r, 9, 20); } else { Tt = rm(r, lo, hi, m); a = rm(r, Math.max(m, Math.ceil(Tt * s0)), Math.floor(Tt * s1), m); }
    const b = Tt - a, v = { ...o, T: Tt, a, b };
    const labs = C.bal ? [o.qui, 'frère'] : C.lab;
    if (kind === 'ptcmp') { // partie-tout puis comparaison
      if (a === b) return gen0(r, niveau, seed);
      const [hi2, lo2] = a > b ? [C.d[0], C.d[1]] : [C.d[1], C.d[0]], ec = Math.abs(a - b);
      o.ver = `${n(Math.min(a, b))} + ${n(ec)} = ${n(Math.max(a, b))}`;
      return finir({ type: 'pt-cmp', enonce: Q(T(C.P, v), `Combien y a-t-il ${de(hi2)} de plus que ${de(lo2)} ?`, o.inu),
        schema: { t: 'pt', tout: { txt: vt(Tt, C.u) }, parts: [{ label: labs[0], txt: vt(a, C.u), val: a }, { label: labs[1], txt: vt(b, C.u), val: b, unknown: true }] },
        calculs: [['sub', String(Tt), String(a)], ['sub', String(Math.max(a, b)), String(Math.min(a, b))]], phrase: `Il y a {} ${hi2} de plus que ${de(lo2)}.`.replace(/de plus que d’/, 'de plus que d’'), rep: String(ec), u: C.u,
        indice: 'Je cherche d’abord l’autre partie, puis je compare les deux parties (l’écart).',
        dire: [['Deux étapes : je cherche d’abord l’autre partie (partie-tout), puis l’écart entre les deux parties (comparaison).'], [], [`L’autre partie : ${n(Tt)} − ${n(a)} = ${n(b)}. Puis l’écart entre ${n(Math.max(a, b))} et ${n(Math.min(a, b))}.`, `Je vérifie : ${o.ver}.`], []],
        donnees: [vt(Tt, C.u), vt(a, C.u), vt(b, C.u)] });
    }
    const cherche = r() < 0.5 ? 'partie' : 'tout';
    o.ver = cherche === 'partie' ? `${n(a)} + ${n(b)} = ${n(Tt)}` : `${n(Tt)} − ${n(a)} = ${n(b)}`;
    return finir({
      type: `pt-${cherche}`, enonce: Q(T(cherche === 'partie' ? C.P : C.Tt, v), T(cherche === 'partie' ? C.qP : C.qT, v), o.inu),
      schema: { t: 'pt', tout: { txt: vt(Tt, C.u), unknown: cherche === 'tout' }, parts: [{ label: labs[0], txt: vt(a, C.u), val: a }, { label: labs[1], txt: vt(b, C.u), val: b, unknown: cherche === 'partie' }] },
      calculs: cherche === 'partie' ? [['sub', String(Tt), String(a)]] : [['add', String(a), String(b)]],
      phrase: T(cherche === 'partie' ? C.pP : C.pT, v), rep: String(cherche === 'partie' ? b : Tt), u: C.u,
      indice: cherche === 'partie' ? 'Je connais le tout et une partie : je cherche l’autre partie.' : 'Je connais les deux parties : je cherche le tout.',
      dire: DIRE[cherche](o), donnees: cherche === 'partie' ? [vt(Tt, C.u), vt(a, C.u)] : [vt(a, C.u), vt(b, C.u)],
    });
  }

  if (kind === 'frac') {
    const [fn, d] = pick(r, FRACS), C = pick(r, FRAC);
    const Tt = d * ri(r, C.R[0], C.R[1]), a = Tt / d, b = Tt - a;
    o.ver = `${n(a)} + ${n(b)} = ${n(Tt)}`;
    return finir({ type: 'pt-fraction', enonce: Q(T(C.s, { ...o, T: Tt, F: capF(fn), f: fn }), C.q, o.inu), conv: [String(d)],
      schema: { t: 'pt', tout: { txt: vt(Tt, C.u) }, parts: [{ label: C.la[0], txt: vt(a, C.u), val: a }, { label: C.la[1], txt: vt(b, C.u), val: b, unknown: true }] },
      calculs: [['div', String(Tt), String(d)], ['sub', String(Tt), String(a)]], phrase: T(C.p, o), rep: String(b), u: C.u,
      indice: `Je calcule d’abord ${fn} de ${n(Tt)} : je partage ${n(Tt)} en ${d}.`,
      dire: [[`Je connais le tout. Je dois d’abord trouver une partie : ${fn}, c’est le tout partagé en ${d}.`], [], ['Je calcule la partie connue, puis je la soustrais au tout.', `Je vérifie : ${o.ver}.`], []],
      donnees: [vt(Tt, C.u), fn] });
  }

  const [A, B] = deux(r);
  if (kind === 'chaine') {
    const C = pick(r, CHAINE); let Cc; do Cc = prenom(r); while (Cc.p === A.p || Cc.p === B.p);
    const a = ri(r, C.R[0], C.R[1]), d = ri(r, Math.max(2, Math.floor(a * 0.05)), Math.max(5, Math.floor(a * 0.4))), e = ri(r, 1, d + Math.floor(a * 0.3)), b = a + d, c = b - e;
    const v = { A: A.p, B: B.p, C: Cc.p, ilC: Cc.f ? 'elle' : 'il', a, d, e };
    return finir({ type: 'cmp-chaine', enonce: Q(T(C.s, v), T(C.q, v), o.inu),
      schema: { t: 'cmp', a: { label: B.p, val: b, txt: vt(b, C.u) }, b: { label: Cc.p, val: c, txt: vt(c, C.u), unknown: true }, ecart: { txt: vt(e, C.u) } },
      calculs: [['add', String(a), String(d)], ['sub', String(b), String(e)]], phrase: T(C.p, v), rep: String(c), u: C.u,
      indice: `Je calcule d’abord pour ${B.p}, puis pour ${Cc.p}.`,
      dire: [[`Deux comparaisons : je trouve d’abord ce qu’a ${B.p}, puis ce qu’a ${Cc.p}.`], [], [`${B.p} : ${n(a)} + ${n(d)} = ${n(b)}. ${Cc.p} : ${n(b)} − ${n(e)} = ${n(c)}.`, `Je vérifie : ${n(c)} + ${n(e)} = ${n(b)}.`], []],
      donnees: [vt(a, C.u), vt(d, C.u), vt(e, C.u), vt(b, C.u)] });
  }
  const m2 = (x) => `${Math.floor(x / 100)} m ${String(x % 100).padStart(2, '0')}`;
  if (kind === 'cmpT') {
    const vb0 = ri(r, 120, 148), g = ri(r, 3, 12), vb = vb0 + g, va = ri(r, Math.max(152, vb + 5), 190);
    const pere = pick(r, ['Mon père', 'Ma mère', 'Mon oncle', 'Ma tante']), fr = pick(r, ['Mon frère', 'Ma sœur', 'Mon cousin', 'Ma cousine']);
    const enonce = `${pere} mesure [[${m2(va)}]]. ${fr} mesurait [[${m2(vb0)}]] l’année dernière, mais ${/Ma /.test(fr) ? 'elle' : 'il'} a grandi, cette année, de [[${g} cm]]. ${o.inu}__Quelle est maintenant leur différence de taille ?__`;
    return finir({ type: 'cmp-ecart2', enonce, conv: [String(va), String(vb0)],
      schema: { t: 'cmp', a: { label: cap(pere.replace(/^Mon |^Ma /, '')), val: va, txt: `${va} cm` }, b: { label: cap(fr.replace(/^Mon |^Ma /, '')), val: vb, txt: `${vb} cm` }, ecart: { txt: '? cm', unknown: true } },
      calculs: [['add', String(vb0), String(g)], ['sub', String(va), String(vb)]], phrase: 'Leur différence de taille est maintenant de {}.', rep: String(va - vb), u: 'cm',
      indice: 'Je convertis en centimètres, puis je calcule d’abord la taille actuelle.',
      dire: [['Je compare deux tailles : je cherche leur écart. Attention : je dois d’abord trouver la taille actuelle.', `Je convertis : ${m2(va)} = ${va} cm ; ${m2(vb0)} = ${vb0} cm.`], [], ['Je calcule d’abord la taille actuelle, puis la différence.', `Je vérifie : ${vb} + ${va - vb} = ${va}.`], []],
      donnees: [`${va} cm`, `${vb0} cm`, `${g} cm`, `${vb} cm`] });
  }
  if (kind === 'cmpU') {
    const ctx = pick(r, [['mesure', 135, 165, 3, 25, 'cm', 'De combien de centimètres {A} est-{ilA} plus grand{eA} que {B} ?', '{A} est plus grand{eA} que {B} de {}.'],
      ['a sauté', 200, 330, 5, 60, 'cm', 'De combien de centimètres {A} a-t-{ilA} sauté plus loin que {B} ?', '{A} a sauté {} plus loin que {B}.']]);
    const va = ri(r, ctx[1], ctx[2]), vb = va - ri(r, ctx[3], ctx[4]);
    const v = { A: A.p, B: B.p, ilA: A.f ? 'elle' : 'il', eA: A.f ? 'e' : '' };
    const enonce = ctx[0] === 'mesure' ? `${A.p} mesure [[${m2(va)}]]. ${B.p} mesure [[${vb} cm]]. ${o.inu}__${T(ctx[6], v)}__` : `Au saut en longueur, ${A.p} a sauté [[${m2(va)}]] et ${B.p} [[${vb} cm]]. ${o.inu}__${T(ctx[6], v)}__`;
    return finir({ type: 'cmp-ecartU', enonce, conv: [String(va)],
      schema: { t: 'cmp', a: { label: A.p, val: va, txt: `${va} cm` }, b: { label: B.p, val: vb, txt: `${vb} cm` }, ecart: { txt: '? cm', unknown: true } },
      calculs: [['sub', String(va), String(vb)]], phrase: T(ctx[7], v), rep: String(va - vb), u: 'cm',
      indice: `Je convertis d’abord : ${m2(va)} = ? cm. Puis je cherche l’écart.`,
      dire: [['Les deux longueurs ne sont pas dans la même unité : je convertis d’abord.', `${m2(va)} = ${va} cm.`], [], ['Pour trouver l’écart, je soustrais la petite longueur à la grande.', `Je vérifie : ${vb} + ${va - vb} = ${va}.`], []],
      donnees: [`${va} cm`, `${vb} cm`] });
  }
  // niveau 2 : écart, grande ou petite quantité
  const C = pick(r, CMP), [lo, hi] = C.R[N - 1], mm = C.m || 1;
  const d = rm(r, C.e[0], Math.min(C.e[1], Math.floor((hi - lo) * 0.7)), mm);
  const va = rm(r, lo + d, hi, mm), vb = va - d;
  const v = { A: A.p, B: B.p, ilA: A.f ? 'elle' : 'il', ilB: B.f ? 'elle' : 'il', va, vb, d };
  const ch3 = pick(r, ['ecart', 'grand', 'petit']);
  v.ver = ch3 === 'grand' ? `${n(va)} − ${n(vb)} = ${n(d)}` : `${n(vb)} + ${n(d)} = ${n(va)}`;
  const [la, lb] = C.lab(v);
  const sch = { t: 'cmp', a: { label: capF(la), val: va, txt: vt(va, C.u), unknown: ch3 === 'grand' }, b: { label: capF(lb), val: vb, txt: vt(vb, C.u), unknown: ch3 === 'petit' }, ecart: { txt: vt(d, C.u), unknown: ch3 === 'ecart' } };
  const [E, q, p] = { ecart: [C.E, C.qE, C.pE], grand: [C.G, C.qG, C.pG], petit: [C.Pq, C.qP, C.pP] }[ch3];
  return finir({
    type: `cmp-${ch3}`, enonce: Q(T(E, v), T(q, v), o.inu), schema: sch,
    calculs: ch3 === 'grand' ? [['add', String(vb), String(d)]] : ch3 === 'petit' ? [['sub', String(va), String(d)]] : [['sub', String(va), String(vb)]],
    phrase: T(p, v), rep: String(ch3 === 'ecart' ? d : ch3 === 'grand' ? va : vb), u: C.u,
    indice: { ecart: 'Je compare deux quantités : je cherche l’écart.', grand: 'Je connais la petite quantité et l’écart : je cherche la grande.', petit: 'Je connais la grande quantité et l’écart : je cherche la petite.' }[ch3],
    dire: DIRE[ch3](v), donnees: ch3 === 'ecart' ? [vt(va, C.u), vt(vb, C.u)] : ch3 === 'grand' ? [vt(vb, C.u), vt(d, C.u)] : [vt(va, C.u), vt(d, C.u)],
  });
}
