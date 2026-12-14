// Chapitre 4 — Tableaux et diagrammes (gestion de données).
// Niveau 1 : lire une valeur dans un tableau ou un diagramme en barres ; compléter un tableau à partir d'un diagramme.
// Niveau 2 : comparer deux valeurs (écart), additionner deux catégories, retrouver une valeur manquante grâce au total,
//            écart de températures sur un graphique en ligne.
// Niveau 3 : tableau à double entrée (case manquante grâce aux totaux), diagramme circulaire (le plus fréquent et
//            « combien de plus »), deux documents (tarifs × nombres de personnes), données inutiles dans les documents.
// Les valeurs des diagrammes tombent sur une graduation (niveaux 1-2) ou au milieu de deux graduations (niveau 3).
import { ri, pick, rm, n, prenom, shuffle, c2, s2 } from './outils.js';
import { fini } from './commun.js';

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];
const SPORTS = ['Football', 'Basket', 'Handball', 'Tennis de table', 'Badminton', 'Natation', 'Judo', 'Danse'];
const CTX = [ // diagrammes en barres / tableaux simples
  { k: 'livres', titre: 'Livres empruntés au club de lecture', axe: 'Nombre de livres', u: 'livres', cats: () => JOURS.filter((j) => j !== 'Mercredi'), pas: 10, R: [20, 150], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Combien de livres ont été empruntés ${c} ?`, ph: (c) => `${cap1(c)}, {} livres ont été empruntés.` },
  { k: 'sport', titre: 'Sport préféré des élèves de CM2', axe: 'Nombre d’élèves', u: 'élèves', cats: (r) => shuffle(r, SPORTS).slice(0, 5), pas: 5, R: [5, 40], de: (c) => `${/^(Natation|Danse)$/.test(c) ? 'la' : 'le'} ${c.toLowerCase()}`, q: (c) => `Combien d’élèves préfèrent ${c} ?`, ph: (c) => `{} élèves préfèrent ${c}.` },
  { k: 'gateaux', titre: 'Portions vendues à la kermesse', axe: 'Nombre de portions', u: 'portions', cats: () => ['Crêpes', 'Gaufres', 'Cookies', 'Muffins', 'Tartes'], pas: 10, R: [10, 120], de: (c) => `les ${c.toLowerCase()}`, q: (c) => `Combien de portions de ${c.replace(/^les /, '')} ont été vendues ?`, ph: (c) => `{} portions de ${c.replace(/^les /, '')} ont été vendues.` },
  { k: 'piscine', titre: 'Entrées à la piscine pendant une semaine', axe: 'Nombre d’entrées', u: 'entrées', cats: () => ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'], pas: 50, R: [50, 450], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Combien d’entrées y a-t-il eu ${c} ?`, ph: (c) => `${cap1(c)}, il y a eu {} entrées.` },
];
CTX.push(
  { k: 'nichoirs', titre: 'Nichoirs fabriqués par les classes', axe: 'Nombre de nichoirs', u: 'nichoirs', cats: () => ['CP', 'CE1', 'CE2', 'CM1', 'CM2'], pas: 2, R: [2, 20], de: (c) => `la classe de ${c}`, q: (c) => `Combien de nichoirs a fabriqués ${c} ?`, ph: (c) => `${cap1(c)} a fabriqué {} nichoirs.` },
  { k: 'oiseaux', titre: 'Oiseaux observés dans la cour', axe: 'Nombre d’oiseaux', u: 'oiseaux', cats: (r) => shuffle(r, ['Moineaux', 'Merles', 'Pigeons', 'Mésanges', 'Rouges-gorges', 'Pies']).slice(0, 5), pas: 5, R: [5, 45], de: (c) => `les ${c.toLowerCase()}`, q: (c) => `Combien de ${c.replace(/^les /, '')} ont été observés ?`, ph: (c) => `Pour ${c}, {} ont été observés.` },
  { k: 'fruits', titre: 'Fruit préféré des élèves de l’école', axe: 'Nombre d’élèves', u: 'élèves', cats: (r) => shuffle(r, ['Pomme', 'Banane', 'Fraise', 'Kiwi', 'Orange', 'Cerise', 'Mangue']).slice(0, 5), pas: 10, R: [10, 90], de: (c) => ({ Pomme: 'la pomme', Banane: 'la banane', Fraise: 'la fraise', Kiwi: 'le kiwi', Orange: 'l’orange', Cerise: 'la cerise', Mangue: 'la mangue' })[c], q: (c) => `Combien d’élèves préfèrent ${c} ?`, ph: (c) => `{} élèves préfèrent ${c}.` },
  { k: 'cantine', titre: 'Repas servis à la cantine', axe: 'Nombre de repas', u: 'repas', cats: () => ['Lundi', 'Mardi', 'Jeudi', 'Vendredi'], pas: 20, R: [100, 300], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Combien de repas ont été servis ${c} ?`, ph: (c) => `${cap1(c)}, {} repas ont été servis.` },
  { k: 'bouchons', titre: 'Bouchons collectés pour une association', axe: 'Nombre de bouchons', u: 'bouchons', cats: () => ['CE2', 'CM1 A', 'CM1 B', 'CM2 A', 'CM2 B'], pas: 100, R: [200, 1200], de: (c) => `la classe de ${c}`, q: (c) => `Combien de bouchons a collectés ${c} ?`, ph: (c) => `${cap1(c)} a collecté {} bouchons.` },
  { k: 'visiteurs', titre: 'Visiteurs du musée pendant une semaine', axe: 'Nombre de visiteurs', u: 'visiteurs', cats: () => ['Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], pas: 100, R: [200, 1500], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Combien de visiteurs sont venus ${c} ?`, ph: (c) => `${cap1(c)}, {} visiteurs sont venus.` },
  { k: 'transport', titre: 'Moyen de transport pour venir à l’école', axe: 'Nombre d’élèves', u: 'élèves', cats: () => ['À pied', 'En voiture', 'En bus', 'À vélo', 'En trottinette'], pas: 10, R: [10, 120], de: (c) => `« ${c.toLowerCase()} »`, q: (c) => `Combien d’élèves viennent ${c.replace(/[«»]\s?|\s?»/g, '').trim()} ?`, ph: (c) => `{} élèves viennent ${c.replace(/[«»]\s?|\s?»/g, '').trim()}.` },
  { k: 'randonnee', titre: 'Distances parcourues pendant la randonnée', axe: 'Distance (km)', u: 'km', cats: () => ['Jour 1', 'Jour 2', 'Jour 3', 'Jour 4', 'Jour 5'], pas: 2, R: [6, 24], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Quelle distance a été parcourue ${c} ?`, ph: (c) => `${cap1(c)}, {} ont été parcourus.` },
  { k: 'pommes', titre: 'Pommes récoltées au verger de l’école', axe: 'Masse (kg)', u: 'kg', cats: () => ['Septembre', 'Octobre', 'Novembre'], pas: 5, R: [10, 80], de: (c) => `le mois de ${c.toLowerCase()}`, q: (c) => `Quelle masse de pommes a été récoltée pendant ${c} ?`, ph: (c) => `Pendant ${c}, {} de pommes ont été récoltés.` },
  { k: 'ventes', titre: 'Gâteaux vendus pour la coopérative', axe: 'Nombre de gâteaux', u: 'gâteaux', cats: () => ['Lundi', 'Mardi', 'Jeudi', 'Vendredi'], pas: 5, R: [15, 70], de: (c) => `le ${c.toLowerCase()}`, q: (c) => `Combien de gâteaux ont été vendus ${c} ?`, ph: (c) => `${cap1(c)}, {} gâteaux ont été vendus.` },
);
const DOUBLE = [
  { titre: 'Collecte alimentaire : boîtes de conserve rapportées', L: ['CE2', 'CM1', 'CM2'], lt: 'Classe', C: ['Légumes', 'Fruits', 'Poisson'], R: [12, 90], u: 'conserves', q: (l, c) => `Combien de conserves de ${c.toLowerCase()} la classe de ${l} a-t-elle rapportées ?`, ph: (l, c) => `La classe de ${l} a rapporté {} conserves de ${c.toLowerCase()}.`, intro: 'Pendant une collecte alimentaire, plusieurs classes ont rapporté des conserves.' },
  { titre: 'Élèves inscrits aux ateliers du midi', L: ['Filles', 'Garçons'], lt: '', C: ['Échecs', 'Chorale', 'Jardinage', 'Théâtre'], R: [6, 28], u: 'élèves', q: (l, c) => `Combien de ${l.toLowerCase()} sont inscrits à l’atelier ${c.toLowerCase()} ?`, ph: (l, c) => `Chez les ${l.toLowerCase()}, {} sont inscrits à l’atelier ${c.toLowerCase()}.`, intro: 'Le tableau présente les inscriptions aux ateliers du midi.' },
  { titre: 'Livres prêtés par la bibliothèque', L: ['Janvier', 'Février', 'Mars'], lt: 'Mois', C: ['Albums', 'Romans', 'BD', 'Documentaires'], R: [20, 140], u: 'livres', q: (l, c) => `Combien de ${c === 'BD' ? 'BD' : c.toLowerCase()} ont été prêtés en ${l.toLowerCase()} ?`, ph: (l, c) => `En ${l.toLowerCase()}, {} de la catégorie « ${c === 'BD' ? 'BD' : c.toLowerCase()} » ont été prêtés.`, intro: 'La bibliothécaire a noté les prêts de livres.' },
  { titre: 'Médailles gagnées par l’école aux rencontres sportives', L: ['Course', 'Saut', 'Lancer'], lt: 'Épreuve', C: ['Or', 'Argent', 'Bronze'], R: [3, 25], u: 'médailles', q: (l, c) => `Combien de médailles d’${c === 'Or' ? 'or' : c === 'Argent' ? 'argent' : 'bronze'} ont été gagnées en ${l.toLowerCase()} ?`.replace('d’bronze', 'de bronze'), ph: (l, c) => `{} médailles ${c === 'Bronze' ? 'de bronze' : c === 'Or' ? 'd’or' : 'd’argent'} ont été gagnées en ${l.toLowerCase()}.`, intro: 'Le tableau présente les médailles gagnées aux rencontres sportives.' },
  { titre: 'Billets vendus pour le spectacle de fin d’année', L: ['Vendredi', 'Samedi'], lt: 'Jour', C: ['Adultes', 'Enfants', 'Gratuits'], R: [30, 180], u: 'billets', q: (l, c) => `Combien de billets « ${c.toLowerCase()} » ont été vendus le ${l.toLowerCase()} ?`, ph: (l, c) => `Le ${l.toLowerCase()}, {} billets « ${c.toLowerCase()} » ont été vendus.`, intro: 'L’association des parents a noté les billets vendus pour le spectacle.' },
];
const PIE = [
  { titre: 'Desserts servis à la cantine pendant une semaine', cats: ['Mousse au chocolat', 'Salade de fruits', 'Yaourt nature', 'Tarte aux pommes', 'Crème caramel'], colA: 'Dessert', colB: 'Nombre de fois', u: 'fois', intro: 'La cantine présente la répartition des desserts servis pendant une semaine.', q: (hi, lo) => `Combien de fois de plus le dessert le plus servi a-t-il été servi que « ${lo} » ?`, ph: (hi, lo) => `« ${hi} » a été servi {} fois de plus que « ${lo} ».` },
  { titre: 'Couleur préférée des élèves de l’école', cats: ['Bleu', 'Rouge', 'Vert', 'Jaune', 'Violet'], colA: 'Couleur', colB: 'Nombre d’élèves', u: 'élèves', intro: 'On a demandé aux élèves de l’école leur couleur préférée.', q: (hi, lo) => `Combien d’élèves de plus ont choisi la couleur la plus choisie que le « ${lo} » ?`, ph: (hi, lo) => `{} élèves de plus ont choisi le « ${hi} » que le « ${lo} ».` },
  { titre: 'Activités choisies pour la classe verte', cats: ['Escalade', 'Canoë', 'Équitation', 'Course d’orientation', 'Tir à l’arc'], colA: 'Activité', colB: 'Nombre d’élèves', u: 'élèves', intro: 'Chaque élève a choisi une activité pour la classe verte.', q: (hi, lo) => `Combien d’élèves de plus ont choisi l’activité la plus demandée que « ${lo} » ?`, ph: (hi, lo) => `{} élèves de plus ont choisi « ${hi} » que « ${lo} ».` },
  { titre: 'Animaux de compagnie des élèves', cats: ['Chat', 'Chien', 'Poisson', 'Lapin', 'Hamster'], colA: 'Animal', colB: 'Nombre d’animaux', u: 'animaux', intro: 'Les élèves ont recensé leurs animaux de compagnie.', q: (hi, lo) => `Combien y a-t-il d’animaux de plus pour l’animal le plus fréquent que pour « ${lo} » ?`, ph: (hi, lo) => `Il y a {} animaux de plus pour « ${hi} » que pour « ${lo} ».` },
];
const TARIFS = [
  { lieu: 'zoo', titre: 'Tarifs d’entrée au zoo', E: [450, 950], A: [200, 600] },
  { lieu: 'musée', titre: 'Tarifs du musée des sciences', E: [300, 650], A: [300, 700] },
  { lieu: 'parc d’accrobranche', titre: 'Tarifs du parc d’accrobranche', E: [1200, 1800], A: [300, 800] },
  { lieu: 'cinéma', titre: 'Tarifs du cinéma', E: [400, 650], A: [200, 500] },
  { lieu: 'château', titre: 'Tarifs de la visite du château', E: [500, 850], A: [300, 700] },
];
const LIEUX_T = [['Températures relevées dans la cour à midi', 'La directrice relève chaque jour la température de la cour à midi.', 12, 28, 10, 30], ['Températures relevées à la station de ski', 'Pendant la classe de neige, les élèves relèvent la température chaque jour à midi.', 0, 12, 0, 14], ['Températures relevées au bord de la mer', 'Pendant leurs vacances, les élèves relèvent la température chaque jour à midi.', 20, 34, 18, 36]];
const cap1 = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const de = (u) => (/^[aeiouhéèêà]/i.test(u) ? `d’${u}` : `de ${u}`);

export function gen4(r, niveau, seed) {
  const N = niveau;
  const finir = (P) => fini({ etapes: P.calculs.length ? ['utiles', 'calcul', 'phrase'] : ['utiles', 'phrase'], ...P }, { niveau, ch: 4, seed });
  const kind = N === 1 ? pick(r, ['lireBar', 'lireTab', 'completer']) : N === 2 ? pick(r, ['ecart', 'somme', 'manque', 'temp']) : pick(r, ['double', 'pie', 'tarifs', 'ecart3']);
  const gd = (infos, rep, u) => ({ t: 'gd', doc: 'Le document', infos, valeur: { txt: '?', unknown: true } });
  const serie = (C, half = false) => {
    const cats = C.cats(r);
    const vals = []; for (const _ of cats) { let v; do v = rm(r, C.R[0], C.R[1], C.pas) + (half ? C.pas / 2 : 0); while (vals.includes(v)); vals.push(v); }
    return cats.map((label, k) => ({ label, v: vals[k] }));
  };
  const maxOf = (vals, pas) => Math.ceil((Math.max(...vals) + pas / 2) / pas) * pas;
  const choixInfos = (cats, utiles, u, extra = []) => shuffle(r, [...cats.map((c) => ({ txt: `${c.label} : ${n(c.v)} ${u}`, utile: utiles.includes(c.label) })), ...extra]);

  if (kind === 'lireBar' || kind === 'lireTab') {
    const C = pick(r, CTX), cats = serie(C), t = pick(r, cats);
    const doc = kind === 'lireBar' ? { type: 'bar', titre: C.titre, axe: C.axe, cats, pas: C.pas, max: maxOf(cats.map((c) => c.v), C.pas) } : { type: 'table', titre: C.titre, entetes: ['', ...cats.map((c) => c.label)], lignes: [[cap1(C.u), ...cats.map((c) => c.v)]] };
    return finir({ type: `gd-${kind}`, docs: [doc], enonce: `Observe le ${kind === 'lireBar' ? 'diagramme' : 'tableau'}. __${C.q(C.de(t.label))}__`, schema: gd([`${t.label} : ? ${C.u}`]),
      calculs: [], lecture: true, phrase: C.ph(C.de(t.label)), rep: String(t.v), u: C.u,
      indice: kind === 'lireBar' ? 'Je repère la bonne barre, puis je lis sa hauteur sur l’axe, avec les graduations.' : 'Je repère la bonne colonne dans le tableau.',
      dire: [['J’observe le document : je lis le titre, les ' + (kind === 'lireBar' ? 'axes' : 'colonnes') + '.'], [], [kind === 'lireBar' ? `Je lis la hauteur de la barre « ${t.label} » avec les graduations (de ${C.pas} en ${C.pas}).` : `Je lis la case de la colonne « ${t.label} ».`, 'Je n’ai pas besoin de calculer.'], []],
      infosChoix: choixInfos(cats, [t.label], C.u), donnees: [] });
  }
  if (kind === 'completer') {
    const C = pick(r, CTX), cats = serie(C);
    const doc = { type: 'bar', titre: C.titre, axe: C.axe, cats, pas: C.pas, max: maxOf(cats.map((c) => c.v), C.pas) };
    const tot = cats.reduce((a, c) => a + c.v, 0);
    return finir({ type: 'gd-completer', docs: [doc], enonce: `Complète le tableau en utilisant le diagramme. __Vérifie que le total est juste.__`,
      tableau: { titre: C.titre, cases: cats.map((c) => ({ nom: c.label, rep: String(c.v) })), total: tot }, etapes: ['tableau'],
      schema: gd(cats.map((c) => `${c.label} : ?`)), calculs: [], lecture: true, phrase: `Le total est de {} ${C.u}.`, rep: String(tot), u: C.u,
      indice: `Les graduations vont de ${C.pas} en ${C.pas}. Pour chaque barre, je lis sa hauteur.`,
      dire: [['J’observe le diagramme : le titre, l’axe et les graduations.'], [], ['Je lis la hauteur de chaque barre et je l’écris dans le tableau.', `Je vérifie : ${cats.map((c) => c.v).join(' + ')} = ${n(tot)}.`], []], donnees: [] });
  }
  if (kind === 'ecart' || kind === 'somme' || kind === 'ecart3') {
    const C = pick(r, CTX), cats = serie(C, kind === 'ecart3' && C.pas % 2 === 0 && C.pas >= 10), [A, B] = shuffle(r, cats).slice(0, 2);
    const doc = { type: 'bar', titre: C.titre, axe: C.axe, cats, pas: C.pas, max: maxOf(cats.map((c) => c.v), C.pas) };
    const hi = A.v >= B.v ? A : B, lo = A.v >= B.v ? B : A;
    if (kind === 'somme') {
      return finir({ type: 'gd-somme', docs: [doc], enonce: `Observe le diagramme. __Combien y a-t-il ${de(C.u)} pour ${C.de(A.label)} et ${C.de(B.label)} ensemble ?__`, schema: gd([`${A.label} : ${A.v}`, `${B.label} : ${B.v}`]),
        calculs: [['add', String(A.v), String(B.v)]], phrase: `Pour ${C.de(A.label)} et ${C.de(B.label)}, il y a {} ${C.u} en tout.`, rep: String(A.v + B.v), u: C.u,
        indice: 'Je lis les deux barres utiles, puis j’additionne.', dire: [['Je cherche le total de deux catégories.'], [], ['Je lis les deux valeurs, puis je les additionne.', 'Les autres barres sont des informations inutiles ici.'], []],
        infosChoix: choixInfos(cats, [A.label, B.label], C.u), donnees: [] });
    }
    return finir({ type: `gd-${kind}`, docs: [doc], enonce: `Observe le diagramme. __Combien y a-t-il ${de(C.u)} de plus pour ${C.de(hi.label)} que pour ${C.de(lo.label)} ?__`, schema: gd([`${hi.label} : ${n(hi.v)}`, `${lo.label} : ${n(lo.v)}`]),
      calculs: [['sub', String(hi.v), String(lo.v)]], phrase: `Il y a {} ${C.u} de plus pour ${C.de(hi.label)} que pour ${C.de(lo.label)}.`, rep: String(hi.v - lo.v), u: C.u,
      indice: kind === 'ecart3' ? 'Attention : une barre peut s’arrêter entre deux graduations (au milieu).' : 'Je lis les deux barres utiles, puis je cherche l’écart.',
      dire: [['Je compare deux valeurs : je cherche l’écart.'], [], ['Je lis les deux valeurs, puis je soustrais la petite à la grande.', `Je vérifie : ${n(lo.v)} + ${n(hi.v - lo.v)} = ${n(hi.v)}.`], []],
      infosChoix: choixInfos(cats, [A.label, B.label], C.u), donnees: [] });
  }
  if (kind === 'manque') {
    const C = pick(r, CTX), cats = serie(C), t = pick(r, cats), tot = cats.reduce((a, c) => a + c.v, 0), autres = cats.filter((c) => c !== t);
    const doc = { type: 'table', titre: C.titre, entetes: ['', ...cats.map((c) => c.label), 'Total'], lignes: [[C.u.charAt(0).toUpperCase() + C.u.slice(1), ...cats.map((c) => (c === t ? '?' : c.v)), tot]], totaux: true };
    const s = autres.reduce((a, c) => a + c.v, 0);
    const calculs = [];
    let acc = autres[0].v; for (const c of autres.slice(1)) { calculs.push(['add', String(acc), String(c.v)]); acc += c.v; }
    calculs.push(['sub', String(tot), String(s)]);
    return finir({ type: 'gd-manque', docs: [doc], enonce: `Observe le tableau. __${C.q(C.de(t.label))}__`, schema: gd([`Total : ${n(tot)}`, `Autres : ${autres.map((c) => c.v).join(' + ')}`]),
      calculs, phrase: C.ph(C.de(t.label)), rep: String(t.v), u: C.u,
      indice: 'La valeur manque dans le tableau : je me sers du total.', dire: [['La valeur cherchée n’est pas écrite : j’utilise le total (partie-tout).'], [], ['J’additionne les valeurs connues, puis je soustrais cette somme au total.', `Je vérifie : ${cats.map((c) => c.v).join(' + ')} = ${n(tot)}.`], []],
      infosChoix: shuffle(r, [...autres.map((c) => ({ txt: `${c.label} : ${n(c.v)}`, utile: true })), { txt: `Total : ${n(tot)}`, utile: true }, { txt: `Titre : ${C.titre}`, utile: false }]), donnees: [] });
  }
  if (kind === 'temp') {
    const LT = pick(r, LIEUX_T), lo0 = LT[2], hi0 = LT[3];
    const jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'], pts = jours.map((label) => ({ label, v: lo0 + 2 * ri(r, 0, (hi0 - lo0) / 2) }));
    const [A, B] = shuffle(r, pts.slice(0, 5)).slice(0, 2);
    if (A.v === B.v) B.v = A.v >= hi0 - 2 ? A.v - 4 : A.v + 4;
    const hi = A.v > B.v ? A : B, lo = A.v > B.v ? B : A;
    const doc = { type: 'line', titre: LT[0], axe: 'Température (°C)', points: pts, min: LT[4], max: LT[5], pas: 2 };
    return finir({ type: 'gd-temp', docs: [doc], enonce: `${LT[1]} __Quel est l’écart entre la température du ${A.label.toLowerCase()} et celle du ${B.label.toLowerCase()} ?__`, schema: gd([`${hi.label} : ${hi.v} °C`, `${lo.label} : ${lo.v} °C`]),
      calculs: [['sub', String(hi.v), String(lo.v)]], phrase: 'L’écart de température est de {} °C.', rep: String(hi.v - lo.v), u: '°C',
      indice: LT[4] === 0 ? 'Attention : les graduations vont de 2 en 2.' : 'Attention : le graphique ne commence pas à 0, et les graduations vont de 2 en 2.', dire: [['Je compare deux températures : je cherche l’écart.'], [], ['Je lis les deux points sur le graphique, puis je soustrais.', `Je vérifie : ${lo.v} + ${hi.v - lo.v} = ${hi.v}.`], []],
      infosChoix: shuffle(r, pts.map((p) => ({ txt: `${p.label} : ${p.v} °C`, utile: p === A || p === B }))), donnees: [] });
  }
  if (kind === 'double') {
    const D = pick(r, DOUBLE), classes = D.L, types = D.C, nl = classes.length, nc = types.length;
    const M = classes.map(() => types.map(() => ri(r, D.R[0], D.R[1])));
    const i = ri(r, 0, nl - 1), j = ri(r, 0, nc - 1), rowT = M.map((l) => l.reduce((a, b) => a + b, 0)), colT = types.map((_, jj) => M.reduce((a, l) => a + l[jj], 0)), tot = rowT.reduce((a, b) => a + b, 0);
    const lignes = [...classes.map((c, ii) => [c, ...M[ii].map((v, jj) => (ii === i && jj === j ? '?' : v)), rowT[ii]]), ['Total', ...colT, tot]];
    const doc = { type: 'table', titre: D.titre, entetes: [D.lt, ...types, 'Total'], lignes, totaux: true };
    const oth = types.map((_, x) => x).filter((x) => x !== j), autres = oth.map((x) => M[i][x]);
    const calculs = []; let acc = autres[0]; for (const v of autres.slice(1)) { calculs.push(['add', String(acc), String(v)]); acc += v; }
    calculs.push(['sub', String(rowT[i]), String(acc)]);
    return finir({ type: 'gd-double', docs: [doc], enonce: `${D.intro} __${D.q(classes[i], types[j])}__`,
      schema: gd([`Total ${classes[i]} : ${rowT[i]}`, ...oth.map((x, k) => `${types[x]} : ${autres[k]}`)]),
      calculs, phrase: D.ph(classes[i], types[j]), rep: String(M[i][j]), u: D.u,
      indice: `Je regarde la ligne « ${classes[i]} » : je connais son total et les autres cases.`, dire: [['La case cherchée est vide : j’utilise le total de la ligne.'], [], [`Dans la ligne « ${classes[i]} » : j’additionne les cases connues, puis je soustrais au total de la ligne.`, `Je vérifie avec la colonne « ${types[j]} » : ${M.map((l) => l[j]).join(' + ')} = ${colT[j]}.`], []],
      infosChoix: shuffle(r, [{ txt: `Total ${classes[i]} : ${rowT[i]}`, utile: true }, ...autres.map((v, k) => ({ txt: `${classes[i]}, ${types[oth[k]]} : ${v}`, utile: true })), { txt: `Total général : ${tot}`, utile: false }, { txt: `${classes[(i + 1) % nl]}, ${types[j]} : ${M[(i + 1) % nl][j]}`, utile: false }]), donnees: [] });
  }
  if (kind === 'pie') {
    const PI = pick(r, PIE), des = shuffle(r, PI.cats).slice(0, 4);
    const vals = []; while (vals.length < 4) { const v = rm(r, 14, 98, 7); if (!vals.includes(v)) vals.push(v); }
    const parts = des.map((label, k) => ({ label, v: vals[k] })), tot = vals.reduce((a, b) => a + b, 0);
    const hi = parts.reduce((a, b) => (b.v > a.v ? b : a)), lo = pick(r, parts.filter((p) => p !== hi));
    const doc = { type: 'pie', titre: PI.titre, parts, total: tot, colA: PI.colA, colB: PI.colB };
    const L = (x) => x.toLowerCase();
    return finir({ type: 'gd-pie', docs: [doc], enonce: `${PI.intro} __${PI.q(hi.label, L(lo.label))}__`, schema: gd([`Le plus fréquent : ${hi.label} (${hi.v})`, `${lo.label} : ${lo.v}`]),
      calculs: [['sub', String(hi.v), String(lo.v)]], phrase: PI.ph(hi.label, L(lo.label)), rep: String(hi.v - lo.v), u: PI.u,
      indice: 'Je cherche d’abord le plus grand secteur (la plus grande valeur), puis l’écart.', dire: [['Je trouve d’abord la plus grande valeur, puis je compare.'], [], [`La plus grande : ${hi.label} (${hi.v}). Écart : ${hi.v} − ${lo.v}.`, `Je vérifie : ${lo.v} + ${hi.v - lo.v} = ${hi.v}.`], []],
      infosChoix: shuffle(r, [...parts.map((p) => ({ txt: `${p.label} : ${p.v}`, utile: p === hi || p === lo })), { txt: `Total : ${tot}`, utile: false }]), donnees: [] });
  }
  // tarifs : deux documents (tarifs + groupe) → prix total (avec centimes)
  const TF = pick(r, TARIFS), pe = rm(r, TF.E[0], TF.E[1], 10), pa = pe + rm(r, TF.A[0], TF.A[1], 10), ne = ri(r, 18, 29), na = ri(r, 2, 5);
  const docs = [{ type: 'table', titre: TF.titre, entetes: ['Catégorie', 'Prix d’entrée'], lignes: [['Enfant (3 à 12 ans)', `${c2(pe, true)} €`], ['Adulte (18 ans et +)', `${c2(pa, true)} €`], ['Enfant de moins de 3 ans', 'gratuit']] },
    { type: 'table', titre: 'Informations sur le groupe', entetes: ['Groupe', 'Nombre'], lignes: [['Élèves (10 et 11 ans)', ne], ['Adultes accompagnateurs', na], ['Car', 1]] }];
  const te = pe * ne, ta = pa * na;
  return finir({ type: 'gd-tarifs', docs, enonce: `Pour préparer une sortie au ${TF.lieu}, les élèves disposent de ces deux documents. __Combien la classe devra-t-elle payer pour les entrées ?__`, schema: gd([`Enfant : ${c2(pe, true)} € × ${ne}`, `Adulte : ${c2(pa, true)} € × ${na}`]),
    calculs: [['mul', s2(pe), String(ne)], ['mul', s2(pa), String(na)], ['add', s2(te), s2(ta)]], phrase: 'La classe devra payer {} pour les entrées.', rep: s2(te + ta), u: '€',
    indice: 'Je calcule le prix pour les enfants, puis pour les adultes, puis j’additionne.', dire: [['J’utilise les deux documents : les tarifs et la composition du groupe.'], [], ['Je calcule le prix des entrées des enfants, puis celui des adultes, puis j’additionne.', 'Le tarif « moins de 3 ans » et le car ne servent pas ici.'], []],
    infosChoix: shuffle(r, [{ txt: `Enfant : ${c2(pe, true)} €`, utile: true }, { txt: `Adulte : ${c2(pa, true)} €`, utile: true }, { txt: `Élèves : ${ne}`, utile: true }, { txt: `Adultes : ${na}`, utile: true }, { txt: 'Moins de 3 ans : gratuit', utile: false }, { txt: 'Car : 1', utile: false }]), donnees: [] });
}
