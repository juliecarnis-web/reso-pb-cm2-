// Chapitre 2 — Problèmes de partage avec ou sans reste (division : partage ou groupement).
// Contextes tirés des banques de la classe (DV, DN, Pro / DN) et de la vie de l'école.
// Niveau 1 : partage exact — on cherche la valeur d'une part OU le nombre de parts ; diviseur 2 à 9 (groupes jusqu'à 50).
// Niveau 2 : avec reste — groupes complets, ce qui reste, combien faut-il (on ajoute 1), valeur d'une part et reste.
// Niveau 3 : deux étapes — deux arrivages puis groupement ; on en garde une partie puis groupement ; achat avec monnaie
//            rendue ; cartons puis partage ; services de cantine ; classes de 22 à 28 élèves ; cars de 48 à 60 places.
import { placeInutile, ri, pick, rm, n, prenom, cap, T, de } from './outils.js';
import { vt, fini } from './commun.js';

// Partage : on connaît le total {T} et le nombre de parts {k} ; on cherche la valeur d'une part.
const PART = [
  { u: '€', p: [20, 900], k: [2, 9], s: '[[{k} amis]] ont joué ensemble à une tombola et ont gagné [[{T} €]]. Ils se partagent le gain équitablement.', q: 'Quelle somme revient à chacun ?', ph: 'Chacun reçoit {}.' },
  { u: 'marches', p: [12, 20], k: [2, 9], s: 'Pour monter [[{k} étages]], {qui} compte [[{T} marches]]. Chaque étage a le même nombre de marches.', q: 'Combien y a-t-il de marches par étage ?', ph: 'Il y a {} marches par étage.' },
  { u: 'crayons', p: [3, 12], k: [4, 9], s: 'La maîtresse partage [[{T} crayons]] entre les [[{k} tables]] de la classe.', q: 'Combien de crayons y aura-t-il sur chaque table ?', ph: 'Il y aura {} crayons sur chaque table.' },
  { u: 'pages', p: [8, 40], k: [3, 9], s: '{qui} lit un livre de [[{T} pages]] en [[{k} jours]]. {Il} lit le même nombre de pages chaque jour.', q: 'Combien de pages lit-{il} chaque jour ?', ph: '{qui} lit {} pages chaque jour.' },
  { u: 'fleurs', p: [5, 15], k: [3, 8], s: '{qui} a cueilli [[{T} fleurs]] qu’{il} répartit dans [[{k} vases]]. Tous les vases contiennent le même nombre de fleurs.', q: 'Combien y a-t-il de fleurs dans chaque vase ?', ph: 'Il y a {} fleurs dans chaque vase.' },
  { u: 'parts', p: [4, 8], k: [2, 5], s: 'Il y a [[{k} gâteaux]] identiques à partager entre [[{T} personnes]]. Chaque personne reçoit une part.', q: 'En combien de parts faut-il couper chaque gâteau ?', ph: 'Il faut couper chaque gâteau en {} parts.' },
  { u: 'cartes', p: [5, 12], k: [2, 6], s: 'On distribue [[{T} cartes]] équitablement entre [[{k} joueurs]].', q: 'Combien de cartes reçoit chaque joueur ?', ph: 'Chaque joueur reçoit {} cartes.' },
  { u: 'billes', p: [6, 30], k: [2, 8], s: '{qui} répartit ses [[{T} billes]] dans [[{k} sacs]] contenant le même nombre de billes.', q: 'Combien de billes y a-t-il dans chaque sac ?', ph: 'Il y a {} billes dans chaque sac.' },
  { u: 'livres', p: [15, 40], k: [3, 9], s: 'La bibliothécaire range [[{T} livres]] sur [[{k} étagères]], le même nombre sur chaque étagère.', q: 'Combien de livres y a-t-il sur chaque étagère ?', ph: 'Il y a {} livres sur chaque étagère.' },
  { u: 'chaises', p: [8, 20], k: [3, 9], s: 'Pour le spectacle, on installe [[{T} chaises]] en [[{k} rangées]] identiques.', q: 'Combien de chaises y a-t-il dans chaque rangée ?', ph: 'Il y a {} chaises dans chaque rangée.' },
  { u: 'km', p: [8, 25], k: [3, 7], s: 'Pendant la classe de découverte, les élèves font une randonnée de [[{T} km]] en [[{k} jours]]. Ils marchent la même distance chaque jour.', q: 'Quelle distance parcourent-ils chaque jour ?', ph: 'Ils parcourent {} chaque jour.' },
  { u: '€', p: [70, 120], k: [3, 9], s: 'Une conductrice de camion a gagné [[{T} €]] en [[{k} jours]]. Elle gagne la même somme chaque jour.', q: 'Combien gagne-t-elle par jour ?', ph: 'Elle gagne {} par jour.' },
  { u: 'photos', p: [4, 12], k: [3, 9], s: '{qui} colle [[{T} photos]] sur [[{k} pages]] de son album, le même nombre sur chaque page.', q: 'Combien de photos colle-t-{il} sur chaque page ?', ph: '{qui} colle {} photos sur chaque page.' },
  { u: 'élèves', p: [4, 8], k: [3, 7], s: 'Les [[{T} élèves]] de la classe forment [[{k} groupes]] de même taille pour l’atelier sciences.', q: 'Combien y a-t-il d’élèves dans chaque groupe ?', ph: 'Il y a {} élèves dans chaque groupe.' },
  { u: '€', p: [8, 25], k: [3, 9], s: 'Le maître paie [[{T} €]] pour [[{k} dictionnaires]] identiques.', q: 'Combien coûte un dictionnaire ?', ph: 'Un dictionnaire coûte {}.' },
  { u: 'g', p: [100, 300], k: [3, 9], m: 10, s: 'Un sac de [[{T} g]] de croquettes nourrit le chat de {qui} pendant [[{k} jours]]. Le chat mange la même quantité chaque jour.', q: 'Quelle masse de croquettes le chat mange-t-il par jour ?', ph: 'Le chat mange {} de croquettes par jour.' },
  { u: 'tickets', p: [6, 20], k: [3, 9], s: 'Les [[{T} tickets]] de la tombola sont partagés entre [[{k} élèves]] qui vont les vendre.', q: 'Combien de tickets chaque élève doit-il vendre ?', ph: 'Chaque élève doit vendre {} tickets.' },
  { u: 'g', p: [100, 250], k: [3, 8], m: 25, s: 'Léna répartit [[{T} g]] de noix dans [[{k} sachets]] identiques.', q: 'Quelle est la masse d’un sachet ?', ph: 'Un sachet pèse {}.' },
  { u: 'l', p: [5, 20], k: [3, 9], s: 'Le fermier verse [[{T} litres]] de lait dans [[{k} bidons]] identiques, remplis de la même façon.', q: 'Combien de litres y a-t-il dans chaque bidon ?', ph: 'Il y a {} dans chaque bidon.' },
  { u: 'élèves', p: [12, 30], k: [3, 9], s: 'Les [[{T} élèves]] de l’école sont répartis équitablement dans [[{k} classes]].', q: 'Combien y a-t-il d’élèves par classe ?', ph: 'Il y a {} élèves par classe.' },
];
// Groupement : on connaît le total {T} et la valeur d'une part {g} ; on cherche le nombre de parts (groupes).
// G : nom des groupes ; I : nom des objets ; v : verbe ; cp : « complets / complètes » ; s : énoncé ; qF/pF : « combien en faut-il ? »
const GRP = [
  { G: 'boîtes', I: 'œufs', gs: [6, 12], nb: [3, 40], v: 'remplir', cp: 'pleines', s: 'On range [[{T} œufs]] dans des boîtes de [[{g} œufs]].', qF: 'Combien de boîtes faut-il pour ranger tous les œufs ?', pF: 'Il faut {} boîtes.' },
  { G: 'équipes', I: 'élèves', gs: [4, 5, 6], nb: [3, 12], v: 'former', cp: 'complètes', s: 'Pour le tournoi de l’école, [[{T} élèves]] forment des équipes de [[{g} joueurs]].', qF: 'Combien d’équipes faut-il pour que tous les élèves jouent, même si une équipe est incomplète ?', pF: 'Il faut {} équipes.' },
  { G: 'bonbonnes', I: 'litres', gs: [5, 8, 10], nb: [3, 20], v: 'remplir', cp: 'pleines', s: 'Un producteur veut transvaser [[{T} litres]] de jus de pomme dans des bonbonnes de [[{g} litres]].', qF: 'Combien de bonbonnes lui faut-il pour transvaser tout le jus ?', pF: 'Il lui faut {} bonbonnes.' },
  { G: 'sachets', I: 'bonbons', gs: [8, 10, 12, 16], nb: [3, 30], v: 'préparer', cp: 'complets', s: 'Pour la fête de l’école, {qui} prépare des sachets de [[{g} bonbons]]. {Il} a [[{T} bonbons]].', qF: 'Combien de sachets faut-il pour utiliser tous les bonbons ?', pF: 'Il faut {} sachets.' },
  { G: 'bouquets', I: 'roses', gs: [5, 6, 7, 9], nb: [3, 25], v: 'faire', cp: 'complets', s: 'La fleuriste a [[{T} roses]]. Elle fait des bouquets de [[{g} roses]].', qF: 'Combien de bouquets faut-il pour utiliser toutes les roses ?', pF: 'Il faut {} bouquets.' },
  { G: 'tables', I: 'élèves', gs: [6, 8, 10], nb: [4, 30], v: 'remplir', cp: 'complètes', s: 'À la cantine, [[{T} élèves]] mangent par tables de [[{g}]].', qF: 'Combien de tables faut-il installer pour que tous les élèves mangent ?', pF: 'Il faut installer {} tables.' },
  { G: 'bourses', I: 'pièces d’or', gs: [20, 25, 30, 50], nb: [3, 30], v: 'remplir', cp: 'pleines', s: 'La pirate Sabrina la Rouge range [[{T} pièces d’or]] dans des bourses de [[{g} pièces]].', qF: 'Combien de bourses lui faut-il pour ranger toutes les pièces ?', pF: 'Il lui faut {} bourses.' },
  { G: 'casiers', I: 'bouteilles', gs: [6, 12, 20], nb: [3, 30], v: 'remplir', cp: 'pleins', s: 'Un épicier range [[{T} bouteilles]] dans des casiers de [[{g} bouteilles]].', qF: 'Combien de casiers lui faut-il pour ranger toutes les bouteilles ?', pF: 'Il lui faut {} casiers.' },
  { G: 'paquets', I: 'stylos', gs: [10, 25, 50], nb: [3, 30], v: 'faire', cp: 'complets', s: 'La papeterie emballe [[{T} stylos]] par paquets de [[{g}]].', qF: 'Combien de paquets faut-il pour emballer tous les stylos ?', pF: 'Il faut {} paquets.' },
  { G: 'sacs', I: 'kilogrammes', gs: [5, 8, 10], nb: [10, 60], v: 'remplir', cp: 'pleins', s: 'Un agriculteur vend ses [[{T} kg]] de pommes de terre en sacs de [[{g} kg]].', qF: 'Combien de sacs lui faut-il pour vendre toutes ses pommes de terre ?', pF: 'Il lui faut {} sacs.' },
  { G: 'cagettes', I: 'poires', gs: [12, 15, 20], nb: [3, 30], v: 'remplir', cp: 'pleines', s: 'Un producteur prépare des cagettes de [[{g} poires]]. Il a cueilli [[{T} poires]].', qF: 'Combien de cagettes lui faut-il pour toutes les poires ?', pF: 'Il lui faut {} cagettes.' },
  { G: 'tours', I: 'mètres', gs: [200, 250, 400], nb: [3, 15], v: 'faire', cp: 'complets', s: '{qui} veut courir [[{T} m]] sur une piste de [[{g} m]].', qF: 'Combien de fois doit-{il} commencer un tour pour courir toute la distance ?', pF: '{qui} doit commencer {} tours.' },
  { G: 'rangées', I: 'chaises', gs: [8, 10, 12, 15], nb: [3, 20], v: 'faire', cp: 'complètes', s: 'Pour le spectacle, on installe [[{T} chaises]] en rangées de [[{g} chaises]].', qF: 'Combien de rangées faut-il pour installer toutes les chaises ?', pF: 'Il faut {} rangées.' },
  { G: 'pages', I: 'cartes', gs: [6, 9, 12], nb: [3, 30], v: 'remplir', cp: 'pleines', s: '{qui} range [[{T} cartes]] dans un album. Chaque page contient [[{g} cartes]].', qF: 'Combien de pages lui faut-il pour ranger toutes ses cartes ?', pF: 'Il lui faut {} pages.' },
  { G: 'barquettes', I: 'fraises', gs: [10, 12, 15], nb: [3, 25], v: 'remplir', cp: 'pleines', s: 'Le maraîcher met ses [[{T} fraises]] dans des barquettes de [[{g} fraises]].', qF: 'Combien de barquettes lui faut-il pour toutes les fraises ?', pF: 'Il lui faut {} barquettes.' },
  { G: 'cars', I: 'personnes', gs: [45, 50, 55], nb: [2, 6], v: 'remplir', cp: 'pleins', s: 'Pour une rencontre sportive, [[{T} personnes]] voyagent dans des cars de [[{g} places]].', qF: 'Combien de cars faut-il réserver ?', pF: 'Il faut réserver {} cars.' },
  { G: 'traversées', I: 'enfants', gs: [8, 10, 12], nb: [3, 15], v: 'faire', cp: 'complètes', s: 'Pour la sortie au lac, [[{T} enfants]] doivent traverser en bateau. Le bateau peut transporter [[{g} enfants]] à chaque traversée.', qF: 'Combien de traversées faut-il faire pour que tous les enfants passent ?', pF: 'Il faut faire {} traversées.' },
  { G: 'étagères', I: 'livres', gs: [20, 25, 30], nb: [3, 20], v: 'remplir', cp: 'pleines', s: 'La bibliothécaire range [[{T} livres]] sur des étagères de [[{g} livres]].', qF: 'Combien d’étagères faut-il pour ranger tous les livres ?', pF: 'Il faut {} étagères.' },
  { G: 'cadeaux', I: 'euros', gs: [15, 20, 25, 70], nb: [3, 12], v: 'acheter', cp: 'entiers', s: '{qui} a [[{T} €]] à dépenser. Chaque cadeau coûte [[{g} €]].', qF: 'Combien de cadeaux peut-{il} acheter ?', pF: '{qui} peut acheter {} cadeaux.', pasF: true },
  { G: 'semaines', I: 'jours', gs: [7], nb: [3, 30], v: 'compter', cp: 'complètes', s: 'Les vacances de {qui} durent [[{T} jours]]. Une semaine compte [[{g} jours]].', qF: 'Sur combien de semaines différentes les vacances s’étendent-elles au moins ?', pF: 'Au moins {} semaines.', pasF: true },
];
const ACHAT = [['mangas', 5, 12], ['livres', 6, 15], ['places de cinéma', 6, 10], ['maillots', 10, 25], ['cahiers', 2, 4], ['jeux de cartes', 4, 9], ['balles de tennis', 2, 5]];

export function gen2(r, niveau, seed) {
  const N = niveau, P1 = prenom(r);
  const withInu = N === 2 ? r() < 1 / 3 : N === 3 ? r() < 0.4 : false;
  const o = { qui: P1.p, il: P1.f ? 'elle' : 'il', Il: P1.f ? 'Elle' : 'Il', inu: withInu ? '§INU§ ' : '' };
  const finir = (P) => { const t = placeInutile(r, P, P1.p); return fini({ ...P, inutiles: [...(P.inutiles || []), ...t] }, { niveau, ch: 2, seed }); };
  const kind = N === 1 ? pick(r, ['part', 'grp']) : N === 2 ? pick(r, ['grpC', 'grpC', 'reste', 'faut', 'partR']) : pick(r, ['somme', 'somme', 'garde', 'garde', 'achat', 'cartons', 'cantine', 'classes', 'cars2']);
  const V = (x) => ({ ...o, ...x });
  const Q = (s, q) => `${s} ${o.inu}__${q}__`;

  if (kind === 'part' || kind === 'partR') {
    const C = pick(r, kind === 'partR' ? PART.filter((c) => !['€', 'g', 'km', 'l', 'parts', 'élèves'].includes(c.u)) : PART), m = C.m || 1;
    const k = ri(r, C.k[0], C.k[1]), p = rm(r, C.p[0], C.p[1], m), rr = kind === 'partR' ? ri(r, 1, k - 1) : 0, Tt = k * p + rr;
    const v = V({ k, T: Tt });
    return finir({ type: kind === 'partR' ? 'pa-partR' : 'pa-part', enonce: Q(T(C.s, v), T(C.q, v)),
      schema: { t: 'pa', total: { txt: vt(Tt, C.u) }, n: k, part: { txt: C.u === '€' ? '? €' : '?', unknown: true }, reste: rr ? { txt: String(rr) } : null },
      calculs: [['div', String(Tt), String(k)]], phrase: T(C.ph, v), rep: String(p), u: C.u,
      indice: `Je connais le total et le nombre de parts (${k}) : je cherche la valeur d’une part.${rr ? ' Il peut y avoir un reste.' : ''}`,
      dire: [[`Je connais le total (${vt(Tt, C.u)}) et le nombre de parts (${k}). Je cherche la valeur d’une part.`], [], ['Je partage le total en parts égales : je fais une division.', rr ? `${n(Tt)} = (${k} × ${n(p)}) + ${rr} : il reste ${rr}, qui ne peut pas être partagé.` : `Je vérifie : ${k} × ${n(p)} = ${n(Tt)}.`], rr ? [`Il reste ${rr}.`] : []],
      donnees: [vt(Tt, C.u), String(k)] });
  }
  if (kind === 'grp' || kind === 'grpC' || kind === 'reste' || kind === 'faut') {
    const C = pick(r, GRP.filter((c) => (kind === 'faut' ? !c.pasF : true))), g = pick(r, C.gs), nb = ri(r, C.nb[0], C.nb[1]);
    const rr = kind === 'grp' ? 0 : ri(r, 1, g - 1), Tt = g * nb + rr, v = V({ g, T: Tt });
    const gu = /^(litres|kilogrammes|mètres|euros)$/.test(C.I) ? { litres: 'l', kilogrammes: 'kg', mètres: 'm', euros: '€' }[C.I] : C.I;
    const base = { total: { txt: vt(Tt, gu) }, n: nb, nUnknown: true, groupe: true, part: { txt: vt(g, gu) } };
    if (kind === 'reste') {
      return finir({ type: 'pa-reste', enonce: Q(T(C.s, v), `Combien ${C.I === 'litres' || C.I === 'kilogrammes' || C.I === 'mètres' || C.I === 'euros' ? 'de ' + C.I : /^[aeiouéœ]/.test(C.I) ? 'd’' + C.I : 'de ' + C.I} restera-t-il quand on aura ${C.v === 'compter' ? 'compté' : C.v === 'acheter' ? 'acheté' : C.v === 'faire' ? 'fait' : C.v === 'former' ? 'formé' : C.v === 'préparer' ? 'préparé' : 'rempli'} tous les ${C.G} ${C.cp} ?`),
        schema: { t: 'pa', ...base, nUnknown: false, reste: { txt: '?', unknown: true } }, repReste: true,
        calculs: [['div', String(Tt), String(g)]], phrase: `Il restera {} ${C.I}.`, rep: String(rr), u: gu === C.I ? C.I : gu,
        indice: 'Je fais la division : la question porte sur le reste.',
        dire: [['Je connais le total et la valeur d’une part. Je cherche le reste.'], [], [`Je fais la division : ${n(Tt)} = (${g} × ${nb}) + ${rr}.`, `Le reste (${rr}) est inférieur à ${g} : c’est juste.`], []],
        donnees: [vt(Tt, gu), vt(g, gu)] });
    }
    const q = kind === 'grp' ? `Combien ${de(C.G)} peut-on ${C.v} ?` : kind === 'grpC' ? `Combien ${de(C.G)} ${C.cp} peut-on ${C.v} ?` : C.qF;
    const ph = kind === 'grp' ? `On peut ${C.v} {} ${C.G}.` : kind === 'grpC' ? `On peut ${C.v} {} ${C.G} ${C.cp}.` : C.pF;
    const rep = kind === 'faut' ? nb + 1 : nb;
    return finir({ type: kind === 'grp' ? 'pa-nombre' : kind === 'grpC' ? 'pa-nombreR' : 'pa-arrondi', enonce: Q(T(C.s, v), T(q, v)),
      schema: { t: 'pa', ...base, reste: rr ? { txt: String(rr) } : null },
      calculs: kind === 'faut' ? [['div', String(Tt), String(g)], ['add', String(nb), '1']] : [['div', String(Tt), String(g)]], conv: kind === 'faut' ? ['1'] : undefined,
      phrase: T(ph, v), rep: String(rep), u: C.G,
      indice: kind === 'faut' ? `Je fais la division. S’il reste des ${C.I}, il faut ${C.G === 'tours' ? 'un tour' : 'un groupe'} de plus !` : `Je cherche combien de fois ${g} dans ${n(Tt)}.${rr ? ' Attention au reste.' : ''}`,
      dire: [[`Je connais le total et la valeur d’une part (${vt(g, gu)}). Je cherche le nombre de parts.`], [], rr ? [`${n(Tt)} = (${g} × ${nb}) + ${rr}.`, kind === 'faut' ? `Il reste ${rr} : il faut en prévoir un de plus, donc ${nb} + 1 = ${nb + 1}.` : `Il reste ${rr} : ce n’est pas assez pour un groupe complet.`] : [`Je cherche combien de fois ${g} dans ${n(Tt)} : je fais une division.`, `Je vérifie : ${nb} × ${g} = ${n(Tt)}.`], []],
      donnees: [vt(Tt, gu), vt(g, gu)] });
  }

  // ───── Niveau 3 ─────
  if (kind === 'somme' || kind === 'garde') {
    const C = pick(r, GRP.filter((c) => ['boîtes', 'bonbonnes', 'sachets', 'bouquets', 'bourses', 'casiers', 'paquets', 'sacs', 'cagettes', 'rangées', 'pages', 'barquettes', 'étagères'].includes(c.G))), g = pick(r, C.gs), nb = ri(r, Math.max(4, C.nb[0]), C.nb[1] + 10), Tt = g * nb;
    const gu = /^(litres|kilogrammes)$/.test(C.I) ? { litres: 'l', kilogrammes: 'kg' }[C.I] : C.I;
    const R2 = { boîtes: 'On les range dans des boîtes de [[{g} œufs]].', bonbonnes: 'On les verse dans des bonbonnes de [[{g} litres]].', sachets: 'On les met dans des sachets de [[{g} bonbons]].', bouquets: 'On en fait des bouquets de [[{g} roses]].', bourses: 'On les range dans des bourses de [[{g} pièces]].', casiers: 'On les range dans des casiers de [[{g} bouteilles]].', paquets: 'On les emballe par paquets de [[{g}]].', sacs: 'On les vend en sacs de [[{g} kg]].', cagettes: 'On les met dans des cagettes de [[{g} poires]].', rangées: 'On les installe en rangées de [[{g} chaises]].', pages: 'On les range dans un album, [[{g} cartes]] par page.', barquettes: 'On les met dans des barquettes de [[{g} fraises]].', étagères: 'On les range sur des étagères de [[{g} livres]].' };
    const base = T(R2[C.G], V({ g }));
    let enonce, calculs, data;
    if (kind === 'somme') {
      const a = ri(r, Math.floor(Tt * 0.3), Math.floor(Tt * 0.7)), b = Tt - a;
      enonce = `Le matin, on a reçu [[${n(a)} ${C.I === 'kilogrammes' ? 'kg' : C.I === 'litres' ? 'litres' : C.I}]] et l’après-midi [[${n(b)} ${C.I === 'kilogrammes' ? 'kg' : C.I}]]. ${base}`;
      calculs = [['add', String(a), String(b)], ['div', String(Tt), String(g)]]; data = [vt(a, gu), vt(b, gu)];
    } else {
      const k = ri(r, Math.max(2, Math.floor(Tt * 0.05)), Math.floor(Tt * 0.3)), tot = Tt + k;
      enonce = `On a [[${n(tot)} ${C.I === 'kilogrammes' ? 'kg' : C.I}]]. On en garde [[${n(k)}]] pour la réserve. ${base}`;
      calculs = [['sub', String(tot), String(k)], ['div', String(Tt), String(g)]]; data = [vt(tot, gu), String(k)];
    }
    return finir({ type: `pa-${kind}`, enonce: Q(enonce, `Combien ${de(C.G)} peut-on ${C.v} ?`),
      schema: { t: 'pa', total: { txt: vt(Tt, gu) }, n: nb, nUnknown: true, groupe: true, part: { txt: vt(g, gu) } },
      calculs, phrase: `On peut ${C.v} {} ${C.G}.`, rep: String(nb), u: C.G,
      indice: kind === 'somme' ? 'Je calcule d’abord le total reçu dans la journée.' : 'Je calcule d’abord ce qui reste à ranger.',
      dire: [[kind === 'somme' ? 'Deux étapes : je calcule le total (partie-tout), puis le nombre de groupes (division).' : 'Deux étapes : je calcule ce qu’il reste à ranger, puis le nombre de groupes (division).'], [], [`Total à ranger : ${n(Tt)}. Puis ${n(Tt)} ÷ ${g} = ${nb}.`, `Je vérifie : ${nb} × ${g} = ${n(Tt)}.`], []],
      donnees: [...data, vt(g, gu), vt(Tt, gu)] });
  }
  if (kind === 'achat') {
    const [obj, pmin, pmax] = pick(r, ACHAT), k = ri(r, 3, 15), p = ri(r, pmin, pmax), tot = k * p, donne = Math.ceil((tot + 1) / 10) * 10 + pick(r, [0, 10, 20]), rendu = donne - tot;
    return finir({ type: 'pa-achat', enonce: Q(`${o.qui} a acheté [[${k} ${obj}]] au même prix. ${o.Il} a donné [[${donne} €]] au vendeur, qui lui a rendu [[${rendu} €]].`, `Combien coûte chaque ${obj.replace(/s( |$)/, '$1').replace('places de', 'place de').replace('jeux de', 'jeu de').replace('balles de', 'balle de')} ?`),
      schema: { t: 'pa', total: { txt: `${tot} €` }, n: k, part: { txt: '? €', unknown: true } },
      calculs: [['sub', String(donne), String(rendu)], ['div', String(tot), String(k)]], phrase: `Chacun coûte {}.`, rep: String(p), u: '€',
      indice: 'Je calcule d’abord le prix total (ce que le vendeur a gardé).',
      dire: [['Je cherche d’abord le prix total payé : la somme donnée moins la monnaie rendue. Puis je partage.'], [], ['Je calcule le prix total, puis je le partage en parts égales.', `Je vérifie : ${k} × ${p} = ${tot} et ${tot} + ${rendu} = ${donne}.`], []],
      donnees: [`${k}`, `${donne} €`, `${rendu} €`, `${tot} €`] });
  }
  if (kind === 'cartons') {
    const it = pick(r, [['crayons', [24, 36, 48, 50, 60]], ['gommes', [20, 24, 30]], ['cahiers', [25, 50]], ['feutres', [12, 24, 36]]]);
    const c = ri(r, 3, 9), par = pick(r, it[1]), tot = c * par, divs = [12, 15, 16, 18, 20, 24, 25, 27, 28, 30].filter((d) => tot % d === 0);
    if (!divs.length) return gen2(r, niveau, seed + 1);
    const k = pick(r, divs), p = tot / k;
    return finir({ type: 'pa-cartons', enonce: Q(`La directrice reçoit [[${c} cartons de ${par} ${it[0]}]]. Elle partage tout entre les [[${k} élèves]] de CM2.`, `Combien de ${it[0]} chaque élève reçoit-il ?`),
      schema: { t: 'pa', total: { txt: `${n(tot)} ${it[0]}` }, n: k, part: { txt: '?', unknown: true } },
      calculs: [['mul', String(par), String(c)], ['div', String(tot), String(k)]], phrase: `Chaque élève reçoit {} ${it[0]}.`, rep: String(p), u: it[0],
      indice: `Je calcule d’abord le nombre total de ${it[0]}.`,
      dire: [[`Je cherche d’abord le total de ${it[0]}, puis la part de chaque élève.`], [], [`Je calcule le total : ${c} × ${par} = ${n(tot)}. Puis je partage entre ${k} élèves.`, `Je vérifie : ${k} × ${p} = ${n(tot)}.`], []],
      donnees: [`${c} cartons`, `${par} ${it[0]}`, `${k}`, `${n(tot)} ${it[0]}`] });
  }
  if (kind === 'cantine') {
    const s = pick(r, [2, 3, 4]), t = pick(r, [6, 8, 10]), parS = t * ri(r, 12, 40), tot = s * parS, cuis = ri(r, 4, 9);
    return finir({ type: 'pa-cantine', enonce: `Au collège, [[${cuis} cuisiniers]] préparent les repas des [[${n(tot)} élèves]] qui déjeunent à la cantine. Les élèves se répartissent équitablement sur [[${s} services]] et mangent par [[${t}]] à chaque table. __Combien faut-il installer de tables dans cette cantine ?__`, inutiles: [`${cuis} cuisiniers`],
      schema: { t: 'pa', total: { txt: `${n(parS)} élèves` }, n: parS / t, nUnknown: true, groupe: true, part: { txt: `${t}` } },
      calculs: [['div', String(tot), String(s)], ['div', String(parS), String(t)]], phrase: 'Il faut installer {} tables.', rep: String(parS / t), u: 'tables',
      indice: 'Les tables servent à chaque service : je calcule d’abord le nombre d’élèves par service. Le nombre de cuisiniers est-il utile ?',
      dire: [[`Le nombre de cuisiniers (${cuis}) est une donnée inutile. Je calcule d’abord le nombre d’élèves par service.`], [], [`${n(tot)} ÷ ${s} = ${n(parS)} élèves par service ; puis ${n(parS)} ÷ ${t} = ${parS / t} tables.`, `Je vérifie : ${parS / t} × ${t} × ${s} = ${n(tot)}.`], []],
      donnees: [`${cuis}`, `${n(tot)}`, `${s}`, `${t}`, `${n(parS)} élèves`] });
  }
  if (kind === 'classes') {
    const g = ri(r, 22, 28), q = ri(r, 4, 9), rr = r() < 0.5 ? 0 : ri(r, 1, g - 1), Tt = g * q + rr;
    return finir({ type: 'pa-classes', enonce: Q(`Il y a [[${Tt} élèves]] de 6e au collège. Le principal veut faire des classes de [[${g} élèves]].`, 'Combien de classes complètes pourra-t-il faire ?'),
      schema: { t: 'pa', total: { txt: `${Tt} élèves` }, n: q, nUnknown: true, groupe: true, part: { txt: `${g}` }, reste: rr ? { txt: String(rr) } : null },
      calculs: [['div', String(Tt), String(g)]], phrase: 'Il pourra faire {} classes complètes.', rep: String(q), u: 'classes',
      indice: `Je cherche combien de fois ${g} dans ${Tt}.`,
      dire: [['Je connais le total et la valeur d’une part (une classe). Je cherche le nombre de classes.'], [], [`${Tt} = (${g} × ${q}) + ${rr}.`, rr ? `Il reste ${rr} élèves : pas assez pour une classe complète.` : 'Le reste est 0 : le partage est exact.'], []],
      donnees: [`${Tt}`, `${g}`] });
  }
  const g = pick(r, [48, 50, 52, 55, 60]), q = ri(r, 2, 6), rr = ri(r, 3, g - 5), ens = ri(r, 6, 14), el = g * q + rr - ens, Tt = el + ens;
  return finir({ type: 'pa-cars2', enonce: Q(`Pour une sortie, [[${ens} adultes]] emmènent [[${el} élèves]]. Ils voyagent dans des cars de [[${g} places]].`, 'Combien de cars faut-il réserver ?'),
    schema: { t: 'pa', total: { txt: `${Tt} personnes` }, n: q, nUnknown: true, groupe: true, part: { txt: `${g}` }, reste: { txt: String(rr) } },
    calculs: [['add', String(el), String(ens)], ['div', String(Tt), String(g)], ['add', String(q), '1']], phrase: 'Il faut réserver {} cars.', rep: String(q + 1), u: 'cars',
    indice: 'Je compte tous les passagers (adultes et élèves). S’il reste des personnes, il faut un car de plus.',
    dire: [['Je calcule d’abord le nombre total de passagers, puis le nombre de cars.'], [], [`${el} + ${ens} = ${Tt} passagers ; ${Tt} = (${g} × ${q}) + ${rr}.`, `Il reste ${rr} personnes : il faut un car de plus.`], []],
    donnees: [`${ens}`, `${el}`, `${g}`, `${Tt} personnes`], conv: ['1'] });
}
