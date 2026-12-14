// « Modèle » d'un problème : son énoncé sans les nombres, les prénoms, les couleurs, les catégories des documents
// ni la donnée inutile — deux problèmes de même modèle racontent la même histoire.
import { PRENOMS_F, PRENOMS_G } from './outils.js';
const NOMS = new RegExp(`\\b(${[...PRENOMS_F, ...PRENOMS_G].join('|')})\\b`, 'g');
export function modele(P) {
  return P.enonce.replace(/(C’est un|Il est \d|L’école se trouve|\S+ a \d+ ans|\S+ habite)[^.]*\./g, '').replace(NOMS, 'X').replace(/\d[\d  ]*(,\d+)?/g, '#')
    .replace(/\b(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|rouges?|bleus?|bleues?|verts?|vertes?|jaunes?|violettes?|oranges?|il|elle|Il|Elle|le|la|les|du|des|un|une|sa|son|ses|en|plus|moins)\b/g, '').replace(/\s+/g, ' ').trim();
}
