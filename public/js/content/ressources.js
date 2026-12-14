// Ressources : les liens des vignettes d'ouverture de chaque chapitre du manuel (« Dans mon manuel – Résolution de problèmes »).
// - une vidéo par chapitre (0 à 5 ; aucune vidéo pour le chapitre 6, décision validée) ;
// - deux sites d'entraînement complémentaires, présents en tête de chaque chapitre (décision validée : les garder).
// Titres : ceux des vidéos sur YouTube (relevés le 12/12/2026). Les liens s'ouvrent dans un nouvel onglet. Le paramètre de suivi « ?si=… » des liens YouTube a été retiré.

export const TYPES = {
  video: { ico: '🎬', label: 'Vidéo' },
  site: { ico: '🧩', label: 'Entraînement en ligne' },
};

const L = (notion, type, titre, url, note) => ({ notion, type, titre, url, note, source: /youtu/.test(url) ? 'YouTube' : new URL(url).hostname.replace(/^www\./, '') });

export const RESSOURCES = [
  L('0', 'video', 'Apprendre à chercher : résoudre un problème de partie-tout (Nathan Primaire)', 'https://youtu.be/MwdziNgFnuA'),
  L('1', 'video', 'Apprendre à chercher : résoudre un problème de transformation (Nathan Primaire)', 'https://youtu.be/0T2cElHuKbs'),
  L('2', 'video', 'Apprendre à chercher : résoudre un problème de partage équitable et de groupement (Nathan Primaire)', 'https://youtu.be/dmLlSON6ABY'),
  L('3', 'video', 'Découvrir la proportionnalité (Maître Lucas)', 'https://youtu.be/PDpsbdbmn_Q'),
  L('4', 'video', 'Lire des diagrammes et graphiques (Pass Education)', 'https://youtu.be/0aLUFNYXPu0'),
  L('5', 'video', 'Probabilités : les bases indispensables (Les Maths avec Nicolas)', 'https://youtu.be/zsIc9iG_53o'),
];
/** Les deux sites présents en tête de chaque chapitre du manuel. */
export const SITES = [
  L(null, 'site', 'Problème Action : des problèmes à résoudre en ligne', 'https://estrade03.forge.apps.education.fr/problemaction/index.html', 'Le même lien figure en tête de chaque chapitre du manuel.'),
  L(null, 'site', 'Maths envie : rituels de résolution de problèmes', 'https://rituel.appenvie.fr', 'Le même lien figure en tête de chaque chapitre du manuel.'),
];

const escR = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function resLink(r) {
  const t = TYPES[r.type] || TYPES.video;
  return `<li><a class="res" href="${escR(r.url)}" target="_blank" rel="noopener noreferrer">
    <span class="res-ico" aria-hidden="true">${t.ico}</span>
    <span class="res-t">${escR(r.titre)}<small>${t.label} · ${r.source}</small>${r.note ? `<em>${escR(r.note)}</em>` : ''}</span>
    <span class="res-go" aria-hidden="true">↗</span><span class="sr-only"> (nouvel onglet)</span></a></li>`;
}
/** Liste groupée par chapitre. ids : chapitres à montrer (tous par défaut). */
export function resGroupsHtml(NOTIONS, ids = null, { open = false } = {}) {
  const list = NOTIONS.filter((n) => !ids || ids.includes(n.id)).map((n) => [n, RESSOURCES.filter((r) => r.notion === n.id)]);
  return list.map(([n, l]) => `<details class="res-group"${open || list.length <= 3 ? ' open' : ''}><summary><b>${n.n}</b> ${escR(n.title)} <small>(${l.length})</small></summary>${l.length ? `<ul class="res-list">${l.map(resLink).join('')}</ul>` : '<p class="vnote">Pas de vidéo pour ce chapitre.</p>'}</details>`).join('')
    + `<ul class="res-list res-all">${SITES.map(resLink).join('')}</ul>`;
}
