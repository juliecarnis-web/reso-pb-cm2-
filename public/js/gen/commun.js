// Fabrication d'un problème généré : même modèle que les problèmes des leçons (pb/probleme.js),
// avec en plus : ch, niveau, seed, type, donnees (pour compléter le schéma), etapes (parcours interactif).
import { familleOf } from '../pb/texte.js';
import { n, c2 } from './outils.js';

export const MESURE = (u) => !!familleOf(u);
/** Texte d'une valeur dans le schéma et les étiquettes : « 540 kg », « 423 » (les noms comptés restent dans le libellé). */
export const vt = (v, u, cents = false) => `${cents ? c2(v, u === '€') : n(v)}${MESURE(u) ? ` ${u}` : ''}`;
/** Unités proposées à l'élève (niveau ≥ 2 : unité au choix ; niveau 1 : unité imposée). */
export const CHOIX_U = { kg: ['kg', 'g'], g: ['g', 'kg'], m: ['m', 'km', 'cm'], km: ['km', 'm'], cm: ['cm', 'm'], '€': ['€', 'centimes'], l: ['l', 'cl'], min: ['min', 'h'] };

/**
 * P : { type, enonce, schema, calculs, phrase, rep, u, indice, dire, donnees, inutiles, etapes, niveau, ch, seed }
 * Ajoute les unités au choix (niveau ≥ 2) et vérifie la présence des champs.
 */
export function fini(P, { niveau, ch, seed }) {
  const out = { niveau, ch, seed, etapes: ['schema', 'cases', 'calcul', 'phrase'], ...P };
  if (niveau >= 2 && MESURE(out.u) && CHOIX_U[out.u] && !out.unites) out.unites = CHOIX_U[out.u];
  // élision devant un prénom qui commence par une voyelle : « de Emma » → « d’Emma »
  const el = (x) => (typeof x === 'string' ? x.replace(/\b([dD])e ([AEIOUYÉÈ][a-zéèëï]+)/g, '$1’$2').replace(/\b([qQ])ue ([AEIOUYÉÈ][a-zéèëï]+)/g, '$1u’$2') : x);
  out.enonce = el(out.enonce); out.phrase = el(out.phrase);
  out.id = `${ch}-${niveau}-${seed}`;
  return out;
}
