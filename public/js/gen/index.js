// Générateurs de problèmes : un fichier par chapitre (g0.js … g6.js), 3 niveaux, graine (série reproductible).
import { rng } from './outils.js';
import { gen0 } from './g0.js';
import { gen1 } from './g1.js';
import { gen2 } from './g2.js';
import { gen3 } from './g3.js';
import { gen4 } from './g4.js';
import { gen5 } from './g5.js';
import { gen6 } from './g6.js';
import { modele } from './modele.js';

export const GEN = { 0: gen0, 1: gen1, 2: gen2, 3: gen3, 4: gen4, 5: gen5, 6: gen6 };

/** Un problème du chapitre ch, au niveau 1, 2 ou 3, pour la graine seed (même graine = même problème). */
export function generate(ch, niveau, seed) {
  return GEN[ch](rng(seed * 7919 + Number(ch) * 104729 + niveau * 1299709), niveau, seed);
}

/** Série de count problèmes tous différents, et de modèles (histoires) différents tant que c'est possible.
 *  plan : [{ ch, niveau }] répété dans l'ordre. */
export function series(plan, count, seed0 = (Date.now() % 1e9)) {
  const out = [], seen = new Set(), vus = new Set();
  for (let k = 0, s = seed0; out.length < count && k < count * 80; k++, s++) {
    const { ch, niveau } = plan[out.length % plan.length];
    const P = generate(ch, niveau, s);
    const key = P.enonce + JSON.stringify(P.docs || ''), m = `${ch}|${modele(P)}`;
    if (seen.has(key) || (vus.has(m) && k < count * 40)) continue;
    seen.add(key); vus.add(m); out.push(P);
  }
  return out;
}
