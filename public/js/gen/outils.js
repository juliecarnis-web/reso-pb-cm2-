// Outils communs aux générateurs : aléatoire à graine, prénoms, écriture des nombres, données inutiles.
import { rng, ri, pick } from '../pose/num.js';
export { rng, ri, pick };

export const PRENOMS_F = ['Alice', 'Léa', 'Nina', 'Livia', 'Fatima', 'Samantha', 'Lou', 'Maria', 'Léna', 'Maëlys', 'Inès', 'Jade', 'Chloé', 'Emma', 'Zoé'];
export const PRENOMS_G = ['Sami', 'Sandro', 'Yanis', 'Adam', 'Lucas', 'Tiago', 'Mohamed', 'Ethan', 'Hugo', 'Léo', 'Noah', 'Gabriel', 'Nathan', 'Malo', 'Rayan'];
export const prenom = (r) => (r() < 0.5 ? { p: pick(r, PRENOMS_F), f: true } : { p: pick(r, PRENOMS_G), f: false });
export const deux = (r) => { const a = prenom(r); let b; do b = prenom(r); while (b.p === a.p); return [a, b]; };
export function shuffle(r, a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Entier aléatoire multiple de m dans [a, b]. */
export const rm = (r, a, b, m = 1) => m * ri(r, Math.ceil(a / m), Math.floor(b / m));
/** Écriture d'un entier avec espaces (le balisage typographique remplace ensuite par des espaces fines). */
export const n = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** Écriture d'un décimal donné en centièmes (1 345 → « 13,45 »), sans zéro inutile sauf pour l'argent (keep2). */
export function c2(cents, keep2 = false) {
  const i = Math.floor(cents / 100), f = cents % 100;
  if (!f) return n(i);
  const fs = String(f).padStart(2, '0');
  return `${n(i)},${keep2 ? fs : fs.replace(/0$/, '')}`;
}
/** Chaîne de calcul (sans espaces) pour les calculs posés : 1345 → '13,45'. */
export const s2 = (cents) => c2(cents).replace(/ /g, '');
export const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Petites données inutiles, réalistes, à glisser dans un énoncé (avec le prénom du personnage). */
export function inutile(r, qui = null) {
  const L = [`C’est un ${pick(r, ['lundi', 'mardi', 'jeudi', 'vendredi'])} ${de(pick(r, ['mars', 'mai', 'juin', 'octobre', 'novembre', 'avril']))}.`,
    `Il est ${ri(r, 8, 11)} h ${pick(r, ['15', '30', '45'])}.`, `L’école se trouve à ${ri(r, 2, 9)} km de la mairie.`];
  if (qui) L.push(`${qui} a ${ri(r, 9, 11)} ans.`, `${qui} habite au ${ri(r, 2, 9)}e étage.`);
  return pick(r, L);
}
/** Place la donnée inutile (§INU§ dans l'énoncé) : elle parle du personnage seulement s'il est dans l'histoire. */
export function placeInutile(r, P, qui) {
  if (!P.enonce.includes('§INU§')) return [];
  // jamais un nombre déjà présent dans l'énoncé ou dans les calculs (sinon l'élève ne saurait pas lequel est inutile)
  const dejà = new Set([...nombresDe(P.enonce), ...(P.calculs || []).flat().slice(0)].map((x) => String(x).replace(/\s/g, '')));
  let t, k = 0;
  do t = inutile(r, P.enonce.includes(qui) ? qui : null); while (k++ < 20 && nombresDe(t).some((x) => dejà.has(x.replace(/\s/g, ''))));
  P.enonce = P.enonce.replace('§INU§', t);
  return [t];
}
/** Nombres d'une donnée inutile (pour les tests : ces nombres ne doivent pas servir dans les calculs). */
export const nombresDe = (s) => (s.match(/\d[\d ]*(,\d+)?/g) || []).map((x) => x.trim());
/** Gabarit : remplace {x} par la valeur v.x (nombre écrit avec espaces des milliers, ou texte). */
export const T = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (v[k] === undefined ? m : typeof v[k] === 'number' ? n(v[k]) : v[k]));
/** « de » ou « d’ » devant un mot. */
export const de = (w) => (/^[aeiouyhéèêàâîô]/i.test(w) ? `d’${w}` : `de ${w}`);
