// Les 7 chapitres de la progression « Résolution de problèmes CM2 » (numérotation de la progression : 0 à 6).
// title : titre de la progression (décision validée : titres de la progression) ; lecon : titre du mémo de leçon.
// pret : le chapitre est disponible dans « Apprendre » (les autres arrivent aux étapes suivantes).
export const NOTIONS = [
  { id: '0', n: 0, title: 'Les problèmes de parties-tout et de comparaison', short: 'Parties-tout et comparaison', lecon: 'Problèmes de partie-tout et de comparaison', pret: true },
  { id: '1', n: 1, title: 'Les problèmes de transformation', short: 'Transformation', lecon: 'Problèmes de transformation', pret: true },
  { id: '2', n: 2, title: 'Les problèmes de partage avec ou sans reste', short: 'Partage avec ou sans reste', lecon: 'Problèmes de partage avec ou sans reste', pret: true },
  { id: '3', n: 3, title: 'Proportionnalité et mesures, et vitesses, et échelles', short: 'Proportionnalité, mesures, vitesses, échelles', lecon: 'Problèmes de proportionnalité : et mesures, et vitesse, et échelles', pret: false },
  { id: '4', n: 4, title: 'Tableaux et diagrammes', short: 'Tableaux et diagrammes', lecon: 'Tableaux et diagrammes', gd: true, pret: false },
  { id: '5', n: 5, title: 'Probabilité', short: 'Probabilité', lecon: 'Problèmes de probabilité', pret: false },
  { id: '6', n: 6, title: 'Problèmes algébriques', short: 'Problèmes algébriques', lecon: 'Problèmes algébriques', pret: false },
];
export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
