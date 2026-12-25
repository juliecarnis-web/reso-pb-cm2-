// Ce que « Dans ma classe ! » doit savoir de CETTE appli (Résolution de problèmes). Le reste est dans pont-prof.js, commun à toutes les applis.
// Ici, la fiche et la projection d'un exercice sont celles de l'appli elle-même : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI ».
import { NOTIONS } from './content/notions.js';
import * as store from './store.js';
import { unlock } from './coffre.js';

/** Chapitre d'un exercice, avec le même numéro que dans la liste des notions. */
const chapitreDe = (n) => String(n)[0];
export const APPLI = {
  id: 'problemes',
  store,
  deverrouiller: (mdp) => unlock(mdp),
  /** [[numéro, titre], …] : public, tiré de content/notions.js. */
  chapitres: () => NOTIONS.map((n) => [String(n.id), String(n.title)]),
  /** Liste des exercices du coffre ouvert. */
  exercices: (coffre) => coffre.EXERCICES.map((e) => ({ n: e.n, chapitre: chapitreDe(e.n), titre: String(e.titre || '') })),
  /** Écrans ouverts directement sur une notion : l'adresse de l'appli, puis son bouton de lancement. */
  ouvrir: {
    apprendre: { adresse: (id) => `#apprendre?n=${id}` },
    classe: {
      adresse: () => '#classe', bouton: '#go:not([disabled])', prefs: ['classeAct', 'classePb', 'classeQcm'],
      avant(ch) {
        const s = store.getPref('classePb', null), cols = s?.cols?.length === 3 ? s.cols : [1, 2, 3].map((niveau) => ({ niveau }));
        store.setPref('classeAct', 'pb'); store.setPref('classePb', { n: 1, count: 5, mode: 'inter', ...s, tab: 0, cols: cols.map((c) => ({ ...c, ch })) });
        store.setPref('classeQcm', { ids: [String(ch)], count: 8, sorte: 'tout' });
      },
    },
  },
};
