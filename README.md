# Résolution de problèmes et gestion de données CM2

Application web d'entraînement à la résolution de problèmes (CM2), construite **sur le modèle exact de « Calcul posé CM2 »** (même architecture, mêmes écrans, même esthétique, même hub de révision, même espace enseignant protégé, mêmes BEX, même système de QCM, même sécurité), à partir de la progression, des mémos de leçon, des schémas, des diapositives, du manuel d'exercices et des banques de problèmes de la classe.

Couleur de la matière : **jaune moutarde #E8A317** (texte foncé sur les boutons jaunes pour le contraste ; texte jaune foncé #7A4F00 sur fond blanc).

Application 100 % statique, sans compte et sans envoi de données. Polices (Andika, Playwrite FR Moderne) dans `public/fonts/` : aucun appel à Google.

## Avancement

| Étape | Contenu | État |
|---|---|---|
| 1 | Squelette, accueil, hub, Apprendre des chapitres 0 à 2 | ✅ livrée (aperçu, zip) |
| 1 bis | Apprendre des chapitres 3 à 6 ; schéma obligatoire dans tous les chapitres | ✅ livrée (aperçu, zip) |
| 2 | Générateurs de problèmes (un fichier par chapitre, 3 niveaux) et S'entraîner | ✅ livrée (aperçu, zip) |
| 3 | Banques enrichies (entraînement à volonté) + En classe (TNI) | ✅ livrée (aperçu, zip) |
| 4 | Réviser + QCM (40 par chapitre, dont tâches de codage) + QCM au TNI | ✅ livrée (aperçu, zip) |
| 5 | Espace enseignant (70 exercices du manuel, chapitres 0 à 6) | ✅ livrée (aperçu, zip) |
| 6 | BEX recto verso (70 exercices, 140 pages) | ✅ livrée (aperçu, zip, PDF d'exemple) |
| 7 | Déploiement (GitHub `juliecarnis-web/reso-pb-cm2` + Vercel) | à venir |

## Ce qui marche maintenant (nouveau) — schéma obligatoire partout, Apprendre 3 à 6
**Le schéma fait partie de la résolution, dans tous les chapitres** (correction, TNI, BEX recto « Mon schéma », verso du cahier, S'entraîner, En classe, Apprendre) :
- **Gestion de données (ch. 4)** : schéma du document SCHEMA — DONNÉES (le document) → INFORMATIONS UTILES → VALEUR CHERCHÉE (hachurée). Dessiné en largeur dans les exercices du manuel et au TNI.
- **Probabilités (ch. 5)** : schéma du document SCHEMA — SITUATION (le sac, la roue ou les cartes, dessinés) → ÉVÉNEMENTS → probabilité de chacun (« 4 sur 9 ») → COMPARAISON ET ANALYSE (hachurée : le classement). Exercices 51 à 59 : un schéma par situation a, b, c, en bandes l'une sous l'autre.
- **Algèbre (ch. 6)** : **schéma proposé par Claude** (votre document SCHEMA n'en contient pas), d'après l'exemple guidé de la leçon 06 : LES LETTRES (a = 2 € : le prix d'un ticket…) → a. EXPRESSION → b. REMPLACEMENT → c. CALCUL DE x (hachuré). Il répond aux questions a, b, c du manuel.
- S'entraîner et En classe : les problèmes générés des chapitres 5 et 6 ont aussi leur schéma (correction, et affiché après l'étape « J'observe et je compte » ou « Je remplace les lettres ») ; ceux du chapitre 4 l'avaient déjà.

**Apprendre, chapitres 3 à 6** (les 7 leçons sont ouvertes), textes recopiés des mémos LECON_PB :
- **03** : vocabulaire, ce que je dois savoir (relation a × d = b × c), tableau de proportionnalité (variantes mesures, vitesse, échelle), méthode en 5 étapes, compétences ; exemples guidés : la voiture de la leçon (120 km en 2 h → 5 h) et Samantha (diapositive 30) ; À toi de jouer : 3 problèmes de la banque CM2 (riz, plants de fleurs, voiture en un quart d'heure).
- **04** : mon outil, démarche en 5 étapes, schéma de gestion de données ; exemples : le sondage des sports de la leçon et les livres du jeudi (diapositive 40) ; À toi de jouer, résolu pas à pas comme dans S'entraîner : compléter le tableau (leçon), puis 2 questions sur le même diagramme.
- **05** : vocabulaire (probable, équiprobable, possible, impossible, certain), repères, procédure Observer – Comparer – Justifier, schéma des probabilités ; exemples : les billes de la leçon et une roue ; À toi de jouer : l'exercice 50 de la leçon, une roue, un bocal à classer.
- **06** : vocabulaire (a, b, x, expressions), Choisir – Remplacer – Calculer, schéma algébrique ; exemples : les tickets de la leçon et une sortie à 3 lettres ; À toi de jouer : 3 problèmes (× ; − ; + puis −).

## Ce qui marche à l'étape 6 (fin) — espace enseignant et BEX, chapitres 3 à 6
Les 70 exercices du manuel sont dans l'espace enseignant (projection TNI, fiche, BEX), avec leur correction (À valider).
- **Chapitre 3** (30 à 39) : tableau de proportionnalité (flèches ÷ / ×), calculs posés, phrase réponse.
- **Chapitre 4** (40 à 49) : le document du manuel (image recadrée du PDF, chiffrée dans le coffre), sans schéma (consigne du manuel : « Code l'énoncé, puis résous ») ; correction : je comprends et je code / je prélève les informations utiles / je calcule et je vérifie / je réponds. Additions de plusieurs nombres posées en une fois.
- **Chapitre 5** (50 à 59) : les images du manuel avec « a. b. c. » au-dessus des situations ; correction : j'observe (je compte) / je compare / je justifie (« x chances sur n ») / je réponds.
- **Chapitre 6** (60 à 69) : les trois questions du manuel (choisir l'expression, substituer, résoudre) ; correction : l'expression et pourquoi, la substitution, le calcul (posé à partir de 64), la phrase réponse.
- **TNI** : un exercice avec document s'affiche énoncé + document à gauche, correction en une colonne à droite ; aucun défilement sur les 70 exercices (testé en 1920 × 1080).
- **BEX recto** : le document le plus grand possible sans dépasser 150 ppp (jamais flou), à droite (documents hauts) ou en haut (documents larges) ; texte ≥ 14 pt ; cadres « Mes calculs », « Ma phrase réponse » (ch. 4) ou « Mes réponses » (ch. 5 et 6) s'il reste de la place.
- **BEX verso** : ch. 3 = tableau + calculs posés + phrase ; ch. 4 = calculs posés + phrase (deux réponses pour 42, 46, 49) ; ch. 5 = une ligne par situation (comparaison, le plus et le moins probable) ; ch. 6 = « a. expression », « b. substitution », calculs posés, « c. x = … », phrase. Les 70 versos tiennent (zooms ×1 à ×3,5).

## Ce qui marche à l'étape 6 — BEX, chapitres 0 à 2
Espace enseignant → « Préparer le PDF » → **Banque d'exercices (BEX) : A4 paysage, correction au verso**. Imprimer en recto verso, retournement sur le bord court.
- **Recto** : un exercice par feuille, consigne et énoncé le plus gros possible (jamais sous 14 pt), cadres « Mon schéma », « Mes calculs », « Ma phrase réponse » dans la place qui reste (option).
- **Verso** = ce que l'élève écrit dans son cahier, en cursive Playwrite FR Moderne bleue sur Seyès dessiné en SVG : titre rouge souligné « Problèmes : {titre de la leçon} ({n°}) » (« Gestion de données : … » au chapitre 4), le schéma (légendes en cursive), les calculs posés un chiffre par carreau (même rendu que Calcul posé CM2), les calculs en ligne s'il y en a, la phrase réponse.
- **Zoom adaptatif** ×4 → ×1 : chaque verso au plus grand zoom qui tient ; jamais sous ×1 (taille réelle du cahier). Les 30 versos tiennent (zooms de ×1 à ×2,5). Si un verso ne tenait pas, un message le signale et propose un texte plus court.
- Écriture posée sur les lignes du Seyès (0,2 mm au-dessus) ; jamais de coupure dans un nombre ni entre un nombre et son unité.
- Champ `cahier` (prive/exercices.mjs) quand la correction écrite diffère : 09 (durées), 24 (12 560 = 125 × 100 + 60), 28 (975 ÷ 6,50 = 9 750 ÷ 65).

## Ce qui marche à l'étape 5 — espace enseignant, chapitres 0 à 2
Lien discret « 🔒 Espace enseignant » en bas de chaque page (`#prof`), mot de passe, « Rester connectée sur cet ordinateur », bouton « Verrouiller ».
- **Le manuel complet** (PDF) : ouvrir dans un nouvel onglet ou télécharger.
- **Les 30 exercices des chapitres 0 à 2** (00 à 29), recopiés du manuel, chacun avec sa correction complète : énoncé codé, schéma, calcul(s) posé(s), phrase réponse (même présentation que dans l'appli). Les chapitres 3 à 6 (exercices 30 à 69) arrivent ensuite.
- **Sélection** de chapitres différents : « 00, 13, 25 », plages « 20-25 », chapitre entier « ch1 », ou clic dans la liste ; numéros pas encore disponibles ou inconnus signalés ; ordre de la sélection ou des numéros.
- **Projection au TNI** : consigne + énoncé ; Espace = correction étape par étape (1 je comprends et je code — l'énoncé se code —, 2 je modélise, 3 je calcule, 4 je réponds), C = toute la correction / la masquer, ← → exercice, F plein écran, Échap. Aucun défilement en 1920 × 1080 (testé sur les 30 exercices, énoncé seul et correction complète), texte jamais sous 16 px, schémas ≥ 16 px. Sur un petit écran (1366 × 768), la zone de l'exercice défile plutôt que d'écrire trop petit.
- **PDF de la sélection** (impression du navigateur → « Enregistrer au format PDF ») : A4 portrait, logo, « Prénom / Date », à la suite sans couper un exercice ou un exercice par page, cadres « Mon schéma », « Mes calculs » et lignes de réponse en option, **jamais de correction**. Dans l'aperçu claude.ai, l'impression est bloquée : un message l'explique.
- La banque d'exercices (BEX, correction au verso) est l'étape 6.

**Retours sur l'étape 4 (appliqués)**
- En classe : le nom du chapitre n'apparaît plus sur les cartes des problèmes (seulement « Problème A · niveau 1 ») ; il reste dans les réglages de l'enseignante et dans le récapitulatif. De même dans S'entraîner (« Problème · niveau 2 ») et dans les QCM de codage (« Je code le problème », sans le chapitre).
- **Loupe 🔍** sur chaque schéma proposé (étape « Je choisis mon schéma » de S'entraîner et d'En classe, questions « Quel schéma convient ? » des QCM, avec une vignette du schéma dans chaque proposition) : le schéma s'affiche en très grand ; ← → pour passer d'un schéma à l'autre ; Échap pour fermer. Au QCM au TNI, les touches A, B, C, D agrandissent le schéma de la proposition.

## Ce qui marche à l'étape 4
**Banque de QCM : 7 × 40 = 280 questions** (`content/qcm-textes.js` + `content/qcm.js`), numérotées 0.01 à 6.40, dans l'ordre vocabulaire → méthode → codage :
- **Vocabulaire** (14 à 16 par chapitre, plus du tiers) : tous les mots-clés de la leçon sont couverts (testé) — ch. 0 tout, partie, inconnue, référence, comparé, écart ; ch. 1 état initial, transformation, état final, augmentation, diminution ; ch. 2 part, nombre de parts, valeur d'une part, reste, diviseur, partage, groupement ; ch. 3 grandeur, coefficient, mesures, vitesse, échelle, proportionnelles, tableau de proportionnalité, retour à l'unité, produit en croix ; ch. 4 tableau, diagramme, titre, colonnes, axes, légende, données utiles ; ch. 5 plus / moins probable, équiprobable, possible, impossible, certain, aléatoire, issues favorables ; ch. 6 lettres, x, expression algébrique, choisir, remplacer, calculer.
- **Méthode** (6 par chapitre) : étapes de la démarche, opération selon ce que l'on cherche, sort du reste, vérification…
- **Je code le problème** (18 à 20 par chapitre, **sans résolution**) : quel est le type de problème (problèmes pris aussi dans les autres chapitres) · que cherche-t-on (le tout, une partie, l'écart, la grande ou la petite quantité, l'état initial…) · quelle information est inutile · quelle opération convient · quelle est la première opération · combien de calculs · quelles sont les deux grandeurs proportionnelles · quel coefficient · quelle information du document est utile · faut-il calculer · couleur la plus / la moins probable · « x chances sur n » · possible / impossible / certain · quelle expression algébrique · que représente x · quelle écriture quand on remplace les lettres. Ces questions sont fabriquées à partir des générateurs avec des graines fixes (toujours les mêmes) ; leur bonne réponse est **recalculée** par les tests à partir du problème.
- Une seule bonne réponse, 4 propositions distinctes, aucune écriture équivalente à la bonne réponse (« 5 chances sur 15 » / « 1 chance sur 3 », expressions de même valeur), explication « À retenir », typographie française, aucun doublon.

**Réviser** : choix des chapitres, du type de questions (toutes / vocabulaire et méthode / je code le problème) et du nombre (6, 10, 15, 20) ; énoncé (et document) affiché pour les questions de codage ; « À retenir » après chaque réponse ; bilan avec les questions à revoir ; « Un nouveau QCM ». Démarrage direct depuis l'accueil commun : `#reviser?n=3&auto=1&q=8`.

**En classe · QCM de révision** (activité à côté de « Problèmes ») : une question par écran, énoncé et document en grand (document à gauche, question à droite), réponses A B C D pour l'ardoise ; Espace = réponse + « À retenir », puis question suivante ; ← → ; F ; Échap. Aucun défilement, texte ≥ 16 px, documents ≥ 16 px (testé sur les 280 questions).

## Ce qui marche à l'étape 3
**Générateurs enrichis à partir de vos banques** (CM2 `data_CM2.js` et CM1 `.xlsm`) : chaque chapitre a maintenant de nombreuses histoires (contextes) et, pour chacune, des nombres tirés au hasard. Nombre d'histoires différentes (« modèles » : même énoncé sans les nombres, les prénoms, les couleurs) :

| Chapitre | Niveau 1 | Niveau 2 | Niveau 3 |
|---|---|---|---|
| 0 Parties-tout et comparaison | 54 | 143 | 159 |
| 1 Transformation | 134 | 187 | 110 |
| 2 Partage avec ou sans reste | 61 | 102 | 54 |
| 3 Proportionnalité | 68 | 49 | 50 |
| 4 Tableaux et diagrammes | 93 | 413 | 248 |
| 5 Probabilité | 16 | 52 | 32 |
| 6 Problèmes algébriques | 32 | 24 | 29 |

Chaque modèle se décline en des milliers de jeux de nombres. Une série ne répète jamais deux fois la même histoire (testé). Nouveautés : partage (20 contextes de partage, 20 de groupement, deux étapes : deux arrivages, réserve, monnaie rendue, cartons, cantine, classes, cars) ; proportionnalité (24 situations posées dans les deux sens : on cherche le prix **ou** la quantité, somme de deux colonnes, prix au centime, h 30, échelles) ; diagrammes (14 contextes, 5 tableaux à double entrée, 4 diagrammes circulaires, 5 sorties à tarifs, 3 relevés de températures) ; probabilités (10 objets : billes, bonbons, jetons, boules, crayons, chaussettes, perles, cartes, chewing-gums, ballons ; 4 roues ; « le plus » **et** « le moins » de chances) ; algèbre (52 contextes).

**En classe (TNI)**, sur le modèle de Calcul posé :
- 1, 2 ou 3 problèmes **en même temps**, chacun avec **son chapitre et son niveau (1, 2, 3)** — onglets A, B, C ; raccourcis « Même chapitre, niveaux 1 · 2 · 3 », « Même chapitre, même niveau », « Même niveau, chapitres qui se suivent ».
- Deux projections : **au tableau, étape par étape** (choisir le schéma, le compléter, calculer, répondre — même parcours interactif que S'entraîner, 2 essais) ou **énoncé, puis correction**.
- Titre de chaque carte en haut (chapitre + niveau), rien collé aux bords. **Correction complète** dans la carte : énoncé codé, schéma, calcul posé, phrase réponse.
- **Aucun défilement** : la taille du texte s'adapte à chaque carte (de 44 px à 16 px, jamais moins) ; si la place manque, la correction passe sur deux colonnes, ou le document se met à gauche des étapes ; dernier recours (3 problèmes, longue chaîne de calculs) : lignes de calcul + dernier calcul posé.
- Touches : Espace (correction de tous, puis écran suivant), C (afficher / masquer la correction), 1 2 3 (carte active), I (indice), **Z (agrandir le problème actif)**, ← → (écrans), R (vidéos), F (plein écran), Échap (quitter).
- Récapitulatif imprimable en fin de séance (énoncés + phrases réponses). QCM : à l'étape 4.

## Ce qui marche à l'étape 2

- **L'inconnue peut être n'importe quelle donnée** (votre remarque) : dans « Je retiens », chaque schéma a des boutons « Je cherche une partie / le tout », « l'écart / la grande / la petite quantité », « l'état initial / la transformation / l'état final », « la valeur d'une part / le nombre de parts / le reste » ; le schéma se redessine avec l'inconnue hachurée au bon endroit. Les générateurs font chercher toutes ces inconnues, et le dernier trait de chaque schéma dessiné pas à pas dit où est l'inconnue (« Je repère l'inconnue : le tout »).
- **Générateurs** (`public/js/gen/g0.js` … `g6.js`, un fichier par chapitre, 3 niveaux, graine) — détail des niveaux en tête de chaque fichier :
  - 0 : partie-tout (une partie OU le tout), comparaison (écart, grande ou petite quantité), 3 parties, fraction (la moitié, le tiers, le quart), comparaison après croissance, conversion m/cm ;
  - 1 : état final, état initial, transformation ; deux transformations à la suite (état final ou initial) ; transformation par multiplication (cartons) ; recette avec centimes ;
  - 2 : valeur d'une part, nombre de parts ; avec reste (boîtes pleines, ce qui reste, une traversée/un car de plus) ; deux étapes (monnaie rendue, cartons, services de cantine), diviseur à deux chiffres ;
  - 3 : coefficient entier, vitesse, échelle, recette (œufs = donnée inutile) ; passage à l'unité ; prix unitaire décimal, 4 h 30 = 4,5 h, échelle en m ou km, somme de colonnes ;
  - 4 : lire une valeur (tableau, diagramme en barres), **compléter un tableau** à partir du diagramme ; écart, somme, valeur manquante grâce au total, températures (graphique en ligne qui ne commence pas à 0) ; tableau à double entrée, diagramme circulaire, deux documents (tarifs × groupe, avec centimes) ;
  - 5 : couleur la plus / la moins probable ; classer ; « x chances sur n » ; couleurs équiprobables ; roue de loterie ; possible / impossible / certain ; deux sacs à comparer ;
  - 6 : a + b, a − b ; a × b, a ÷ b ; a × b + c, a × b − c, a + b − c.
  Contextes de la vie de la classe et de l'école, nombres réalistes (bornes testées), données inutiles qui ne reprennent jamais un nombre de l'énoncé.
- **S'entraîner** (#entrainer) : choix des chapitres (plusieurs possibles), niveau **automatique** (≥ 80 % → niveau suivant, < 50 % → niveau précédent, par chapitre) ou imposé, **toutes les étapes** ou **la réponse seulement**, 3 / 5 / 10 problèmes, **chrono** (sans, 3 ou 5 minutes par problème). Chaque problème se résout **étape par étape, de façon interactive** :
  1. *Je choisis mon schéma* (partie-tout, comparaison, transformation, partage/groupement, tableau de proportionnalité) ;
  2. *Je complète mon schéma* : chaque case lettrée A, B, C… reçoit une donnée de l'énoncé, ou « ? » pour l'inconnue (le schéma se remplit en direct) ;
  3. *Je calcule* : pour chaque calcul, nombre · opération · nombre = résultat (et le reste pour une division) ; l'ordre est libre pour + et × ;
  4. *Je réponds par une phrase* (unité imposée au niveau 1, au choix ensuite ; écritures équivalentes acceptées).
  Gestion de données : *je repère les informations utiles* (plusieurs à cocher), je calcule, je réponds — ou *je complète le tableau*. Probabilités : *j'observe et je compte*, puis je choisis. Algèbre : *je choisis l'expression*, *je remplace les lettres*, je calcule x, je réponds.
  Indice 💡 à chaque étape ; 2 essais (1 seul pour un choix entre 2 ou 3 propositions) ; sinon la correction de l'étape s'affiche et on continue ; correction complète en 4 étapes à la fin (schéma dessiné pas à pas, calculs posés). Bilan (réussi du 1er coup / au 2e essai / à revoir, avec les étapes ratées), **Rejouer mes erreurs**, nouvelle série.
- Hub : `#entrainer?n=2&auto=1&q=5` lance directement 5 problèmes du chapitre 2.
- Les composants interactifs (`pb/interact.js`) serviront aussi à **En classe** (étape 3) : choisir le schéma, le compléter, calculer, répondre, au TNI.

## Ce qui marche à l'étape 1

- **Accueil** : logo, les 4 modes, « Mes chapitres » (0 à 6 ; 3 à 6 marqués « Bientôt »), accordéon « Nos ressources » (6 vidéos + 2 sites).
- **Apprendre** (chapitres 0, 1, 2) :
  1. *Je retiens* : vocabulaire, « Ce que je dois savoir », relations, schémas de la leçon (SVG), « À retenir ».
  2. *Ma méthode* : la démarche commune en 4 étapes (diapositives) + la méthode de la leçon, « Attention ! », « Mes compétences ».
  3. *Exemple guidé* : l'exemple de la leçon et ceux des diapositives (00, 05, 10, 20). Énoncé **codé** (données entourées, question soulignée). Le schéma est **dessiné trait par trait** (« Étape suivante »), le calcul est **posé** (moteur de Calcul posé : retenues, cassage, potence), la phrase réponse est écrite. Bouton « Voir la diapositive » sous chaque étape des exemples tirés des diapositives. « Tout montrer » affiche les 4 étapes.
  4. *À toi de jouer* : 3 problèmes ; phrase réponse à compléter (unité imposée ou au choix) ; 💡 indice ; **2 essais** (indice affiché après la 1re erreur) ; correction détaillée en 4 étapes, schéma dessiné pas à pas (animation). Une réponse égale à un résultat intermédiaire est signalée (« C'est le résultat d'une étape intermédiaire : relis la question »). Bilan, puis **« Terminer » ramène à l'accueil**.
  - Les ressources (vidéo du chapitre + 2 sites) sont sous chaque leçon.
- **Réviser, S'entraîner, En classe, Espace enseignant** : écran d'attente (« arrive à l'étape N »).
- **Hub** (`hub.js`, identique à Calcul posé) : `?hub=1` masque l'en-tête et le pied de page ; `#apprendre?n=1&auto=1` ouvre directement la leçon (sans « À toi de jouer ») ; `#catalogue` envoie la liste des chapitres ; retour à `#accueil` → message `fini`.

## Nombres, unités, réponses
- Calculs **exacts** : décimaux en BigInt (`pose/num.js` de Calcul posé), aucun flottant.
- Écriture française : espace fine insécable des milliers, virgule décimale, espaces insécables avant ? ! : ; et entre un nombre et son unité (`pb/texte.js`, fonction `typo`).
- Écritures équivalentes **jamais comptées fausses** : 3,5 = 3,50 ; 1 127 = 1127 ; 2 957 m = 2,957 km ; 53 € = 5 300 centimes ; 1,5 h = 90 min (familles : longueur, masse, contenance, monnaie, durée).

## Structure
```
public/                      site publié (Vercel : Output Directory = public, pas de build)
  index.html, css/style.css, assets/ (logo, favicon, img/ : diapositives et mascottes), fonts/
  js/app.js                  routeur (#accueil, #apprendre, #reviser, #entrainer, #classe, #prof) + accueil
  js/hub.js                  pont avec l'accueil « Je révise, je mémorise » (identique à Calcul posé)
  js/store.js                progression dans le navigateur (localStorage, clé cm2-reso-pb-v1)
  js/content/notions.js      les 7 chapitres de la progression (0 à 6)
  js/content/lecons.js       leçons, exemples guidés, « À toi de jouer », textes de dessin des schémas
  js/content/ressources.js   vidéos du manuel et sites complémentaires
  js/pb/schema.js            schémas SVG : partie-tout, comparaison, transformation, partage/groupement (dessin pas à pas)
  js/pb/texte.js             typographie, balisage des énoncés, unités, lecture des réponses, calcul posé statique
  js/pb/probleme.js          un problème : calculs recalculés, correction en 4 étapes, phrase réponse, vérification
  js/pb/apprendre.js         Apprendre
  js/pb/interact.js          résolution interactive étape par étape (S'entraîner, bientôt En classe)
  js/pb/train.js             S'entraîner : réglages, série, chrono, bilan, rejouer les erreurs
  js/prof.js                 espace enseignant : connexion, sélection, TNI, PDF
  js/coffre.js               déchiffrement dans le navigateur (AES-GCM, PBKDF2)
  js/pb/verso.js             verso des BEX : cahier en cursive sur Seyès (schéma, calculs posés, phrase)
  js/pose/seyes.js           Seyès et calculs posés en cursive (repris de Calcul posé CM2)
  js/pb/loupe.js             loupe : agrandir un schéma avant de choisir
  tools/chiffrer.mjs         npm run chiffrer : prive/ → public/prof/ (chiffré)
  tools/verifier.mjs         npm run verifier
  prive/exercices.mjs        exercices du manuel + corrections (privé, chiffré)
  prive/img/                 documents des chapitres 4 et 5 recadrés du manuel (privés, chiffrés dans le coffre)
  js/pb/reviser.js           Réviser : QCM, « À retenir », bilan
  js/pb/qcmtni.js            En classe · QCM au TNI
  js/content/qcm-textes.js   QCM rédigés (vocabulaire, méthode) + mots-clés des leçons
  js/content/qcm.js          banque de 40 QCM par chapitre (codage fabriqué à partir des générateurs)
  js/pb/classe.js            En classe (TNI) : 1 à 3 problèmes, chapitre et niveau par carte, ajustement sans défilement
  js/gen/modele.js           « modèle » d'un problème (histoire sans les nombres) : séries sans répétition
  js/pb/graph.js             documents : diagramme en barres, graphique en ligne, diagramme circulaire, tableaux, sac de billes, roue
  js/gen/g0.js … g6.js       générateurs, un par chapitre (index.js : generate, series ; outils.js, commun.js)
  js/pose/num.js, layout.js, grid.js   moteur de Calcul posé CM2 (réutilisé tel quel)
prive/                       ORIGINAUX, jamais publiés (.gitignore) : manuel.pdf, banques, sources (leçons, schémas, diapositives)
tests/run.mjs                tests Node · tests/e2e.py : tests navigateur (Playwright)
tools/bundle.mjs             aperçu en un seul fichier (dist/apercu.html)
```

## Tests (tout vert)
```
npm test                       # 1 606 tests des 7 leçons (schéma dans chaque problème) + générateurs : 10 000 problèmes par chapitre et par niveau (schéma obligatoire aux ch. 4 à 6)
                               # (210 000 problèmes, 3,4 millions de vérifications)
python3 -m http.server -d public 8765 &   # puis :
python3 tests/e2e.py           # Playwright : accueil, les 7 leçons en entier (toutes les images de tous les exemples,
                               # tous les problèmes, résolus pas à pas aux leçons 04 à 06), ordinateur + mobile 375 px sans débordement, 0 erreur JS
python3 tests/e2e_train.py     # Playwright : S'entraîner, 7 chapitres × 3 niveaux résolus en entier étape par étape,
                               # parcours avec erreurs (2 essais, corrections), rejouer les erreurs, réponse seule + chrono,
                               # niveau automatique, mobile, 0 erreur JS
node tests/qcm.mjs             # banque de QCM : 280 questions, ~2 300 vérifications (réponses de codage recalculées)
python3 tests/e2e_qcm.py       # Playwright : Réviser (parcours juste et faux, bilan, filtres), QCM au TNI : les 280
                               # questions avec leur réponse, sans défilement, texte ≥ 16 px ; mobile ; 0 erreur JS
MDP=… node tests/prof.mjs      # espace enseignant : 70 exercices, fidélité au manuel (prive/manuel.txt, écarts voulus
                               # listés), calculs recalculés, sélections, .gitignore, coffre illisible sans mot de passe
node tests/bex.mjs             # BEX : 70 versos complets (titre, schéma du bon type à chaque chapitre, calculs, phrase), tiennent de ×4 à ×1,
                               # écriture posée sur les lignes (≤ 0,3 mm)
MDP=… python3 tests/e2e_bex.py # Playwright : 140 pages A4 paysage, recto ≥ 14 pt sans débordement, documents ≥ 150 ppp,
                               # versos en cursive, zoom ≥ ×1, vrai PDF de 140 pages ; 0 erreur JS
MDP=… python3 tests/e2e_prof.py  # Playwright : mauvais puis bon mot de passe, sélections, manuel, TNI étape par étape,
                               # aucun défilement sur les 70 exercices (avec correction), impression sans correction,
                               # verrouillage, 0 erreur JS
python3 tests/e2e_classe.py    # Playwright : En classe, réglages et différenciation, carte interactive, raccourcis,
                               # récapitulatif ; TNI 1920 × 1080 : 7 chapitres × 3 niveaux × 3 graines, énoncé ET
                               # correction, avec 1, 2 et 3 problèmes : aucun défilement, tout tient dans la carte,
                               # texte ≥ 16 px ; mobile ; 0 erreur JS
```
Le test des générateurs vérifie aussi l'**abondance** (bloquant) : au moins 40 histoires différentes par niveau pour les chapitres 0 à 3, 25 pour le 4, 12 pour le 5, 20 pour le 6, et une série de 10 sans histoire répétée.
Les réponses de tous les problèmes sont **recalculées indépendamment** (entiers BigInt) ; chaque nombre d'un calcul vient de l'énoncé, d'un document, d'une conversion déclarée ou d'un calcul précédent. Générateurs : réponses réalistes selon l'unité (passagers ≤ 60, tailles ≤ 250 cm, °C entre 0 et 40…), objets comptés entiers, divisions exactes sauf quand le reste est dessiné, données inutiles jamais utilisées, valeur lue sur chaque barre / point = valeur des données, valeurs des diagrammes sur une graduation (ou à mi-chemin au niveau 3), billes et secteurs dessinés = comptes, bonne réponse de probabilité recalculée, x recalculé avec l'expression algébrique, séries sans doublon.

## Décisions validées
- Chapitres numérotés 0 à 6 comme la progression ; **titres de la progression** (q. 2).
- Démarche commune affichée partout : les 4 étapes des diapositives (je comprends et je code / je modélise / je calcule et je vérifie / je réponds) ; la méthode propre à chaque leçon est dans « Ma méthode » (q. 3).
- Banques (CM1 .xlsm et **CM2 `data_CM2.js`**, gardées dans `prive/`) : sources de contextes et de types pour les générateurs et les QCM, pas d'affichage tel quel (q. 4). Les 3 « À toi de jouer » des chapitres 0 à 2 reprennent des problèmes de la banque CM2 (recopiés, coquilles corrigées).
- Chapitre 4 : diagrammes circulaires et graphiques en ligne inclus, en lecture et calcul (q. 5).
- Chapitre 5 : vocabulaire de la leçon et « x chances sur n », sans fractions (q. 6).
- Chapitre 6 : ÷ et expressions à 3 lettres au niveau 3 (q. 7).
- Horaires et pourcentages : seulement dans les exercices du manuel ; fractions simples et données inutiles : aussi dans les générateurs (q. 8).
- Couleur #E8A317 (q. 9) ; dépôt `reso-pb-cm2` (q. 10).
- **Vos illustrations sont reprises dans l'appli** (mascottes des leçons, diapositives) (q. 11).
- Sites « Problème Action » et « Maths envie » gardés comme ressources complémentaires (q. 13).
- Pas de vidéo pour le chapitre 6 (q. 14).
- Pas d'onglet Ressources ; pas de lien « ← Toutes les notions » ; « Terminer » ramène à l'accueil.

## Cas litigieux (réponse attendue : « 1 ok, 2 retirer… »)
Les choix proposés sont **appliqués** en attendant votre réponse.

**Leçons**
1. Leçon 00 : le « Mémo-rappel » est celui de la leçon 04 → remplacé par la phrase « À retenir » de la leçon 00. *(appliqué)*
2. Leçon 02 : « le reste est toujours inférieur à la valeur d'une part » est faux (7 ÷ 5 = 1 reste 2) → « inférieur au diviseur (le nombre de parts, ou la valeur d'une part quand on cherche le nombre de parts) ». *(appliqué)*
3. Leçon 03, exemple guidé : « Temps (€) » → « Temps (h) ». *(étape 2)*
4. Leçon 06 et manuel p. 25 : étape 1 de l'exemple « 2 × 5 = x » → « a × b = x ». *(étape 2)*

**Chapitre 0** — 5. 01 haltérophilie : énoncé gardé, « que l'équipe turque » ajouté, réponse 2 464 kg. · 6. 03 : « 1m82 » → « 1 m 82 ». *(appliqué dans l'exemple guidé)* · 7. 09 horaires : gardé (9 h 29).
**Chapitre 1** — 8. 10 : « Quelques temps » → « Quelque temps ». *(appliqué dans l'exemple guidé)* · 9. 12 : « Il avait » → « Le fleuriste avait » (1 298,05 €). · 10. 15 : « il double son trajet » = 1 634 km, total 3 175 km. · 11. 16 : « II » → « Il » (240 colis).
**Chapitre 2** — 12. 2e n° 25 (stade) → **27**. · 13. 23 : gardé, réponse 250 m (périmètre du carré). · 14. 26 : « diamètre » → « périmètre » (18 rouleaux). · 15. 27 : pourcentages, gardé (6 812). · 16. 28 : 975 ÷ 6,50 calculé comme 9 750 ÷ 65 (×10), 150 ramettes. · 17. 24 : « boites » → « boîtes » ; 22 : « 3ème » → « 3e ».
**Chapitre 3** — 18. 31 : « pour 2 personnes » → « pour 3 personnes » (125 g, 2 œufs). · 19. 32 : surface inutile, gardée. · 20. 35, 36 : espaces manquantes.
**Chapitre 4** — 21. 40 : « +20 » → « +40 » (110 livres). · 22. 41 : handball CM2 = 24, total CM2 = 84. · 23. 43 : tableau refait cohérent, réponse 22. · 24. 46 : « 28 fois de plus » → « 28 de plus que de yaourts ». · 25. 48 : tout le monde compté, 309,30 €. · 26. documents redessinés en SVG.
**Chapitre 5** — 27. 51-59 : pour chaque situation, couleur la plus / la moins probable, classement. · 28. 53, 54 : événement ajouté (nombre pair ; tirer un cœur). · 29. 52c, 55-58 : redessinés en SVG, effectifs à valider. · 30. « répond » → « réponds ».
**Chapitre 6** — 31. 66 : choix « a + b ou a × b ou a ÷ b ». · 32. 69 : contexte changé (fléchettes, 60). · 33. 67, 68 : espaces manquantes.
**Banque** — 34. doublon n° 10/29 et 11 problèmes « À vérifier » écartés.

**Nouveaux (étape 1)**
35. Leçon 01, méthode : « addition → augmentation ; soustraction → diminution » n'est vrai que si l'on cherche l'**état final** (pour retrouver l'état initial après une augmentation, on soustrait : problème des cahiers). Proposition : ajouter « (quand je cherche l'état final) ». *(non appliqué : texte de la leçon recopié tel quel)*
36. Leçon 00 : pas de « À toi de jouer » dans le mémo → 3 problèmes de la banque CM2 (Sami 120 €, Everest/Kilimandjaro, cerisiers). *(appliqué)*
37. Banque CM2 : « boites » → « boîtes » (œufs) ; « en mars le troisième mois » → « en mars, le troisième mois ». *(appliqué)*
38. Phrase réponse de l'exemple 10 : la diapositive écrit « 583 euros », l'appli écrit « 583 € » (même unité). *(appliqué)*

**Nouveaux (étape 2)**
39. « Je retiens » : les variantes « Je cherche le tout », « la grande / la petite quantité », etc. ne sont pas dessinées dans les leçons (elles suivent les phrases « On cherche l'état initial, l'état final ou la transformation » et « On cherche le nombre de parts, la valeur d'une part ou le reste »). *(ajouté, à valider)*
40. Partage avec reste : « Combien de traversées / de cars faut-il ? » → quotient + 1 (le reste doit voyager aussi), comme « j'explique ce que devient le reste selon la situation » (diapositive 20). *(appliqué)*
41. Billes et secteurs : la première lettre de la couleur est écrite dans chaque bille (R, B, V, J) pour compter sans se tromper et pour les élèves daltoniens. *(appliqué)*
42. Tableaux des documents en HTML (et non en image) pour rester lisibles au TNI et sur téléphone. *(appliqué)*

**Nouveaux (étape 6, fin : chapitres 3 à 6 de l'espace enseignant et des BEX)** — corrections rédigées par Claude, toutes « À valider »
64. Documents des chapitres 4 et 5 : **images recadrées du manuel** (fidèles, nettes à 150 ppp) au lieu des dessins SVG prévus (remplace les cas 26 et 29) ; le badge du numéro (« 50 », « 46 »…) est masqué ; « a. », « b. », « c. » ajoutés au-dessus des trois situations. Autre option : redessiner en SVG.
65. Cas 18, 21, 22, 23, 24, 31, 32 **appliqués** : 31 pour **3** personnes (125 g, 2 œufs) ; 40 « + 20 » → « + 40 » sur l'image (deux endroits), 110 livres ; 41 total CM2 « 75 » → « 84 » sur l'image, handball = 24 ; 43 tableau rendu cohérent sur l'image (CM1 186 → 184 ; légumes 343 → 339 ; fruits 271 → 284 ; total 795 → 804), réponse 22 ; 46 « 28 de plus que les yaourts » ; 66 choix « a + b, a × b, a ÷ b » ; 69 fléchettes : « Dans un concours de fléchettes, 18 joueurs participent. Chaque joueur lance 4 fléchettes. À la fin, 12 fléchettes sont tombées hors de la cible… » (60 fléchettes dans la cible).
66. 42 : les deux réponses du tableau (39 et 11) sont remplacées par « ? » sur l'image (le manuel les donnait).
67. 45 : réponse 42 (24 + 18) ; le document de l'image indique 110 élèves (cohérent avec les barres).
68. 53 (dés) : événement « obtenir au moins un 6 » (remplace « nombre pair », cas 28) ; c (3 dés) > b (2 dés) > a (1 dé). Autre option : retirer l'exercice.
69. 54 (cartes) : événements = couleur de la carte tirée (rouge, verte, noire) ; a : rouge 2, verte 1, noire 1 ; b : verte 2, rouge 1 ; c : noire 2, rouge 1 (remplace « tirer un cœur », cas 28).
70. 51 à 59 : « Pour chaque situation a, b et c : » ajouté ; les trois questions numérotées 1, 2, 3 (pour ne pas les confondre avec les situations a, b, c).
71. Effectifs comptés sur les images : 55 a 15 R 4 V 4 B 2 J, b 14 B 5 V 3 R 2 J, c 8 V 7 R 5 B 5 J ; 56 a 9 R 5 B 1 V, b 8 J 5 B 2 V, c 8 V 3 R 2 B ; 57 roues de **13** secteurs égaux, une couleur à 4 et trois à 3 (a vert, b bleu, c vert) ; 59 a 8 R 5 V 3 B, b 6 R 5 B 5 V, c 12 V 3 B 2 R. 58 (bonbons qui se cachent) : comparaison sans nombres (« beaucoup de rouges, quelques verts, peu de jaunes »).
72. Chapitre 4 : pas de schéma (consigne du manuel « Code l'énoncé, puis résous ») ; au TNI, l'étape 2 est « Je prélève les informations utiles ».
73. Chapitre 3 : 30 par la moitié (10 € → 1 250 yens, puis 20 € + 10 €) ; 34 et 39 par l'unité ; 35 : 4 h 30 = 4 h + 30 min (24 + 3 = 27 km) ; 36 : 3 000 m, soit 3 km.
74. Verso du chapitre 6 : « a. expression », « b. substitution », les calculs posés (64 à 69), « c. x = … », la phrase réponse. Verso du chapitre 5 : une ligne par situation ; le classement est la comparaison écrite (4 vertes > 2 rouges…).
75. BEX recto du chapitre 5 : l'image prend la place ; les cadres « Mon schéma » et « Mes réponses » n'apparaissent que s'il reste de la place.

**Nouveaux (schéma obligatoire, Apprendre 3 à 6)**
76. **Schéma algébrique (ch. 6) inventé par Claude** à partir de l'exemple guidé de la leçon 06 (votre document SCHEMA n'en a pas). Autre option : me décrire le schéma que vous utilisez en classe.
77. Ch. 4 : schéma en largeur (DONNÉES → INFORMATIONS UTILES → VALEUR CHERCHÉE) dans les exercices du manuel et Apprendre ; S'entraîner garde la version en hauteur du document SCHEMA. Les informations utiles sont résumées (« Lun. 90 · mar. 110… »).
78. Ch. 5, exercices 51 à 59 : trois schémas en bandes (un par situation). 53 (dés) et 58 (bonbons) : probabilités écrites « la plus grande / intermédiaire / la plus petite » (pas de comptage possible).
79. Ch. 6 au verso : le schéma remplace les lignes « a. expression » et « b. substitution » (elles sont dans le schéma, numérotées a, b, c) ; puis les calculs posés, « x = … » et la phrase réponse.
80. TNI de l'espace enseignant : quand la correction est affichée, le document passe en vignette à droite de l'énoncé (la loupe ou Z pour l'agrandir).
81. Apprendre 03 : dans l'exemple guidé de la leçon, « Temps (€) » corrigé en « Temps (h) ». Méthode des probabilités : les 3 étapes de la leçon complétées par « Compter » et « Répondre » (la méthode affiche au moins 5 lignes).
82. Apprendre 04 à 06, rédigés par Claude : 2e exemple guidé des leçons 05 (roue) et 06 (sortie à 3 lettres) ; À toi de jouer 2 et 3 des leçons 04 et 05, et les 3 de la leçon 06.

**Nouveaux (étape 6 : BEX)**
61. Titre du verso : « Problèmes : Les problèmes de parties-tout et de comparaison (00) » (titre de la leçon tel quel, comme demandé) ; il passe souvent sur deux lignes. Autre option, plus courte : « Problèmes : parties-tout et comparaison (00) ».
62. Au verso, le schéma garde ses couleurs (accolades orange, inconnue hachurée), légendes en cursive ; l'énoncé codé n'est pas recopié (il se code sur le recto).
63. Soustractions posées par « cassage » (comme dans Calcul posé CM2).

**Nouveaux (étape 5 : exercices du manuel, chapitres 0 à 2)** — corrections rédigées par Claude, toutes « À valider »
53. 09 (horaires) : corrigé avec une durée totale (1 h 56 min), schéma de transformation « départ → durée → arrivée », sans calcul posé (calcul en heures et minutes). Autre option : étape par étape (7 h 48, 7 h 50, 8 h 06, 9 h 23, 9 h 29), donnée aussi en vérification.
54. 01, 06, 08 : schéma de comparaison final, la première étape (partie-tout ou fraction) est écrite au-dessus du schéma.
55. 07 : schéma partie-tout à 4 parties ; trois additions posées (40 + 30, + 10, + 15).
56. 15 et 17 : 15 en partie-tout (lundi, mardi = le double, mercredi) ; 17 en transformation (cueillette → − le quart fané).
57. 21 : « 3 gâteaux pour 15 personnes » schématisé comme 15 parts réparties en 3 gâteaux (15 ÷ 3 = 5 parts par gâteau).
58. 23 et 27 : schéma de partage final (le tour du champ en 4 côtés ; les femmes en 4 quarts) ; données inutiles barrées : 6 champs, 2 040 € (23), 75 % (27).
59. 24 : division par 100 expliquée en ligne (12 560 = 125 × 100 + 60), sans potence (l'appli pose des divisions par 1 ou 2 chiffres).
60. Le mot de passe de test de l'aperçu n'est écrit dans aucun fichier : il est donné dans le compte rendu. Votre vrai mot de passe, vous le choisissez au moment de `npm run chiffrer`.

**Nouveaux (étape 4)**
48. « Quel est le type de ce problème ? » : dans les chapitres 0 à 3, les problèmes viennent aussi des autres chapitres (sinon la réponse serait toujours la même). *(appliqué)*
49. Partage : « partage ou groupement » est une seule réponse (un seul schéma dans l'appli) ; la distinction partage / groupement est travaillée dans le vocabulaire. *(appliqué)*
50. Questions « Combien de calculs ? » : seulement pour des problèmes où le nombre de calculs ne dépend pas de la méthode choisie (pas en proportionnalité, où le retour à l'unité ajoute un calcul). *(appliqué)*
51. Probabilités en QCM : la situation est décrite par écrit (« Il y a 4 billes rouges, 2 bleues… »), sans dessin. *(appliqué)*
52. Élision devant un prénom (« d’Emma », « qu’Inès ») corrigée partout dans les énoncés générés ; « de octobre » → « d’octobre ». *(appliqué)*

**Nouveaux (étape 3)**
43. En classe avec **2 ou 3 problèmes** : le texte HTML ne descend jamais sous 16 px, mais le texte **dans les schémas et les diagrammes** (dessins) suit la largeur de la carte : environ 10 à 13 px avec 3 problèmes à l'écran (≥ 16 px avec 1 problème, testé). Proposition : touche **Z** pour agrandir le problème qu'on corrige. *(appliqué)* Autre option : afficher la correction d'un seul problème à la fois.
44. En classe, 3 problèmes, chaîne de 4 calculs (gestion de données « valeur manquante ») : quand rien d'autre ne tient, seules les lignes de calcul sont écrites et le dernier calcul est posé. *(appliqué)* Autre option : toujours tout poser et demander d'agrandir (Z).
45. Problèmes algébriques : les données de la banque (tour Eiffel 330 m, marathon, abeilles…) sont reprises comme contextes ; nombres tirés au hasard dans des bornes réalistes. *(appliqué)*
46. Probabilités : sur le dessin, tous les objets (bonbons, jetons, chaussettes…) sont des pastilles portant la lettre de leur couleur, comme les billes. *(appliqué)* Autre option : n'utiliser que des sacs de billes.
47. Températures : pas de températures négatives (hors programme CM2) ; la classe de neige va de 0 à 12 °C. *(appliqué)*

## À valider (rédigé par Claude, absent des sources)
- **Schéma partout / Apprendre 3 à 6** : le schéma algébrique (cas 76) ; les schémas de gestion de données des exercices 40 à 49 (informations utiles résumées) ; les leçons 03 à 06 hors textes des mémos (explications des étapes des exemples guidés, 2e exemple des leçons 05 et 06, « À toi de jouer » rédigés, indices) ; les textes de dessin des schémas pro, gd, prob et alg.
- **Étape 6 (fin)** : les corrections des exercices 30 à 69 (tableaux de proportionnalité, informations utiles, comparaisons de probabilités, expressions algébriques), les intitulés courts, les textes de remplacement (« alt ») des images, et les nombres corrigés sur les images 40, 41, 43.
- **Étape 5** : les corrections des 30 exercices du manuel (chapitres 0 à 2) : schémas, calculs, explications, phrases réponses (`prive/exercices.mjs`), et les intitulés courts de chaque exercice (« Partie-tout : une partie »…).
- **Étape 4** : les 280 questions de QCM — formulations, distracteurs et explications « À retenir » (`content/qcm-textes.js` pour le vocabulaire et la méthode ; les questions de codage sont fabriquées par `content/qcm.js`).
- **Étape 3** : les nouveaux contextes des générateurs (inspirés de vos banques, nombres inventés) ; les textes des réglages et des touches d'En classe.
- **Générateurs** : tous les contextes et énoncés (vie de la classe, prénoms de la banque), les indices et les explications des corrections ; les bornes des nombres par niveau (en tête de chaque fichier `gen/gX.js`).
- S'entraîner : les textes d'aide des schémas (« Comparaison : on compare deux quantités, on parle d'écart… »).
- Les 4 textes de dessin de chaque schéma (« Je trace une barre : c'est le tout. »…), `DESSIN` dans `lecons.js`.
- Exemples tirés de la leçon (00, 01, 02) : les phrases d'explication des étapes (« Je cherche une partie : 860 − 423 » vient de la leçon ; les autres sont rédigées).
- « À toi de jouer » : choix des problèmes de la banque, indices, phrases réponses, explications des corrections.
- Titres des étapes des exemples de la leçon 01 et 02 (« Je repère / Je fais le schéma / Je calcule / J'écris la réponse »), tirés de « Ma méthode ».
- Schéma de transformation : chaîne « état initial → transformation → état final » des diapositives, utilisée aussi pour l'exemple de la leçon 01 (la leçon dessine une barre).

## Points à contrôler par vous (schéma partout, Apprendre 3 à 6)
1. Le schéma algébrique (cas 76) : le gardez-vous ?
2. Apprendre 3 à 6 : Je retiens, Ma méthode, les exemples guidés pas à pas, les À toi de jouer.
3. Un verso de chaque chapitre 4, 5, 6 dans `BEX-tous-les-exercices.pdf` (pages 82, 104, 118, 134).

## Points à contrôler par vous (étape 6, fin)
1. Le PDF d'exemple `BEX-tous-les-exercices.pdf` (140 pages) : surtout les rectos avec document (40 à 59) et les versos 30 à 69.
2. Les images corrigées 40, 41, 43 (nombres refaits à l'identique) et 42 (réponses masquées).
3. Au TNI, un exercice de chaque chapitre 3 à 6 (Espace étape par étape).
4. Cas 64 à 75.

## Points à contrôler par vous (étape 6)
1. Le PDF d'exemple `BEX-chapitres-0-a-2.pdf` (60 pages) : lisibilité du recto, rendu du verso (cursive, Seyès, schéma, calculs posés).
2. Une impression réelle recto verso (bord court) : le verso tombe-t-il bien derrière son recto ?
3. Cas 61 à 63.

## Points à contrôler par vous (étape 5)
1. Espace enseignant (aperçu, mot de passe de test) : connexion, manuel, sélection « 00, 13, 25 », « 20-25 », « ch1 ».
2. Projection au TNI : énoncé, puis Espace pour chaque étape de la correction ; lisibilité en plein écran.
3. Les corrections des 30 exercices (cas 53 à 59).
4. La fiche à imprimer (sur votre ordinateur, `npm start` puis `#prof` : l'impression est bloquée dans l'aperçu).
5. En classe : plus de nom de chapitre sur les cartes ; la loupe 🔍 sur les schémas.

## Points à contrôler par vous (étape 4)
1. Réviser, chapitre par chapitre, « Vocabulaire et méthode » : formulations, et une seule bonne réponse à chaque fois ?
2. Réviser, « Je code le problème » : les questions de codage sont-elles à la bonne difficulté ?
3. En classe → QCM de révision au TNI (plein écran F) : lisibilité.
4. Cas 48 à 52.

## Points à contrôler par vous (étape 3)
1. En classe au TNI (idéalement en 1920 × 1080, plein écran F) : 3 problèmes « Même chapitre, niveaux 1 · 2 · 3 », puis Espace.
2. Lisibilité des cartes à 3 problèmes, et la touche Z (cas 43).
3. Le parcours interactif au tableau (cliquer le schéma, choisir les données, écrire les calculs).
4. S'entraîner : faites quelques séries de 10 par chapitre — voyez-vous des répétitions ?
5. Le récapitulatif imprimé (dans le site déployé : l'impression est bloquée dans l'aperçu).

## Points à contrôler par vous (étape 2)
1. S'entraîner, chapitre par chapitre et niveau par niveau : les énoncés sont-ils réalistes et à la bonne difficulté ?
2. Le parcours interactif : choisir le schéma, le compléter (A, B, C… + « ? »), écrire les calculs, la phrase réponse.
3. Les documents (diagrammes, graphique de températures, diagramme circulaire, tableaux) : lisibles ?
4. Les probabilités (sacs, roue) et les problèmes algébriques.
5. « Je retiens » : les boutons « Je cherche… » (cas 39).

## Points à contrôler par vous (étape 1)
1. La couleur jaune, le logo et la lisibilité de l'accueil.
2. Les textes « Je retiens » et « Ma méthode » des leçons 0, 1, 2 (recopie fidèle ?).
3. Les exemples guidés : énoncé codé, schéma dessiné trait par trait, calcul posé, phrase réponse, diapositives.
4. Les 9 problèmes « À toi de jouer » : choix, indices, corrections.
5. Les cas litigieux 35 à 38.
6. L’exemple « Comparaison » (chapitre 0) : la barre du père et celle du frère partent du même point, l'écart est hachuré.

## Sécurité (dépôt GitHub public)
- Les originaux de l'espace enseignant sont dans `prive/` (`manuel.pdf`, `manuel.txt`, `exercices.mjs`, sources, banques) ; `prive/`, `dist/` et `__pycache__/` sont dans `.gitignore` : ils ne partent jamais sur GitHub (`git ls-files prive` doit rester vide).
- `npm run chiffrer` fabrique `public/prof/` (`cle.json`, `exos.bin`, `manuel.bin`) : AES-256-GCM, clé dérivée du mot de passe par PBKDF2-SHA256 (310 000 itérations, sel propre à l'appli et nouveau à chaque fois). Le mot de passe s'affiche **en clair** pendant la frappe (pour voir ce qui est enregistré), vous confirmez (o/n), puis un contrôle automatique rouvre le coffre : « ✓ Contrôle réussi ». Au moins 10 caractères. Il n'est écrit nulle part : notez-le dans un endroit sûr, puis tapez `clear`.
- `npm run verifier` : vérifie un mot de passe sur le coffre de votre dossier, et que ce coffre est bien celui de GitHub (donc du site).
- Sans le mot de passe, `public/prof/*.bin` est illisible, même pour qui connaît l'adresse des fichiers.
- Le zip livré contient `prive/` mais jamais `public/prof/` ni `dist/` : c'est vous qui chiffrez, sur votre Mac. L'aperçu publié utilise un mot de passe de test.
- Pour changer de mot de passe : relancer `npm run chiffrer`, puis `git add . && git commit -m "Nouveau mot de passe" && git push`.

## Pont avec « Dans ma classe ! »
Trois changements seulement : `public/js/pont-prof.js` (commun à toutes les applis), `public/js/pont-appli.js` (propre à cette appli) et une ligne d'import dans `public/js/app.js`.
Le pont est inactif quand l'appli est ouverte normalement. Il n'obéit qu'à l'adresse écrite dans `ORIGINES` (`pont-prof.js`), et ne donne les exercices qu'avec le mot de passe de l'espace enseignant, qui n'est enregistré nulle part.
La fiche (PDF, modelage) et la projection d'un exercice sont celles de l'appli : le pont utilise ses boutons « Préparer le PDF » et « Projeter au TNI » (`#pprint`, `#pplay`) et la classe `.xex`. Garder ces noms si `prof.js` change.
Tests : `node tests/pont.mjs`.
