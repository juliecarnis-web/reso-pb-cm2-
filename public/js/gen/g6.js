// Chapitre 6 — Problèmes algébriques : choisir l'expression algébrique, remplacer les lettres par leur valeur, calculer x.
// Niveau 1 : a + b = x ou a − b = x.
// Niveau 2 : a × b = x ou a ÷ b = x.
// Niveau 3 : trois lettres : a × b + c = x, a × b − c = x, a + b − c = x.
// Chaque contexte : s (énoncé avec {a} {b} {c} et {qui}), la/lb/lc (ce que représente chaque lettre), lx (ce que l'on cherche),
// ph (phrase réponse), u (unité), a/b/c (intervalles ; pour ÷, q = intervalle du quotient).
import { ri, prenom, shuffle, n, pick } from './outils.js';
import { fini } from './commun.js';

const CTX = {
  'a + b = x': [
    { s: '{qui} possède [[{a} €]]. Sa grand-mère lui donne [[{b} €]].', la: 'l’argent de {qui}', lb: 'l’argent donné', lx: 'la somme d’argent de {qui} maintenant', ph: '{qui} a maintenant {}.', u: '€', a: [12, 250], b: [5, 150] },
    { s: 'Une association possède [[{a} €]]. Les parents d’élèves lui donnent [[{b} €]].', la: 'la somme déjà possédée', lb: 'la somme donnée', lx: 'la somme d’argent de l’association', ph: 'L’association a {}.', u: '€', a: [120, 600], b: [20, 300] },
    { s: 'Dans la bibliothèque de l’école, il y a [[{a} livres]]. La mairie en offre [[{b}]] de plus.', la: 'le nombre de livres au départ', lb: 'le nombre de livres offerts', lx: 'le nombre de livres de la bibliothèque', ph: 'La bibliothèque compte {} livres.', u: 'livres', a: [250, 900], b: [20, 150] },
    { s: 'Le matin, {qui} a parcouru [[{a} km]] à vélo. L’après-midi, {il} parcourt [[{b} km]].', la: 'la distance du matin', lb: 'la distance de l’après-midi', lx: 'la distance parcourue dans la journée', ph: '{qui} a parcouru {} dans la journée.', u: 'km', a: [12, 45], b: [8, 40] },
    { s: 'Un fermier a récolté [[{a} kg]] de pommes la première semaine et [[{b} kg]] la deuxième semaine.', la: 'la masse récoltée la première semaine', lb: 'la masse récoltée la deuxième semaine', lx: 'la masse totale récoltée', ph: 'Le fermier a récolté {} de pommes.', u: 'kg', a: [150, 600], b: [120, 500] },
    { s: 'Au cinéma, [[{a} spectateurs]] sont dans la salle. [[{b} spectateurs]] arrivent en retard.', la: 'le nombre de spectateurs déjà dans la salle', lb: 'le nombre de spectateurs en retard', lx: 'le nombre de spectateurs dans la salle', ph: 'Il y a {} spectateurs dans la salle.', u: 'spectateurs', a: [60, 220], b: [5, 40] },
    { s: 'Pour la tombola, la classe de CM1 a vendu [[{a} tickets]] et la classe de CM2 [[{b} tickets]].', la: 'le nombre de tickets vendus par les CM1', lb: 'le nombre de tickets vendus par les CM2', lx: 'le nombre total de tickets vendus', ph: 'Les deux classes ont vendu {} tickets.', u: 'tickets', a: [40, 180], b: [40, 180] },
    { s: 'Un camion transporte [[{a} kg]] de sable. On ajoute [[{b} kg]] de graviers.', la: 'la masse de sable', lb: 'la masse de graviers', lx: 'la masse transportée par le camion', ph: 'Le camion transporte {}.', u: 'kg', a: [800, 3000], b: [200, 1500] },
    { s: '{qui} a [[{a} images]] dans son album. Pour son anniversaire, on lui en offre [[{b}]].', la: 'le nombre d’images au départ', lb: 'le nombre d’images offertes', lx: 'le nombre d’images de {qui} maintenant', ph: '{qui} a maintenant {} images.', u: 'images', a: [35, 240], b: [10, 60] },
    { s: 'Un randonneur est à [[{a} m]] d’altitude. Il monte encore de [[{b} m]].', la: 'l’altitude de départ', lb: 'la hauteur de montée', lx: 'l’altitude atteinte', ph: 'Le randonneur atteint {} d’altitude.', u: 'm', a: [600, 1800], b: [150, 900] },
  ],
  'a − b = x': [
    { s: 'Léa possède [[{a} billes]]. {qui} en possède [[{b}]] de moins.', la: 'le nombre de billes de Léa', lb: 'la différence', lx: 'le nombre de billes de {qui}', ph: '{qui} possède {} billes.', u: 'billes', a: [20, 90], b: [3, 15] },
    { s: 'Une bibliothèque possède [[{a} livres]]. [[{b} livres]] sont prêtés.', la: 'le nombre de livres', lb: 'le nombre de livres prêtés', lx: 'le nombre de livres encore disponibles', ph: '{} livres sont encore disponibles.', u: 'livres', a: [300, 900], b: [40, 200] },
    { s: '{qui} avait [[{a} €]] dans sa tirelire. {Il} dépense [[{b} €]] pour un jeu.', la: 'la somme dans la tirelire', lb: 'le prix du jeu', lx: 'la somme qui reste à {qui}', ph: 'Il reste {} à {qui}.', u: '€', a: [40, 150], b: [12, 35] },
    { s: 'Un train transporte [[{a} voyageurs]]. À la gare, [[{b} voyageurs]] descendent.', la: 'le nombre de voyageurs au départ', lb: 'le nombre de voyageurs qui descendent', lx: 'le nombre de voyageurs restant dans le train', ph: 'Il reste {} voyageurs dans le train.', u: 'voyageurs', a: [250, 600], b: [30, 180] },
    { s: 'Une citerne contient [[{a} litres]] d’eau. Le jardinier en utilise [[{b} litres]].', la: 'la quantité d’eau au départ', lb: 'la quantité utilisée', lx: 'la quantité d’eau restant dans la citerne', ph: 'Il reste {} dans la citerne.', u: 'l', a: [500, 1500], b: [80, 400] },
    { s: 'La tour Eiffel mesure [[{a} m]]. Un immeuble mesure [[{b} m]] de moins.', la: 'la hauteur de la tour Eiffel', lb: 'la différence de hauteur', lx: 'la hauteur de l’immeuble', ph: 'L’immeuble mesure {}.', u: 'm', a: [330, 330], b: [200, 290] },
    { s: 'Un rouleau contient [[{a} m]] de ruban. On en coupe [[{b} m]].', la: 'la longueur du rouleau', lb: 'la longueur coupée', lx: 'la longueur de ruban qui reste', ph: 'Il reste {} de ruban.', u: 'm', a: [15, 50], b: [3, 12] },
    { s: 'Au départ du marathon, il y a [[{a} coureurs]]. [[{b} coureurs]] abandonnent.', la: 'le nombre de coureurs au départ', lb: 'le nombre d’abandons', lx: 'le nombre de coureurs à l’arrivée', ph: '{} coureurs arrivent au bout.', u: 'coureurs', a: [800, 3000], b: [40, 300] },
    { s: 'Un paquet contient [[{a} g]] de farine. Pour une recette, {qui} en utilise [[{b} g]].', la: 'la masse de farine du paquet', lb: 'la masse utilisée', lx: 'la masse de farine qui reste', ph: 'Il reste {} de farine.', u: 'g', a: [1000, 1000], b: [150, 750] },
    { s: 'Un magasin avait [[{a} cahiers]] en stock. À la rentrée, il en vend [[{b}]].', la: 'le nombre de cahiers en stock', lb: 'le nombre de cahiers vendus', lx: 'le nombre de cahiers restant en stock', ph: 'Il reste {} cahiers en stock.', u: 'cahiers', a: [400, 1200], b: [150, 380] },
  ],
  'a × b = x': [
    { s: 'À la fête de l’école, chaque ticket coûte [[{a} €]]. [[{b} personnes]] ont acheté un ticket.', la: 'le prix d’un ticket', lb: 'le nombre de personnes', lx: 'la somme d’argent gagnée par l’école', ph: 'L’école a gagné {}.', u: '€', a: [2, 9], b: [5, 60] },
    { s: 'Une salle de spectacle compte [[{a} rangées]] de [[{b} places]].', la: 'le nombre de rangées', lb: 'le nombre de places par rangée', lx: 'le nombre de places de la salle', ph: 'La salle compte {} places.', u: 'places', a: [8, 30], b: [12, 35] },
    { s: 'Un carton contient [[{a} paquets]] de [[{b} biscuits]].', la: 'le nombre de paquets', lb: 'le nombre de biscuits par paquet', lx: 'le nombre de biscuits du carton', ph: 'Le carton contient {} biscuits.', u: 'biscuits', a: [6, 24], b: [8, 25] },
    { s: '{qui} lit [[{a} pages]] chaque jour pendant [[{b} jours]].', la: 'le nombre de pages lues par jour', lb: 'le nombre de jours', lx: 'le nombre de pages lues en tout', ph: '{qui} a lu {} pages.', u: 'pages', a: [8, 35], b: [5, 21] },
    { s: 'Un car transporte [[{a} élèves]] par voyage. Il fait [[{b} voyages]].', la: 'le nombre d’élèves par voyage', lb: 'le nombre de voyages', lx: 'le nombre d’élèves transportés', ph: 'Le car a transporté {} élèves.', u: 'élèves', a: [35, 55], b: [2, 8] },
    { s: 'Un jardinier plante [[{a} rangs]] de [[{b} salades]].', la: 'le nombre de rangs', lb: 'le nombre de salades par rang', lx: 'le nombre de salades plantées', ph: 'Le jardinier a planté {} salades.', u: 'salades', a: [5, 18], b: [10, 30] },
    { s: 'Un abonnement à la piscine coûte [[{a} €]] par mois. {qui} s’abonne pour [[{b} mois]].', la: 'le prix d’un mois', lb: 'le nombre de mois', lx: 'le prix de l’abonnement', ph: 'L’abonnement coûte {}.', u: '€', a: [12, 35], b: [3, 12] },
    { s: 'Une imprimante imprime [[{a} pages]] par minute. Elle fonctionne pendant [[{b} minutes]].', la: 'le nombre de pages par minute', lb: 'le nombre de minutes', lx: 'le nombre de pages imprimées', ph: 'L’imprimante a imprimé {} pages.', u: 'pages', a: [12, 40], b: [5, 25] },
    { s: 'Un immeuble a [[{a} étages]]. Chaque étage compte [[{b} appartements]].', la: 'le nombre d’étages', lb: 'le nombre d’appartements par étage', lx: 'le nombre d’appartements de l’immeuble', ph: 'L’immeuble compte {} appartements.', u: 'appartements', a: [4, 15], b: [3, 8] },
    { s: 'Une poule pond [[{a} œufs]] par semaine. Le fermier a [[{b} poules]].', la: 'le nombre d’œufs pondus par une poule', lb: 'le nombre de poules', lx: 'le nombre d’œufs pondus en une semaine', ph: 'Les poules pondent {} œufs par semaine.', u: 'œufs', a: [4, 6], b: [12, 60] },
  ],
  'a ÷ b = x': [
    { s: '[[{a} bonbons]] sont partagés équitablement entre [[{b} enfants]].', la: 'le nombre de bonbons', lb: 'le nombre d’enfants', lx: 'le nombre de bonbons par enfant', ph: 'Chaque enfant reçoit {} bonbons.', u: 'bonbons', b: [3, 9], q: [4, 25] },
    { s: 'Une école partage [[{a} crayons]] entre [[{b} élèves]].', la: 'le nombre de crayons', lb: 'le nombre d’élèves', lx: 'le nombre de crayons par élève', ph: 'Chaque élève reçoit {} crayons.', u: 'crayons', b: [12, 28], q: [3, 9] },
    { s: 'Un livre de [[{a} pages]] est lu en [[{b} jours]], le même nombre de pages chaque jour.', la: 'le nombre de pages', lb: 'le nombre de jours', lx: 'le nombre de pages lues par jour', ph: 'On lit {} pages par jour.', u: 'pages', b: [4, 15], q: [8, 30] },
    { s: '[[{a} élèves]] forment des équipes de [[{b} joueurs]].', la: 'le nombre d’élèves', lb: 'le nombre de joueurs par équipe', lx: 'le nombre d’équipes', ph: 'On forme {} équipes.', u: 'équipes', b: [4, 6], q: [4, 12] },
    { s: 'On range [[{a} œufs]] dans des boîtes de [[{b} œufs]].', la: 'le nombre d’œufs', lb: 'le nombre d’œufs par boîte', lx: 'le nombre de boîtes remplies', ph: 'On remplit {} boîtes.', u: 'boîtes', b: [6, 12], q: [5, 40] },
    { s: 'Un gain de [[{a} €]] est partagé entre [[{b} amis]].', la: 'le gain', lb: 'le nombre d’amis', lx: 'la part de chaque ami', ph: 'Chaque ami reçoit {}.', u: '€', b: [2, 8], q: [15, 250] },
    { s: 'Une randonnée de [[{a} km]] se fait en [[{b} étapes]] de même longueur.', la: 'la longueur de la randonnée', lb: 'le nombre d’étapes', lx: 'la longueur d’une étape', ph: 'Une étape mesure {}.', u: 'km', b: [3, 7], q: [8, 22] },
    { s: 'Un ruban de [[{a} cm]] est coupé en [[{b} morceaux]] de même longueur.', la: 'la longueur du ruban', lb: 'le nombre de morceaux', lx: 'la longueur d’un morceau', ph: 'Un morceau mesure {}.', u: 'cm', b: [3, 9], q: [12, 60] },
    { s: 'Pour la fête, [[{a} chaises]] sont installées en [[{b} rangées]] identiques.', la: 'le nombre de chaises', lb: 'le nombre de rangées', lx: 'le nombre de chaises par rangée', ph: 'Il y a {} chaises par rangée.', u: 'chaises', b: [5, 12], q: [8, 20] },
    { s: '[[{a} €]] ont été payés pour [[{b} places]] de cinéma au même prix.', la: 'le prix total', lb: 'le nombre de places', lx: 'le prix d’une place', ph: 'Une place coûte {}.', u: '€', b: [3, 9], q: [6, 11] },
  ],
  'a × b + c = x': [
    { s: 'Pour une sortie, chaque élève paie [[{a} €]]. [[{b} élèves]] participent. Le car coûte [[{c} €]] en plus.', la: 'le prix payé par un élève', lb: 'le nombre d’élèves', lc: 'le prix du car', lx: 'le coût total de la sortie', ph: 'La sortie coûte {} en tout.', u: '€', a: [5, 15], b: [18, 29], c: [60, 250] },
    { s: '{qui} achète [[{a} cahiers]] à [[{b} €]] l’un et une trousse à [[{c} €]].', la: 'le nombre de cahiers', lb: 'le prix d’un cahier', lc: 'le prix de la trousse', lx: 'la somme dépensée', ph: '{qui} dépense {}.', u: '€', a: [3, 8], b: [2, 4], c: [5, 15] },
    { s: 'Un fleuriste prépare [[{a} bouquets]] de [[{b} roses]]. Il lui reste [[{c} roses]].', la: 'le nombre de bouquets', lb: 'le nombre de roses par bouquet', lc: 'le nombre de roses restantes', lx: 'le nombre de roses au départ', ph: 'Le fleuriste avait {} roses.', u: 'roses', a: [5, 15], b: [6, 12], c: [1, 5] },
    { s: 'Dans une salle, il y a [[{a} rangées]] de [[{b} chaises]] et [[{c} chaises]] au premier rang pour les invités.', la: 'le nombre de rangées', lb: 'le nombre de chaises par rangée', lc: 'le nombre de chaises des invités', lx: 'le nombre total de chaises', ph: 'Il y a {} chaises en tout.', u: 'chaises', a: [8, 20], b: [10, 18], c: [5, 15] },
    { s: 'Un car fait [[{a} allers-retours]] de [[{b} km]]. Il parcourt ensuite [[{c} km]] pour rentrer au dépôt.', la: 'le nombre d’allers-retours', lb: 'la longueur d’un aller-retour', lc: 'la distance jusqu’au dépôt', lx: 'la distance totale parcourue', ph: 'Le car parcourt {} en tout.', u: 'km', a: [2, 6], b: [24, 80], c: [5, 30] },
    { s: 'La boulangère range ses croissants dans [[{a} plateaux]] de [[{b} croissants]]. [[{c} croissants]] restent dans la vitrine.', la: 'le nombre de plateaux', lb: 'le nombre de croissants par plateau', lc: 'le nombre de croissants dans la vitrine', lx: 'le nombre total de croissants', ph: 'La boulangère a {} croissants.', u: 'croissants', a: [3, 8], b: [12, 24], c: [4, 18] },
    { s: 'Un club compte [[{a} équipes]] de [[{b} joueurs]] et [[{c} entraîneurs]].', la: 'le nombre d’équipes', lb: 'le nombre de joueurs par équipe', lc: 'le nombre d’entraîneurs', lx: 'le nombre de personnes du club', ph: 'Le club compte {} personnes.', u: 'personnes', a: [4, 12], b: [7, 15], c: [2, 8] },
  ],
  'a × b − c = x': [
    { s: 'Une salle de spectacle possède [[{a} rangées]] de [[{b} places]]. [[{c} places]] sont réservées aux invités.', la: 'le nombre de rangées', lb: 'le nombre de places par rangée', lc: 'le nombre de places réservées', lx: 'le nombre de places restantes pour le public', ph: 'Il reste {} places pour le public.', u: 'places', a: [12, 36], b: [15, 30], c: [10, 80] },
    { s: '{qui} achète [[{a} livres]] à [[{b} €]] l’un. On lui fait une réduction de [[{c} €]].', la: 'le nombre de livres', lb: 'le prix d’un livre', lc: 'la réduction', lx: 'la somme payée', ph: '{qui} paie {}.', u: '€', a: [3, 6], b: [6, 15], c: [2, 8] },
    { s: 'Un pâtissier prépare [[{a} plaques]] de [[{b} cookies]]. [[{c} cookies]] sont brûlés.', la: 'le nombre de plaques', lb: 'le nombre de cookies par plaque', lc: 'le nombre de cookies brûlés', lx: 'le nombre de cookies réussis', ph: 'Le pâtissier a réussi {} cookies.', u: 'cookies', a: [3, 9], b: [12, 24], c: [2, 9] },
    { s: 'La classe reçoit [[{a} boîtes]] de [[{b} feutres]]. [[{c} feutres]] ne marchent pas.', la: 'le nombre de boîtes', lb: 'le nombre de feutres par boîte', lc: 'le nombre de feutres qui ne marchent pas', lx: 'le nombre de feutres qui marchent', ph: '{} feutres marchent.', u: 'feutres', a: [4, 10], b: [12, 24], c: [3, 15] },
    { s: 'Un fermier remplit [[{a} cagettes]] de [[{b} kg]] de tomates. Il en vend [[{c} kg]] au marché.', la: 'le nombre de cagettes', lb: 'la masse d’une cagette', lc: 'la masse vendue', lx: 'la masse de tomates qui lui reste', ph: 'Il reste {} de tomates au fermier.', u: 'kg', a: [8, 20], b: [5, 12], c: [20, 60] },
    { s: 'Un car de [[{a} rangées]] de [[{b} sièges]] part en sortie. [[{c} sièges]] restent vides.', la: 'le nombre de rangées', lb: 'le nombre de sièges par rangée', lc: 'le nombre de sièges vides', lx: 'le nombre de passagers', ph: 'Il y a {} passagers.', u: 'passagers', a: [11, 15], b: [4, 4], c: [2, 12] },
    { s: 'Pour la kermesse, on achète [[{a} paquets]] de [[{b} ballons]]. [[{c} ballons]] éclatent en les gonflant.', la: 'le nombre de paquets', lb: 'le nombre de ballons par paquet', lc: 'le nombre de ballons éclatés', lx: 'le nombre de ballons gonflés', ph: '{} ballons sont gonflés.', u: 'ballons', a: [3, 8], b: [20, 50], c: [3, 15] },
  ],
  'a + b − c = x': [
    { s: 'Dans le bus, il y a [[{a} passagers]]. À l’arrêt, [[{b} passagers]] montent et [[{c} passagers]] descendent.', la: 'le nombre de passagers au départ', lb: 'le nombre de passagers qui montent', lc: 'le nombre de passagers qui descendent', lx: 'le nombre de passagers dans le bus après l’arrêt', ph: 'Il y a {} passagers dans le bus après l’arrêt.', u: 'passagers', a: [15, 40], b: [4, 15], c: [3, 15] },
    { s: '{qui} a [[{a} €]]. {Il} gagne [[{b} €]] en aidant ses voisins, puis {il} dépense [[{c} €]].', la: 'la somme de départ', lb: 'la somme gagnée', lc: 'la somme dépensée', lx: 'la somme qui reste à {qui}', ph: 'Il reste {} à {qui}.', u: '€', a: [15, 60], b: [10, 30], c: [8, 40] },
    { s: 'La bibliothèque a [[{a} livres]]. Elle en achète [[{b}]] et en jette [[{c}]] trop abîmés.', la: 'le nombre de livres au départ', lb: 'le nombre de livres achetés', lc: 'le nombre de livres jetés', lx: 'le nombre de livres de la bibliothèque maintenant', ph: 'La bibliothèque a {} livres.', u: 'livres', a: [400, 900], b: [30, 120], c: [10, 60] },
    { s: 'Un parking contient [[{a} voitures]]. [[{b} voitures]] entrent et [[{c} voitures]] sortent.', la: 'le nombre de voitures au départ', lb: 'le nombre de voitures qui entrent', lc: 'le nombre de voitures qui sortent', lx: 'le nombre de voitures dans le parking', ph: 'Il y a {} voitures dans le parking.', u: 'voitures', a: [80, 300], b: [10, 60], c: [10, 60] },
    { s: '{qui} a [[{a} cartes]]. {Il} en gagne [[{b}]] à la récréation, puis en donne [[{c}]] à son frère.', la: 'le nombre de cartes au départ', lb: 'le nombre de cartes gagnées', lc: 'le nombre de cartes données', lx: 'le nombre de cartes de {qui} à la fin', ph: '{qui} a {} cartes à la fin.', u: 'cartes', a: [20, 80], b: [5, 20], c: [3, 25] },
    { s: 'Un aquarium contient [[{a} litres]] d’eau. On ajoute [[{b} litres]], puis on en retire [[{c} litres]] pour le nettoyer.', la: 'la quantité d’eau au départ', lb: 'la quantité ajoutée', lc: 'la quantité retirée', lx: 'la quantité d’eau dans l’aquarium', ph: 'L’aquarium contient {} d’eau.', u: 'l', a: [60, 200], b: [10, 40], c: [15, 60] },
    { s: 'Au début du mois, l’école compte [[{a} élèves]]. [[{b} élèves]] arrivent et [[{c} élèves]] déménagent.', la: 'le nombre d’élèves au début du mois', lb: 'le nombre d’élèves qui arrivent', lc: 'le nombre d’élèves qui déménagent', lx: 'le nombre d’élèves de l’école', ph: 'L’école compte {} élèves.', u: 'élèves', a: [150, 400], b: [2, 12], c: [2, 12] },
  ],
};
const AUTRES = { 1: ['a + b = x', 'a − b = x', 'a × b = x'], 2: ['a + b = x', 'a − b = x', 'a × b = x', 'a ÷ b = x'], 3: ['a × b + c = x', 'a + b × c = x', 'a × (b + c) = x', 'a × b − c = x', 'a × (b − c) = x', 'a + b − c = x', '(a − b) × c = x'] };
const PAR_N = { 1: ['a + b = x', 'a − b = x'], 2: ['a × b = x', 'a ÷ b = x'], 3: ['a × b + c = x', 'a × b − c = x', 'a + b − c = x'] };

export function gen6(r, niveau, seed) {
  const P1 = prenom(r), o = { qui: P1.p, il: P1.f ? 'elle' : 'il', Il: P1.f ? 'Elle' : 'Il' };
  const e = pick(r, PAR_N[niveau]), C = pick(r, CTX[e].filter((c) => !c.skip));
  const R = (k) => ri(r, C[k][0], C[k][1]);
  let a, b, c, x, calc;
  if (e === 'a ÷ b = x') { b = R('b'); const q = R('q'); a = b * q; x = q; calc = [['div', a, b]]; }
  else if (e === 'a − b = x') { a = R('a'); do b = R('b'); while (b >= a); x = a - b; calc = [['sub', a, b]]; }
  else if (e === 'a + b = x') { a = R('a'); b = R('b'); x = a + b; calc = [['add', a, b]]; }
  else if (e === 'a × b = x') { a = R('a'); b = R('b'); x = a * b; calc = [['mul', Math.max(a, b), Math.min(a, b)]]; }
  else if (e === 'a × b + c = x') { a = R('a'); b = R('b'); c = R('c'); x = a * b + c; calc = [['mul', Math.max(a, b), Math.min(a, b)], ['add', a * b, c]]; }
  else if (e === 'a × b − c = x') { a = R('a'); b = R('b'); do c = R('c'); while (c >= a * b); x = a * b - c; calc = [['mul', Math.max(a, b), Math.min(a, b)], ['sub', a * b, c]]; }
  else { a = R('a'); b = R('b'); do c = R('c'); while (c >= a + b); x = a + b - c; calc = [['add', a, b], ['sub', a + b, c]]; }
  const v = c === undefined ? { a, b } : { a, b, c };
  const fill = (t) => t.replace(/\{(qui|il|Il)\}/g, (_, k) => o[k]).replace(/\{([abc])\}/g, (_, k) => n(v[k]));
  const lettres = Object.keys(v);
  const note = lettres.map((l) => `On note **${l}** ${fill(C[`l${l}`])}.`).join(' ');
  const en = `${fill(C.s)} ${note} __On cherche x, ${fill(C.lx)}.__`;
  const opts = shuffle(r, [e, ...shuffle(r, AUTRES[niveau].filter((y) => y !== e)).slice(0, 2)]);
  const sub = e.replace(/[abc]/g, (l) => n(v[l]));
  return fini({
    type: `alg-${e}`, enonce: en, etapes: ['expression', 'remplacer', 'calcul', 'phrase'],
    choix: { q: 'Choisis l’expression algébrique qui convient.', options: opts, bonne: opts.indexOf(e) },
    lettres: lettres.map((l) => ({ l, v: String(v[l]) })), expression: e,
    schema: { t: 'alg', ligne: true, lettres: lettres.map((l) => ({ l, v: n(v[l]), sens: fill(C[`l${l}`]) })), expression: e, remplacement: `${sub}`, x: { txt: `x = ${n(x)}`, unknown: true } },
    calculs: calc.map(([op, p, q]) => [op, String(p), String(q)]), phrase: fill(C.ph), rep: String(x), u: C.u,
    indice: 'Je repère ce que représente chaque lettre, puis l’opération qui relie les nombres.',
    corr: [['Je choisis', [`L’expression qui convient : **${e}**.`]], ['Je remplace', [lettres.map((l) => `${l} = ${n(v[l])}`).join(' ; '), sub, '§SCHEMA§']], ['Je calcule', ['§CALC§', `x = ${n(x)}`]], ['Je réponds', ['§PHRASE§']]],
  }, { niveau, ch: 6, seed });
}
