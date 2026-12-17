# BROCÉLIANDE — code complet (V3.30.0)

> À réinjecter en début de conversation avant chaque nouvelle demande.
> Contient l'intégralité du code des fichiers suivis. `cles.js` est volontairement **exclu** (clés privées, jamais partagé).

## 1. Contexte projet

- Site privé de mariage « UTMB WEDDING SERIES — BROCÉLIANDE » (Ultra Trail du Mariage Bossi), parodie assumée de l'UTMB.
- Hébergement : GitHub Pages. Données éditoriales : Google Sheet via Apps Script (`apiUrl` dans `cles.js`).
- Langues : FR (défaut), IT, ES (drapeau chilien).
- Vérification locale : banc de test `_banc/` (LANCER-BANC.bat) — jamais publié (`.gitignore`). Version : `_banc/version.bat`.
- Règle générale : **tout changement doit être adaptatif** (PC paysage, tablette paysage/portrait, mobile portrait/paysage).

## 2. Architecture (ordre de chargement)

| Fichier | Rôle |
|---|---|
| `index.html` | Structure + styles inline de la couverture (`#cover-v350`, `#cover-anchored-v3131`) |
| `style.css` | Styles généraux (inclus) |
| `cles.js` | `UTMB_CLES` : apiUrl, accessCodeHash (**jamais partagé**) |
| `config.js` | `UTMB_CONFIG` : version, géométrie couverture (`coverAnchors`), prologue, coach, carte, démo |
| `i18n.js` | Traductions UI FR/IT/ES (inclus) |
| `prologue.js` | V3.15 — prologue interactif de Merlin (module autonome, styles injectés) |
| `cover.js` | Couverture : géométrie ancrée sur l'image (profils paysage/portrait) + ouverture + appel du prologue |
| `app.js` | Moteur du site : données, rendu, formulaires, carte, Coach Merlin aléatoire |
| `reglage.js` | Mode réglage couverture (`?reglage=1`), jamais chargé pour les invités |
| `sw.js` | Service worker (réseau d'abord) |
| `assets/coach/coach.js` + `coach.webp` | Coach Merlin aléatoire (coach.js inclus) ; `coach.webp` sert aussi au prologue |

## 3. Décisions validées

- Couverture : visuel + inscription + chrono **ancrés en % de l'image** ; 2 profils choisis par **orientation** (paysage = `cover-main-v333.png`, portrait = `Accueil_Mobile_Reference_V2.0.jpg`). Valeurs dans `config.js > coverAnchors`, réglage visuel `?reglage=1`.
- Version unique synchronisée : `config.js` (version), `index.html` (tous les `?v=`), `sw.js` (cache + liste).
- Géométrie de couverture jamais pilotée par le Google Sheet.

## 4. V3.15 — Prologue de Merlin (texte FR validé en V3.15.1)

- Déclenché uniquement à l'ouverture **par la couverture** (pas via les liens de la bannière), avant le Programme.
- Fréquence : 1re ouverture sur l'appareil (`utmb_prologue_vu`), puis bouton « Revoir le prologue de Merlin » en pied de page. Réglable : `config.js > prologue.frequence`.
- Test banc : `?prologue=1` (force), `?prologue=0` (désactive).
- Dialogue façon jeu vidéo + machine à écrire ; clic/Entrée/Espace/→ = compléter puis suivant ; ← = précédent ; Échap ou « Passer » = sortie.
- Coach aléatoire bloqué pendant le prologue, puis reprise après son délai normal.
- Textes FR **validés** (7 bulles) ; traductions IT et ES (Chili) en dur depuis V3.17.0 (`TEXTES.it/es.pages`), mêmes effets.
- Prénoms « Marie et Lorenzo » écrits en dur ; date via `{date}` (Sheet `date_mariage` ou `config.js > dateMariage`) ; lieu via `{lieu}`.
- Syntaxe des bulles : `**gras doré**`, `\n` = retour à la ligne, `[libellé](https://…)` = lien (https uniquement, nouvel onglet, cliquable une fois la bulle entièrement affichée).
- Lien bulle 7 « Jette un œil ! » → `https://www.domaine-des-hayes.fr/` (`CFG.lienLieu`, surchargeable par `config.js > prologue.lienLieu`).

## 4 bis. V3.16.0 — correctifs PC + mobile

- Conventions : « PC » = PC + tablette ; « mobile » = mobile. Livraison = zip (codecomplet.md + fichiers modifiés uniquement).
- Ouverture du grimoire : zoom prononcé (×4) centré sur le sigle BROCÉLIANDE + montée de brume de forêt, puis noir (1,6 s). Réglages : `config.js > coverTransition` (sigle en % de l'image : paysage 52/41, portrait 52/49,5). Styles : `index.html #cover-transition-v316`. Aucun filtre/flou.
- Carte du Parcours : pastilles 3 et 4 inversées (`config.js > parchmentMap.positions`) pour suivre le tracé 1→2→3→4→5. Ordre des étapes inchangé.
- Clic sur une étape (liste ou carte) : mise en évidence puis défilement direct vers sa section (même verrouillée). Textes d'aide mis à jour (FR/IT/ES).
- Typographie : aucun mot coupé (césure désactivée, mots composés et ponctuation française insécables : `app.js > motsComposesInsecables`). Titres/sous-titres ajustés pour tenir sur une ligne, avec plancher de lisibilité ; au-delà, retour entre deux mots (`app.js > ajusterLignes`, `style.css V3.16.0`).
- Badge « Nouveau » : un seul badge visible par élément (PC > 820 px : en ligne ; ≤ 820 px : en coin).

## 4 ter. V3.17.0

- Sections (Sheet onglet Etapes, démo `config.js`) : ancienne « Le Départ » supprimée ; « Présence » → **Départ** (n° 1) ; Hébergement (2), Programme (3), Plan du site (4), **Grimoire d’Or** (5, « Livre d’or des finishers », verrouillé). Identifiants démo conservés (etape-2…etape-5, + etape-6).
- Liste des étapes → sélection sur la carte (défilement vers la carte uniquement si elle n’est pas entièrement visible, donc mobile). Pastille de la carte → section correspondante.
- Barre Parcours : « km X » dans `.progress-km`, sur une ligne à part sur mobile (≤ 600 px).
- Badge « Nouveau » mobile (≤ 820 px) : clignotement `pulse` comme sur PC (désactivé si « réduire les animations »), toujours un seul badge.
- Coach (`coach.js`) : le défilement ne déplace plus Merlin et ne le fait plus partir (il repart à la fin de son animation) ; départ rapide seulement si l’invité commence à remplir un formulaire. Bulle sur une ligne (émoji compris) ; sinon 2 lignes équilibrées avec l’émoji collé au dernier mot.

## 4 quater. V3.18.0

- Langues : 1re ouverture du site (compteur `utmb_visites`, +1 par session) → changer de drapeau recharge sur la couverture et rejoue le prologue dans la nouvelle langue (`sessionStorage utmb_prologue_force`). Ouvertures suivantes → changement sur la page en cours : couverture sautée (`utmb_skip_cover`), position conservée. Si la couverture est encore fermée, elle reste affichée.
- Dossard : épinglé en biais (7°) dans le coin haut droit de la section d’inscription (type `presence`), numéro + nom, mémorisé (`utmb_dossard`) ; badge « Nouveau » masqué dans cette section quand le dossard est présent ; en-tête rehaussé ≤ 900 px.
- D+ : colonne `altitude` du Sheet affichée « 475m D+ » après le km (liste, barre de progression, sections) ; masquée si vide ou 0.
- Carte : pastille 1 sur le symbole ▶ Départ (23,57 % / 22,17 %) ; étiquette des pastilles du haut (y < 30 %) affichée dessous pour ne pas masquer BY UTMB.
- Formulaires : bouton d’envoi atténué tant qu’une réponse obligatoire manque, rose vif + halo pulsé (opacité/échelle) dès que tout est renseigné (`app.js > majPret`).
- Pied de page : version retirée ; bouton « 😈 Embêter le coach » → 4 animations tirées au sort (agacé, trépigne, sursaut, boude), un message par animation (FR/IT/ES), jamais deux fois la même d’affilée, une seule à la fois.

## 4 quinquies. V3.19.0

- Bannière : étapes (#navLinks) masquées sur la couverture, pendant l’ouverture et pendant le prologue (classes body book-closed / book-opening / prologue-ouvert) ; apparition en fondu à l’arrivée sur la Préface.
- Chapitre I renommé **Préface / Prefazione / Prefacio** (i18n programme_title) ; prologue bulle 5 mis à jour dans les 3 langues. L’étape « Programme » du Sheet garde son nom.
- Traductions : audit IT/ES-Chili de i18n.js (calques corrigés, « ENTREN EN LA LEYENDA », « largada », « fundo », « n. » en italien…) ; textes statiques traduits (titre et légende de la carte, mention légale, libellés d’accessibilité : data-i18n, data-i18n-aria, data-i18n-alt).
- Textes du Google Sheet (Etapes, Hebergements, Programme) : dictionnaire FR → IT/ES dans i18n.js > UTMB_SHEET_I18N, appliqué par app.js > traduireSheet (clé = texte français, insensible à la casse/apostrophes/espaces ; sans traduction → français). Les Questions sont traduites côté Apps Script (paramètre lang envoyé par le site), corrigeables via l’onglet Corrections_traduction.
- « Réduire les animations » (iOS/Android) : version douce au lieu d’aucune animation — couverture : brume en fondu puis noir (1,3 s, sans zoom) ; prologue : machine à écrire, fondus, scintillement des lucioles, sans zoom/saut/déplacement. Sélecteurs #bookCover / #prologue + !important pour primer sur la règle générale de style.css.

## 4 sexies. V3.20.0

- Bannière : bouton « Installer l’appli » déplacé juste à droite des drapeaux (.nav-row).
- Préface : « carnet de route » → « carnet de course » / « diario di gara » / « libreta de carrera ».
- Préface : 7e étape fixe « Ligne d’arrivée : le Domaine des Hayes » (i18n lieu_titre / lieu_desc / lieu_btn / lieu_aria), bouton « Ouvrir l’itinéraire » → config.js > programmeLieu.lien (https://maps.app.goo.gl/UE8BKvZLShTv4m8RA), ajoutée après le programme (Sheet ou i18n). Désactivable : programmeLieu.actif = false.
- Émojis jamais en italique : app.js > emojisDroits isole chaque émoji (#programme, #parcours, #sections, #galerie, pied de page) dans .emoji-droit (font-style normal) ; ©®™ exclus.
- Sheet IT/ES : « Ravito » (et Ravito 1-4, Ristoro, Avituallamiento) → « Stazione di rifornimento » / « Estación de repostaje » ; « Base vie » et « alloggi » → « Alloggi ».

## 4 septies. V3.21.0

- Prologue : texte FR bulle 6 modifié par Lorenzo (« Confirme d’abord ta présence… ») ; IT/ES adaptés.
- Préface, 7e étape : titre « Le Domaine des Hayes » / « Il … » / « El … » ; bouton « 🧭 Repérage → » / « Ricognizione » / « Reconocimiento ».
- Colonne cp (points de passage) : dictionnaire dédié i18n.js > UTMB_SHEET_I18N_CP, appliqué après la traduction automatique de l’Apps Script (clés FR + formes déjà traduites : alloggi, Alojamiento, Ristoro, Avituallamiento…). « Base vie » → « Base vita » / « Base de vida » ; « Ravito N » → « Stazione di rifornimento N » / « Estación de repostaje N ».
- Studio typographique (app.js > appliquerTypographieStudio) : un élément en ligne (span, strong, em, a…) de même taille que son parent hérite au lieu d’être redimensionné séparément. Corrige « après-midi » plus gros dans les titres de la Préface quand les réglages typo_ du Sheet ne sont pas à 100 %.

## 4 octies. V3.22.0

- Dossard : « BROCÉLIANDE » toujours sur une ligne (nowrap + app.js > ajusterDossard réduit la taille si le mot déborde ; relancé après chargement des polices et redimensionnement).
- Préface, 7e étape « Repérage » : lien → https://maps.app.goo.gl/z5VJ2sSdPPpp2JuVA?g_st=aw (config.js > programmeLieu.lien).

## 4 nonies. V3.23.0

- Appli installée : nom « M&L » (index.html : apple-mobile-web-app-title et application-name, modifiés par Lorenzo en V3.22.1). manifest.webmanifest (name / short_name) non suivi dans ce code complet.
- Zone d’accès coureurs : « Saisissez le code secret. » / « Inserite il codice segreto. » / « Ingresen el código secreto. » ; champ « Sésame… » / « Sesamo… » / « Sésamo… » ; message d’erreur sans mention du faire-part.
- Bouton « Entrer sur le parcours » : libellé centré ; mis en lumière (rose + halo, même rendu que les formulaires) dès qu’un code est saisi, même erroné (app.js > gate, style.css V3.23.0).

## 4 decies. V3.24.0

- Mobile (≤ 820 px), liste des étapes du Parcours : badge « Nouveau » décalé vers la gauche (right 2,05 rem ≤ 600 px ; 2,35 rem ≤ 820 px) et réserve de texte élargie (padding-right 6,6 rem) : il ne chevauche plus la coche de l’étape sélectionnée, quelle que soit l’étape et la langue.

## 4 undecies. V3.25.0

- Mobile (≤ 820 px), liste des étapes : la réserve pour le badge « Nouveau » ne s’applique plus qu’au titre (.cp-title padding-right 5,2 rem / 4,9 rem ≤ 600 px) ; la ligne d’infos (.cp-meta : cp · lieu · km · D+) reprend toute la largeur, en nowrap, ajustée sur une ligne par app.js > ajusterLignes (plancher 9 px ; au-delà, retour entre deux mots).

## 4 duodecies. V3.26.0

- D+ (sections et liste des étapes) : même taille que le reste de la ligne. Cause : le Studio typographique redimensionnait le span .dplus seul (son parent div .stage-cp n'étant pas dans sa liste) ; correctif app.js > appliquerTypographieStudio (comparaison avec la taille réelle du parent) + style.css `.dplus{font-size:inherit!important}`.
- Retour à la ligne : le D+ est un bloc insécable (« 2 758m D+ » entier) et le « · » reste collé au texte précédent (séparateur `\u00A0· `) : en cas de besoin, tout le dénivelé passe sur la ligne suivante.

## 4 terdecies. V3.27.0

- Prologue, bulle 6 : phrase FR ajoutée par Lorenzo sur l’installation de l’app (« N’hésite pas à installer l’app… (repère le 📲) ») ; traduite en IT (« Non esitare a installare l’app… (cerca il 📲) ») et ES (« No dudes en instalar la app… (busca el 📲) »).
- Boutons-pastilles (.btn : « Valider mon inscription », « Envoyer », « Entrer sur le parcours »…) : libellé toujours centré (justify-content/text-align center), y compris en pleine largeur.

## 4 quaterdecies. V3.28.0

- Formulaire Hébergement envoyé : confirmation par Merlin (événement coach « hebergement », 3 messages tirés au sort FR/IT/ES, hochement de tête + petit saut). Remplace l’ancien événement « matos » (le rappel matos reste dans le message sous le formulaire). Respecte les réglages Coach (masqué / réduire les animations = pas d’apparition).
- Section Hébergement : mention « ✓ Réponse enregistrée » / « ✓ Risposta registrata » / « ✓ Respuesta registrada » en biais (6°) en haut à droite dès que formsFaits().hebergement existe (app.js > majTamponsSections) ; une seule ligne garantie (nowrap + app.js > ajusterTampons) ; badge « Nouveau » masqué dans cette section ; en-tête rehaussé ≤ 900 px.

## 4 quindecies. V3.29.0

- Formulaires (Départ, Hébergement, formulaire:x) : mention « ✓ Vous avez déjà répondu depuis cet appareil. » / « ✓ Avete già risposto da questo dispositivo. » / « ✓ Ya respondieron desde este dispositivo. » sous le bouton d’envoi, affichée si formsFaits()[type] existe (app.js > majTamponsSections, i18n deja_repondu, style.css .form-deja). Mise à jour au rendu, après envoi et après vérification auprès du Sheet.

## 4 sedecies. V3.30.0

- « Embêter le coach » (coach.js uniquement) : 4 répliques par animation (agacé, trépigne, sursaut, boude) soit 16 au total, FR/IT/ES. Animation tirée au sort (jamais deux fois la même d'affilée), puis réplique tirée au sort parmi les 4 de cette animation (jamais la même réplique deux fois de suite). Les 4 répliques d'origine sont conservées.
- Mémoire de l'appareil (localStorage : utmb_forms, utmb_dossard, utmb_prologue_vu, utmb_visites, utmb_lang…) : jamais effacée par une publication. Elle n'est perdue que si l'adresse du site change (autre domaine / autre nom de dépôt GitHub) ou si une clé est renommée dans le code.

## 5. Points ouverts
- Onglet Corrections_traduction : vérifier qu’aucune ligne ne remplace « Alloggi » / « Stazione di rifornimento » par une autre forme (les corrections s’appliquent après le dictionnaire).

- Sheet : étape 1 encore intitulée « Présence » (à renommer « Départ » si souhaité) ; « Ravito 3 » sans « Ravito 2 ».
- Coach Merlin reste désactivé si « Réduire les animations » est activé.
- Ligne méta des étapes (`.stage-cp`) : peut tenir sur 2 lignes sur mobile (coupure entre deux mots uniquement).

## 6. Code complet

### `index.html`

~~~~html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex, nofollow">
  <meta name="theme-color" content="#071c14">
  <title>UTMB WEDDING SERIES — BROCÉLIANDE</title>
  <!-- Appli (écran d'accueil) -->
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="icons/icon-192.png" type="image/png">
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="M&amp;L">
  <meta name="application-name" content="M&amp;L">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <!-- Polices chargées sans bloquer l'affichage -->
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@400;500;600;700;800&family=Cinzel+Decorative:wght@400;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&family=Montserrat:wght@600;700;800;900&family=Oswald:wght@500;600;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <!-- Connexions anticipées : données (Apps Script) et carte (chargée seulement à l'approche) -->
  <link rel="preconnect" href="https://script.google.com">
  <link rel="preconnect" href="https://script.googleusercontent.com">
  <link rel="dns-prefetch" href="https://unpkg.com">
  <link rel="stylesheet" href="style.css?v=3.30.0">

  <!-- V3.11.0 — couverture responsive, Studio et entrée cinématique -->
  <style id="cover-v350">
    .book-cover-screen {
      --cover-zoom: 1;
      --cover-zoom-mobile: 1;
      --cover-title-x: 52.5%;
      --cover-title-y: 67.5%;
      --cover-title-x-mobile: 52.5%;
      --cover-title-y-mobile: 74%;
      --cover-title-size: 22px;
      --cover-title-size-mobile: 16px;
      --cover-image-x: 50%;
      --cover-image-y: 50%;
      --cover-image-x-mobile: 50%;
      --cover-image-y-mobile: 50%;
      --cover-countdown-x: 50%;
      --cover-countdown-bottom: 16px;
      --cover-countdown-scale: 1;
      --cover-countdown-x-mobile: 50%;
      --cover-countdown-bottom-mobile: 11.52px;
      --cover-countdown-scale-mobile: 1;
      position: fixed;
      inset: 0;
      z-index: 40;
      display: grid;
      place-items: center;
      width: 100vw;
      height: 100svh;
      min-height: 100vh;
      overflow: hidden;
      margin: 0;
      padding: 0;
      background: #030906;
      perspective: 1800px;
      isolation: isolate;
      opacity: 1;
      transition: background-color .34s ease;
    }
    .book-cover-screen::before {
      content: "";
      position: absolute;
      inset: -2rem;
      z-index: -2;
      background: url("assets/cover/cover-main-v333.png") center/cover no-repeat;
      filter: blur(13px) brightness(.48) saturate(.82);
      transform: scale(1.08);
    }
    .book-cover-screen::after {
      content: "";
      position: absolute;
      inset: 0;
      z-index: -1;
      pointer-events: none;
      background: radial-gradient(circle at 50% 48%, transparent 24%, rgba(1,10,7,.52) 100%);
      transition: background .7s ease;
    }
    .book-cover-hit {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 0;
      border: 0;
      overflow: hidden;
      cursor: pointer;
      color: inherit;
      background: transparent;
      -webkit-tap-highlight-color: transparent;
    }
    .book-cover-hit:focus-visible { outline: 2px solid #d7aa5b; outline-offset: -5px; }
    .book-cover-art {
      position: relative;
      display: block;
      width: 100vw;
      height: 100svh;
      max-width: none;
      max-height: none;
      margin: 0;
      padding: 0;
      overflow: hidden;
      transform-origin: 8% 50%;
      container-type: inline-size;
      transform-style: preserve-3d;
      transition: transform .66s cubic-bezier(.16,.76,.2,1), opacity .54s ease .08s, filter .58s ease;
    }
    .book-cover-visual,
    .book-cover-picture {
      position: absolute;
      inset: 0;
      display: block;
      width: 100%;
      height: 100%;
    }
    .book-cover-visual {
      transform: scale(var(--cover-zoom, 1));
      transform-origin: 50% 50%;
      transition: transform .3s ease;
    }
    .book-cover-picture { overflow: hidden; }
    .book-cover-picture img {
      display: block;
      width: 100%;
      height: 100%;
      max-width: none;
      object-fit: cover;
      object-position: var(--cover-image-x, 50%) var(--cover-image-y, 50%);
      transform: none;
      filter: none;
    }
    .cover-inscription-localized {
      position: absolute;
      z-index: 2;
      left: var(--cover-title-x, 52.5%);
      top: var(--cover-title-y, 67.5%);
      display: flex;
      align-items: center;
      justify-content: center;
      box-sizing: border-box;
      width: min(92vw, 1000px);
      max-width: none;
      margin: 0;
      padding: 0 clamp(28px, 4vw, 72px);
      overflow: visible;
      transform: translate(-50%, -50%);
      white-space: nowrap;
      text-align: center;
      pointer-events: none;
      font-family: "Cinzel Decorative", "Cinzel", Georgia, serif;
      font-size: var(--cover-title-size, 22px);
      font-weight: 700;
      line-height: 1;
      letter-spacing: .01em;
      text-transform: uppercase;
      color: #c49a53;
      -webkit-text-fill-color: transparent;
      -webkit-text-stroke: .22px #5e3a16;
      background: linear-gradient(105deg,#8e642d 0%,#c49a53 35%,#f5dda0 49%,#c49a53 63%,#8e642d 100%);
      background-size: 260% 100%;
      background-clip: text;
      -webkit-background-clip: text;
      filter: drop-shadow(0 1px 0 rgba(44,25,8,.78));
      text-shadow: none;
      animation: cover-inscription-shimmer 3.4s ease-in-out infinite;
    }
    @keyframes cover-inscription-shimmer {
      0%,28% { background-position: 100% 50%; }
      62%,100% { background-position: -100% 50%; }
    }
    .book-cover-screen.is-opening { pointer-events: none; opacity: 1; background-color: #000; }
    .book-cover-screen.is-opening::after { background: rgba(0,0,0,1); }
    .book-cover-screen.is-opening .book-cover-art {
      transform: scale(1.48) translateZ(150px);
      transform-origin: 50% 50%;
      filter: brightness(.04) blur(3px);
      opacity: 0;
    }

    @media (max-width: 600px) {
         /* Mobile : visuel vertical V2 fourni, affiché en plein écran sans déformation. */
       .book-cover-screen {
          padding: 0;
          background: #020805;
       }
       .book-cover-screen::before { display: none; }
       .book-cover-screen::after { background: radial-gradient(circle at 50% 48%, transparent 42%, rgba(0,0,0,.38) 100%); }
       .book-cover-art {
          width: 100vw;
          height: 100svh;
          aspect-ratio: auto;
          max-width: none;
          max-height: none;
          overflow: hidden;
          filter: none;
         box-shadow: none;
       }
       .book-cover-visual { transform: scale(var(--cover-zoom-mobile, 1)); }
        .book-cover-picture { overflow: hidden; }
        .book-cover-picture img { object-fit: cover; object-position: var(--cover-image-x-mobile, 50%) var(--cover-image-y-mobile, 50%); }
       .cover-inscription-localized {
         left: var(--cover-title-x-mobile, 57.5%);
         top: var(--cover-title-y-mobile, 74%);
         width: 63%;
         max-width: none;
         padding: 0;
          font-size: var(--cover-title-size-mobile, 16px);
         letter-spacing: 0;
       }
     }
    @media (prefers-reduced-motion: reduce) {
      .book-cover-screen, .book-cover-art, .book-cover-visual { transition: none; }
      .book-cover-screen.is-opening { opacity: 0; }
      .book-cover-screen.is-opening .book-cover-art { transform: none; opacity: 1; filter: none; }
    }
  </style>

  <!-- V3.14.0 — cadrage plein écran + modèle ancré sur l'image (profils paysage/portrait).
       Les valeurs sont centralisées dans config.js > coverAnchors ; réglage visuel : ?reglage=1 -->
  <style id="cover-anchored-v3131">
    html,body{width:100%;max-width:100%;overflow-x:hidden}
    body.book-closed{margin:0!important;background:#03100b!important}
    .book-cover-screen{
      position:fixed!important;inset:0!important;width:100%!important;max-width:100%!important;
      height:100vh!important;height:100dvh!important;min-height:100vh!important;min-height:100dvh!important;
      margin:0!important;padding:0!important;overflow:hidden!important;place-items:stretch!important;
      background:#03100b!important;isolation:isolate;
    }
    /* Le flou de fond a été supprimé : il provoquait un voile supérieur sur iOS. */
    .book-cover-screen::before{display:none!important;content:none!important;filter:none!important}
    .book-cover-screen::after{
      content:""!important;display:block!important;position:absolute!important;inset:0!important;z-index:1!important;
      pointer-events:none!important;background:radial-gradient(circle at 50% 48%,transparent 50%,rgba(0,7,4,.18) 100%)!important;
      filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    }
    .book-cover-hit{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:hidden!important;place-items:stretch!important}
    .book-cover-art{
      position:absolute!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;
      margin:0!important;padding:0!important;overflow:hidden!important;aspect-ratio:auto!important;box-shadow:none!important;
      transform:none!important;filter:none!important;-webkit-filter:none!important;container-type:normal!important;
    }
    /* Le cadre dépasse toujours le viewport dans les deux axes : aucune bande noire possible. */
    .book-cover-visual{
      position:absolute!important;z-index:0!important;left:var(--cover-frame-x,50%)!important;top:var(--cover-frame-y,50%)!important;
      width:max(100vw,calc(100dvh * var(--cover-art-ratio,1.5)))!important;
      height:max(100dvh,calc(100vw / var(--cover-art-ratio,1.5)))!important;
      max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;
      transform:translate(-50%,-50%) scale(var(--cover-frame-zoom,1.01))!important;
      transform-origin:50% 50%!important;overflow:visible!important;container-type:inline-size!important;
      transition:transform .22s ease!important;filter:none!important;-webkit-filter:none!important;
    }
    .book-cover-picture{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;overflow:hidden!important}
    .book-cover-picture img{
      display:block!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;
      object-fit:fill!important;object-position:center!important;transform:none!important;
      filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    }
    .cover-inscription-localized{
      position:absolute!important;z-index:3!important;left:var(--cover-title-x,53.6%)!important;top:var(--cover-title-y,68.5%)!important;
      width:var(--cover-title-width,72cqw)!important;max-width:none!important;padding:0!important;margin:0!important;
      transform:translate(-50%,-50%)!important;font-size:var(--cover-title-size,1.88cqw)!important;
      line-height:1!important;white-space:nowrap!important;overflow:visible!important;
      filter:drop-shadow(0 1px 0 rgba(44,25,8,.78))!important;
    }
    /* V3.14.0 — chrono ancré : sa largeur est un % de l'image et TOUT le bloc
       (textes, marges, arrondis) est proportionnel à cette largeur. */
    .cover-countdown{
      --cc-w:min(var(--cover-countdown-width,27cqw),calc(100vw - 1rem));
      position:absolute!important;z-index:4!important;left:var(--cover-countdown-x,53%)!important;top:var(--cover-countdown-y,86.7%)!important;bottom:auto!important;
      width:var(--cc-w)!important;max-width:none!important;box-sizing:border-box!important;
      font-size:calc(var(--cc-w) * .0423)!important;
      transform:translate(-50%,-50%)!important;transform-origin:50% 50%!important;
      padding:.42em .6em .48em!important;gap:.25em!important;border:1px solid rgba(227,195,123,.92)!important;
      outline:1px solid rgba(184,139,69,.78)!important;outline-offset:.14em!important;border-radius:.77em!important;
      background:linear-gradient(145deg,rgba(5,29,20,.94),rgba(12,54,39,.91))!important;
      box-shadow:0 .6em 1.45em rgba(0,0,0,.42),inset 0 0 0 1px rgba(255,244,208,.16)!important;
      backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    }
    .cover-countdown-label{font-size:max(6px,.42em)!important;letter-spacing:.20em!important}
    .cover-countdown-grid{gap:.14em!important}
    .cover-countdown-grid>span{padding:.09em .26em!important}
    .cover-countdown-grid strong{font-size:1em!important}
    .cover-countdown-grid small{font-size:max(6px,.39em)!important;margin-top:.18em!important}
    .book-cover-screen.is-opening .book-cover-art{
      transform:scale(1.48)!important;transform-origin:50% 50%!important;opacity:0!important;
      filter:brightness(.04)!important;-webkit-filter:brightness(.04)!important;
    }
    @media(max-width:600px){
      .book-cover-screen::after{background:linear-gradient(180deg,rgba(0,8,5,.03),rgba(0,8,5,.10))!important}
      .nav{background:#062219!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;filter:none!important;-webkit-filter:none!important}
      .nav *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
      .cover-inscription-localized{filter:none!important;-webkit-filter:none!important}
    }
    @media(prefers-reduced-motion:reduce){.book-cover-visual{transition:none!important}}
  </style>
  <!-- V3.16.0 — ouverture du grimoire : zoom prononcé vers le sigle BROCÉLIANDE + montée de brume, puis noir.
       Centre du zoom calculé par cover.js (config.js > coverTransition). Aucun flou (voile iOS). -->
  <style id="cover-transition-v316">
    .book-cover-screen.is-opening{background:#000!important}
    .book-cover-screen.is-opening .book-cover-art{
      transform:none!important;filter:none!important;-webkit-filter:none!important;opacity:1!important;
      transition:none!important;transform-origin:var(--zoom-ox,50%) var(--zoom-oy,45%)!important;
      animation:cover-zoom-sigle var(--zoom-duree,1.6s) cubic-bezier(.55,.02,.3,1) forwards;will-change:scale;
    }
    @keyframes cover-zoom-sigle{from{scale:1}to{scale:var(--zoom-fin,4)}}
    .book-cover-screen.is-opening .cover-countdown{opacity:0!important;transition:opacity .25s ease!important}
    .cover-brume{position:absolute;inset:0;z-index:8;pointer-events:none;overflow:hidden}
    .cover-brume i{position:absolute;display:block;opacity:0}
    /* Brume de forêt : blanc légèrement verdâtre, en nappes qui montent depuis le bas. */
    .cover-brume .cb-1{inset:-20% -30%;
      background:radial-gradient(60% 45% at 30% 80%,rgba(226,238,228,.85),rgba(226,238,228,0) 70%),
                 radial-gradient(55% 40% at 75% 85%,rgba(214,231,219,.8),rgba(214,231,219,0) 70%);
      animation:cover-brume-a var(--zoom-duree,1.6s) ease-out forwards}
    .cover-brume .cb-2{inset:-25% -35%;
      background:radial-gradient(50% 38% at 60% 55%,rgba(236,244,238,.75),rgba(236,244,238,0) 70%),
                 radial-gradient(45% 35% at 20% 40%,rgba(220,234,224,.6),rgba(220,234,224,0) 70%);
      animation:cover-brume-b var(--zoom-duree,1.6s) ease-in-out forwards}
    .cover-brume .cb-3{inset:0;background:radial-gradient(circle at var(--zoom-ox,50%) var(--zoom-oy,45%),rgba(244,248,244,.9),rgba(230,240,233,.7) 45%,rgba(205,222,210,.55));
      animation:cover-brume-c var(--zoom-duree,1.6s) ease-in forwards}
    .cover-brume .cb-noir{inset:0;background:#000;animation:cover-noir var(--zoom-duree,1.6s) ease-in forwards}
    @keyframes cover-brume-a{0%{opacity:0;transform:translate3d(0,18%,0) scale(1)}55%{opacity:.9}100%{opacity:.95;transform:translate3d(-4%,-6%,0) scale(1.25)}}
    @keyframes cover-brume-b{0%,10%{opacity:0;transform:translate3d(0,22%,0) scale(1.1)}60%{opacity:.85}100%{opacity:.9;transform:translate3d(5%,-4%,0) scale(1.35)}}
    @keyframes cover-brume-c{0%,30%{opacity:0}72%{opacity:.92}100%{opacity:1}}
    @keyframes cover-noir{0%,68%{opacity:0}100%{opacity:1}}
    /* V3.19.0 — « Réduire les animations » (réglage d'accessibilité iOS/Android) : version douce,
       sans zoom ni mouvement — brume en fondu puis noir. Les sélecteurs #bookCover l'emportent
       sur la règle générale de style.css qui coupe toutes les animations. */
    @media (prefers-reduced-motion:reduce){
      #bookCover.book-cover-screen.is-opening{opacity:1!important}
      #bookCover.is-opening .book-cover-art{animation:none!important}
      #bookCover .cover-brume .cb-1{animation:cover-brume-doux var(--zoom-duree,1.3s) ease-out forwards!important}
      #bookCover .cover-brume .cb-2{display:none}
      #bookCover .cover-brume .cb-3{animation:cover-brume-c var(--zoom-duree,1.3s) ease-in forwards!important}
      #bookCover .cover-brume .cb-noir{animation:cover-noir var(--zoom-duree,1.3s) ease-in forwards!important}
    }
    @keyframes cover-brume-doux{0%{opacity:0}60%{opacity:.85}100%{opacity:.9}}
  </style>
</head>
<body class="chargement book-closed">

  <!-- Porte d'accès (si code activé) -->
  <div id="gate" class="gate" hidden>
    <form id="gateForm" class="gate-card" autocomplete="off">
      <div class="gate-badge">UTMB WEDDING SERIES</div>
      <div class="lang lang-gate" data-lang-switch></div>
      <h2 data-i18n="gate_titre">Zone d'accès coureurs</h2>
      <p data-i18n="gate_texte">Saisissez le code secret.</p>
      <input id="gateInput" type="password" data-i18n-ph="gate_ph" placeholder="Sésame…" aria-label="Code" required>
      <button type="submit" class="btn btn-gold" data-i18n="gate_btn">Entrer sur le parcours</button>
      <p id="gateError" class="gate-error" aria-live="polite"></p>
    </form>
  </div>

  <!-- Navigation -->
  <header class="nav" id="nav">
    <div class="nav-brand">
      <div class="nav-row">
        <a href="#programme" class="nav-logo nav-logo-broceliande" aria-label="BROCÉLIANDE — accueil">
          <span class="nav-logo-main">BROCÉLIANDE</span>
          <span class="nav-logo-stack"><strong>ULTRA TRAIL DU MARIAGE BOSSI</strong></span>
        </a>
        <div class="lang" data-lang-switch role="group" aria-label="Langue / Lingua / Idioma"></div>
        <!-- V3.20.0 — « Installer l'appli » juste à droite des drapeaux -->
        <button type="button" class="btn-install" id="btnInstall" hidden><span class="bi-ico" aria-hidden="true">📲</span><span class="bi-txt" data-i18n="installer_court">Installer l'appli</span></button>
      </div>
    </div>
    <div class="nav-right">
      <nav id="navLinks" class="nav-links" aria-label="Sections"></nav>
    </div>
  </header>

  <!-- Couverture photoréaliste : visuel conservé, inscription HTML identique en FR/IT/ES. -->
  <section class="book-cover-screen" id="bookCover" aria-label="Couverture du grimoire BROCÉLIANDE" data-i18n-aria="cover_section_aria">
    <button type="button" class="book-cover-hit" id="bookCoverOpen" aria-controls="programme" data-i18n-aria="cover_aria">
      <span class="book-cover-art">
        <span class="book-cover-visual">
          <picture class="book-cover-picture" aria-hidden="true">
            <source media="(orientation: portrait)" srcset="assets/cover/Accueil_Mobile_Reference_V2.0.jpg">
             <img src="assets/cover/cover-main-v333.png" width="1536" height="1024" alt="" decoding="sync" fetchpriority="high">
          </picture>
          <span class="cover-inscription-localized" data-i18n="cover_enter">ENTREZ DANS LA LÉGENDE</span>
          <span class="cover-countdown" id="coverCountdown" role="timer" aria-live="off" hidden>
          <span class="cover-countdown-label" data-i18n="countdown_label">Avant le grand départ</span>
          <span class="cover-countdown-grid">
            <span><strong id="ccJ">0</strong><small data-i18n="jours">jours</small></span>
            <span><strong id="ccH">00</strong><small data-i18n="heures">heures</small></span>
            <span><strong id="ccM">00</strong><small data-i18n="min">min</small></span>
            <span><strong id="ccS">00</strong><small data-i18n="sec">sec</small></span>
          </span>
          </span>
        </span>
        <span class="sr-only" data-i18n="cover_hint">Ouvrir le grimoire</span>
      </span>
    </button>
  </section>

  <!-- Accueil -->
  <section class="hero" id="top" hidden aria-hidden="true">
    <div class="hero-bg" id="heroBg"></div>
    <div class="hero-veil"></div>
    <div class="hero-content">
      <div class="hero-copy">
        <p class="hero-kicker" id="heroLieu"></p>
        <div class="series-lockup" aria-label="UTMB Wedding Series">
          <span class="series-utmb">UTMB</span>
          <span class="series-stack"><strong>WEDDING SERIES</strong></span>
        </div>
        <picture class="hero-brand" aria-hidden="true">
          <source srcset="assets/brand/logo-broceliande-nature.webp" type="image/webp">
          <img class="hero-brand-logo" src="assets/brand/logo-broceliande-nature.png" alt="" width="1536" height="1024" decoding="async" fetchpriority="high">
        </picture>
        <h1 class="sr-only" id="heroTitre">BROCÉLIANDE</h1>
        <p class="sr-only" id="heroSousTitre">Ultra Trail du Mariage Bossi</p>
        <p class="hero-names" id="heroPrenoms"></p>
        <p class="hero-date" id="heroDate"></p>
        <div class="hero-panels" aria-label="Informations avant le départ">
          <div class="chrono" id="chrono" hidden>
            <div><span id="cJ">0</span><small data-i18n="jours">jours</small></div>
            <div><span id="cH">00</span><small data-i18n="heures">heures</small></div>
            <div><span id="cM">00</span><small data-i18n="min">min</small></div>
            <div><span id="cS">00</span><small data-i18n="sec">sec</small></div>
          </div>
          <!-- Altimètre : l'altitude monte au fil des jours -->
          <div class="alti" id="alti" hidden>
            <svg class="alti-svg" viewBox="0 0 300 70" preserveAspectRatio="none" aria-hidden="true">
              <defs><clipPath id="altiClip"><rect id="altiClipRect" x="0" y="0" width="0" height="70"/></clipPath></defs>
              <path id="altiBase" class="alti-base"/>
              <path id="altiFill" class="alti-fill" clip-path="url(#altiClip)"/>
              <circle id="altiDot" class="alti-dot" r="5" cx="0" cy="62"/>
            </svg>
            <div class="alti-txt">
              <span class="alti-label" data-i18n="alti_label">Altitude du jour</span>
              <strong><span id="altiVal">0</span> m</strong>
              <span class="alti-max" id="altiMax"></span>
            </div>
          </div>
        </div>
      </div>
    </div>
    <a href="#parcours" class="btn btn-gold btn-lg hero-cta" data-i18n="cta">Prendre le départ ↓</a>
    <div class="dossard" id="dossard" hidden>
      <div class="dossard-top" data-i18n="dossard_top">UTMB WEDDING SERIES · Finisher en devenir</div>
      <div class="dossard-num" id="dossardNum">000</div>
      <div class="dossard-name" id="dossardName"></div>
    </div>
  </section>

  <!-- Mot d'accueil + bandeau photos -->
  <section class="intro" hidden aria-hidden="true">
    <p id="introMessage" class="intro-message"></p>
    <div class="strip" id="strip" hidden><div class="strip-track" id="stripTrack"></div></div>
  </section>

  <!-- Programme — frise visuelle, deux colonnes PC/tablette et une seule page continue mobile -->
   <section class="programme-grimoire ancient-page-section" id="programme" aria-labelledby="programmeTitle">
     <div class="programme-book programme-panel">
       <header class="programme-heading">
         <span class="eyebrow" data-i18n="programme_chapter">Chapitre I</span>
         <h2 id="programmeTitle" data-i18n="programme_title">Préface</h2>
         <p data-i18n="programme_intro">Le déroulé du week-end, consigné dans le carnet de course.</p>
       </header>
       <div class="programme-timeline" aria-label="Les sept moments du week-end" data-i18n-aria="programme_aria">
         <div class="programme-list" id="programmeCol1"></div>
         <div class="programme-list" id="programmeCol2"></div>
       </div>
     </div>
   </section>

   <!-- Bandeau de photos : alimenté par le dossier « bandeau » du système existant. -->
  <section class="memory-ribbon" id="souvenirs" hidden aria-labelledby="memoryRibbonTitle">
    <div class="memory-ribbon-heading">
       <h2 id="memoryRibbonTitle" data-i18n="memory_title">SOUVENIRS DE ROUTE</h2>
     </div>
    <div class="strip memory-strip"><div class="strip-track" id="memoryRibbonTrack"></div></div>
  </section>

  <!-- Parcours — double page de grimoire + carte fictive interactive -->
  <section class="parcours parcours-grimoire" id="parcours">
    <div class="parcours-book" role="region" aria-labelledby="parcoursTitle">
      <article class="book-page parcours-folio parcours-folio-index">
        <div class="folio-ornament folio-ornament-tl" aria-hidden="true"></div>
        <div class="folio-ornament folio-ornament-br" aria-hidden="true"></div>
        <header class="parcours-heading">
          <span class="eyebrow" data-i18n="parcours_chapter">Chapitre II</span>
          <h2 id="parcoursTitle" data-i18n="parcours_titre">Le Parcours</h2>
          <p class="parcours-lead" data-i18n="parcours_intro">Touchez une étape pour la situer sur la carte, puis sa pastille pour vous y rendre.</p>
        </header>
        <div class="progress parcours-progress">
          <div class="progress-bar"><span id="progressFill"></span></div>
          <p id="progressText"></p>
        </div>
        <h3 class="stage-index-title" data-i18n="parcours_legend">Les cinq haltes du parcours</h3>
        <div class="mobile-stage-window" id="mobileStageWindow"><nav class="cp-panel stage-index" id="cpPanel" aria-label="Étapes du parcours" data-i18n-aria="stages_aria"></nav></div>
        <span class="folio-number" aria-hidden="true">III</span>
      </article>

      <article class="book-page parcours-folio parcours-folio-map">
        <div class="folio-ornament folio-ornament-tr" aria-hidden="true"></div>
        <div class="folio-ornament folio-ornament-bl" aria-hidden="true"></div>
        <header class="parchment-map-heading">
          <span class="map-kicker">BROCÉLIANDE</span>
          <h3 data-i18n="map_title">Terres de légendes</h3>
        </header>
        <div class="parchment-map-figure" id="parchmentMap" role="group" aria-label="Carte interactive du parcours de Brocéliande" data-i18n-aria="map_aria">
          <picture>
            <source srcset="assets/map/carte-broceliande.webp" type="image/webp">
            <img src="assets/map/carte-broceliande-source.png" alt="Carte parchemin des Terres de légendes" data-i18n-alt="map_alt" width="1536" height="1024" loading="lazy" decoding="async">
          </picture>
          <div class="map-markers" id="mapMarkers"></div>
        </div>
        <p class="map-hint" data-i18n="map_hint">Touchez une pastille pour rejoindre l’étape.</p>
        <span class="folio-number" aria-hidden="true">IV</span>
      </article>
    </div>
  </section>

  <!-- Étapes / sections -->
  <main id="sections" class="sections" aria-busy="true"><div class="loader"><span class="loader-dot"></span><span data-i18n="chargement">Chargement du parcours…</span></div></main>

  <!-- Galerie -->
  <section class="galerie" id="galerie" hidden>
    <div class="section-head">
      <span class="eyebrow" data-i18n="galerie_eyebrow">Souvenirs de sentiers</span>
      <h2 data-i18n="galerie">Galerie</h2>
    </div>
    <div class="grid" id="galerieGrid"></div>
  </section>

  <footer class="footer" id="footer">
    <p><strong>UTMB WEDDING SERIES</strong> · Ultra Trail du Mariage Bossi</p>
    <p class="footer-disclaimer" data-i18n="footer_disclaimer">Création privée et parodique — sans affiliation ni partenariat avec UTMB® World Series.</p>
    <button type="button" class="coach-toggle coach-embeter" id="coachEmbeter" hidden></button>
    <button type="button" class="coach-toggle" id="coachToggle" hidden></button>
  </footer>

  <!-- Visionneuse -->
  <div class="lightbox" id="lightbox" hidden role="dialog" aria-modal="true">
    <button type="button" class="lb-close" id="lbClose" aria-label="✕">✕</button>
    <button type="button" class="lb-nav lb-prev" id="lbPrev" aria-label="‹">‹</button>
    <img id="lbImg" alt="">
    <button type="button" class="lb-nav lb-next" id="lbNext" aria-label="›">›</button>
    <span class="lb-count" id="lbCount" aria-live="polite"></span>
  </div>

  <!-- Aide installation iPhone -->
  <div class="modal" id="iosModal" hidden>
    <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="iosTitre">
      <button type="button" class="lb-close" id="iosClose" aria-label="✕">✕</button>
      <h3 id="iosTitre" data-i18n="ios_titre">Ajouter à l'écran d'accueil</h3>
      <ol>
        <li data-i18n="ios_1">Touchez le bouton Partager (carré avec une flèche) en bas de Safari.</li>
        <li data-i18n="ios_2">Choisissez « Sur l'écran d'accueil ».</li>
        <li data-i18n="ios_3">Touchez « Ajouter » : l'icône UTMB apparaît comme une appli.</li>
      </ol>
    </div>
  </div>

  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <script src="cles.js?v=3.30.0"></script>
  <script src="config.js?v=3.30.0"></script>
  <script src="i18n.js?v=3.30.0"></script>
  <script src="prologue.js?v=3.30.0"></script>
  <script src="cover.js?v=3.30.0"></script>
  <script src="app.js?v=3.30.0"></script>
</body>
</html>
~~~~

### `style.css`

~~~~css
/* UTMB — Alpin chic & champêtre — V2.4.2 */
:root{
  --forest:#24382c; --forest-2:#2f4a3a; --moss:#6b7f5a; --sage:#a9b79a;
  --cream:#f6f1e7; --linen:#efe7d8; --sand:#d8c3a5; --gold:#b08d57; --gold-2:#c9a66b;
  --ink:#1f2a24; --muted:#6b6b60; --snow:#ffffff; --lock:#9a9a92;
  --radius:18px; --shadow:0 18px 40px -18px rgba(20,35,25,.35);
  --serif:'Cormorant Garamond',Georgia,serif; --sans:'Inter',system-ui,sans-serif; --race:'Oswald','Arial Narrow',sans-serif;
}
*{box-sizing:border-box}
[hidden]{display:none!important}
html{scroll-behavior:smooth}
body{margin:0;font-family:var(--sans);color:var(--ink);background:var(--cream);line-height:1.6;-webkit-font-smoothing:antialiased;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Cg fill='none' stroke='%23b08d57' stroke-opacity='.10' stroke-width='1.2'%3E%3Cpath d='M-20 420c80-60 140-40 210-90s120-140 220-120 150 90 210 70'/%3E%3Cpath d='M-20 450c90-55 150-30 220-80s130-130 220-105 140 85 200 65'/%3E%3Cpath d='M-20 480c95-50 160-20 230-70s140-115 220-90 130 80 190 60'/%3E%3Cpath d='M-20 120c70 30 120 10 180 40s110 90 190 70 160-60 270-30'/%3E%3Cpath d='M-20 150c75 28 125 12 185 40s115 82 190 64 155-55 265-28'/%3E%3C/g%3E%3C/svg%3E");}
img{max-width:100%;display:block}
a{color:var(--forest-2)}
h1,h2,h3{font-family:var(--serif);font-weight:600;line-height:1.1;margin:0}
.btn{display:inline-flex;align-items:center;gap:.5rem;border:0;border-radius:999px;padding:.8rem 1.4rem;font:600 .95rem var(--sans);cursor:pointer;text-decoration:none;transition:transform .2s,box-shadow .2s,background .2s}
.btn:hover{transform:translateY(-2px)}
.btn:focus-visible,.chip:focus-visible,.lang button:focus-visible,.nav-links a:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible{outline:3px solid var(--gold-2);outline-offset:2px}
.btn-gold{background:var(--gold);color:#fff;box-shadow:0 10px 24px -10px rgba(176,141,87,.8)}
.btn-gold:hover{background:#9c7a47}
.btn-ghost{background:transparent;color:var(--forest);border:1.5px solid var(--forest)}
.btn-glass{background:rgba(255,255,255,.14);color:#fff;border:1.5px solid rgba(255,255,255,.55);backdrop-filter:blur(4px)}
.btn-glass:hover{background:rgba(255,255,255,.24)}
.btn-lg{padding:1rem 1.8rem;font-size:1.05rem}
.eyebrow{font:600 .78rem var(--race);letter-spacing:.25em;text-transform:uppercase;color:var(--gold)}

/* Nav */
.nav{position:fixed;inset:0 0 auto 0;z-index:50;display:flex;align-items:center;justify-content:space-between;gap:1rem;padding:.7rem 1.2rem;padding-top:max(.7rem,env(safe-area-inset-top));transition:background .3s,box-shadow .3s}
.nav.scrolled{background:rgba(36,56,44,.92);backdrop-filter:blur(8px);box-shadow:0 6px 20px -10px rgba(0,0,0,.4)}
.nav-brand{display:flex;align-items:center;flex:none}
.nav-right{display:flex;align-items:center;gap:.6rem;min-width:0}
.nav-row{display:flex;align-items:center;gap:.8rem}
.btn-install{flex:none;display:inline-flex;align-items:center;gap:.3rem;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.18);color:rgba(255,255,255,.85);font:500 .72rem/1 var(--sans);letter-spacing:.02em;padding:.32rem .6rem;border-radius:999px;cursor:pointer;transition:background .2s,color .2s;white-space:nowrap}
.btn-install:hover{background:rgba(255,255,255,.15);color:#fff}
.btn-install:focus-visible{outline:2px solid var(--gold-2);outline-offset:2px}
.nav-logo{font:700 1.1rem var(--race);letter-spacing:.2em;color:#fff;text-decoration:none}
.nav-links{display:flex;gap:.35rem;overflow-x:auto;scrollbar-width:none;align-items:center;padding:3px 3px}
.nav-links::-webkit-scrollbar{display:none}
.nav-links a{display:inline-flex;align-items:center;gap:.35rem;white-space:nowrap;color:#fff;text-decoration:none;font-size:.85rem;padding:.35rem .75rem;border-radius:999px;opacity:.9;transition:background .2s}
.nav-links a:hover{background:rgba(255,255,255,.15)}
.nav-links a.current{background:rgba(201,166,107,.35);opacity:1}
.nav-links a.locked{opacity:.45}
.nl-num{display:none;line-height:1}

/* Sélecteur de langue */
.lang{display:flex;gap:.3rem;align-items:center}
.lang button{width:30px;height:21px;padding:0;border:0;border-radius:4px;overflow:hidden;cursor:pointer;background:none;opacity:.5;filter:saturate(.6);transition:opacity .2s,transform .2s,filter .2s;box-shadow:0 0 0 1px rgba(255,255,255,.35)}
.lang button svg{display:block;width:100%;height:100%;pointer-events:none}
.lang button:hover{opacity:.85;transform:translateY(-1px)}
.lang button[aria-pressed="true"]{opacity:1;filter:none;box-shadow:0 0 0 2px var(--gold-2)}
.lang-gate{justify-content:center}
.lang-gate button{box-shadow:0 0 0 1px var(--sand)}

/* Hero */
.hero{position:relative;min-height:100svh;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;text-align:center;color:#fff;overflow:visible;z-index:2;background:linear-gradient(160deg,#1c2b22 0%,#2f4a3a 55%,#6b7f5a 100%)}
.hero-bg{position:absolute;inset:0;overflow:hidden;background:inherit}
.hero-bg .slide{position:absolute;inset:0;opacity:0;transition:opacity 1.6s ease}
.hero-bg .slide.on{opacity:1}
.hero-bg .slide img{width:100%;height:100%;object-fit:cover;object-position:var(--px,50%) var(--py,50%);transform-origin:var(--px,50%) var(--py,50%);transform:scale(calc(var(--z,1) * 1.06));transition:transform 8s ease}
.hero-bg .slide.on img{transform:scale(var(--z,1))}
.hero-bg.empty::after{content:"";position:absolute;inset:auto 0 0 0;height:55%;background:
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1440 400' preserveAspectRatio='none'%3E%3Cpath fill='%23ffffff' fill-opacity='.08' d='M0 400 L0 260 L180 120 L300 220 L470 40 L640 230 L760 150 L900 260 L1060 90 L1220 240 L1440 140 L1440 400Z'/%3E%3Cpath fill='%23ffffff' fill-opacity='.12' d='M0 400 L0 320 L220 210 L380 300 L560 170 L720 300 L880 230 L1040 320 L1240 200 L1440 290 L1440 400Z'/%3E%3C/svg%3E") bottom/100% 100% no-repeat}
.hero-veil{position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(20,30,24,.55) 0%,rgba(20,30,24,.25) 45%,rgba(20,30,24,.7) 100%)}
/* Le texte reste centré ; les deux panneaux occupent les côtés sans masquer le cœur de la photo. */
.hero-content{position:relative;z-index:2;display:grid;place-items:center;min-height:100svh;width:100%;min-width:0;padding:6.2rem 1.2rem 14rem}
.hero-copy{width:100%;max-width:900px;min-width:0}
.hero-kicker{font:600 .85rem var(--race);letter-spacing:.3em;text-transform:uppercase;color:var(--sand);margin:0 0 1rem}
.hero-title{font-family:var(--race);font-weight:700;font-size:clamp(3.6rem,13vw,9rem);letter-spacing:.08em;line-height:.95;text-shadow:0 8px 30px rgba(0,0,0,.35)}
.hero-sub{font:italic 500 clamp(1.3rem,3.6vw,2.1rem) var(--serif);margin:.4rem 0 1.4rem;color:var(--linen)}
.hero-names{font:600 clamp(1.8rem,5vw,3rem) var(--serif);margin:0 0 1.4rem}
.hero-date{font-size:.95rem;letter-spacing:.12em;text-transform:uppercase;color:var(--sand);margin:.4rem 0 2rem}
/* Le CTA chevauche toujours la limite entre la photo d’accueil et la section suivante. */
.hero-cta{position:absolute;z-index:4;left:50%;bottom:0;transform:translate(-50%,50%);white-space:nowrap;box-shadow:0 12px 28px -8px rgba(0,0,0,.45)}
.hero-cta:hover{transform:translate(-50%,calc(50% - 2px))}
.hero-panels{position:absolute;z-index:3;left:clamp(1.5rem,5vw,5rem);right:clamp(1.5rem,5vw,5rem);bottom:clamp(6.8rem,12vh,8.5rem);display:grid;grid-template-columns:minmax(290px,360px) minmax(290px,360px);justify-content:space-between;align-items:stretch;gap:clamp(1.5rem,4vw,4rem);pointer-events:none}
.hero-panels > *{pointer-events:auto}
.chrono{display:grid;grid-template-columns:repeat(4,minmax(58px,1fr));align-items:center;gap:.35rem;width:100%;min-height:94px;margin:0;padding:.65rem .75rem;border-radius:16px;background:rgba(10,17,13,.28);border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 34px -22px rgba(0,0,0,.9);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%)}
.chrono div{display:flex;flex-direction:column;align-items:center}
.chrono span{font:600 clamp(1.6rem,5vw,2.4rem) var(--race);color:#fff;font-variant-numeric:tabular-nums}
.chrono small{font-size:.65rem;letter-spacing:.2em;text-transform:uppercase;color:var(--sand)}

/* Altimètre */
.alti{display:flex;align-items:center;gap:.85rem;max-width:none;width:100%;min-height:94px;margin:0;padding:.65rem .8rem;border-radius:16px;background:rgba(10,17,13,.28);border:1px solid rgba(255,255,255,.2);box-shadow:0 14px 34px -22px rgba(0,0,0,.9);backdrop-filter:blur(10px) saturate(110%);-webkit-backdrop-filter:blur(10px) saturate(110%)}
.alti-svg{flex:1;height:56px;min-width:0}
.alti-base{fill:rgba(255,255,255,.14);stroke:rgba(255,255,255,.35);stroke-width:1}
.alti-fill{fill:var(--gold-2);opacity:.9}
.alti-dot{fill:#fff;stroke:var(--gold);stroke-width:3;filter:drop-shadow(0 0 4px rgba(255,255,255,.8))}
.alti-txt{display:flex;flex-direction:column;align-items:flex-end;line-height:1.15;flex:none;text-align:right}
.alti-label{font:600 .6rem var(--race);letter-spacing:.2em;text-transform:uppercase;color:var(--sand)}
.alti-txt strong{font:700 1.5rem var(--race);font-variant-numeric:tabular-nums}
.alti-max{font-size:.7rem;color:var(--sand)}

/* Dossard */
.dossard{position:absolute;z-index:3;right:1.2rem;bottom:1.2rem;width:170px;background:#fff;color:var(--ink);border-radius:10px;padding:.6rem .7rem .7rem;box-shadow:var(--shadow);transform:rotate(-4deg);text-align:center;border-top:10px solid var(--gold)}
.dossard::before,.dossard::after{content:"";position:absolute;top:6px;width:8px;height:8px;border-radius:50%;background:var(--linen);box-shadow:inset 0 1px 2px rgba(0,0,0,.3)}
.dossard::before{left:8px}.dossard::after{right:8px}
.dossard-top{font:600 .6rem var(--race);letter-spacing:.15em;color:var(--muted)}
.dossard-num{font:700 3rem/1 var(--race);color:var(--forest)}
.dossard-name{font:600 .9rem var(--sans);text-transform:uppercase;letter-spacing:.05em}

/* Intro */
.intro{padding:4rem 1.2rem 2rem;text-align:center}
.intro-message{max-width:720px;margin:0 auto;font:500 clamp(1.25rem,2.8vw,1.6rem)/1.5 var(--serif);color:var(--forest)}
.strip{margin:2.5rem -1.2rem 0;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);touch-action:pan-y}
.strip-track{display:flex;gap:1rem;width:max-content;will-change:transform;-webkit-backface-visibility:hidden;backface-visibility:hidden}

.strip img{height:220px;width:auto;min-width:120px;flex:none;border-radius:12px;object-fit:cover;cursor:zoom-in;box-shadow:var(--shadow)}
.strip img:nth-child(odd){transform:rotate(-1.5deg)}.strip img:nth-child(even){transform:rotate(1.5deg)}
@keyframes defile{to{transform:translateX(-50%)}}
.strip-in{margin:1.6rem -1.8rem}
.strip-in img{height:180px}

/* Sections communes */
.section-head{text-align:center;margin:0 auto 2rem;max-width:760px;padding:0 1.2rem}
.section-head h2{font-size:clamp(2.2rem,6vw,3.4rem);color:var(--forest);margin:.3rem 0 1rem}

/* Parcours */
.parcours{padding:3rem 0 4rem;scroll-margin-top:60px}
.progress{max-width:420px;margin:0 auto}
.progress-bar{height:10px;border-radius:999px;background:var(--linen);overflow:hidden;border:1px solid var(--sand)}
.progress-bar span{display:block;height:100%;width:0;background:linear-gradient(90deg,var(--moss),var(--gold));transition:width 1.4s ease}
.progress p{margin:.5rem 0 0;font-size:.9rem;color:var(--muted)}
.map-wrap{position:relative;margin:0 auto;max-width:1400px;padding:0 1rem}
.map{height:min(78vh,720px);min-height:460px;border-radius:24px;overflow:hidden;box-shadow:var(--shadow);background:#2b3a31}
.map-tools{position:absolute;top:1rem;left:2rem;display:flex;flex-wrap:wrap;gap:.5rem;z-index:5;max-width:calc(100% - 4rem)}
.chip{border:0;border-radius:999px;padding:.5rem .9rem;background:rgba(255,255,255,.92);color:var(--forest);font:600 .82rem var(--sans);cursor:pointer;box-shadow:0 6px 16px -8px rgba(0,0,0,.4)}
.chip.on{background:var(--gold);color:#fff}

/* Carte 2D */
.map2d{background:#2b3a31}
.m2-voile{fill:#14201a;opacity:.22;pointer-events:none}
.m2-photo image{pointer-events:none}
.m2-credit{position:absolute;right:.6rem;bottom:.5rem;font-size:10px;color:rgba(255,255,255,.75);text-shadow:0 1px 2px #000;pointer-events:none}
.map2d svg{display:block;width:100%;height:100%}
.m2-ring{fill:none;stroke:rgba(239,231,216,.12);stroke-width:1.2}
.m2-glow{fill:none;stroke:rgba(0,0,0,.35);stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
.m2-route{fill:none;stroke:#fff;stroke-width:2.2;stroke-dasharray:4 5;stroke-linecap:round}
.m2-done{fill:none;stroke:#e0b56e;stroke-width:4.5;stroke-linecap:round;stroke-linejoin:round}
.m2-mk{cursor:pointer}
.m2-mk circle{fill:var(--gold);stroke:#fff;stroke-width:3}
.m2-mk.locked circle{fill:var(--lock)}
.m2-mk.nouveau circle{fill:#c0563b}
.m2-mk.active circle{stroke:var(--gold-2);stroke-width:5}
.m2-mk text{font-family:var(--race);font-weight:700;fill:#fff;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.m2-lbl{font-family:var(--sans);font-weight:600;fill:#fff;text-anchor:middle;paint-order:stroke;stroke:rgba(0,0,0,.6);pointer-events:none}
.m2-summit{font-family:var(--sans);font-weight:600;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.55)}
.m2-ring,.m2-glow,.m2-route,.m2-done,.m2-mk circle{vector-effect:non-scaling-stroke}
.m2-mk:focus{outline:none}
.m2-mk:focus-visible circle{stroke:var(--gold-2);stroke-width:5}

.cp-panel{position:absolute;top:1rem;right:2rem;bottom:1rem;width:300px;overflow-y:auto;z-index:5;display:flex;flex-direction:column;gap:.55rem;padding:.2rem;scrollbar-width:thin}
.cp{display:grid;grid-template-columns:44px 1fr;gap:.7rem;align-items:center;text-align:left;width:100%;border:0;border-radius:14px;padding:.65rem .75rem;background:rgba(255,255,255,.93);backdrop-filter:blur(6px);cursor:pointer;box-shadow:0 8px 20px -12px rgba(0,0,0,.5);transition:transform .2s,background .2s;font-family:var(--sans);color:var(--ink)}
.cp:hover{transform:translateX(-4px)}
.cp.active{background:var(--forest);color:#fff}
.cp.active .cp-meta{color:var(--sand)}
.cp-num{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font:700 1rem var(--race);background:var(--gold);color:#fff}
.cp.locked .cp-num{background:var(--lock)}
.cp.locked{opacity:.75}
.cp-title{font-weight:700;font-size:.95rem;display:flex;gap:.4rem;align-items:center;flex-wrap:wrap}
.cp-meta{font-size:.75rem;color:var(--muted)}
.badge{font:700 .62rem var(--race);letter-spacing:.1em;padding:.15rem .45rem;border-radius:999px;background:#c0563b;color:#fff;text-transform:uppercase;animation:pulse 1.8s infinite}
@keyframes pulse{50%{opacity:.55}}

/* Marqueurs carte 3D */
.marker{position:relative;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font:700 .95rem var(--race);color:#fff;background:var(--gold);border:3px solid #fff;box-shadow:0 6px 16px rgba(0,0,0,.45);cursor:pointer;transition:transform .2s}
.marker:hover{transform:scale(1.15)}
.marker.locked{background:var(--lock);width:34px;height:34px;font-size:.8rem}
.marker.nouveau{background:#c0563b}
.marker.nouveau::after{content:"";position:absolute;inset:-8px;border-radius:50%;border:3px solid #c0563b;animation:ring 1.6s infinite}
@keyframes ring{from{transform:scale(.8);opacity:1}to{transform:scale(1.5);opacity:0}}
.marker-label{position:absolute;top:44px;left:50%;transform:translateX(-50%);white-space:nowrap;font:600 .72rem var(--sans);color:#fff;text-shadow:0 1px 4px rgba(0,0,0,.9)}
.marker.locked .marker-label{top:auto;bottom:40px;opacity:.85}
.summit{font:600 .75rem var(--sans);color:#fff;text-shadow:0 1px 5px rgba(0,0,0,.9);display:flex;align-items:center;gap:.3rem}
.maplibregl-ctrl-attrib{font-size:10px}

/* Étapes */
.sections{display:flex;flex-direction:column;gap:2.5rem;padding:2rem 1rem 4rem;max-width:1000px;margin:0 auto}
.stage{position:relative;background:#fffdf8;border-radius:28px;box-shadow:var(--shadow);overflow:hidden;border:1px solid var(--linen);scroll-margin-top:80px}
.stage-head{display:flex;align-items:center;gap:1rem;padding:1.6rem 1.8rem 1.2rem;border-bottom:1px dashed var(--sand);background:linear-gradient(90deg,var(--linen),#fffdf8)}
.stage-num{flex:none;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;font:700 1.3rem var(--race);color:#fff;background:var(--forest)}
.stage-cp{font:600 .75rem var(--race);letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
.stage h2{font-size:clamp(1.8rem,4.5vw,2.5rem);color:var(--forest)}
.stage-sub{margin:.1rem 0 0;color:var(--muted);font-style:italic;font-family:var(--serif);font-size:1.15rem}
.stage-body{padding:1.6rem 1.8rem 2rem}
.stage-body p{margin:0 0 1rem}
.stage-photos{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:.7rem;margin:1.2rem 0}
.stage-photos img,.grid img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:12px;cursor:zoom-in;transition:transform .3s}
.stage-photos img:hover,.grid img:hover{transform:scale(1.03)}
.stage.locked .stage-head{background:#eeece6}
.stage.locked .stage-num{background:var(--lock)}
.stage.locked h2,.stage.locked .stage-cp{color:var(--lock)}
.stage.locked .stage-body{position:relative;min-height:170px;display:grid;place-items:center;text-align:center;color:var(--muted);
  background:repeating-linear-gradient(-45deg,#f3f1ec 0 14px,#ebe8e1 14px 28px)}
.lock-ico{font-size:2.2rem;margin-bottom:.3rem}
.stage-new{position:absolute;top:1.1rem;right:1.2rem}
/* Pastille « Nouveau » : en ligne sur ordinateur, posée sur la pastille numérotée sur téléphone */
.num-wrap{position:relative;flex:none;display:inline-flex}
.badge-coin{display:none}
.stage-head{position:relative}
.nl-badge{margin-left:.15rem;font-size:.55rem;padding:.1rem .4rem}
.stage-head{padding-right:7.5rem}
.stage.locked .stage-head{padding-right:1.8rem}

/* Formulaires */
.form{display:grid;gap:1rem;margin-top:1.2rem;padding:1.4rem;border-radius:18px;background:var(--cream);border:1px solid var(--linen)}
.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem 1rem}
.q{display:flex;flex-direction:column;gap:.35rem;min-width:0}
.q-pleine{grid-column:1/-1}
.q > label,.choice-set legend{font-weight:600;font-size:.88rem;color:var(--forest)}
.choice-set{border:0;margin:0;padding:0;min-width:0}
.choice-set legend{padding:0;margin-bottom:.45rem}
.q-aide{margin:-.2rem 0 .5rem;font-size:.8rem;color:var(--muted)}
.req{color:#b04030;font-weight:700}
.form-legende{margin:0;font-size:.78rem;color:var(--muted)}
.q-err input,.q-err select,.q-err textarea{border-color:#b04030!important;box-shadow:0 0 0 3px rgba(176,64,48,.15)}
.q-err .choice label{border-color:#b04030}
.q-err > label,.q-err legend{color:#b04030}
.form input,.form select,.form textarea{font:400 1rem var(--sans);padding:.75rem .9rem;border-radius:12px;border:1.5px solid var(--sand);background:#fff;color:var(--ink);width:100%}
.form textarea{min-height:90px;resize:vertical}
.choice{display:flex;gap:.6rem;flex-wrap:wrap}
.choice label{display:flex;flex:1;min-width:110px;flex-direction:row;color:var(--ink);font-size:.95rem;align-items:center;gap:.5rem;padding:.75rem 1rem;border-radius:12px;border:1.5px solid var(--sand);background:#fff;cursor:pointer;font-weight:500}
.choice input{width:auto;flex:none;margin:0;accent-color:var(--forest)}
.choice .opt{flex:1;min-width:0;overflow-wrap:anywhere;line-height:1.35}
.choice label:has(input:checked){border-color:var(--forest);background:#eaf0e6}
/* Sélections compactes pilotées par Questions › type=pastilles.
   Le contrôle natif reste présent pour le clavier et les lecteurs d'écran. */
.pills{align-items:center;gap:.55rem}
.pills label{position:relative;flex:0 1 auto;min-width:0;width:auto;border-radius:999px;padding:.62rem 1rem;gap:.45rem;box-shadow:0 2px 8px rgba(36,56,44,.06);transition:border-color .18s,background .18s,color .18s,transform .18s,box-shadow .18s}
.pills label:hover{transform:translateY(-1px);border-color:var(--moss);box-shadow:0 6px 14px -8px rgba(36,56,44,.45)}
.pills input{position:absolute;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.pills label::before{content:"";display:block;flex:none;width:.72rem;height:.72rem;border:1.5px solid var(--moss);border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #fff}
.pills-multi label::before{border-radius:3px}
.pills label:has(input:checked){color:#fff;border-color:var(--forest);background:var(--forest);box-shadow:0 7px 16px -9px rgba(36,56,44,.8)}
.pills label:has(input:checked)::before{background:var(--gold-2);border-color:var(--gold-2)}
.pills-multi label:has(input:checked)::before{content:"✓";display:grid;place-items:center;color:var(--forest);font:800 .62rem/1 var(--sans)}
.pills label:has(input:focus-visible){outline:3px solid var(--gold-2);outline-offset:3px}
.hp{position:absolute;left:-9999px}
.form-msg{margin:0;font-weight:600}
.form-msg.ok{color:var(--forest-2)}.form-msg.err{color:#b04030}
.form-off{font-size:.85rem;color:var(--muted);font-style:italic}
.form-deadline{grid-column:1/-1;display:flex;align-items:center;gap:.8rem;min-width:0;padding:.85rem 1rem;border:1px solid rgba(176,141,87,.42);border-left:4px solid var(--gold);border-radius:14px;background:linear-gradient(135deg,#fffdf8,#f4ecdd);box-shadow:0 8px 20px -16px rgba(36,56,44,.65);color:var(--forest)}
.form-deadline-icon{flex:0 0 2.25rem;width:2.25rem;height:2.25rem;display:grid;place-items:center;border-radius:50%;background:var(--forest);color:var(--sand)}
.form-deadline-icon svg{width:1.1rem;height:1.1rem;display:block;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.form-deadline-text{display:flex;flex-wrap:wrap;align-items:baseline;gap:.2rem .55rem;min-width:0;line-height:1.25}
.form-deadline-label{font:600 .72rem var(--race);letter-spacing:.12em;text-transform:uppercase;color:var(--gold);overflow-wrap:anywhere}
.form-deadline-date{font:700 clamp(.95rem,2.3vw,1.08rem) var(--sans);color:var(--forest);overflow-wrap:anywhere}
@media(max-width:480px){.form-deadline{align-items:flex-start;padding:.8rem .85rem}.form-deadline-icon{flex-basis:2rem;width:2rem;height:2rem}.form-deadline-text{display:grid;gap:.18rem}.form-deadline-label{font-size:.66rem;letter-spacing:.1em}.form-deadline-date{font-size:.95rem}}

/* Hébergements */
.rows{display:flex;flex-direction:column;gap:.7rem;margin:1rem 0 .5rem}
.row{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,2fr) auto;gap:1.2rem;align-items:center;border-radius:16px;border:1px solid var(--linen);background:#fff;padding:1rem 1.2rem}
.row-id{display:flex;flex-direction:column;gap:.25rem;min-width:0}
.row .tag{align-self:flex-start;font:600 .68rem var(--race);letter-spacing:.12em;text-transform:uppercase;color:#fff;background:var(--moss);padding:.12rem .55rem;border-radius:999px}
.row h3{font-size:1.3rem;color:var(--forest)}
.row .meta{font-size:.85rem;color:var(--muted)}
.row-desc{margin:0!important;font-size:.95rem;min-width:0}
.row-lien{white-space:nowrap;font-weight:600;font-size:.9rem;padding:.5rem .9rem;border-radius:999px;border:1.5px solid var(--forest);text-decoration:none}
.row-lien:hover{background:var(--forest);color:#fff}

/* Programme */
.timeline{list-style:none;margin:1rem 0 0;padding:0 0 0 1.4rem;border-left:2px dashed var(--sand)}
.timeline li{position:relative;padding:0 0 1.4rem 1rem}
.timeline li::before{content:"";position:absolute;left:-1.95rem;top:.25rem;width:16px;height:16px;border-radius:50%;background:var(--gold);border:3px solid #fffdf8}
.tl-time{font:600 1.05rem var(--race);color:var(--gold)}
.tl-title{font:600 1.3rem var(--serif);color:var(--forest)}
.tl-place{font-size:.85rem;color:var(--muted)}

/* Galerie */
.galerie{padding:2rem 1rem 4rem;max-width:1200px;margin:0 auto;scroll-margin-top:70px}
.grid{columns:3 220px;column-gap:.8rem}
.grid img{margin-bottom:.8rem;aspect-ratio:auto;break-inside:avoid}

/* Footer */
.footer{text-align:center;padding:2.5rem 1rem;padding-bottom:max(2.5rem,env(safe-area-inset-bottom));background:var(--forest);color:var(--linen)}
.footer p{margin:.2rem 0}.footer-small{font-size:.75rem;opacity:.6}

/* Lightbox / modale / toast */
.lightbox{position:fixed;inset:0;z-index:100;background:rgba(15,20,17,.92);display:grid;place-items:center;padding:1rem}
.lightbox img{max-height:86vh;max-width:min(88vw,1600px);border-radius:10px;user-select:none;-webkit-user-drag:none}
.lb-nav{position:absolute;top:50%;transform:translateY(-50%);width:52px;height:52px;border-radius:50%;border:0;background:rgba(255,255,255,.88);color:var(--forest);font:400 2.2rem/1 var(--serif);cursor:pointer;display:grid;place-items:center;padding:0 0 .25rem;box-shadow:0 6px 20px rgba(0,0,0,.35);transition:background .2s}
.lb-nav:hover{background:#fff}
.lb-nav:focus-visible,.lb-close:focus-visible{outline:3px solid var(--gold-2);outline-offset:2px}
.lb-prev{left:1rem}.lb-next{right:1rem}
.lb-count{position:absolute;bottom:1rem;left:50%;transform:translateX(-50%);color:#fff;font:600 .85rem var(--sans);background:rgba(0,0,0,.45);padding:.25rem .7rem;border-radius:999px}
.lb-count:empty{display:none}
.lb-close{position:absolute;top:1rem;right:1rem;width:44px;height:44px;border-radius:50%;border:0;background:#fff;font-size:1.1rem;cursor:pointer}
.modal{position:fixed;inset:0;z-index:110;background:rgba(15,20,17,.7);display:grid;place-items:center;padding:1rem}
.modal-card{position:relative;width:min(420px,100%);background:#fffdf8;border-radius:22px;padding:1.6rem 1.4rem 1.2rem;box-shadow:var(--shadow)}
.modal-card h3{color:var(--forest);font-size:1.6rem;margin:0 2.6rem .6rem 0}
.modal-card ol{margin:0;padding-left:1.2rem}.modal-card li{margin:.45rem 0}
.modal-card .lb-close{top:.7rem;right:.7rem;width:38px;height:38px;background:var(--linen)}
.toast{visibility:hidden;position:fixed;left:50%;bottom:1.5rem;transform:translate(-50%,200%);z-index:90;background:var(--forest);color:#fff;padding:.75rem 1.2rem;border-radius:16px;box-shadow:var(--shadow);font-weight:600;transition:transform .4s;width:max-content;max-width:min(92vw,560px);text-align:center;line-height:1.35}
.toast.show{visibility:visible;transform:translate(-50%,0)}

/* Porte d'accès */
.gate{position:fixed;inset:0;z-index:200;display:grid;place-items:center;padding:1rem;background:linear-gradient(160deg,#1c2b22,#2f4a3a 60%,#6b7f5a)}
.gate-card{width:min(400px,100%);background:#fffdf8;border-radius:24px;padding:2rem;text-align:center;box-shadow:var(--shadow);display:grid;gap:.9rem}
.gate-badge{font:700 1.6rem var(--race);letter-spacing:.2em;color:var(--gold)}
.gate-card h2{color:var(--forest)}
.gate-card p{margin:0;color:var(--muted)}
.gate-card input{font:1rem var(--sans);padding:.8rem 1rem;border-radius:12px;border:1.5px solid var(--sand);text-align:center}
.gate-error{color:#b04030;min-height:1.2em}

/* Responsive : téléphone */
@media (max-width:820px){
  .nav{padding:.5rem .6rem;padding-top:max(.5rem,env(safe-area-inset-top));gap:.4rem;background:rgba(36,56,44,.88);backdrop-filter:blur(8px)}
  .nav-row{gap:.45rem}
  .nav-logo{font-size:.9rem;letter-spacing:.12em}
  .lang{gap:.22rem}
  .lang button{width:24px;height:17px}
  /* Étapes en pastilles numérotées, toutes visibles */
  .nav-links{gap:.28rem;flex:1;justify-content:flex-end}
  .nav-links a{position:relative;padding:0;width:30px;height:30px;justify-content:center;align-items:center;border-radius:50%;background:var(--gold);opacity:1;font:700 .85rem/1 var(--race);flex:none;overflow:visible;text-align:center;gap:0}
  .nav-links a .nl-badge{position:absolute;right:-3px;bottom:-3px;width:12px;height:12px;margin:0;padding:0;font-size:0;background:#e0533a;border:2px solid #fff;border-radius:50%;animation:none;box-shadow:0 1px 3px rgba(0,0,0,.4)}
  .nav-links a .nl-num{display:block;width:100%;text-align:center;white-space:nowrap}
  .nav-links a.locked{background:rgba(255,255,255,.18);opacity:1;font-size:.62rem}
  .nav-links a.current{box-shadow:0 0 0 2px #fff;background:var(--gold-2)}
  .nav-links a.locked.current{background:rgba(255,255,255,.3)}
  .nav-links a.nl-gal{background:var(--moss)}
  .nl-txt{display:none}
  .nl-num{display:inline}
  /* Tablettes : panneaux toujours latéraux, plus resserrés. */
  .hero-content{padding:5.8rem 1rem 12.5rem}
  .hero-panels{left:1rem;right:1rem;bottom:5.8rem;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}
  .chrono,.alti{min-height:86px}
  .hero-bg .slide img{object-position:var(--pxm,var(--px,50%)) var(--pym,var(--py,50%));transform-origin:var(--pxm,var(--px,50%)) var(--pym,var(--py,50%))}
  .badge-inline{display:none}
  .badge-coin{display:block;position:absolute;right:1rem;bottom:.75rem;font-size:.58rem;padding:.14rem .5rem;letter-spacing:.08em;white-space:nowrap;z-index:1}
  .stage.is-new .stage-head{padding-bottom:2.4rem}
  .cp{position:relative}
  .cp .badge-coin{right:.7rem;bottom:.5rem;font-size:.52rem}
  .cp.is-new{padding-bottom:1.6rem}
  .stage-head{padding-right:1.2rem}
  .intro{padding-top:4.5rem}
.hero-title{letter-spacing:.04em}
  .chrono{grid-template-columns:repeat(4,minmax(0,1fr));width:100%;max-width:none;gap:.25rem;padding:.55rem .35rem}
  .chrono small{letter-spacing:.08em}
  .alti{gap:.5rem;padding:.5rem .6rem}
  .alti-svg{height:48px}
  .alti-txt strong{font-size:1.18rem}
  .map{height:62vh;min-height:380px}
  .cp-panel{position:static;width:auto;flex-direction:row;overflow-x:auto;padding:1rem .2rem .4rem;scroll-snap-type:x mandatory}
  .cp{min-width:230px;scroll-snap-align:start}
  .cp:hover{transform:none}
  .map-tools{left:1.6rem}
  .stage-head,.stage-body{padding-left:1.2rem;padding-right:1.2rem}
  .dossard{position:relative;right:auto;bottom:auto;margin:-1.5rem auto 3.5rem;width:150px;z-index:2}.dossard-num{font-size:2.2rem}
  .hero{grid-template-rows:1fr auto}
  .strip img{height:160px}
  .toast{font-size:.88rem;bottom:1rem}
  .form-grid{grid-template-columns:1fr}
  .choice{flex-direction:column}
  .choice label{min-width:0;width:100%}
  .choice.pills{flex-direction:row;align-items:center}
  .choice.pills label{width:auto}
  .form{padding:1.1rem}
  .row{grid-template-columns:1fr;gap:.5rem;padding:.9rem 1rem}
  .row-lien{justify-self:start}
  .strip-in{margin:1.4rem -1.2rem}
  .strip-in img{height:140px}
    .nav-right{gap:.3rem;flex:1;justify-content:flex-end}
    .btn-install{width:27px;height:27px;padding:0;justify-content:center;border-radius:50%;font-size:.8rem}
    .bi-txt{display:none}
    .nav-links{flex:0 1 auto;gap:.2rem;padding:3px 2px}
    .nav-links a{width:27px;height:27px;font-size:.8rem}
    .lightbox{padding:.5rem}
    .lightbox img{max-width:calc(100vw - 1rem);max-height:76vh;border-radius:6px}
    .lb-nav{width:42px;height:42px;font-size:1.8rem;top:auto;bottom:1.2rem;transform:none}
    .lb-prev{left:1.2rem}.lb-next{right:1.2rem}
    .lb-count{bottom:1.9rem}
}
/* Téléphones : empilement central compact. Le bloc reste dans le flux pour ne jamais chevaucher le CTA. */
@media (max-width:699px), (max-height:520px) and (pointer:coarse){
  .hero-content{min-height:100svh;padding:5.2rem .75rem 4.9rem}
  .hero-copy{max-width:430px}
  .hero-kicker{font-size:.72rem;letter-spacing:.22em;margin-bottom:.55rem}
  .hero-title{font-size:clamp(3.6rem,20vw,6.2rem)}
  .hero-sub{margin:.25rem 0 .7rem}
  .hero-names{margin:0 0 .55rem}
  .hero-panels{position:static;display:flex;flex-direction:column;width:min(100%,380px);margin:.65rem auto .35rem;gap:.4rem;pointer-events:auto}
  .chrono,.alti{min-height:0;border-radius:13px;background:rgba(10,17,13,.24);box-shadow:0 10px 24px -20px rgba(0,0,0,.95);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .chrono{min-height:62px;padding:.38rem .35rem}
  .chrono span{font-size:clamp(1.45rem,7vw,1.9rem);line-height:1.05}
  .chrono small{font-size:.56rem;letter-spacing:.07em}
  .alti{min-height:52px;padding:.32rem .55rem;gap:.45rem}
  .alti-svg{height:40px}
  .alti-label{font-size:.54rem;letter-spacing:.12em}
  .alti-txt strong{font-size:1.05rem}
  .alti-max{display:none}
  .hero-date{font-size:.78rem;line-height:1.3;margin:.3rem 0 .5rem}
}
@media (max-width:360px){
  .nav-logo{display:none}
  .hero-content{padding-left:.55rem;padding-right:.55rem}
  .hero-panels{width:100%}
  .chrono{gap:.15rem;padding-left:.2rem;padding-right:.2rem}
}
/* Mode appli installée */
@media (display-mode:standalone){ .hero{min-height:100vh} }
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}

/* Chargement */
.loader{display:flex;align-items:center;justify-content:center;gap:.7rem;padding:3rem 1rem;color:var(--muted);font-size:.95rem}
.loader-dot{width:14px;height:14px;border-radius:50%;background:var(--gold);animation:pulse 1.1s infinite}
.map{position:relative}
.map.loading::after{content:"";position:absolute;left:50%;top:50%;width:38px;height:38px;margin:-19px 0 0 -19px;border-radius:50%;border:4px solid rgba(255,255,255,.2);border-top-color:var(--gold-2);animation:tourne .9s linear infinite}
@keyframes tourne{to{transform:rotate(360deg)}}

/* Coach : seul le bouton du pied de page est dans le chargement initial (aucune image) */
.coach-toggle{margin-top:.7rem;background:none;border:1px solid rgba(255,255,255,.3);color:var(--linen);border-radius:999px;font:500 .72rem var(--sans);padding:.28rem .75rem;cursor:pointer;opacity:.75;transition:opacity .2s}
.coach-toggle:hover{opacity:1}
.coach-toggle:focus-visible{outline:2px solid var(--gold-2);outline-offset:2px}


/* =====================================================================
   V3.0.0 — BROCÉLIANDE / UTMB WEDDING SERIES
   Couche d'identité ciblée. Les composants, breakpoints et animations
   de la V2.4.2 restent en place ; seuls les tokens et habillages changent.
   ===================================================================== */
:root{
  --forest:#0b3b2e; --forest-2:#145443; --moss:#3f725e; --sage:#aac3b4;
  --cream:#f5efe4; --linen:#ebe2d2; --sand:#dcccb8;
  --gold:var(--brand-rose-granite,#cc9790); --gold-2:var(--brand-rose-light,#e0bbb5); --slate:#0f2b46; --slate-2:#173c5f;
  --ink:#10241e; --muted:#66706b; --shadow:0 18px 42px -18px rgba(6,31,24,.42);
  --race:'Montserrat','Oswald','Arial Narrow',sans-serif;
}
body{background-color:var(--cream);background-image:
  linear-gradient(135deg,rgba(15,43,70,.035) 25%,transparent 25%) 0 0/62px 62px,
  linear-gradient(315deg,rgb(var(--brand-rose-granite-rgb,204 151 144)/.035) 25%,transparent 25%) 0 0/62px 62px,
  url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 600 600'%3E%3Cg fill='none' stroke='%230b3b2e' stroke-opacity='.07' stroke-width='1.2'%3E%3Cpath d='M-20 420c80-60 140-40 210-90s120-140 220-120 150 90 210 70'/%3E%3Cpath d='M-20 450c90-55 150-30 220-80s130-130 220-105 140 85 200 65'/%3E%3C/g%3E%3C/svg%3E")}
.nav{background:linear-gradient(90deg,rgba(8,35,28,.94),rgba(15,43,70,.93));border-bottom-color:rgba(245,239,228,.13)}
.nav-logo{display:inline-flex;align-items:center;gap:.55rem;letter-spacing:0;color:#fff;line-height:.8}
.nav-logo-main{font:900 1.55rem/1 var(--race);letter-spacing:-.035em;transform:skew(-5deg)}
.nav-logo-stack{display:grid;gap:.12rem;border-left:1px solid rgba(255,255,255,.45);padding-left:.55rem;text-align:left}
.nav-logo-stack strong{font:800 .66rem/.85 var(--race);letter-spacing:.08em;color:#fff}
.nav-logo-stack small{font:700 .43rem/.85 var(--race);letter-spacing:.2em;color:var(--gold-2);opacity:.78}
.hero{background:linear-gradient(160deg,var(--slate),var(--forest))}
.hero-veil{background:
  linear-gradient(118deg,rgba(7,30,25,.76) 0%,rgba(7,30,25,.18) 50%,rgba(15,43,70,.58) 100%),
  linear-gradient(180deg,rgba(5,20,17,.30) 0%,rgba(5,20,17,.08) 44%,rgba(5,20,17,.82) 100%)}
.hero-veil::after{content:"";position:absolute;inset:0;opacity:.18;background:
  repeating-linear-gradient(128deg,transparent 0 72px,rgba(245,239,228,.18) 72px 88px,transparent 88px 144px);clip-path:polygon(0 0,42% 0,15% 100%,0 100%)}
.series-lockup{display:inline-flex;align-items:center;gap:.85rem;margin:0 auto 1.05rem;color:#fff;filter:drop-shadow(0 8px 16px rgba(0,0,0,.25))}
.series-utmb{font:900 clamp(3.7rem,9vw,7.2rem)/.72 var(--race);letter-spacing:-.055em;transform:skew(-5deg)}
.series-stack{display:grid;gap:.26rem;text-align:left;border-left:2px solid rgba(255,255,255,.7);padding-left:.85rem}
.series-stack strong{font:900 clamp(.82rem,1.55vw,1.3rem)/.92 var(--race);letter-spacing:.08em;background:var(--gold);padding:.24rem .42rem .18rem;color:#fff;white-space:nowrap}
.series-stack small{font:800 clamp(.54rem,1vw,.75rem)/1 var(--race);letter-spacing:.25em;color:var(--cream);opacity:.72;white-space:nowrap}
.hero-title{font-family:var(--race);font-size:clamp(3.7rem,9vw,8.4rem);font-weight:900;letter-spacing:.018em;line-height:.78;text-transform:uppercase;text-shadow:0 5px 26px rgba(0,0,0,.34)}
.hero-sub{font-family:var(--serif);font-style:italic;letter-spacing:.015em;color:var(--cream)}
.chrono,.alti,.dossard{border-color:rgba(245,239,228,.26);background:linear-gradient(145deg,rgba(9,39,31,.78),rgba(15,43,70,.72));box-shadow:0 18px 40px -18px rgba(0,0,0,.62)}
.btn-gold{background:var(--gold);box-shadow:0 12px 28px -10px rgb(var(--brand-rose-granite-rgb,204 151 144)/.78)}
.btn-gold:hover{background:var(--brand-rose-dark,#a96f69)}
.parcours{background:linear-gradient(150deg,#082e25 0%,#0f2b46 72%,#153f55 100%)}
.parcours::before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.18;background:repeating-linear-gradient(135deg,transparent 0 70px,rgba(245,239,228,.13) 70px 86px,transparent 86px 140px)}
.map-wrap{border-color:rgba(245,239,228,.16);box-shadow:0 30px 70px -30px rgba(0,0,0,.75)}
.map-edition{position:absolute;z-index:5;left:1rem;top:1rem;display:grid;padding:.55rem .78rem;background:rgba(7,31,25,.80);border:1px solid rgba(245,239,228,.28);border-left:4px solid var(--gold);backdrop-filter:blur(9px);color:#fff;pointer-events:none}
.map-edition span{font:900 1rem/.95 var(--race);letter-spacing:.1em}
.map-edition small{font:700 .54rem/1.2 var(--race);letter-spacing:.14em;color:var(--cream);opacity:.74}
.marker:not(.locked){background:var(--gold);border-color:#fff}.marker.nouveau{box-shadow:0 0 0 7px rgb(var(--brand-rose-granite-rgb,204 151 144)/.22),0 10px 25px rgba(0,0,0,.35)}
.broceliande-label{color:#fff;background:rgba(8,46,37,.90);border-color:rgba(245,239,228,.72)}
.eyebrow{color:var(--gold)}
.progress-bar span{background:linear-gradient(90deg,var(--gold),var(--brand-rose-light,#e0bbb5))}
.footer{background:linear-gradient(135deg,#082e25,#0f2b46)}
.footer-disclaimer{max-width:680px;margin:.25rem auto;color:rgba(245,239,228,.62);font-size:.72rem}
@media (max-width:820px){
  .hero-content{padding-top:6.8rem}
  .series-lockup{margin-bottom:.9rem}.series-utmb{font-size:clamp(3.25rem,14vw,5.5rem)}
  .series-stack strong{font-size:.72rem}.series-stack small{font-size:.48rem}
  .hero-title{font-size:clamp(3.3rem,16vw,6rem)}
  .map-edition{left:.75rem;top:.75rem}
}
@media (max-width:420px){
  .nav-logo-stack small{display:none}
  .series-stack{gap:.18rem;padding-left:.6rem}.series-stack strong{font-size:.62rem}.series-stack small{font-size:.42rem;letter-spacing:.16em}
}

/* Correctifs QA V3 : lisibilité sur fond sombre, cohabitation badge/outils et largeur mobile. */
.parcours .section-head h2{color:var(--cream);text-shadow:0 6px 20px rgba(0,0,0,.22)}
.parcours .progress p{color:rgba(245,239,228,.72)}
.map-edition{left:2rem}
.map-tools{top:5rem}
@media (max-width:820px){
  .hero-title{font-size:clamp(2.75rem,12vw,5rem);letter-spacing:0}
  .map-edition{left:1.6rem}
  .map-tools{top:5rem}
}
@media (max-width:420px){
  .hero-title{font-size:clamp(2.55rem,12vw,3.2rem)}
}


/* =====================================================================
   V3.1.0 — identité du logo validé, sans reconstruction des composants
   ===================================================================== */
:root{
  /* Palette officielle extraite du logo maître Logo_BROCELIANDE - by UTMB.webp. */
  --brand-forest-deep:#0c1f1b;       /* vert forêt profond */
  --brand-cream:#f4f0e9;            /* crème / blanc cassé */
  --brand-rose-granite:#cc9790;      /* rose granit exact du cartouche et du soleil */
  --brand-rose-granite-rgb:204 151 144;
  --brand-slate:#303930;             /* bleu-vert ardoise du fond */
  --brand-rose-light:#e0bbb5;
  --brand-rose-dark:#a96f69;
  --forest:var(--brand-forest-deep);
  --cream:var(--brand-cream);
  --slate:var(--brand-slate);
  --gold:var(--brand-rose-granite);
  --gold-2:var(--brand-rose-light);
  --race:'Montserrat','Oswald','Arial Narrow',sans-serif;
}
.sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
h1,h2,h3,.cp-title,.tl-title,.stage-num,.section-head h2{font-family:var(--race);letter-spacing:-.018em}
.nav-logo-stack{gap:0}.nav-logo-stack strong{font-family:var(--race);letter-spacing:.075em}
.hero-copy{max-width:1040px}
.hero-brand{display:block;width:min(94vw,930px);max-height:min(47svh,470px);margin:-.35rem auto .15rem;filter:drop-shadow(0 12px 24px rgba(0,0,0,.24));pointer-events:none}
.hero-brand-logo{width:100%;height:min(47svh,470px);object-fit:contain;margin:auto}
.btn-gold{background:var(--brand-rose-granite);box-shadow:0 12px 28px -10px rgb(var(--brand-rose-granite-rgb)/.72)}
.btn-gold:hover{background:var(--brand-rose-dark)}
.marker:not(.locked),.m2-mk:not(.locked) circle,.cp-num{background:var(--brand-rose-granite)}
.marker.nouveau{box-shadow:0 0 0 7px rgb(var(--brand-rose-granite-rgb)/.22),0 10px 25px rgba(0,0,0,.35)}
@media (max-width:820px){
  .hero-brand{width:min(98vw,760px);max-height:min(39svh,390px);margin:-.2rem auto 0}
  .hero-brand-logo{height:min(39svh,390px)}
}
@media (max-width:420px){
  .hero-content{padding-top:4.8rem}
  .hero-brand{width:104vw;max-height:34svh;margin:-.45rem -2vw -.15rem}
  .hero-brand-logo{height:34svh}
}


/* =====================================================================
   V3.2.0 — accueil allégé, intégration organique et arrivée carte
   Variables faciles à modifier sans toucher aux composants.
   ===================================================================== */
:root{
  --font-hero-details:'Montserrat','Oswald','Arial Narrow',sans-serif;
  --font-intro-message:'Montserrat','Inter',system-ui,sans-serif;
  --map-surround-blue:#0f2b46;
}
/* UTMB reste dominant ; WEDDING SERIES devient une signature discrète dessous, déportée à droite. */
.series-lockup{display:inline-grid;justify-items:end;gap:.34rem;margin:0 auto 1.05rem}
.series-utmb{grid-row:1}
.series-stack{display:block;border:0;padding:0;transform:translateX(.5rem);text-align:right}
.series-stack strong{display:block;font-size:clamp(.56rem,.9vw,.78rem);line-height:1;letter-spacing:.14em;padding:.18rem .34rem .16rem}
.nav-logo{display:inline-grid;justify-items:end;gap:.08rem;line-height:1}
.nav-logo-main{grid-row:1}
.nav-logo-stack{display:block;border:0;padding:0;transform:translateX(.2rem);text-align:right}
.nav-logo-stack strong{display:block;font-size:.46rem;line-height:1;letter-spacing:.13em;color:var(--brand-rose-light);background:transparent;padding:0}
/* Masque plus ample et asymétrique : aucun bord droit ni carré ne doit se lire sur la photo. */
.hero-brand{
  -webkit-mask-image:radial-gradient(ellipse 76% 70% at 48% 47%,#000 0 48%,rgba(0,0,0,.98) 57%,rgba(0,0,0,.76) 68%,rgba(0,0,0,.34) 79%,transparent 94%);
  mask-image:radial-gradient(ellipse 76% 70% at 48% 47%,#000 0 48%,rgba(0,0,0,.98) 57%,rgba(0,0,0,.76) 68%,rgba(0,0,0,.34) 79%,transparent 94%);
  -webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;
  -webkit-mask-position:center;mask-position:center;
  -webkit-mask-size:100% 100%;mask-size:100% 100%;
}
.hero-names{font-family:var(--font-hero-details);font-weight:700;letter-spacing:-.02em;text-shadow:0 3px 12px rgba(0,0,0,.34);margin:0 0 .18rem}
.hero-date{font-family:var(--font-hero-details);font-weight:600;font-size:clamp(.72rem,1.05vw,.9rem);line-height:1.25;letter-spacing:.14em;color:var(--sand);margin:0 0 .55rem;text-transform:uppercase;text-shadow:0 2px 8px rgba(0,0,0,.34)}
.intro-message{font-family:var(--font-intro-message);font-weight:600;letter-spacing:-.012em;color:var(--forest);text-wrap:balance}
.stage:not(.locked) h2{color:var(--map-surround-blue)}
@media (max-width:820px){
  .series-lockup{gap:.26rem;margin-bottom:.8rem}
  .series-stack{transform:translateX(.35rem)}
  .series-stack strong{font-size:clamp(.5rem,1.6vw,.66rem)}
  .hero-names{margin-bottom:.12rem}
  .hero-date{font-size:clamp(.68rem,2vw,.82rem);margin-bottom:.3rem}
  .hero-brand{
    -webkit-mask-image:radial-gradient(ellipse 80% 72% at 49% 46%,#000 0 45%,rgba(0,0,0,.96) 56%,rgba(0,0,0,.70) 68%,rgba(0,0,0,.28) 80%,transparent 95%);
    mask-image:radial-gradient(ellipse 80% 72% at 49% 46%,#000 0 45%,rgba(0,0,0,.96) 56%,rgba(0,0,0,.70) 68%,rgba(0,0,0,.28) 80%,transparent 95%);
  }
}
@media (max-width:420px){
  .nav-logo-stack strong{font-size:.4rem}
  .series-stack{transform:translateX(.25rem)}
  .hero-brand{
    -webkit-mask-image:radial-gradient(ellipse 84% 73% at 50% 45%,#000 0 43%,rgba(0,0,0,.94) 55%,rgba(0,0,0,.64) 68%,rgba(0,0,0,.22) 81%,transparent 96%);
    mask-image:radial-gradient(ellipse 84% 73% at 50% 45%,#000 0 43%,rgba(0,0,0,.94) 55%,rgba(0,0,0,.64) 68%,rgba(0,0,0,.22) 81%,transparent 96%);
  }
  .hero-names{font-size:clamp(1.55rem,7vw,2.15rem)}
  .hero-date{font-size:.66rem;letter-spacing:.11em;margin-bottom:.18rem}
  .intro-message{font-size:clamp(1.05rem,4.6vw,1.3rem)}
}
/* Faible hauteur : la hiérarchie centrale se compacte avant de toucher les panneaux ou le CTA. */
@media (max-height:720px) and (min-width:700px){
  .hero-content{padding-top:5rem;padding-bottom:11.5rem}
  .series-lockup{margin-bottom:.55rem}
  .hero-brand{max-height:36svh;margin:-.45rem auto -.05rem}
  .hero-brand-logo{height:36svh}
  .hero-names{font-size:clamp(1.5rem,3.3vw,2.3rem);margin-bottom:.08rem}
  .hero-date{font-size:.7rem;margin-bottom:.15rem}
  .hero-panels{bottom:5.6rem}
}
@media (max-width:699px) and (max-height:720px), (max-height:520px) and (pointer:coarse){
  .hero-content{padding-top:4.45rem;padding-bottom:4.8rem}
  .hero-kicker{margin-bottom:.28rem}
  .series-lockup{gap:.18rem;margin-bottom:.35rem}
  .hero-brand{max-height:27svh;margin:-.35rem auto -.12rem}
  .hero-brand-logo{height:27svh}
  .hero-names{font-size:clamp(1.35rem,6.3vw,1.85rem);margin-bottom:.04rem}
  .hero-date{font-size:.62rem;line-height:1.15;letter-spacing:.1em;margin-bottom:.08rem}
  .hero-panels{margin:.3rem auto .15rem;gap:.3rem}
}


/* =====================================================================
   V3.3.1 — couverture photoréaliste validée, texte 100 % net, responsive
   Règle impérative : aucun flou, halo, ombre ou filtre sur l'inscription.
   ===================================================================== */
:root{
  --cover-green:#04140e;
  --cover-gold:#d7aa5b;
  --cover-font:'Cinzel Decorative','Cormorant Garamond',Georgia,serif;
}
body.book-closed{overflow:hidden;background:var(--cover-green)}
.book-cover-screen{
  position:fixed;inset:0;z-index:40;display:grid;place-items:center;overflow:hidden;
  padding-top:max(3.9rem,calc(3rem + env(safe-area-inset-top)));
  background:
    radial-gradient(circle at 50% 44%,rgba(23,70,49,.30),transparent 58%),
    linear-gradient(135deg,#020a07,#061a12 52%,#020b08);
  perspective:1800px;
}
.book-cover-hit{
  display:grid;place-items:center;width:100%;height:100%;margin:0;padding:0;border:0;
  color:inherit;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;
}
.book-cover-hit:focus-visible{outline:2px solid var(--cover-gold);outline-offset:-5px}
.book-cover-art{
  position:relative;display:block;container-type:inline-size;isolation:isolate;
  width:min(100vw,calc((100svh - 3.9rem) * 1.5770));
  aspect-ratio:1536 / 974;max-height:calc(100svh - 3.9rem);
  transform-origin:8% 50%;transform-style:preserve-3d;
  transition:transform .72s cubic-bezier(.6,.02,.25,1),opacity .56s ease;
  box-shadow:0 24px 70px rgba(0,0,0,.48);
}
.book-cover-picture,.book-cover-picture img{display:block;width:100%;height:100%}
.book-cover-picture img{
  object-fit:contain;object-position:center;
  filter:none!important;-webkit-filter:none!important;
  transform:none!important;image-rendering:auto;
}
.cover-inscription{
  position:absolute;z-index:2;left:53.1%;top:71.45%;width:72%;
  transform:translate(-50%,-50%);
  color:var(--cover-gold);font-family:var(--cover-font);font-size:3.05cqw;
  font-weight:400;font-style:normal;font-synthesis:none;line-height:1.08;
  letter-spacing:.005em;text-align:center;text-transform:uppercase;white-space:nowrap;
  /* Netteté non négociable : pas de cache flouté, pas de halo, pas d'ombre. */
  background:none!important;box-shadow:none!important;text-shadow:none!important;
  filter:none!important;-webkit-filter:none!important;backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;-webkit-text-stroke:0 transparent;
  opacity:1;mix-blend-mode:normal;text-rendering:geometricPrecision;
  -webkit-font-smoothing:auto;
}
.book-cover-screen.is-opening{pointer-events:none}
.book-cover-screen.is-opening .book-cover-art{transform:rotateY(-86deg) translateX(-4%);opacity:0}

/* La bannière reste fonctionnelle et lisible au-dessus de la couverture. */
.nav{z-index:60;background:linear-gradient(90deg,rgba(3,20,14,.98),rgba(5,35,25,.96));border-bottom:1px solid rgba(215,170,91,.30)}
.nav-logo-broceliande{display:grid;justify-items:start;gap:.08rem;line-height:1;color:#e4bc73}
.nav-logo-broceliande .nav-logo-main{font:700 1.08rem/1 var(--cover-font);letter-spacing:.035em;transform:none}
.nav-logo-broceliande .nav-logo-stack{display:flex;align-items:center;gap:.42rem;border:0;padding:0;transform:none}
.nav-logo-broceliande .nav-logo-stack strong{font:600 .40rem/1 var(--sans);letter-spacing:.13em;color:#dfc491}
.nav-logo-broceliande .nav-logo-stack em{font:700 .40rem/1 var(--sans);font-style:normal;letter-spacing:.05em;color:#e8d4ac}

@media (max-width:920px){
  .book-cover-art{width:min(100vw,calc((100svh - 4.2rem) * 1.2895));aspect-ratio:1256 / 974;max-height:calc(100svh - 4.2rem)}
  .cover-inscription{left:53.7%;top:71.45%;width:78%;font-size:3.45cqw}
}
@media (max-width:520px){
  .book-cover-screen{padding-top:max(4.35rem,calc(3.5rem + env(safe-area-inset-top)));align-items:center}
  .book-cover-art{width:min(100vw,calc((100svh - 4.35rem) * .7187));aspect-ratio:700 / 974;max-height:calc(100svh - 4.35rem);box-shadow:0 20px 52px rgba(0,0,0,.54)}
  .cover-inscription{left:56.4%;top:71.45%;width:92%;font-size:5.05cqw;letter-spacing:0}
  .nav{gap:.45rem;padding-inline:.45rem}
  .nav-row{gap:.35rem}
  .nav-logo-broceliande .nav-logo-main{font-size:.78rem;letter-spacing:.025em}
  .nav-logo-broceliande .nav-logo-stack strong{font-size:.30rem;letter-spacing:.08em}
  .nav-logo-broceliande .nav-logo-stack em{font-size:.30rem}
}
@media (max-width:370px){
  .cover-inscription{font-size:5.15cqw;width:94%}
  .nav-logo-broceliande .nav-logo-stack{display:none}
}
@media (prefers-reduced-motion:reduce){
  .book-cover-art{transition:none}
  .book-cover-screen.is-opening .book-cover-art{transform:none;opacity:1}
}

/* Correctif smartphone QA : couverture immédiatement sous la bannière, sans débordement. */
body.book-closed .toast,body.book-closed [class^="coach-"]{display:none!important}
@media (max-width:520px){
  .book-cover-screen{place-items:start center}
  .book-cover-art{width:min(calc(100vw - 1.25rem),calc((100svh - 4.35rem) * .7187))}
  .cover-inscription{left:56.4%;width:86%}
}
@media (max-width:370px){.cover-inscription{left:55.5%;width:88%}}

@media (max-width:520px){.book-cover-hit{place-items:start center}}


/* =====================================================================
   V3.4.0 — prototype Parcours : grimoire + carte « Terres de légendes »
   Périmètre volontairement limité à #parcours. La couverture reste intacte.
   ===================================================================== */
.parcours-grimoire{
  --parchment:#eadbb6;
  --parchment-light:#f5e9ca;
  --parchment-dark:#c5a66b;
  --ink-old:#3d2c1c;
  --forest-old:#173a2b;
  --gold-old:#9f7938;
  position:relative;
  padding:clamp(2.5rem,6vw,5.5rem) clamp(.65rem,2vw,1.5rem);
  background:
    radial-gradient(circle at 50% 0,rgba(151,112,56,.18),transparent 38%),
    linear-gradient(160deg,#061810 0%,#0d2a1f 52%,#06150f 100%);
  overflow:hidden;
}
.parcours-grimoire::before{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:.22;
  background-image:repeating-linear-gradient(112deg,transparent 0 13px,rgba(255,255,255,.025) 14px,transparent 15px 31px);
}
.parcours-book{
  position:relative;isolation:isolate;display:grid;grid-template-columns:minmax(300px,.78fr) minmax(0,1.22fr);
  width:min(1500px,100%);margin:0 auto;padding:clamp(.55rem,1.2vw,1rem);
  border:1px solid rgba(200,157,83,.72);border-radius:18px;
  background:linear-gradient(145deg,#4b321f,#25180f 45%,#382319 100%);
  box-shadow:0 34px 80px rgba(0,0,0,.55),inset 0 0 0 4px rgba(117,79,41,.5),inset 0 0 26px rgba(0,0,0,.72);
}
.parcours-book::before{
  content:"";position:absolute;z-index:4;top:1rem;bottom:1rem;left:39.1%;width:30px;transform:translateX(-50%);pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(61,40,21,.26) 20%,rgba(32,18,9,.42) 48%,rgba(255,244,209,.16) 72%,transparent);
  filter:blur(3px);
}
.parcours-folio{
  position:relative;min-width:0;padding:clamp(1.5rem,3vw,3.2rem) clamp(1.25rem,3vw,3.2rem) clamp(2rem,3vw,3rem);
  color:var(--ink-old);
  background:
    radial-gradient(circle at 14% 18%,rgba(255,255,255,.38),transparent 28%),
    radial-gradient(circle at 86% 78%,rgba(113,72,31,.13),transparent 31%),
    repeating-linear-gradient(7deg,rgba(73,47,21,.025) 0 1px,transparent 1px 6px),
    linear-gradient(103deg,var(--parchment-light),var(--parchment) 62%,#d8c18d);
  box-shadow:inset 0 0 42px rgba(89,56,25,.2),inset 0 0 0 1px rgba(105,73,34,.26);
  overflow:hidden;
}
.parcours-folio-index{border-radius:10px 2px 2px 10px}
.parcours-folio-map{border-radius:2px 10px 10px 2px}
.parcours-folio::after{
  content:"";position:absolute;inset:9px;pointer-events:none;border:1px solid rgba(112,78,35,.28);border-radius:4px;
}
.folio-ornament{position:absolute;z-index:1;width:74px;height:74px;opacity:.48;pointer-events:none}
.folio-ornament::before,.folio-ornament::after{content:"";position:absolute;border-color:var(--gold-old);border-style:solid}
.folio-ornament::before{inset:7px;border-width:2px 0 0 2px;border-radius:22px 0 0}
.folio-ornament::after{inset:18px;border-width:1px 0 0 1px;transform:rotate(45deg);transform-origin:top left}
.folio-ornament-tl{top:8px;left:8px}.folio-ornament-tr{top:8px;right:8px;transform:scaleX(-1)}
.folio-ornament-bl{bottom:8px;left:8px;transform:scaleY(-1)}.folio-ornament-br{right:8px;bottom:8px;transform:scale(-1)}
.folio-number{position:absolute;z-index:2;bottom:.65rem;left:50%;transform:translateX(-50%);font:600 .75rem 'Cormorant Garamond',serif;color:#72542b}
.parcours-heading{position:relative;z-index:2;text-align:center;padding:.2rem .7rem .75rem}
.parcours-heading .eyebrow{color:var(--gold-old);font-family:'Cormorant Garamond',serif;font-size:.9rem;letter-spacing:.24em}
.parcours-heading h2{margin:.28rem 0 .55rem;color:var(--forest-old);font-family:'Cinzel Decorative','Cormorant Garamond',serif;font-size:clamp(2rem,3.7vw,3.4rem);line-height:1.05;text-wrap:balance}
.parcours-heading h2::after{content:"";display:block;width:84px;height:1px;margin:.75rem auto 0;background:linear-gradient(90deg,transparent,var(--gold-old),transparent)}
.parcours-lead{max-width:34rem;margin:0 auto;font:italic 600 clamp(1rem,1.4vw,1.15rem)/1.45 'Cormorant Garamond',serif;color:#5a4329}
.parcours-progress{position:relative;z-index:2;margin:1rem auto 1.35rem}
.parcours-progress .progress-bar{height:8px;background:rgba(102,73,36,.18);border-color:rgba(118,83,39,.38)}
.parcours-progress .progress-bar span{background:linear-gradient(90deg,var(--forest-old),var(--gold-old))}
.parcours-progress p{font-family:'Cormorant Garamond',serif;color:#72542b}
.stage-index-title{position:relative;z-index:2;margin:.2rem 0 .65rem;text-align:center;color:var(--forest-old);font:700 1.08rem 'Cinzel Decorative','Cormorant Garamond',serif}
.parcours-book .cp-panel{position:relative;inset:auto;width:auto;max-width:none;overflow:visible;display:grid;gap:.32rem;padding:0;z-index:2}
.parcours-book .cp{
  position:relative;grid-template-columns:38px 1fr;gap:.65rem;min-height:50px;padding:.48rem .55rem;
  border:1px solid transparent;border-radius:7px;background:rgba(255,249,230,.28);box-shadow:none;backdrop-filter:none;
  color:var(--ink-old);transition:background .2s,border-color .2s,transform .2s;
}
.parcours-book .cp:hover{transform:translateX(3px);background:rgba(255,249,230,.65);border-color:rgba(159,121,56,.35)}
.parcours-book .cp.active{background:var(--forest-old);border-color:var(--gold-old);color:#fff7df;box-shadow:0 7px 18px rgba(42,30,17,.17)}
.parcours-book .cp.active .cp-meta{color:#e6d7b4}
.parcours-book .cp-num{width:36px;height:36px;background:var(--gold-old);font-family:'Cinzel Decorative','Cormorant Garamond',serif;font-size:.82rem}
.parcours-book .cp.locked{opacity:.68}
.parcours-book .cp.locked .cp-num{background:#716b60;font-size:.72rem}
.parcours-book .cp-title{font-family:'Cormorant Garamond',serif;font-size:1.02rem;line-height:1.05}
.parcours-book .cp-meta{margin-top:.15rem;color:#755c39;font-size:.69rem}
.parcours-book .badge{font-size:.5rem}
.map-stage-detail{position:relative;z-index:2;margin-top:1rem;padding:1rem 1.1rem 1.05rem;border:1px solid rgba(122,86,38,.33);border-radius:9px;background:rgba(255,250,231,.5);box-shadow:inset 0 0 24px rgba(115,78,34,.08)}
.map-stage-detail::before{content:"✦";position:absolute;right:.8rem;top:.5rem;color:var(--gold-old);opacity:.6}
.map-detail-status{color:var(--gold-old);font:700 .64rem var(--sans);letter-spacing:.13em;text-transform:uppercase}
.map-stage-detail h4{margin:.3rem 0 .15rem;color:var(--forest-old);font:700 1.28rem 'Cinzel Decorative','Cormorant Garamond',serif}
.map-stage-detail p{margin:.3rem 0;font-family:'Cormorant Garamond',serif;line-height:1.3}
.map-detail-meta{color:#765c37;font-size:.82rem}
.map-detail-lock{color:#6a6257;font-style:italic}
.map-detail-open{margin-top:.55rem;padding:.55rem .8rem;font-size:.72rem}
.parchment-map-heading{position:relative;z-index:2;text-align:center;margin:-.3rem 0 1rem}
.map-kicker{display:block;color:var(--gold-old);font:700 .68rem var(--sans);letter-spacing:.32em}
.parchment-map-heading h3{margin:.25rem 0 0;color:var(--forest-old);font:700 clamp(1.7rem,3vw,2.8rem)/1.05 'Cinzel Decorative','Cormorant Garamond',serif;letter-spacing:.025em;text-wrap:balance}
.parchment-map-figure{position:relative;z-index:2;width:100%;aspect-ratio:3/2;border:1px solid rgba(91,61,28,.5);box-shadow:0 14px 30px rgba(64,39,17,.22);background:#d6bd83;overflow:hidden;clip-path:polygon(.8% 1%,6% .4%,12% 1%,19% .2%,27% .8%,35% .2%,43% .9%,51% .1%,60% .7%,68% .2%,76% .8%,84% .3%,93% .9%,99.2% .3%,99.6% 10%,99% 22%,99.7% 35%,99.1% 48%,99.8% 61%,99.1% 75%,99.7% 88%,99.1% 99%,91% 99.5%,82% 99%,73% 99.7%,63% 99%,53% 99.7%,43% 99%,33% 99.6%,23% 99%,13% 99.7%,.8% 99%,.2% 88%,.8% 75%,.2% 62%,.8% 48%,.2% 34%,.8% 20%)}
.parchment-map-figure picture,.parchment-map-figure img{display:block;width:100%;height:100%}
.parchment-map-figure img{object-fit:cover;filter:saturate(.92) contrast(1.03)}
.map-markers{position:absolute;inset:0;z-index:6;pointer-events:none}
.map-pin{position:absolute;left:var(--map-x);top:var(--map-y);transform:translate(-50%,-50%);display:grid;place-items:center;width:clamp(31px,4.2vw,50px);height:clamp(31px,4.2vw,50px);padding:0;border:0;border-radius:50%;background:transparent;cursor:pointer;pointer-events:auto;color:#fff;-webkit-tap-highlight-color:transparent;z-index:7}
.map-pin-core{display:grid;place-items:center;width:100%;height:100%;border-radius:50%;border:clamp(2px,.25vw,4px) solid #fff2cc;background:radial-gradient(circle at 35% 28%,#d4ad62,#906727 68%);box-shadow:0 4px 11px rgba(33,24,12,.5),0 0 0 2px rgba(61,44,24,.72);font:700 clamp(.72rem,1.25vw,1.08rem) 'Cinzel Decorative','Cormorant Garamond',serif;transition:transform .2s,box-shadow .2s}
.map-pin:hover .map-pin-core,.map-pin:focus-visible .map-pin-core,.map-pin.active .map-pin-core{transform:scale(1.14);box-shadow:0 6px 15px rgba(33,24,12,.55),0 0 0 3px #173a2b,0 0 0 6px rgba(239,218,169,.82)}
.map-pin:focus{outline:none}.map-pin:focus-visible{outline:2px dashed var(--forest-old);outline-offset:8px}
.map-pin.locked .map-pin-core{background:radial-gradient(circle at 35% 28%,#999383,#5d5a52 70%);font-size:clamp(.62rem,1vw,.9rem)}
.map-pin.nouveau .map-pin-core{background:radial-gradient(circle at 35% 28%,#d77758,#8c3b2e 70%)}
.map-pin.nouveau::after{content:"";position:absolute;inset:-6px;border:2px solid #9e4332;border-radius:50%;animation:ring 1.8s infinite}
.map-pin-label{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%) translateY(3px);min-width:max-content;max-width:150px;padding:.28rem .45rem;border:1px solid rgba(87,58,26,.42);border-radius:4px;background:rgba(242,226,186,.94);box-shadow:0 4px 10px rgba(52,34,15,.24);color:var(--ink-old);font:700 .68rem 'Cormorant Garamond',serif;line-height:1;opacity:0;pointer-events:none;transition:opacity .18s,transform .18s}
.map-pin:hover .map-pin-label,.map-pin:focus-visible .map-pin-label,.map-pin.active .map-pin-label{opacity:1;transform:translateX(-50%) translateY(0)}
.map-place{position:absolute;z-index:3;color:#594125;font:italic 700 clamp(.48rem,.78vw,.75rem) 'Cormorant Garamond',serif;letter-spacing:.025em;text-shadow:0 1px rgba(255,245,214,.7);pointer-events:none;white-space:nowrap}
.place-druides{left:9%;top:7%;transform:rotate(-4deg)}.place-merlin{left:53%;top:5%;transform:rotate(2deg)}
.place-excalibur{right:4.5%;top:12%;transform:rotate(6deg)}.place-avalon{left:42%;top:42%;transform:rotate(-3deg)}
.place-morgane{right:10%;top:65%;transform:rotate(5deg)}.place-barenton{left:47%;bottom:5%;transform:rotate(-2deg)}
.map-hint{position:relative;z-index:2;margin:.8rem 0 0;text-align:center;color:#654c2e;font:italic 600 .88rem 'Cormorant Garamond',serif}

@media (max-width:1080px){
  .parcours-book{grid-template-columns:minmax(285px,.72fr) minmax(0,1.28fr)}
  .parcours-folio{padding-inline:clamp(1rem,2vw,1.8rem)}
  .parcours-book::before{left:36.3%}
  .map-place{display:none}
}
@media (max-width:880px){
  .parcours-grimoire{padding-inline:.45rem}
  .parcours-book{display:block;padding:.45rem;max-width:760px}
  .parcours-book::before{display:none}
  .parcours-folio-index{border-radius:9px 9px 2px 2px;padding-bottom:2.5rem}
  .parcours-folio-map{border-radius:2px 2px 9px 9px;padding-top:2.1rem}
  .parcours-folio-map::before{content:"";position:absolute;z-index:4;left:1rem;right:1rem;top:-12px;height:24px;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(42,25,12,.32) 48%,rgba(255,244,211,.16) 68%,transparent);filter:blur(3px)}
  .parcours-book .cp-panel{grid-template-columns:1fr 1fr}
  .map-stage-detail{min-height:145px}
  .parchment-map-figure{clip-path:none;border-radius:5px}
}
@media (max-width:560px){
  .parcours-grimoire{padding-top:2.2rem;padding-bottom:2.6rem}
  .parcours-book{padding:.32rem;border-radius:12px}
  .parcours-folio{padding:1.65rem .85rem 2.2rem}
  .folio-ornament{width:58px;height:58px}
  .parcours-heading{padding-inline:.3rem}
  .parcours-heading h2{font-size:clamp(1.85rem,10vw,2.55rem)}
  .parcours-book .cp-panel{grid-template-columns:1fr}
  .parcours-book .cp{min-height:46px;grid-template-columns:34px 1fr;padding:.42rem}
  .parcours-book .cp-num{width:32px;height:32px}
  .map-stage-detail{padding:.85rem;min-height:0}
  .parchment-map-heading h3{font-size:clamp(1.45rem,8vw,2rem)}
  .map-pin{width:clamp(28px,9vw,38px);height:clamp(28px,9vw,38px)}
  .map-pin-label{font-size:.62rem;max-width:105px;white-space:normal;text-align:center}
  .map-pin:not(.active) .map-pin-label{display:none}
  .map-hint{font-size:.78rem}
}
@media (prefers-reduced-motion:reduce){.map-pin-core,.map-pin-label{transition:none}.map-pin.nouveau::after{animation:none}}

/* Lisibilité de progression et numérotation constante des étapes verrouillées. */
.parcours-grimoire .parcours-progress p{color:#72542b}
.parcours-book .cp-num,.map-pin-core{position:relative}
.parcours-book .cp.locked .cp-num::before,.map-pin.locked .map-pin-core::before{
  content:"";position:absolute;right:-2px;bottom:-2px;width:9px;height:7px;border-radius:2px;background:#f2dfb0;border:1px solid #5d574f;box-sizing:border-box
}
.parcours-book .cp.locked .cp-num::after,.map-pin.locked .map-pin-core::after{
  content:"";position:absolute;right:0;bottom:4px;width:5px;height:5px;border:1px solid #5d574f;border-bottom:0;border-radius:5px 5px 0 0;box-sizing:border-box
}


/* =====================================================================
   V3.7.0 — pages intérieures issues du visuel validé + responsive mobile
   Modifications ciblées : le socle fonctionnel V3.4.0 reste inchangé.
   ===================================================================== */
:root{
  --book-page-image:url("assets/book/page-vierge.webp");
  --book-page-left-image:url("assets/book/page-vierge-gauche.webp");
}
body{
  background-color:#071910;
  background-image:
    radial-gradient(circle at 50% 0,rgba(159,121,56,.12),transparent 36rem),
    linear-gradient(155deg,#06130d,#0b2419 58%,#06140e);
  background-attachment:fixed;
}

/* Le visuel de référence devient la matière réelle des deux pages du carnet. */
.parcours-folio{
  background-color:#eadbb6;
  background-image:var(--book-page-image);
  background-position:center;
  background-repeat:no-repeat;
  background-size:100% 100%;
  box-shadow:inset 0 0 26px rgba(52,30,12,.12),inset 0 0 0 1px rgba(105,73,34,.26);
}
.parcours-folio-index{background-image:var(--book-page-left-image)}
.parcours-folio::after{inset:13px;border-color:rgba(92,61,29,.18)}
.folio-ornament{display:none}

/* La carte fournie contient déjà ses lieux, sa légende et son cadre. */
.parchment-map-figure{
  clip-path:none;
  border:0;
  border-radius:4px;
  background:#d6bd83;
  box-shadow:0 13px 28px rgba(55,33,14,.24);
}
.parchment-map-figure img{object-fit:contain;filter:none}
.map-place{display:none!important}

/* Toutes les étapes conservent leur logique mais prennent l'apparence de pages du même carnet. */
.sections{max-width:1080px;gap:2rem;padding-top:2.6rem}
.stage{
  border:1px solid rgba(113,77,35,.5);
  border-radius:12px;
  color:#3d2c1c;
  background-color:#eadbb6;
  background-image:var(--book-page-image);
  background-position:center;
  background-repeat:no-repeat;
  background-size:100% 100%;
  box-shadow:0 22px 52px -22px rgba(0,0,0,.7),inset 0 0 24px rgba(69,42,18,.08);
}
.stage-head{
  border-bottom-color:rgba(126,88,42,.42);
  background:linear-gradient(90deg,rgba(225,205,161,.72),rgba(249,237,204,.38));
}
.stage-body{background:rgba(255,248,224,.18)}
.stage:not(.locked) h2,.stage h2{color:#173a2b}
.stage-cp{color:#8d682f}
.stage-sub,.stage-body,.stage-body p{color:#4b3823}
.form,.row,.modal-card{background:rgba(255,250,234,.82);border-color:rgba(126,88,42,.32)}
.galerie{
  margin-bottom:3rem;
  padding:clamp(2rem,4vw,3.5rem);
  border:1px solid rgba(113,77,35,.5);
  border-radius:12px;
  background:#eadbb6 var(--book-page-image) center/100% 100% no-repeat;
  box-shadow:0 22px 52px -22px rgba(0,0,0,.7);
}

/* Tablette et mobile : une vraie page à la fois, carte d'abord, puis Parcours. */
@media (max-width:880px){
  .parcours-grimoire{padding:1.2rem .45rem 2.6rem}
  .parcours-book{
    display:flex;
    flex-direction:column;
    gap:.85rem;
    width:min(760px,100%);
    padding:0;
    border:0;
    border-radius:0;
    background:transparent;
    box-shadow:none;
  }
  .parcours-book::before{display:none}
  .parcours-folio-map{
    order:1;
    border-radius:10px;
    padding-top:clamp(1.6rem,5vw,2.4rem);
    background-image:var(--book-page-image);
  }
  .parcours-folio-index{
    order:2;
    border-radius:10px;
    padding-bottom:2.7rem;
    background-image:var(--book-page-image);
  }
  .parcours-folio-map::before{display:none}
  .parchment-map-heading{margin-bottom:.7rem}
  .parchment-map-figure{width:100%;aspect-ratio:3/2}
}
@media (max-width:560px){
  .parcours-grimoire{padding-inline:.3rem}
  .parcours-folio{padding:1.55rem .78rem 2.15rem;background-size:100% 100%}
  .parcours-folio::after{inset:8px}
  .parcours-folio-map{padding-top:1.45rem}
  .parchment-map-heading .map-kicker{font-size:.58rem}
  .parchment-map-heading h3{font-size:clamp(1.35rem,7vw,1.8rem)}
  .map-pin{width:clamp(25px,8vw,34px);height:clamp(25px,8vw,34px)}
  .map-pin-core{border-width:2px;font-size:clamp(.6rem,2.8vw,.82rem)}
  .map-hint{margin:.55rem .35rem 0;line-height:1.25}
  .sections{gap:1.25rem;padding:1.4rem .35rem 2.5rem}
  .stage{border-radius:8px;background-size:100% 100%}
  .stage-head{padding:.95rem .85rem .85rem}
  .stage-body{padding:1rem .85rem 1.35rem}
  .stage-num{width:44px;height:44px;font-size:1rem}
  .galerie{margin:0 .35rem 2rem;padding:1.4rem .8rem 1.8rem}
}

.stage.locked .stage-head{background:rgba(218,207,181,.62)}
.stage.locked .stage-body{background:rgba(230,220,196,.45)}


/* =====================================================================
   V3.7.0 — Programme, navigation de pages, couverture mobile immersive
   et fenêtre mobile de deux étapes avec roulement persistant.
   ===================================================================== */
:root{
  --book-leather:#352116;
  --book-gold:#a77c35;
  --book-ink:#3d2c1c;
  --book-green:#173a2b;
}

/* Programme : véritable double page jusqu'au format tablette. */
.programme-grimoire{
  position:relative;
  padding:clamp(4.5rem,7vw,6.5rem) clamp(.7rem,2vw,1.5rem) clamp(2.8rem,5vw,4.5rem);
  scroll-margin-top:58px;
  background:radial-gradient(circle at 50% 0,rgba(151,112,56,.16),transparent 40%),linear-gradient(160deg,#061810,#0d2a1f 52%,#06150f);
  overflow:hidden;
}
.programme-book{
  position:relative;
  isolation:isolate;
  display:grid;
  grid-template-columns:1fr 1fr;
  width:min(1420px,100%);
  min-height:clamp(660px,72vw,850px);
  margin:0 auto;
  padding:clamp(.55rem,1.2vw,1rem) clamp(.55rem,1.2vw,1rem) clamp(4.1rem,6vw,5rem);
  border:1px solid rgba(200,157,83,.72);
  border-radius:18px;
  background:linear-gradient(145deg,#4b321f,#25180f 45%,#382319 100%);
  box-shadow:0 34px 80px rgba(0,0,0,.55),inset 0 0 0 4px rgba(117,79,41,.5),inset 0 0 26px rgba(0,0,0,.72);
}
.programme-book::before{
  content:"";position:absolute;z-index:4;top:1rem;bottom:4.3rem;left:50%;width:30px;transform:translateX(-50%);pointer-events:none;
  background:linear-gradient(90deg,transparent,rgba(61,40,21,.26) 20%,rgba(32,18,9,.42) 48%,rgba(255,244,209,.16) 72%,transparent);filter:blur(3px);
}
.programme-folio{
  position:relative;min-width:0;padding:clamp(2.2rem,4vw,4rem) clamp(1.5rem,3.5vw,4.3rem) 3rem;color:var(--book-ink);
  background:#eadbb6 var(--book-page-image) center/100% 100% no-repeat;
  box-shadow:inset 0 0 30px rgba(52,30,12,.12),inset 0 0 0 1px rgba(105,73,34,.26);
}
.programme-folio-left{border-radius:10px 2px 2px 10px;background-image:var(--book-page-left-image)}
.programme-folio-right{border-radius:2px 10px 10px 2px;padding-top:clamp(3.4rem,6vw,6rem)}
.programme-heading{text-align:center;margin:0 auto 1.5rem;max-width:32rem}
.programme-heading .eyebrow,.memory-ribbon .eyebrow{color:var(--book-gold);font:700 .82rem 'Cormorant Garamond',serif;letter-spacing:.24em;text-transform:uppercase}
.programme-heading h2{margin:.3rem 0 .55rem;color:var(--book-green);font:700 clamp(2.2rem,4vw,3.7rem)/1.05 'Cinzel Decorative','Cormorant Garamond',serif}
.programme-heading h2::after{content:"";display:block;width:92px;height:1px;margin:.8rem auto 0;background:linear-gradient(90deg,transparent,var(--book-gold),transparent)}
.programme-heading p{margin:0;font:italic 600 clamp(1rem,1.35vw,1.15rem)/1.4 'Cormorant Garamond',serif;color:#5a4329}
.programme-list{display:grid;align-content:start;gap:clamp(.8rem,1.4vw,1.25rem)}
.programme-entry{position:relative;padding:.2rem 0 .75rem 1.15rem;border-left:1px solid rgba(144,102,45,.38)}
.programme-entry::before{content:"";position:absolute;left:-5px;top:.42rem;width:9px;height:9px;border-radius:50%;background:var(--book-gold);box-shadow:0 0 0 3px rgba(238,220,176,.75)}
.programme-time{display:block;margin-bottom:.15rem;color:#8d682f;font:700 .68rem var(--sans);letter-spacing:.1em;text-transform:uppercase}
.programme-entry h3{margin:0 0 .36rem;color:var(--book-green);font:700 clamp(1.05rem,1.45vw,1.32rem)/1.15 'Cormorant Garamond',serif;text-decoration:underline;text-decoration-color:rgba(142,100,42,.38);text-underline-offset:.18em}
.programme-description p{margin:.2rem 0;color:#4b3823;font:600 clamp(.86rem,1.05vw,1rem)/1.35 'Cormorant Garamond',serif}
.programme-description p + p{font-style:italic}
.programme-place{margin:.2rem 0;color:#74562f;font:600 .8rem var(--sans)}

/* Deux flèches discrètes et cohérentes, toujours réunies au bas de la page. */
.book-page-nav{
  display:flex;align-items:center;justify-content:center;gap:.72rem;z-index:12;
}
.programme-page-nav,.parcours-page-nav{position:absolute;left:50%;bottom:1.15rem;transform:translateX(-50%)}
.book-arrow{
  display:grid;place-items:center;width:36px;height:30px;padding:0;border:1px solid rgba(119,82,35,.52);border-radius:999px;
  color:#f3dfaa;background:linear-gradient(145deg,#214a37,#112d21);box-shadow:0 4px 10px rgba(38,24,12,.25),inset 0 0 0 1px rgba(231,195,121,.15);
  font:700 1rem/1 var(--serif);text-decoration:none;cursor:pointer;transition:transform .18s,background .18s,box-shadow .18s;
}
.book-arrow:hover,.book-arrow:focus-visible{transform:translateY(-2px);background:linear-gradient(145deg,#2c5c45,#173a2b);box-shadow:0 6px 14px rgba(38,24,12,.32),0 0 0 2px rgba(202,163,88,.35)}
.book-arrow:focus-visible{outline:2px solid #d7aa5b;outline-offset:2px}
.parcours-book{padding-bottom:clamp(4.1rem,6vw,5rem)}
.stage{position:relative;padding-bottom:3.8rem}
.stage-page-nav{position:absolute;left:50%;bottom:.85rem;transform:translateX(-50%)}
.galerie{position:relative;padding-bottom:4.5rem}
.galerie .stage-page-nav{bottom:1rem}

/* Ruban de souvenirs : photographies physiques posées sur le carnet. */
.memory-ribbon{position:relative;padding:2.2rem 0 2.7rem;overflow:hidden;background:linear-gradient(180deg,#0b2419,#071910)}
.memory-ribbon-heading{text-align:center;padding:0 1rem}
.memory-ribbon-heading h2{margin:.3rem 0;color:#ead39c;font:700 clamp(1.35rem,3.4vw,2.25rem) 'Cinzel Decorative','Cormorant Garamond',serif}
.memory-ribbon .strip{margin:1.4rem 0 0;padding:.65rem 0;-webkit-mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent);mask-image:linear-gradient(90deg,transparent,#000 5%,#000 95%,transparent)}
.memory-ribbon .strip img{height:clamp(145px,18vw,220px);padding:6px 6px 20px;border:1px solid rgba(98,67,31,.34);border-radius:3px;background:#eadfbe;box-shadow:0 10px 26px rgba(0,0,0,.38);filter:sepia(.16) saturate(.88);transition:filter .25s,transform .25s}
.memory-ribbon .strip img:hover{filter:none;transform:rotate(0) translateY(-3px)}

/* Tablette : la double page reste une double page, avec une typographie plus compacte. */
@media (min-width:601px) and (max-width:880px){
  .programme-book,.parcours-book{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);max-width:860px;padding:.55rem .55rem 4.3rem;border:1px solid rgba(200,157,83,.72);border-radius:16px;background:linear-gradient(145deg,#4b321f,#25180f 45%,#382319 100%);box-shadow:0 28px 65px rgba(0,0,0,.52),inset 0 0 0 3px rgba(117,79,41,.45)}
  .programme-book::before,.parcours-book::before{display:block;left:50%;top:.8rem;bottom:4.2rem}
  .programme-folio,.parcours-folio{min-width:0;border-radius:0;padding:2rem clamp(.8rem,2.2vw,1.5rem) 2.6rem;background-color:#eadbb6;background-size:100% 100%;box-shadow:inset 0 0 24px rgba(52,30,12,.12),inset 0 0 0 1px rgba(105,73,34,.24)}
  .programme-folio-left,.parcours-folio-index{border-radius:9px 2px 2px 9px;background-image:var(--book-page-left-image)}
  .programme-folio-right,.parcours-folio-map{border-radius:2px 9px 9px 2px;background-image:var(--book-page-image)}
  .programme-folio-right{padding-top:3.5rem}
  .parcours-folio-index{order:1}.parcours-folio-map{order:2;padding-top:2rem}.parcours-folio-map::before{display:none}
  .programme-entry h3{font-size:1rem}.programme-description p{font-size:.82rem}
  .parcours-book .cp-panel{grid-template-columns:1fr;gap:.24rem}
  .parcours-book .cp{min-height:44px;padding:.38rem;grid-template-columns:32px 1fr;gap:.45rem}
  .parcours-book .cp-num{width:30px;height:30px}
  .map-stage-detail{min-height:0;padding:.75rem}
}

/* Mobile : une seule page réelle. Deux étapes exactement sont visibles, puis la carte. */
@media (max-width:600px){
  .programme-grimoire{padding:4.1rem .3rem 1.2rem}
  .programme-book,.parcours-book{
    display:flex;flex-direction:column;gap:0;width:100%;min-height:0;margin:0;padding:.45rem .42rem 4.2rem;
    border:1px solid rgba(113,77,35,.54);border-radius:11px;
    background:#eadbb6 var(--book-page-image) center/100% 100% no-repeat;
    box-shadow:0 20px 48px rgba(0,0,0,.55),inset 0 0 24px rgba(69,42,18,.1);
  }
  .programme-book::before,.parcours-book::before{display:none}
  .programme-folio,.parcours-folio{
    width:100%;min-height:0;padding:1.15rem .72rem .35rem;border:0;border-radius:0!important;background:none!important;box-shadow:none!important;overflow:visible;
  }
  .programme-folio-right{padding-top:0;padding-bottom:1.2rem}
  .programme-folio .folio-number,.parcours-folio .folio-number{display:none}
  .programme-heading{margin-bottom:1rem}
  .programme-heading h2{font-size:clamp(1.85rem,10vw,2.55rem)}
  .programme-heading p{font-size:.92rem}
  .programme-list{gap:.36rem}
  .programme-entry{padding:.12rem 0 .42rem .85rem}
  .programme-entry::before{width:7px;height:7px;left:-4px}
  .programme-entry h3{font-size:.94rem;line-height:1.08;margin-bottom:.18rem}
  .programme-description p{font-size:.78rem;line-height:1.2;margin:.12rem 0}
  .programme-page-nav,.parcours-page-nav{bottom:.78rem}

  .parcours-grimoire{padding:1.2rem .3rem 1.5rem}
  .parcours-folio-index{order:1;padding-top:1.2rem;padding-bottom:.55rem}
  .parcours-folio-map{order:2;padding-top:.45rem;padding-bottom:1.1rem}
  .parcours-heading{padding-bottom:.42rem}
  .parcours-heading h2{font-size:clamp(1.75rem,9vw,2.35rem);margin-bottom:.35rem}
  .parcours-lead{font-size:.9rem;line-height:1.25}
  .parcours-progress{margin:.65rem auto .75rem}
  .stage-index-title{font-size:.94rem;margin-bottom:.42rem}
  .mobile-stage-window{
    --mobile-stage-row:54px;
    --mobile-stage-gap:4px;
    position:relative;z-index:3;height:calc(var(--mobile-stage-row) * 2 + var(--mobile-stage-gap));overflow:hidden;
    border-block:1px solid rgba(126,88,42,.22);
  }
  .parcours-book .cp-panel{
    display:flex;flex-direction:column;gap:var(--mobile-stage-gap);width:100%;padding:0;
    transform:translateY(calc(var(--mobile-stage-start,0) * (var(--mobile-stage-row) + var(--mobile-stage-gap)) * -1));
    will-change:transform;
  }
  .parcours-book .cp-panel.is-rolling{transition:transform .64s cubic-bezier(.22,.72,.25,1)}
  .parcours-book .cp{flex:0 0 var(--mobile-stage-row);width:100%;min-height:var(--mobile-stage-row);max-height:var(--mobile-stage-row);grid-template-columns:34px 1fr;gap:.5rem;padding:.38rem .45rem;overflow:hidden}
  .parcours-book .cp-title{display:block;font-size:.93rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .parcours-book .cp-meta{display:block;font-size:.62rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .parcours-book .cp-num{width:32px;height:32px}
  .map-stage-detail{margin-top:.65rem;padding:.72rem;min-height:0}
  .map-stage-detail h4{font-size:1.08rem}
  .parchment-map-heading{margin:0 0 .45rem}
  .parchment-map-heading h3{font-size:clamp(1.25rem,7vw,1.7rem)}
  .parchment-map-figure{width:100%;aspect-ratio:3/2}
  .map-hint{font-size:.72rem;margin:.45rem .2rem 0}
  .book-arrow{width:34px;height:29px}
  .stage{padding-bottom:3.5rem}
}

@media (prefers-reduced-motion:reduce){
  .parcours-book .cp-panel.is-rolling{transition:none!important}
  .memory-ribbon .strip img{transition:none}
}



/* =====================================================================
   V3.7.0 — page ancienne complète, sections visuelles et frise Programme
   Les sélecteurs fonctionnels V3.6 restent intacts ; ce bloc ne change
   ni les formulaires, ni les déblocages, ni les restrictions d'accès.
   ===================================================================== */
:root{
  --page-full-image:url("assets/book/parchment-full-v370.webp");
  --v370-green:#123b2b;
  --v370-green-deep:#08261b;
  --v370-gold:#aa7c32;
  --v370-gold-light:#d7b86c;
  --v370-ink:#39291b;
  --v370-paper:#efe1bd;
  --v370-card:rgba(255,251,236,.90);
  --v370-shadow:0 18px 38px rgba(54,34,17,.20);
}
*{box-sizing:border-box}
html{scroll-padding-top:calc(4.25rem + env(safe-area-inset-top))}
body:not(.book-closed){
  background-color:#d8c38f;
  background-image:linear-gradient(rgba(244,231,195,.15),rgba(215,190,137,.12)),var(--page-full-image);
  background-position:center top;
  background-size:cover;
  background-attachment:fixed;
  color:var(--v370-ink);
}
.programme-grimoire,.parcours-grimoire,.sections{
  position:relative;
  width:100%;
  max-width:none;
  overflow:clip;
  background:transparent;
}
.programme-grimoire::before,.parcours-grimoire::before,.sections::before{
  content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,248,224,.34),rgba(222,199,151,.12) 50%,rgba(255,248,224,.26));
}
.programme-grimoire,.parcours-grimoire{scroll-margin-top:calc(4.25rem + env(safe-area-inset-top))}

/* Programme : une vraie frise, pas six paragraphes déguisés. */
.programme-grimoire{padding:clamp(5.1rem,8vw,7rem) clamp(.8rem,3vw,2rem) clamp(3.3rem,5vw,4.6rem)}
.programme-panel{
  position:relative;display:block;width:min(1240px,100%);min-height:0;margin:0 auto;padding:clamp(2rem,4vw,3.5rem) clamp(1rem,3.5vw,3.2rem) 5rem;
  border:1px solid rgba(111,75,31,.42);border-top:7px solid var(--v370-green);border-radius:22px;
  background:linear-gradient(135deg,rgba(255,252,240,.93),rgba(239,223,182,.88));
  box-shadow:var(--v370-shadow),inset 0 0 42px rgba(112,73,27,.08);
  overflow:hidden;
}
.programme-panel::before{display:none}
.programme-panel::after{content:"";position:absolute;inset:12px;pointer-events:none;border:1px solid rgba(158,116,53,.18);border-radius:14px}
.programme-heading{position:relative;z-index:2;max-width:720px;margin:0 auto clamp(1.8rem,3vw,2.6rem);padding:0 1rem;text-align:center}
.programme-heading .eyebrow{display:inline-flex;align-items:center;gap:.55rem;padding:.32rem .85rem;border:1px solid rgba(170,124,50,.35);border-radius:999px;background:rgba(255,250,232,.72);color:#805c25;font:700 .76rem var(--sans);letter-spacing:.17em}
.programme-heading .eyebrow::before,.programme-heading .eyebrow::after{content:"✦";font-size:.65rem;color:var(--v370-gold)}
.programme-heading h2{margin:.65rem 0 .55rem;color:var(--v370-green);font-size:clamp(2.35rem,5vw,4.3rem);text-shadow:0 1px #fff5d6}
.programme-heading p{max-width:560px;margin:0 auto;color:#61472c;font-size:clamp(1.05rem,1.5vw,1.22rem);line-height:1.45}
.programme-timeline{position:relative;z-index:2;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(1.1rem,2.4vw,2rem)}
.programme-list{position:relative;display:grid;gap:clamp(1rem,1.8vw,1.4rem);padding-left:3.8rem}
.programme-list::before{content:"";position:absolute;left:1.55rem;top:1.65rem;bottom:1.65rem;width:3px;border-radius:4px;background:linear-gradient(var(--v370-gold-light),var(--v370-green),var(--v370-gold));box-shadow:0 0 0 1px rgba(95,65,29,.12)}
.programme-entry{
  position:relative;display:block;min-width:0;padding:1.12rem 1.15rem 1.1rem 1.25rem;
  border:1px solid rgba(120,84,39,.28);border-left:5px solid var(--entry-accent,var(--v370-green));border-radius:14px;
  background:var(--v370-card);box-shadow:0 10px 24px rgba(70,44,20,.12);color:var(--v370-ink);
  transition:transform .2s ease,box-shadow .2s ease;
}
.programme-entry:hover{transform:translateY(-2px);box-shadow:0 15px 28px rgba(70,44,20,.18)}
.programme-entry::before{display:none}
.programme-entry-1,.programme-entry-4{--entry-accent:#98702e}.programme-entry-2,.programme-entry-6{--entry-accent:#396248}.programme-entry-3{--entry-accent:#a15349}.programme-entry-5{--entry-accent:#173f2e}
.programme-marker{
  position:absolute;left:-3.86rem;top:1.05rem;z-index:3;display:grid;place-items:center;width:3.05rem;height:3.05rem;
  border:3px solid #f5e8c7;border-radius:50%;background:linear-gradient(145deg,var(--entry-accent),var(--v370-green-deep));
  box-shadow:0 0 0 3px var(--v370-gold),0 7px 13px rgba(49,31,15,.22);color:#fff8df;
}
.programme-symbol{font:700 1.02rem/1 Georgia,serif}.programme-marker small{position:absolute;right:-.46rem;bottom:-.38rem;display:grid;place-items:center;min-width:1.25rem;height:1.25rem;padding:0 .18rem;border:1px solid #76531f;border-radius:999px;background:#efd69a;color:#463019;font:800 .58rem/1 var(--sans)}
.programme-entry-copy{min-width:0}
.programme-time{display:inline-flex;margin:0 0 .38rem;padding:.22rem .55rem;border-radius:999px;background:rgba(20,59,43,.10);color:var(--v370-green);font-size:.7rem;letter-spacing:.09em}
.programme-entry h3{margin:0 0 .48rem;color:var(--v370-green-deep);font-family:'Cormorant Garamond',Georgia,serif;font-size:clamp(1.08rem,1.55vw,1.34rem);font-weight:700;line-height:1.23;text-decoration:none}
.programme-description p{margin:.32rem 0;color:#483522;font-family:var(--sans);font-size:clamp(.94rem,1.08vw,1.02rem);font-weight:500;line-height:1.48}
.programme-description p+p{margin-top:.55rem;padding:.55rem .65rem;border-left:3px solid rgba(161,83,73,.65);border-radius:0 7px 7px 0;background:rgba(161,83,73,.07);font-style:italic}
.programme-place{font-size:.78rem}
.programme-page-nav{bottom:1.25rem}

/* Parcours : même page ancienne, grandes zones clairement séparées et carte contenue. */
.parcours-grimoire{padding:clamp(3rem,6vw,5.5rem) clamp(.8rem,3vw,2rem) clamp(3.2rem,5vw,4.8rem)}
.parcours-book{
  display:grid;grid-template-columns:minmax(330px,.72fr) minmax(0,1.28fr);gap:clamp(1.1rem,2.2vw,1.8rem);
  width:min(1320px,100%);margin:0 auto;padding:0 0 4.3rem;border:0;border-radius:0;background:transparent;box-shadow:none;
}
.parcours-book::before{display:none}
.parcours-folio{
  min-width:0;padding:clamp(1.5rem,3vw,2.7rem);border:1px solid rgba(111,75,31,.4);border-top:6px solid var(--v370-green);border-radius:18px!important;
  background:linear-gradient(135deg,rgba(255,252,240,.94),rgba(236,217,174,.90)),var(--book-page-image);
  background-size:auto,cover;box-shadow:var(--v370-shadow);overflow:hidden;
}
.parcours-folio::after{inset:10px;border-radius:11px}
.parcours-folio-map{align-self:start}
.parchment-map-figure{width:100%;max-width:100%;aspect-ratio:3/2;overflow:hidden;border:1px solid rgba(65,43,20,.4);border-radius:10px;box-shadow:0 14px 30px rgba(55,33,14,.24)}
.parchment-map-figure picture,.parchment-map-figure img{max-width:100%}
.parcours-page-nav{bottom:.65rem}

/* Étapes : cartes fortes sur le fond parchemin complet, sans bords de livre qui débordent. */
.sections{display:grid;gap:clamp(1.4rem,3vw,2.3rem);padding:clamp(2rem,4vw,3.5rem) 0 clamp(3rem,5vw,5rem)}
.stage{
  width:min(1100px,calc(100% - clamp(1rem,4vw,3rem)));margin:0 auto;padding-bottom:4rem;
  border:1px solid rgba(101,69,32,.4);border-top:6px solid var(--v370-green);border-radius:20px;
  background:linear-gradient(135deg,rgba(255,252,240,.94),rgba(236,218,176,.90));box-shadow:var(--v370-shadow);overflow:hidden;
  scroll-margin-top:calc(4.25rem + env(safe-area-inset-top));
}
.stage-head{padding:clamp(1.1rem,3vw,1.8rem);background:linear-gradient(100deg,rgba(20,59,43,.12),rgba(255,248,225,.42));border-bottom:1px solid rgba(126,88,42,.28)}
.stage-head h2,.parcours-heading h2,.parchment-map-heading h3,.memory-ribbon-heading h2{font-family:'Cinzel Decorative','Cormorant Garamond',Georgia,serif;font-weight:700}
.stage-sub,.stage-cp{font-family:var(--sans)}
.stage-body{padding:clamp(1.1rem,3vw,2rem);background:rgba(255,252,241,.38);font-family:var(--sans)}
.stage.locked{filter:saturate(.72)}
.galerie{width:min(1100px,calc(100% - clamp(1rem,4vw,3rem)));margin:2rem auto 3rem;border-top:6px solid var(--v370-green);background:linear-gradient(135deg,rgba(255,252,240,.94),rgba(236,218,176,.90));background-size:auto;box-shadow:var(--v370-shadow)}

/* Bandeau : un seul titre, même police/taille/couleur que le titre remplacé. */
.memory-ribbon{padding:2.8rem 0 3rem;background:linear-gradient(180deg,#0d3022,#061b13)}
.memory-ribbon-heading h2{margin:0;color:#ead39c;font-size:clamp(1.35rem,3.4vw,2.25rem);letter-spacing:.04em}

/* La navigation des pages arrive sous la bannière et non derrière elle. */
.book-arrow{width:40px;height:34px;border-color:rgba(170,124,50,.72);background:linear-gradient(145deg,#24513c,#0d2c20)}

@media (max-width:880px){
  body:not(.book-closed){background-attachment:scroll;background-size:auto 100vh}
  .programme-panel{border-radius:17px;padding-inline:1rem}
  .programme-timeline{gap:1rem}
  .programme-list{padding-left:3.35rem}
  .programme-list::before{left:1.34rem}
  .programme-marker{left:-3.42rem;width:2.72rem;height:2.72rem}
  .parcours-book{display:flex;flex-direction:column;gap:1.1rem;max-width:760px;padding:0 0 4rem;background:transparent;box-shadow:none}
  .parcours-folio-index{order:1}.parcours-folio-map{order:2}
}

@media (max-width:600px){
  html{scroll-padding-top:calc(4rem + env(safe-area-inset-top))}
  .programme-grimoire{padding:4.65rem .55rem 2rem}
  .programme-panel{padding:1.55rem .68rem 4.35rem;border-top-width:6px;border-radius:15px}
  .programme-panel::after{inset:7px;border-radius:10px}
  .programme-heading{margin-bottom:1.35rem;padding:0 .45rem}
  .programme-heading .eyebrow{font-size:.68rem}
  .programme-heading h2{font-size:clamp(2.15rem,12vw,3.05rem);margin:.55rem 0 .45rem}
  .programme-heading p{font-size:1rem;line-height:1.42}
  .programme-timeline{display:block}
  .programme-list{gap:1rem;padding-left:3.15rem}
  .programme-list+ .programme-list{margin-top:1rem}
  .programme-list::before{left:1.2rem;top:1.45rem;bottom:1.45rem;width:3px}
  .programme-list:first-child::before{bottom:-1rem}
  .programme-list:last-child::before{top:-1rem}
  .programme-entry{padding:.95rem .82rem .95rem .95rem;border-left-width:4px;border-radius:12px}
  .programme-marker{left:-3.12rem;top:.92rem;width:2.55rem;height:2.55rem;border-width:2px;box-shadow:0 0 0 3px var(--v370-gold),0 5px 10px rgba(49,31,15,.2)}
  .programme-symbol{font-size:.9rem}.programme-marker small{font-size:.54rem}
  .programme-entry h3{font-size:1.04rem;line-height:1.25;margin-bottom:.42rem}
  .programme-description p{font-size:.91rem;line-height:1.46;margin:.28rem 0}
  .programme-description p+p{padding:.5rem .55rem;margin-top:.5rem}
  .programme-page-nav{bottom:.85rem}

  .parcours-grimoire{padding:1.7rem .55rem 2.3rem}
  .parcours-book{width:100%;padding:0 0 3.8rem;border:0;background:transparent;box-shadow:none}
  .parcours-folio{width:100%;padding:1.35rem .72rem 1.2rem!important;border:1px solid rgba(111,75,31,.4)!important;border-top:6px solid var(--v370-green)!important;border-radius:14px!important;background:linear-gradient(135deg,rgba(255,252,240,.95),rgba(236,217,174,.91)),var(--book-page-image)!important;background-size:auto,cover!important;box-shadow:0 13px 28px rgba(54,34,17,.18)!important;overflow:hidden!important}
  .parcours-folio-index{padding-bottom:1.15rem!important}.parcours-folio-map{padding-top:1.25rem!important}
  .mobile-stage-window{border-radius:8px;background:rgba(255,252,239,.5)}
  .parchment-map-figure{aspect-ratio:3/2;border-radius:7px}
  .map-stage-detail{background:rgba(255,252,239,.72)}
  .parcours-page-nav{bottom:.45rem}

  .sections{padding:1.45rem 0 2.8rem;gap:1.2rem}
  .stage{width:calc(100% - 1.1rem);padding-bottom:3.6rem;border-top-width:5px;border-radius:14px;scroll-margin-top:calc(4rem + env(safe-area-inset-top))}
  .stage-head{padding:1rem .85rem}.stage-body{padding:1rem .85rem 1.25rem}
  .galerie{width:calc(100% - 1.1rem);margin:1.3rem auto 2rem;padding:1.25rem .8rem 4.1rem;border-radius:14px}
  .memory-ribbon{padding:2.2rem 0 2.5rem}
  .memory-ribbon-heading h2{font-size:clamp(1.35rem,7vw,1.9rem)}
}

@media (prefers-reduced-motion:reduce){.programme-entry{transition:none}}


/* =====================================================================
   V3.8.0 — harmonisation visuelle, parcours simplifié et mobile renforcé
   Référence : palette et typographies de la section Parcours.
   ===================================================================== */
:root{
  --v380-green:#123b2b;
  --v380-green-deep:#08261b;
  --v380-gold:#aa7c32;
  --v380-gold-light:#d7b86c;
  --v380-ink:#39291b;
  --v380-paper:#efe1bd;
  --v380-paper-light:#fff8df;
  --v380-paper-shadow:rgba(86,55,24,.18);
  --v380-grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.72' numOctaves='3' seed='11'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncA type='table' tableValues='0 .075'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.42'/%3E%3C/svg%3E");
}

/* Un seul fond continu : aucune rupture de couleur entre les chapitres. */
body:not(.book-closed){
  background-color:#dfc995;
  background-image:
    radial-gradient(circle at 18% 4%,rgba(255,250,224,.52),transparent 34rem),
    linear-gradient(180deg,rgba(248,235,198,.90),rgba(218,192,137,.88)),
    var(--v380-grain);
  background-size:auto,auto,180px 180px;
  background-position:center top;
  background-attachment:fixed;
}
.programme-grimoire,.parcours-grimoire,.sections,.memory-ribbon,.galerie{
  background:transparent!important;
}
.programme-grimoire::before,.parcours-grimoire::before,.sections::before{display:none!important}

/* Même langage graphique partout : vert sapin, or ancien, parchemin discret. */
.programme-panel,.parcours-folio,.stage,.galerie{
  color:var(--v380-ink);
  border-color:rgba(101,69,32,.42);
  border-top-color:var(--v380-green);
  background-color:var(--v380-paper);
  background-image:
    linear-gradient(135deg,rgba(255,252,238,.91),rgba(231,208,158,.84)),
    var(--v380-grain);
  background-size:auto,180px 180px;
  background-position:center,0 0;
  box-shadow:0 18px 38px var(--v380-paper-shadow),inset 0 0 38px rgba(112,73,27,.07);
}
.programme-entry,.form,.row,.map-stage-detail{
  background-color:rgba(255,250,232,.88);
  background-image:
    linear-gradient(135deg,rgba(255,253,243,.70),rgba(235,216,174,.43)),
    var(--v380-grain);
  background-size:auto,180px 180px;
}
.programme-heading h2,.parcours-heading h2,.parchment-map-heading h3,
.stage-head h2,.memory-ribbon-heading h2,.section-head h2{
  color:var(--v380-green);
  font-family:'Cinzel Decorative','Cormorant Garamond',Georgia,serif;
  font-weight:700;
}
.programme-heading .eyebrow,.parcours-heading .eyebrow,.stage-cp,.map-kicker{
  color:var(--v380-gold);
}
.programme-heading p,.parcours-lead,.stage-sub{font-family:'Cormorant Garamond',Georgia,serif;color:#5b4328}
.programme-description,.stage-body,.form,.row{font-family:var(--sans);color:var(--v380-ink)}
.stage-head{background:linear-gradient(100deg,rgba(18,59,43,.12),rgba(255,248,225,.42)),var(--v380-grain);background-size:auto,180px 180px}

/* Le ruban photo reste une section, sans créer une bande de couleur coupée. */
.memory-ribbon{padding-block:clamp(2.2rem,4vw,3.2rem)}
.memory-ribbon-heading h2{color:var(--v380-green);text-shadow:0 1px rgba(255,250,229,.85)}
.memory-ribbon .strip img{border-color:rgba(101,69,32,.42);background:#efe1bd}

/* Suppression volontaire de toute navigation précédent/suivant : lecture verticale. */
.book-page-nav{display:none!important}
.programme-panel{padding-bottom:clamp(2rem,4vw,3.5rem)}
.parcours-book{padding-bottom:0}
.stage{padding-bottom:0}
.galerie{padding-bottom:clamp(1.4rem,3vw,2.6rem)}

/* Parcours : progression centrée et sélection portée directement par la liste. */
.parcours-progress p{text-align:center;font-family:var(--sans);font-weight:650;letter-spacing:.015em}
.parcours-book .cp{
  overflow:hidden;
  border-left:4px solid transparent;
  touch-action:manipulation;
}
.parcours-book .cp.active{
  border-color:var(--v380-gold);
  border-left-color:var(--v380-gold-light);
  background:
    linear-gradient(100deg,rgba(8,38,27,.98),rgba(18,59,43,.94)),
    var(--v380-grain);
  box-shadow:0 9px 20px rgba(39,28,15,.22),inset 0 0 0 1px rgba(226,190,112,.18);
  transform:translateX(3px);
}
.parcours-book .cp.active::after{
  content:'✓';
  position:absolute;
  right:.62rem;
  top:50%;
  transform:translateY(-50%);
  display:grid;
  place-items:center;
  width:1.35rem;
  height:1.35rem;
  border:1px solid rgba(244,218,158,.72);
  border-radius:50%;
  color:#f4d99a;
  font:800 .76rem/1 var(--sans);
}
.parcours-book .cp.active > span:last-of-type{padding-right:1.55rem}
.map-stage-detail{display:none!important}

/* La carte reste intacte : aucune texture ou filtre ajouté sur l'image. */
.parchment-map-figure,.parchment-map-figure picture,.parchment-map-figure img{
  background-image:none!important;
  filter:none!important;
}

/* Programme : cartes mieux contenues et ponctuation française sans débordement. */
.programme-timeline,.programme-list,.programme-entry,.programme-entry-copy{min-width:0}
.programme-entry h3,.programme-description,.programme-description p{
  max-width:100%;
  overflow-wrap:break-word;
  word-break:normal;
  hyphens:auto;
  text-wrap:pretty;
}
.programme-entry h3{font-family:'Cormorant Garamond',Georgia,serif;font-weight:700}
.programme-description p{font-family:var(--sans);font-weight:500}

/* Image mobile V2 fournie : visuel vertical plein écran, sans étirement. */
@media (max-width:600px){
  .book-cover-screen{
    padding:0!important;
    place-items:center!important;
    background:#020805!important;
  }
  .book-cover-screen::before{display:none!important}
  .book-cover-screen::after{background:radial-gradient(circle at 50% 49%,transparent 38%,rgba(0,0,0,.40) 100%)!important}
  .book-cover-hit{place-items:center!important}
  .book-cover-art{
    width:100vw!important;
    height:100svh!important;
    max-width:none!important;
    max-height:none!important;
    aspect-ratio:auto!important;
    overflow:hidden!important;
    filter:none!important;
  }
  .book-cover-visual,.book-cover-picture{width:100%!important;height:100%!important}
  .book-cover-picture img{width:100%!important;height:100%!important;object-fit:cover!important;object-position:center!important}
  .cover-inscription-localized{
    left:var(--cover-title-x-mobile,57.5%)!important;
    top:var(--cover-title-y-mobile,74%)!important;
    width:60%!important;
    font-size:var(--cover-title-size-mobile,16px)!important;
  }

  body:not(.book-closed){background-attachment:scroll}
  .programme-grimoire{padding:4.55rem .55rem 1.6rem}
  .programme-panel{padding:1.45rem .65rem 1.2rem}
  .programme-panel::after{inset:7px}
  .programme-heading{margin-bottom:1.15rem;padding-inline:.35rem}
  .programme-heading h2{font-size:clamp(2rem,11vw,2.85rem)}
  .programme-heading p{font-size:.98rem;line-height:1.42;text-wrap:balance}
  .programme-list{gap:.82rem;padding-left:3rem}
  .programme-list + .programme-list{margin-top:.82rem}
  .programme-list::before{left:1.15rem}
  .programme-marker{left:-3rem;top:.83rem;width:2.45rem;height:2.45rem}
  .programme-entry{padding:.86rem .76rem .86rem .88rem;border-radius:11px}
  .programme-entry h3{font-size:clamp(1rem,4.75vw,1.12rem);line-height:1.24;margin-bottom:.38rem}
  .programme-description p{font-size:.9rem;line-height:1.45;margin:.25rem 0}
  .programme-description p + p{padding:.48rem .52rem;margin-top:.45rem}

  .parcours-grimoire{padding:1.35rem .55rem 1.8rem}
  .parcours-book{gap:.9rem}
  .parcours-folio{padding:1.25rem .7rem 1.05rem!important}
  .parcours-heading{padding-inline:.2rem}
  .parcours-progress{margin:.7rem auto 1rem}
  .stage-index-title{margin-bottom:.58rem}

  /* Les cinq étapes sont toutes visibles et sélectionnables sur smartphone. */
  .mobile-stage-window{
    height:auto!important;
    overflow:visible!important;
    border-block:1px solid rgba(126,88,42,.22);
    background:rgba(255,252,239,.34);
  }
  .parcours-book .cp-panel{
    display:grid!important;
    grid-template-columns:1fr!important;
    gap:.35rem!important;
    width:100%!important;
    padding:.18rem 0!important;
    transform:none!important;
    transition:none!important;
  }
  .parcours-book .cp{
    display:grid!important;
    flex:none!important;
    width:100%!important;
    min-height:52px!important;
    max-height:none!important;
    grid-template-columns:34px minmax(0,1fr)!important;
    gap:.52rem!important;
    padding:.42rem .48rem!important;
  }
  .parcours-book .cp[aria-hidden='true']{display:grid!important}
  .parcours-book .cp-title,.parcours-book .cp-meta{
    display:block;
    white-space:normal;
    overflow:visible;
    text-overflow:clip;
    overflow-wrap:anywhere;
  }
  .parcours-book .cp-title{font-size:.94rem;line-height:1.08}
  .parcours-book .cp-meta{font-size:.66rem;line-height:1.2;margin-top:.12rem}
  .parcours-book .cp.active{transform:none}
  .parcours-book .cp.active::after{right:.42rem;width:1.2rem;height:1.2rem}
  .parcours-book .cp.active > span:last-of-type{padding-right:1.32rem}
  .parcours-folio-map{padding-top:1.05rem!important}
  .parchment-map-figure{aspect-ratio:3/2}

  .sections{padding:1.1rem 0 2.4rem}
  .stage{width:calc(100% - 1.1rem);border-radius:14px}
  .stage-head{padding:1rem .82rem}
  .stage-body{padding:1rem .82rem 1.25rem}
  .galerie{padding-bottom:1.4rem}
}

@media (max-width:370px){
  .programme-list{padding-left:2.8rem}
  .programme-marker{left:-2.8rem}
  .programme-entry{padding-inline:.68rem}
  .programme-entry h3{font-size:.98rem}
  .programme-description p{font-size:.86rem}
}

@media (prefers-reduced-motion:reduce){
  .parcours-book .cp,.programme-entry{transition:none!important}
}


/* =====================================================================
   V3.9.0 — contraste site/pages, chapitres unifiés et vieux parchemin
   Référence visuelle : en-tête de la section Parcours.
   ===================================================================== */
:root{
  --v390-site:#061810;
  --v390-site-mid:#0b2a1e;
  --v390-site-light:#154331;
  --v390-paper:#ead9ae;
  --v390-paper-light:#fff7da;
  --v390-paper-dark:#c9aa6b;
  --v390-ink:#3d2c1c;
  --v390-green:#123b2b;
  --v390-gold:#9f7938;
  --v390-grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cg fill='%236c4a26' fill-opacity='.055'%3E%3Ccircle cx='17' cy='28' r='.8'/%3E%3Ccircle cx='83' cy='11' r='.55'/%3E%3Ccircle cx='142' cy='67' r='.7'/%3E%3Ccircle cx='205' cy='34' r='.5'/%3E%3Ccircle cx='39' cy='151' r='.65'/%3E%3Ccircle cx='119' cy='188' r='.8'/%3E%3Ccircle cx='184' cy='136' r='.6'/%3E%3C/g%3E%3Cg fill='none' stroke='%2375522d' stroke-opacity='.035' stroke-width='.7'%3E%3Cpath d='M0 74c44 9 73-8 113 2s69 4 107-5'/%3E%3Cpath d='M0 164c52-7 92 11 139 1s56-4 81 1'/%3E%3C/g%3E%3C/svg%3E");
  --v390-site-grain:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Cg fill='%23d7b86c' fill-opacity='.035'%3E%3Ccircle cx='18' cy='31' r='.7'/%3E%3Ccircle cx='96' cy='17' r='.5'/%3E%3Ccircle cx='151' cy='82' r='.7'/%3E%3Ccircle cx='52' cy='143' r='.55'/%3E%3Ccircle cx='128' cy='161' r='.65'/%3E%3C/g%3E%3C/svg%3E");
}

/* Le décor du site est désormais nettement distinct des pages de contenu. */
body:not(.book-closed){
  background-color:var(--v390-site);
  background-image:
    radial-gradient(circle at 18% 7%,rgba(49,112,80,.28),transparent 31rem),
    radial-gradient(circle at 82% 32%,rgba(159,121,56,.10),transparent 28rem),
    linear-gradient(150deg,var(--v390-site) 0,var(--v390-site-mid) 52%,#04110c 100%),
    var(--v390-site-grain);
  background-size:auto,auto,auto,180px 180px;
  background-position:center top;
  background-attachment:fixed;
}
.programme-grimoire,.parcours-grimoire,.sections,.memory-ribbon,.galerie{background:transparent!important}

/* Pages et cartes : vieux parchemin texturé, lisible, avec relief discret. */
.programme-panel,.parcours-folio,.stage,.galerie{
  color:var(--v390-ink);
  border-color:rgba(83,56,27,.55);
  border-top-color:var(--v390-green);
  background-color:var(--v390-paper);
  background-image:
    radial-gradient(circle at 12% 10%,rgba(255,255,245,.58),transparent 26%),
    radial-gradient(circle at 88% 82%,rgba(112,70,25,.13),transparent 29%),
    linear-gradient(112deg,rgba(255,247,218,.88),rgba(232,211,163,.84) 58%,rgba(211,181,121,.72)),
    var(--v390-grain);
  background-size:auto,auto,auto,220px 220px;
  box-shadow:0 24px 58px rgba(0,0,0,.42),inset 0 0 44px rgba(76,47,19,.12);
}
.programme-panel::after,.parcours-folio::after{
  border-color:rgba(92,61,29,.24);
  box-shadow:inset 0 0 22px rgba(97,62,26,.05);
}
.programme-entry,.form,.row,.map-stage-detail{
  background-color:rgba(255,248,222,.86);
  background-image:
    linear-gradient(135deg,rgba(255,253,239,.68),rgba(226,201,150,.35)),
    var(--v390-grain);
  background-size:auto,220px 220px;
}

/* Même signature de chapitre partout, calée sur « Le Parcours ». */
.programme-heading .eyebrow,.parcours-heading .eyebrow,.stage-chapter{
  display:inline-block;
  margin:0;
  padding:0;
  border:0;
  border-radius:0;
  background:none;
  color:var(--v390-gold);
  font:700 .9rem/1.2 'Cormorant Garamond',Georgia,serif;
  letter-spacing:.25em;
  text-transform:uppercase;
}
.programme-heading .eyebrow::before,.programme-heading .eyebrow::after{display:none!important;content:none!important}
.programme-heading h2,.parcours-heading h2,.stage-head h2{
  color:var(--v390-green);
  font-family:'Cinzel Decorative','Cormorant Garamond',Georgia,serif;
  font-weight:700;
  text-wrap:balance;
}
.programme-heading h2,.stage-head h2{margin:.38rem 0 .58rem}
.programme-heading h2::after,.parcours-heading h2::after,.stage-head h2::after{
  content:"";
  display:block;
  width:84px;
  height:1px;
  margin:.72rem auto 0;
  background:linear-gradient(90deg,transparent,var(--v390-gold),transparent);
}

/* Sections Départ, Présence, Hébergement, Programme, Plan… : chapitres III et suivants. */
.stage{overflow:hidden}
.stage-head{
  position:relative;
  display:block;
  padding:clamp(1.45rem,3.4vw,2.25rem) clamp(1rem,3.5vw,2.4rem) clamp(1.2rem,2.8vw,1.75rem);
  text-align:center;
  border-bottom:1px solid rgba(117,78,34,.34);
  background:
    linear-gradient(180deg,rgba(255,250,229,.46),rgba(216,188,132,.16)),
    var(--v390-grain);
  background-size:auto,220px 220px;
}
.stage-title-block{width:min(760px,100%);margin:0 auto}
.stage-head h2{font-size:clamp(2rem,5vw,3.25rem);line-height:1.04}
.stage-sub{margin:.2rem auto 0;max-width:42rem;font:italic 600 clamp(1rem,1.7vw,1.2rem)/1.38 'Cormorant Garamond',Georgia,serif;color:#5a4329}
.stage-cp{margin:.8rem auto 0;color:#795a2c;font:700 .72rem/1.35 var(--sans);letter-spacing:.13em;text-transform:uppercase}
.stage-num{display:none!important}
.stage-head .badge-coin{position:absolute;right:1rem;top:1rem}
.stage-body{background:rgba(255,249,229,.20);color:var(--v390-ink)}
.stage.locked{filter:none;opacity:.86}
.stage.locked .stage-head{background:linear-gradient(180deg,rgba(245,237,215,.50),rgba(196,182,149,.25)),var(--v390-grain);background-size:auto,220px 220px}
.stage.locked h2,.stage.locked .stage-cp,.stage.locked .stage-chapter{color:#736653}

/* Programme, Parcours et autres sections partagent maintenant exactement la même palette. */
.programme-description p,.stage-body,.form,.row{color:var(--v390-ink)}
.programme-time,.stage-cp,.map-kicker{color:var(--v390-gold)}
.programme-entry{border-color:rgba(101,69,32,.32);border-left-color:var(--entry-accent,var(--v390-green))}
.parcours-book .cp:not(.active){background:rgba(255,248,222,.55)}
.parcours-book .cp.active{background:linear-gradient(100deg,rgba(8,38,27,.98),rgba(18,59,43,.94)),var(--v390-grain)}

/* La carte géographique est volontairement exclue de tout effet papier supplémentaire. */
.parchment-map-figure,.parchment-map-figure picture,.parchment-map-figure img{
  background-image:none!important;
  filter:none!important;
}

/* Le ruban reste sur le décor sombre : pas de faux raccord de parchemin. */
.memory-ribbon-heading h2{color:#ead39c;text-shadow:0 2px 12px rgba(0,0,0,.35)}

@media (max-width:880px){
  body:not(.book-closed){background-attachment:scroll}
}
@media (max-width:600px){
  .programme-grimoire{padding-top:4.55rem}
  .programme-panel,.parcours-folio,.stage,.galerie{box-shadow:0 16px 34px rgba(0,0,0,.38),inset 0 0 30px rgba(76,47,19,.10)}
  .programme-heading .eyebrow,.parcours-heading .eyebrow,.stage-chapter{font-size:.76rem;letter-spacing:.22em}
  .stage-head{padding:1.35rem .86rem 1.05rem}
  .stage-head h2{font-size:clamp(1.82rem,9.4vw,2.55rem);margin-top:.34rem}
  .stage-head h2::after{margin-top:.58rem;width:70px}
  .stage-sub{font-size:1rem;line-height:1.32}
  .stage-cp{margin-top:.62rem;font-size:.64rem;letter-spacing:.09em}
  .stage-head .badge-coin{right:.65rem;top:.65rem}
  .sections{gap:1.45rem}
}

@media (prefers-reduced-motion:reduce){
  .book-cover-screen.is-opening .book-cover-art{filter:none!important}
}


/* =====================================================================
   V3.11.0 — couverture immersive, Studio, or ancien et lisibilité renforcée
   ===================================================================== */
:root{
  --v310-bronze:#b88b45;
  --v310-bronze-deep:#7b5728;
  --v310-bronze-light:#e3c37b;
  --v310-forest:#123b2b;
  --v310-body:'Alegreya Sans','Trebuchet MS',system-ui,sans-serif;
}

/* Inscription de couverture : même bronze que le sceau, taille pilotée par le Sheet. */
.cover-inscription-localized{
  font-size:var(--cover-title-size,22px)!important;
}

/* Compte à rebours de couverture : sobre, forestier et lisible sur les deux visuels. */
.cover-countdown{
  position:absolute;
  z-index:5;
  left:var(--cover-countdown-x,50%);
  bottom:max(var(--cover-countdown-bottom,1rem),env(safe-area-inset-bottom));
  transform:translateX(-50%) scale(var(--cover-countdown-scale,1));
  transform-origin:50% 100%;
  display:grid;
  justify-items:center;
  gap:.42rem;
  width:min(92vw,520px);
  padding:.7rem .95rem .78rem;
  border:1px solid rgba(227,195,123,.58);
  border-radius:17px;
  background:linear-gradient(145deg,rgba(5,29,20,.92),rgba(12,54,39,.86));
  box-shadow:0 16px 38px rgba(0,0,0,.42),inset 0 0 0 1px rgba(255,244,208,.08);
  color:#f1dfb1;
  pointer-events:none;
  backdrop-filter:blur(5px);
}
.cover-countdown[hidden]{display:none!important}
.cover-countdown-label{
  color:var(--v310-bronze-light);
  font:700 .68rem/1.1 'Cormorant Garamond',Georgia,serif;
  letter-spacing:.22em;
  text-transform:uppercase;
}
.cover-countdown-grid{display:grid;grid-template-columns:repeat(4,minmax(52px,1fr));gap:.3rem;width:100%}
.cover-countdown-grid>span{display:grid;justify-items:center;padding:.12rem .45rem;border-left:1px solid rgba(227,195,123,.22)}
.cover-countdown-grid>span:first-child{border-left:0}
.cover-countdown-grid strong{font:700 clamp(1.15rem,2.3vw,1.75rem)/1 'Cinzel Decorative','Cormorant Garamond',serif;color:#fff3cf;text-shadow:0 2px 8px rgba(0,0,0,.4)}
.cover-countdown-grid small{margin-top:.18rem;color:#d7c49a;font:600 .62rem/1 var(--v310-body);letter-spacing:.05em;text-transform:uppercase}

/* Textes longs : une humaniste ronde, plus chaleureuse et moins solennelle que les titres. */
.programme-description p,
.stage-body,
.stage-body p,
.stage-body li,
.row-desc,
.timeline li,
.form-legende,
.q-aide,
.choice .opt{
  font-family:var(--v310-body);
}
.programme-description p,.stage-body p,.stage-body li,.row-desc{font-weight:500;letter-spacing:.006em}

/* Date limite : disparition du rose/noir au profit du vert sapin et de l'or ancien. */
.form-deadline{
  border-color:rgba(184,139,69,.48);
  border-left-color:var(--v310-bronze);
  background:linear-gradient(135deg,rgba(255,249,226,.96),rgba(232,211,166,.82));
  color:var(--v310-forest);
}
.form-deadline-icon{background:var(--v310-forest);color:#f0d99b;box-shadow:inset 0 0 0 1px rgba(227,195,123,.25)}
.form-deadline-label{color:var(--v310-bronze-deep)}
.form-deadline-date{color:var(--v310-forest)}

/* Badges Nouveau des pages : format stable, sans fond étiré. */
.stage-new,.stage .badge,.parcours-book .badge{background:var(--v310-bronze);color:#fff7df}
.stage-new{display:inline-flex;width:auto;height:auto;align-items:center;justify-content:center;white-space:nowrap}

/* Les pastilles « Nouveau » de la bannière passent du rose à l'or sur tous les écrans. */
.nav-links .nl-badge{background:var(--v310-bronze);color:#fff8e3}
@media (max-width:820px){
  .nav-links a:not(.locked):not(.nl-gal){background:linear-gradient(145deg,var(--v310-bronze-light),var(--v310-bronze-deep));color:#fff9e8}
  .nav-links a.current:not(.locked){background:var(--v310-bronze-light);color:#2f2517;box-shadow:0 0 0 2px #fff4d2}
  .nav-links a .nl-badge{background:var(--v310-bronze)!important;border-color:#fff4d2!important}
}

@media (max-width:600px){
  .cover-inscription-localized{font-size:var(--cover-title-size-mobile,16px)!important}
  .cover-countdown{left:var(--cover-countdown-x-mobile,50%);bottom:max(var(--cover-countdown-bottom-mobile,.72rem),env(safe-area-inset-bottom));transform:translateX(-50%) scale(var(--cover-countdown-scale-mobile,1));width:calc(100vw - 1rem);padding:.58rem .65rem .64rem;border-radius:14px}
  .cover-countdown-label{font-size:.59rem;letter-spacing:.17em}
  .cover-countdown-grid{gap:.08rem}
  .cover-countdown-grid>span{min-width:0;padding-inline:.22rem}
  .cover-countdown-grid strong{font-size:clamp(1rem,5vw,1.35rem)}
  .cover-countdown-grid small{font-size:.55rem}

  /* Une zone est réservée au badge : il ne recouvre plus le chapitre ni le titre. */
  .stage.is-new .stage-head{padding-top:3.25rem!important}
  .stage-head .badge-coin{
    display:inline-flex!important;
    align-items:center;
    justify-content:center;
    position:absolute!important;
    top:.72rem!important;
    right:.72rem!important;
    bottom:auto!important;
    width:auto!important;
    min-width:0!important;
    height:auto!important;
    margin:0!important;
    padding:.24rem .52rem!important;
    border-radius:999px!important;
    background:var(--v310-bronze)!important;
    color:#fff7df!important;
    font-size:.56rem!important;
    line-height:1.15!important;
    letter-spacing:.07em!important;
    white-space:nowrap!important;
    animation:none!important;
  }

  /* Dans « Les cinq haltes », Nouveau reste en haut à droite de chaque étape. */
  .parcours-book .cp.is-new{padding-right:4.75rem!important}
  .parcours-book .cp .badge-coin{
    display:inline-flex!important;
    align-items:center;
    justify-content:center;
    position:absolute!important;
    top:.38rem!important;
    right:.42rem!important;
    bottom:auto!important;
    width:auto!important;
    min-width:0!important;
    height:auto!important;
    margin:0!important;
    padding:.2rem .42rem!important;
    border-radius:999px!important;
    background:var(--v310-bronze)!important;
    color:#fff8e3!important;
    font-size:.5rem!important;
    line-height:1!important;
    letter-spacing:.045em!important;
    white-space:nowrap!important;
    animation:none!important;
  }
}

@media (prefers-reduced-motion:reduce){
  .cover-inscription-localized{animation:none!important;background-position:50% 50%!important}
}

/* V3.11 : garde-fous appliqués uniquement lorsqu'une taille Studio diffère de 100 %. */
.font-studio-scaled{overflow-wrap:anywhere;word-break:normal;max-width:100%}
.cover-inscription-localized.font-studio-scaled{overflow-wrap:normal;max-width:none}


/* =====================================================================
   V3.13.1 — chrono validé : double bordure or, sans flou de composition.
   La géométrie complète est définie dans index.html #cover-anchored-v3131.
   ===================================================================== */
.cover-countdown{
  border-color:rgba(227,195,123,.92)!important;
  outline:1px solid rgba(184,139,69,.78)!important;
  outline-offset:3px!important;
  backdrop-filter:none!important;
  -webkit-backdrop-filter:none!important;
}
@media(max-width:600px){
  .nav{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
  .cover-countdown{outline-offset:2px!important}
}
/* =====================================================================
   V3.16.0 — cohérence typographique et badges « Nouveau »
   ===================================================================== */
/* Aucun mot coupé en deux : ni césure automatique, ni coupure arbitraire.
   Un retour à la ligne se fait toujours ENTRE deux mots ; « break-word » ne joue qu'en
   dernier recours pour une chaîne plus longue que la ligne entière (adresse web, par ex.). */
body *{hyphens:manual!important;-webkit-hyphens:manual!important;word-break:normal!important}
body *:not(input):not(textarea){overflow-wrap:break-word!important}
/* Titres et sous-titres : une ligne visée (taille ajustée par app.js > ajusterLignes). */
.fit-mesure{white-space:nowrap!important;text-wrap:nowrap!important}
.mot-insecable{white-space:nowrap}
.fit-retour{text-wrap:balance!important}
.programme-heading h2,.parcours-heading h2,.stage-head h2,.memory-ribbon-heading h2,
.parchment-map-heading h3,.stage-index-title,.stage-sub{text-wrap:balance}
/* Les étapes de la liste restent cliquables d'un seul geste vers leur section. */
.parcours-book .cp,.map-pin{cursor:pointer}
/* Badge « Nouveau » : UN SEUL badge visible par élément, quel que soit l'écran.
   PC (> 820 px) : badge en ligne ; mobile (≤ 820 px) : badge en coin. */
@media (min-width:821px){
  .badge-coin{display:none!important}
}
@media (max-width:820px){
  .badge-inline,.stage-new.badge-inline,.cp-title .badge-inline{display:none!important}
}
/* =====================================================================
   V3.17.0
   ===================================================================== */
/* Parcours : « km X » reste sur la même ligne sur PC, passe à la ligne suivante sur mobile. */
.progress-km{white-space:nowrap}
@media (max-width:600px){
  .parcours-progress .progress-km{display:block}
}
/* Badge « Nouveau » sur mobile : même clignotement léger que sur PC (animation « pulse »).
   Un seul badge reste visible par élément (règles V3.16.0 inchangées). */
@media (max-width:820px) and (prefers-reduced-motion:no-preference){
  .badge-coin,.stage-head .badge-coin,.parcours-book .cp .badge-coin,
  .nav-links a .nl-badge{animation:pulse 1.8s infinite!important}
}
/* =====================================================================
   V3.18.0
   ===================================================================== */
/* Carte : étiquette sous la pastille pour les étapes du haut (BY UTMB jamais masqué). */
.map-pin.label-bas .map-pin-label{bottom:auto;top:calc(100% + 8px);transform:translateX(-50%) translateY(-3px)}
.map-pin.label-bas:hover .map-pin-label,.map-pin.label-bas:focus-visible .map-pin-label,.map-pin.label-bas.active .map-pin-label{transform:translateX(-50%) translateY(0)}
/* Dossard épinglé en biais dans le coin de la section d'inscription. */
.stage-dossard{position:absolute;z-index:3;top:1rem;right:1.1rem;width:122px;padding:0 0 .5rem;text-align:center;pointer-events:none;
  transform:rotate(7deg);transform-origin:70% 20%;color:#123b2b;
  background:linear-gradient(160deg,#fcf5df,#ead7a9);border:1px solid rgba(120,84,39,.6);border-radius:6px;
  box-shadow:0 9px 18px rgba(40,25,10,.3)}
.stage-dossard::before,.stage-dossard::after{content:"";position:absolute;top:5px;width:6px;height:6px;border-radius:50%;
  background:#efe4c6;border:1px solid #7a5a2e;box-shadow:0 1px 1px rgba(0,0,0,.35);pointer-events:none}
.stage-dossard::before{left:6px}.stage-dossard::after{right:6px}
.stage-dossard .sd-top{display:block;border-radius:5px 5px 0 0;padding:.42rem 13px .36rem;white-space:nowrap!important;overflow:hidden;text-overflow:clip;background:linear-gradient(90deg,#0d3324,#1d5440);color:#e3c37b;
  font:700 .55rem/1 'Cinzel Decorative','Cormorant Garamond',serif;letter-spacing:.1em;border-bottom:2px solid #b88b45}
.stage-dossard .sd-num{display:block;margin-top:.3rem;font:700 2.15rem/1 'Cinzel Decorative','Cormorant Garamond',serif;color:#123b2b;letter-spacing:.02em}
.stage-dossard .sd-nom{display:block;padding:.15rem .5rem 0;font:700 .5rem/1.1 var(--sans);letter-spacing:.04em;text-transform:uppercase;color:#7b5728;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.stage.has-dossard .badge-coin,.stage.has-dossard .stage-new{display:none!important}
@media (max-width:900px){
  .stage.has-dossard .stage-head{padding-top:5.4rem!important}
  .stage-dossard{width:96px;top:.7rem;right:.8rem}
  .stage-dossard .sd-num{font-size:1.65rem}
  .stage-dossard .sd-top{font-size:.48rem;letter-spacing:.04em;padding-inline:12px}
}
/* Bouton d'envoi : discret tant que les réponses obligatoires manquent, rose vif dès qu'il est prêt. */
.form .btn-gold[type=submit]{opacity:.78;filter:saturate(.55);transition:opacity .25s,filter .25s,background .25s,box-shadow .25s,transform .2s}
.form .btn-gold[type=submit]{position:relative}
.form .btn-gold[type=submit].pret{opacity:1;filter:none;color:#fff;background:linear-gradient(135deg,#de7b88,#b54a62);
  box-shadow:0 12px 26px -10px rgba(181,74,98,.85)}
.form .btn-gold[type=submit].pret:hover{background:linear-gradient(135deg,#e88a96,#a63f57)}
/* Halo pulsé : opacité + échelle uniquement (léger pour le téléphone). */
.form .btn-gold[type=submit].pret::after{content:"";position:absolute;inset:-3px;border-radius:inherit;pointer-events:none;
  border:2px solid rgba(222,123,136,.75);animation:btn-pret 1.8s ease-out infinite}
@keyframes btn-pret{0%{opacity:.85;transform:scale(1)}100%{opacity:0;transform:scale(1.14,1.35)}}
.form .btn-gold[type=submit]:disabled::after{animation:none;opacity:0}
/* D+ : l'unité reste « m » même dans les lignes en capitales. */
.dplus{text-transform:none}
/* Pied de page : boutons Coach côte à côte. */
.footer .coach-toggle{margin-inline:.25rem}
/* =====================================================================
   V3.19.0
   ===================================================================== */
/* Bannière : étapes masquées sur la couverture et pendant le prologue ; elles apparaissent
   à l'arrivée sur la Préface. Logo et drapeaux restent visibles. */
#navLinks{transition:opacity .5s ease,visibility 0s linear 0s}
body.book-closed #navLinks,body.book-opening #navLinks,body.prologue-ouvert #navLinks{
  opacity:0;visibility:hidden;pointer-events:none;transition:opacity .2s ease,visibility 0s linear .2s}
@media (prefers-reduced-motion:reduce){#navLinks{transition:opacity .5s ease!important}}
/* =====================================================================
   V3.20.0
   ===================================================================== */
/* Émojis : toujours droits, même dans un texte en italique. */
.emoji-droit{font-style:normal!important;font-synthesis:none}
/* Bannière : « Installer l'appli » juste à droite des drapeaux. */
.nav-row .btn-install{margin-left:.1rem}
/* Préface — 7e étape : le lieu du mariage. */
.programme-entry-lieu{--entry-accent:#9f7938;background-image:linear-gradient(135deg,rgba(255,250,232,.95),rgba(232,211,163,.75))}
.programme-lieu-btn{display:inline-flex;align-items:center;gap:.5rem;margin-top:.7rem;padding:.55rem 1rem;border-radius:999px;
  border:1px solid rgba(159,121,56,.75);background:linear-gradient(145deg,#174a36,#0b2c20);color:#f4dfa6;
  font:700 .85rem/1 var(--v310-body,var(--sans));letter-spacing:.02em;text-decoration:none;
  box-shadow:0 6px 14px rgba(38,24,12,.25),inset 0 0 0 1px rgba(231,195,121,.18);transition:transform .18s,box-shadow .18s}
.programme-lieu-btn:hover,.programme-lieu-btn:focus-visible{transform:translateY(-2px);box-shadow:0 9px 18px rgba(38,24,12,.32),0 0 0 2px rgba(202,163,88,.4);color:#fff3cf}
.programme-lieu-btn:focus-visible{outline:2px solid #d7aa5b;outline-offset:2px}
.programme-lieu-btn .pl-ico{font-size:1rem;line-height:1}
@media (max-width:600px){.programme-lieu-btn{font-size:.82rem;padding:.5rem .9rem}}
/* =====================================================================
   V3.23.0
   ===================================================================== */
/* Zone d'accès coureurs : libellé centré dans la pastille ; mise en lumière dès qu'un code est saisi
   (même rendu que les boutons d'envoi des formulaires). */
.gate-card .btn-gold[type=submit]{position:relative;justify-content:center;text-align:center;
  opacity:.78;filter:saturate(.55);transition:opacity .25s,filter .25s,background .25s,box-shadow .25s,transform .2s}
.gate-card .btn-gold[type=submit].pret{opacity:1;filter:none;color:#fff;background:linear-gradient(135deg,#de7b88,#b54a62);
  box-shadow:0 12px 26px -10px rgba(181,74,98,.85)}
.gate-card .btn-gold[type=submit].pret:hover{background:linear-gradient(135deg,#e88a96,#a63f57)}
.gate-card .btn-gold[type=submit].pret::after{content:"";position:absolute;inset:-3px;border-radius:inherit;pointer-events:none;
  border:2px solid rgba(222,123,136,.75);animation:btn-pret 1.8s ease-out infinite}
/* =====================================================================
   V3.24.0
   ===================================================================== */
/* Mobile — liste des étapes : le badge « Nouveau » est décalé vers la gauche pour ne jamais
   chevaucher la coche de l'étape sélectionnée (toutes étapes, toutes langues). */
@media (max-width:820px){
  .parcours-book .cp.is-new{padding-right:6.6rem!important}
  .parcours-book .cp .badge-coin{right:2.35rem!important}
}
@media (max-width:600px){
  .parcours-book .cp .badge-coin{right:2.05rem!important}
}
/* =====================================================================
   V3.25.0
   ===================================================================== */
/* Mobile — liste des étapes : la réserve pour le badge « Nouveau » ne concerne plus que la ligne
   du titre ; la ligne d'infos (cp · lieu · km · D+) récupère toute la largeur et tient sur une ligne
   (taille ajustée par app.js > ajusterLignes, plancher 9 px ; au-delà, retour entre deux mots). */
@media (max-width:820px){
  .parcours-book .cp.is-new{padding-right:.48rem!important}
  .parcours-book .cp.is-new .cp-title{padding-right:5.2rem}
  .parcours-book .cp .cp-meta{white-space:nowrap}
  .parcours-book .cp .cp-meta.fit-retour{white-space:normal}
}
@media (max-width:600px){
  .parcours-book .cp.is-new .cp-title{padding-right:4.9rem}
}
/* =====================================================================
   V3.26.0
   ===================================================================== */
/* D+ : même taille que le reste de la ligne (aucune taille propre, y compris réglages Studio
   ou ajustement « une ligne ») ; s'il faut passer à la ligne, tout le dénivelé passe dessous. */
.dplus{font-size:inherit!important;white-space:nowrap}
/* =====================================================================
   V3.27.0
   ===================================================================== */
/* Libellé toujours centré dans les boutons-pastilles (« Valider mon inscription », « Envoyer »,
   « Entrer sur le parcours »…), y compris quand le bouton occupe toute la largeur du formulaire. */
.btn{justify-content:center;text-align:center}
/* =====================================================================
   V3.28.0
   ===================================================================== */
/* Section Hébergement : mention « Réponse enregistrée » façon tampon, en biais en haut à droite.
   Une seule ligne garantie (nowrap + réduction auto par app.js > ajusterTampons). */
.stage-tampon{position:absolute;z-index:3;top:1.05rem;right:1.1rem;max-width:min(230px,calc(100% - 2rem));
  transform:rotate(6deg);transform-origin:80% 30%;pointer-events:none;
  padding:.38rem .7rem;border:2px solid #1d5440;outline:1px solid rgba(29,84,64,.45);outline-offset:2px;border-radius:7px;
  background:linear-gradient(160deg,rgba(252,245,223,.96),rgba(234,215,169,.94));box-shadow:0 6px 14px rgba(40,25,10,.22)}
.stage-tampon .st-txt{display:block;overflow:hidden;white-space:nowrap!important;text-overflow:clip;
  font:700 .72rem/1 'Cinzel Decorative','Cormorant Garamond',Georgia,serif;letter-spacing:.06em;text-transform:uppercase;color:#1d5440}
.stage.has-tampon .badge-coin,.stage.has-tampon .stage-new{display:none!important}
@media (max-width:900px){
  .stage.has-tampon .stage-head{padding-top:3.6rem!important}
  .stage-tampon{top:.75rem;right:.8rem;padding:.3rem .55rem}
  .stage-tampon .st-txt{font-size:.62rem;letter-spacing:.04em}
}
/* =====================================================================
   V3.29.0
   ===================================================================== */
/* Mention sous le bouton d'envoi : l'invité a déjà répondu depuis cet appareil. */
.form-deja{margin:-.35rem 0 0;text-align:center;color:#1d5440;font:600 .8rem/1.35 var(--v310-body,var(--sans))}
.form-deja[hidden]{display:none!important}
~~~~

### `config.js`

~~~~javascript
/* =========================================================
   UTMB – Ultra Trail du Mariage Bossi — config.js
   Tes clés sont dans cles.js (jamais livré). Les réglages du Sheet
   priment sur le contenu éditorial, mais PAS sur la géométrie de couverture
   V3.14.0 : accueil, inscription et chrono sont pilotés par coverAnchors.
   ========================================================= */
window.UTMB_CONFIG = {
  version: "3.30.0",

  /* Secours local haute qualité : conservé pour compatibilité avec l’ancien hero masqué. */
  heroFallback: "assets/images/hero-couple-original.jpg",

  /* V3.14.0 — couverture ancrée sur l'image, un profil par visuel.
     paysage  = cover-main-v333.png (PC, tablette paysage, mobile tenu en paysage)
     portrait = Accueil_Mobile_Reference_V2.0.jpg (mobile, tablette tenue en portrait)
     Toutes les valeurs sont en % de l'IMAGE (et non de l'écran) :
       frameZoom        zoom du visuel (1.01 à 1.35 ; >= 1.01 = jamais de bande noire)
       frameX / frameY  recadrage du visuel (45 à 55 ; 50 = centré)
       titleX / titleY  centre de « Entrez dans la légende »
       titleSize        taille du texte en % de la largeur de l'image
       countdownX / Y   centre du chrono
       countdownWidth   largeur du chrono en % de la largeur de l'image (tout le chrono suit)
     Pour régler visuellement : ouvrir le site avec ?reglage=1, puis « Copier pour config.js ». */
  coverAnchors: {
    paysage: {
      imageRatio: 1.5, frameZoom: 1.01, frameX: 50, frameY: 50,
      titleX: 53.66, titleY: 66.76, titleSize: 1.88, titleWidth: 72,
      countdownX: 53.24, countdownY: 80.3, countdownWidth: 27
    },
    portrait: {
      imageRatio: 0.7467, frameZoom: 1.01, frameX: 49.3, frameY: 50,
      titleX: 54.12, titleY: 66.48, titleSize: 2.05, titleWidth: 55,
      countdownX: 52.97, countdownY: 80.34, countdownWidth: 56.5
    }
  },
  /* V3.16.0 — Ouverture du grimoire : zoom vers le sigle BROCÉLIANDE + brume, puis noir.
       duree  durée totale en secondes (0,6 à 4)
       zoom   grossissement final (1,5 à 8)
       paysage / portrait : position du sigle en % de l'IMAGE (x = gauche→droite, y = haut→bas) */
  coverTransition: {
    duree: 1.6,
    zoom: 4,
    paysage: { x: 52, y: 41 },
    portrait: { x: 52, y: 49.5 }
  },
  /* V3.20.0 — 7e étape de la Préface : lieu du mariage (textes dans i18n.js : lieu_titre / lieu_desc / lieu_btn). */
  programmeLieu: {
    actif: true,
    lien: "https://maps.app.goo.gl/z5VJ2sSdPPpp2JuVA?g_st=aw"
  },
  /* V3.15.0 — Prologue de Merlin (entre la couverture et le Programme). Textes : prologue.js.
       actif      false = prologue désactivé
       frequence  "premiere" = joué à la 1re ouverture du grimoire sur l'appareil (puis bouton « Revoir » en pied de page)
                  "toujours" = joué à chaque ouverture du grimoire
       vitesse    effet machine à écrire, en ms par caractère (plus petit = plus rapide)
       image      visuel de Merlin (fond transparent)
       lieu       lieu du mariage cité par Merlin à la dernière bulle
     Test dans le banc : ?prologue=1 force la lecture, ?prologue=0 la désactive. */
  prologue: {
    actif: true,
    frequence: "premiere",
    vitesse: 24,
    image: "assets/coach/coach.webp",
    lieu: "Domaine des Hayes"
  },
  apiUrl: (window.UTMB_CLES && window.UTMB_CLES.apiUrl) || "",
  accessCodeHash: (window.UTMB_CLES && window.UTMB_CLES.accessCodeHash) || "",

  /* Langues proposées (la 1re = langue par défaut) — "es" = espagnol (drapeau chilien) */
  langues: ["fr", "it", "es"],

  /* Compte à rebours + altimètre
     dateMariage : utilisée si la ligne date_mariage du Sheet est vide
     departChrono : date de départ de la progression altimétrique */
  dateMariage: "2027-07-24T00:00",
  departChrono: "2026-11-01T00:00",
  altitudeDepart: 55,     // secteur de Paimpont (valeur de démonstration)
  altitudeSommet: 181,    // Fontaine de Barenton (valeur de démonstration)

  /* Coach Merlin — valeurs par défaut (les lignes « coach_… » de l'onglet Parametres priment)
     Aucun fichier Coach n'est chargé au démarrage : uniquement à sa 1re apparition. */
  coach: {
    active: true, mobile: true, evenements: true,
    delaiMin: 25, delaiMax: 50,             // 1re apparition (secondes)
    intervalleMin: 120, intervalleMax: 300,  // apparitions suivantes (secondes)
    maxVisite: 3,                            // apparitions aléatoires max par visite
    taillePc: 230, tailleMobile: 160         // hauteur de Coach (px)
  },
  /* Carte parchemin du prototype Parcours.
     Les positions sont des pourcentages de la largeur/hauteur de l'image.
     Elles peuvent aussi être définies directement dans le Sheet avec deux
     colonnes facultatives carte_x et carte_y (aucun changement Apps Script). */
  parchmentMap: {
    limit: 5,
    positions: [
      { x: 23.57, y: 22.17 },   // V3.18.0 : pastille 1 sur le symbole ▶ « Départ » (étiquette affichée dessous)
      { x: 31.38, y: 47.17 },
      { x: 56.77, y: 67.48 },   // V3.16.0 : pastilles 3 et 4 inversées pour suivre le tracé en pointillés
      { x: 66.86, y: 51.27 },
      { x: 80.14, y: 66.50 }
    ]
  },
  /* Données de démonstration (utilisées tant que apiUrl est vide) */
  demo: {
    parametres: {
      titre: "UTMB WEDDING SERIES",
      course_nom: "BROCÉLIANDE",
      sous_titre: "Ultra Trail du Mariage Bossi",
      prenoms: "[Prénom] & [Prénom]",
      date_mariage: "",
      lieu: "BRETAGNE — DOMAINE DES HAYES",
      /* Conservées pour compatibilité avec les Sheets existants ; non affichées sur l’accueil V3.2. */
      accroche: "Une nouvelle épreuve rejoint le circuit. Barrière horaire supprimée, engagement à vie.",
      sous_accroche: "Bienvenue sur BROCÉLIANDE, l’ultra où le ravito final se sert en coupe de champagne.",
      message_accueil: "Des légendes de Brocéliande au Domaine des Hayes, suivez une course pas tout à fait comme les autres : les ravitos se débloquent, le dossard est personnel et l’arrivée se fête en grand.",
      date_limite_reponse: "[à compléter]",
      carte_zoom_etape: 12.1,
      /* Clés historiques conservées pour compatibilité du jeu de démonstration.
         Elles sont ignorées par la couverture V3.14.0 : voir coverAnchors ci-dessus. */
      couverture_zoom: 1,
      couverture_zoom_mobile: 1,
      couverture_texte_position_h: 52.5,
      couverture_texte_position_v: 67.5,
      couverture_texte_position_h_mobile: 52.5,
      couverture_texte_position_v_mobile: 74,
      couverture_texte_taille: 22,
      couverture_texte_taille_mobile: 16,
      couverture_image_position_h: 50,
      couverture_image_position_v: 50,
      couverture_image_position_h_mobile: 50,
      couverture_image_position_v_mobile: 50,
      compte_rebours_position_h: 50,
      compte_rebours_position_v: 16,
      compte_rebours_echelle: 100,
      compte_rebours_position_h_mobile: 50,
      compte_rebours_position_v_mobile: 11.52,
      compte_rebours_echelle_mobile: 100
    },
    etapes: [
      /* V3.17.0 — « Le Départ » (ancienne section 1) supprimée ; « Présence » devient « Départ » (n° 1) ;
         nouvelle section n° 5 « Grimoire d'Or ». Identifiants conservés (formulaires, badges déjà vus). */
      { id:"etape-2", ordre:1, cp:"Départ", lieu:"Domaine des Hayes", km:0, altitude:82, titre:"Départ", sous_titre:"Confirmez votre inscription", type:"presence", statut:"nouveau", indice:"", lat:47.9820, lng:-2.0500,
        contenu:"Pas de dossard sans inscription ! Dites-nous si vous serez sur la ligne de départ.", lien_libelle:"", lien_url:"" },
      { id:"etape-3", ordre:2, cp:"Dernière bosse", lieu:"Val sans Retour", km:28, altitude:132, titre:"Hébergement", sous_titre:"Où poser le sac", type:"hebergement", statut:"nouveau", indice:"", lat:48.0000, lng:-2.2833,
        contenu:"Voici quelques adresses pour récupérer après l’effort.", lien_libelle:"", lien_url:"" },
      { id:"etape-4", ordre:3, cp:"Source", lieu:"Fontaine de Barenton", km:39, altitude:181, titre:"Programme", sous_titre:"Le Jour J minute par minute", type:"programme", statut:"verrouille", indice:"Débloqué prochainement", lat:48.0389, lng:-2.2469,
        contenu:"", lien_libelle:"", lien_url:"" },
      { id:"etape-5", ordre:4, cp:"Château", lieu:"Château de Comper", km:51, altitude:95, titre:"Plan du site", sous_titre:"Repérage du terrain", type:"plan", statut:"verrouille", indice:"Débloqué prochainement", lat:48.0700, lng:-2.1728,
        contenu:"", lien_libelle:"", lien_url:"" },
      { id:"etape-6", ordre:5, cp:"Arrivée", lieu:"Domaine des Hayes", km:92, altitude:82, titre:"Grimoire d’Or", sous_titre:"Livre d’or des finishers", type:"texte", statut:"verrouille", indice:"Débloqué prochainement", lat:47.9820, lng:-2.0500,
        contenu:"", lien_libelle:"", lien_url:"" }
    ],
    hebergements: [
      { nom:"[Hébergement 1]", type:"Hôtel", distance:"[x] km", prix:"[à compléter]", lien:"", description:"[à compléter]" },
      { nom:"[Hébergement 2]", type:"Gîte", distance:"[x] km", prix:"[à compléter]", lien:"", description:"[à compléter]" }
    ],
    programme: [],
    photos: {},
    /* Formulaires de secours (mode démo ou Code.gs pas encore mis à jour).
       En temps normal, les questions viennent de l'onglet « Questions » du Sheet. */
    formulaires: {
      presence: [
        { id:"nom", question:"Nom & prénom", type:"texte", obligatoire:true },
        { id:"email", question:"E-mail", type:"email" },
        { id:"presence", question:"Serez-vous sur la ligne de départ ?", type:"pastilles", mode_selection:"unique", obligatoire:true,
          options:[{ v:"Oui", l:"🏃 Je prends le départ !" }, { v:"Non", l:"🫶 Abandon… mais de tout cœur avec vous" }] },
        { id:"adultes", question:"Nombre d'adultes", type:"nombre", min:0, max:20, defaut:1, obligatoire:true, si:"presence=Oui" },
        { id:"enfants", question:"Nombre d'enfants", type:"nombre", min:0, max:20, defaut:0, si:"presence=Oui" },
        { id:"regime", question:"Régime alimentaire / allergies", type:"texte", aide:"Végétarien, sans gluten…", si:"presence=Oui" },
        { id:"message", question:"Un mot pour les mariés", type:"texte_long" }
      ],
      hebergement: [
        { id:"nom", question:"Nom & prénom", type:"texte", obligatoire:true },
        { id:"personnes", question:"Nombre de personnes", type:"nombre", min:1, max:20, defaut:2 },
        { id:"besoin", question:"Votre besoin", type:"liste", obligatoire:true, options:[
          { v:"Je souhaite une proposition d'hébergement", l:"Je souhaite une proposition d'hébergement" },
          { v:"Je réserve moi-même", l:"Je réserve moi-même" },
          { v:"Je n'ai pas besoin d'hébergement", l:"Je n'ai pas besoin d'hébergement" }] },
        { id:"nuits", question:"Nuits concernées", type:"texte", aide:"Ex. vendredi + samedi" },
        { id:"commentaire", question:"Commentaire", type:"texte_long" }
      ]
    }
  }
};
~~~~

### `i18n.js`

~~~~javascript
/* UTMB WEDDING SERIES — textes de l'interface (FR / IT / ES-Chili)
   Pour corriger une traduction : modifier la valeur ici. {n}, {t}… = variables. */
window.UTMB_I18N = {
  fr: {
    _nom: "Français", _locale: "fr-FR",
    cover_enter: "ENTREZ DANS LA LÉGENDE", cover_hint: "Ouvrir le grimoire", cover_aria: "Ouvrir le grimoire BROCÉLIANDE", countdown_label: "Avant le grand départ", chapter: "Chapitre",
    programme_chapter: "Chapitre I", programme_title: "Préface", programme_intro: "Le déroulé du week-end, consigné dans le carnet de course.",
    memory_eyebrow: "", memory_title: "SOUVENIRS DE ROUTE",
    nav_prev: "Page précédente", nav_next: "Page suivante", nav_cover: "Revenir à la couverture",
    programme_items: [
      { titre: "Vendredi soir : L’échauffement des troupes (Édition Amis)", description: "On commence les hostilités en douceur autour d’un verre et de quoi grignoter.\n\nAttention, soirée strictement réservée à la team des amis : la famille a quartier libre pour se reposer (vous aurez besoin d’énergie pour samedi)." },
      { titre: "Samedi matin : Opération « Grasse Matinée »", description: "Pas de programme officiel le matin ! Profitez-en pour peaufiner votre brushing, repasser votre plus belle chemise ou simplement dormir. On vous veut frais et dispos." },
      { titre: "Samedi début d’après-midi : Le « Oui » officiel (Accès VIP)", description: "Passage éclair devant Monsieur le Maire pour officialiser tout ça. Pour des raisons de capacité, ce moment se fera en comité très restreint : uniquement les parents, les frangins et nos précieux témoins.\n\nPour tous les autres, rendez-vous directement à l’étape suivante !" },
      { titre: "Samedi fin d’après-midi : La Cérémonie Laïque au Domaine", description: "C’est là que tout le monde se retrouve ! Sortez les mouchoirs (et les lunettes de soleil), on se dit « oui » pour de vrai au milieu du domaine." },
      { titre: "Samedi soir : L’apéro, le dîner et la FIESTA", description: "Les choses sérieuses commencent. Au programme : des bulles, un bon repas et une piste de danse ouverte jusqu’au bout de la nuit." },
      { titre: "Dimanche midi : Le Brunch de récupération", description: "Parce qu’on ne se quitte pas comme ça, on remet le couvert au domaine ! Venez en mode décontracté (lunettes noires fortement tolérées) pour débriefer la soirée et reprendre des forces." }
    ],
    gate_titre: "Zone d'accès coureurs", gate_texte: "Saisissez le code secret.",
    gate_ph: "Sésame…", gate_btn: "Entrer sur le parcours", gate_err: "Code incorrect — réessayez.",
    jours: "jours", heures: "heures", min: "min", sec: "sec",
    chargement: "Chargement du parcours…",
    imagerie: "Imagerie © Esri",
    alti_label: "Altitude du jour", alti_max: "sommet à {a} m", alti_top: "🏔️ Sommet atteint !",
    cta: "Prendre le départ ↓", dossard_top: "UTMB WEDDING SERIES · Finisher en devenir",
installer: "📲 Installer l'appli", installer_court: "Installer l'appli", installe: "🎉 Appli installée !",
    ios_titre: "Ajouter à l'écran d'accueil",
    ios_1: "Touchez le bouton Partager (carré avec une flèche) en bas de Safari.",
    ios_2: "Choisissez « Sur l'écran d'accueil ».",
    ios_3: "Touchez « Ajouter » : l'icône « BROCÉLIANDE » apparaît comme une appli.",
    parcours_eyebrow: "Le parcours", parcours_chapter: "Chapitre II", parcours_titre: "Le Parcours",
    parcours_intro: "Touchez une étape pour la situer sur la carte, puis sa pastille pour vous y rendre.",
    parcours_legend: "Les cinq haltes du parcours", map_hint: "Touchez une pastille pour rejoindre l’étape.",
    map_selected: "Étape sélectionnée", map_open_stage: "Consulter l’étape",
    progress: "{n} / {t} points de passage débloqués", survol: "⟳ Survol", ensemble: "⌂ Vue d'ensemble",
    mode2d: "🗺️ 2D", mode3d: "⛰️ 3D", info2d: "Carte 2D activée sur cet appareil.",
    galerie_eyebrow: "Souvenirs de sentiers", galerie: "Galerie",
    nouveau: "Nouveau", verrouille: "Point de passage verrouillé", bientot: "Débloqué prochainement",
    toast_new: "🎉 Nouveau point de passage débloqué : {t} !", toast_tap: "touchez à nouveau pour lire",
    en_savoir: "En savoir plus", voir_reserver: "Voir / réserver →",
    demo: "Mode démo : le formulaire sera actif une fois le Google Sheet branché.",
    avant_le: "Réponse souhaitée avant le {d}.", deadline_label: "Date limite de réponse", deadline_date: "Avant le {d}",
    f_valider: "Valider mon inscription", f_envoyer: "Envoyer",
    choisir: "— Choisir —", oui: "Oui", non: "Non", requis: "réponse obligatoire",
    e_requis: "Merci de répondre à « {q} ».", e_nombre: "« {q} » : indiquez un nombre entre {min} et {max}.",
    e_email: "Adresse e-mail invalide.",
    e_demo: "Mode démo : rien n'a été envoyé.", e_envoi: "Oups, l'envoi a échoué. Réessayez dans un instant.",
      envoi: "Envoi…", ok_dossard: "Inscription validée ! Votre dossard : n° {n} 🏅", ok: "Merci, c'est bien reçu !",
      ok_matos: "N'oublie pas de vérifier ton matos ! 🎒👟🔦⛰️",
      indice_form: "🔓 Se débloque dès que vous aurez répondu à « {t} ».",
    toast_dossard: "🏅 Dossard attribué — rendez-vous sur la ligne de départ !",
    coach_off: "🐾 Masquer Coach", coach_on: "🐾 Faire revenir Coach", coach_embeter: "😈 Embêter le coach",
    dossard_aria: "Votre dossard : n° {n}", tampon_heb: "✓ Réponse enregistrée", deja_repondu: "✓ Vous avez déjà répondu depuis cet appareil.",
    map_title: "Terres de légendes", map_alt: "Carte parchemin des Terres de légendes", map_aria: "Carte interactive du parcours de Brocéliande",
    stages_aria: "Étapes du parcours", programme_aria: "Les sept moments du week-end",
    lieu_titre: "Le Domaine des Hayes", lieu_desc: "Tout se joue au cœur de la forêt de Brocéliande, à Maxent (35380). Repérez le terrain avant le grand jour : GPS chargé, frontale facultative !", lieu_btn: "Repérage", lieu_aria: "Repérage : le Domaine des Hayes dans Google Maps (nouvel onglet)", cover_section_aria: "Couverture du grimoire BROCÉLIANDE",
    footer_disclaimer: "Création privée et parodique — sans affiliation ni partenariat avec UTMB® World Series."
  },
  it: {
    _nom: "Italiano", _locale: "it-IT",
    cover_enter: "ENTRATE NELLA LEGGENDA", cover_hint: "Aprire il grimorio", cover_aria: "Aprire il grimorio BROCÉLIANDE", countdown_label: "Prima della grande partenza", chapter: "Capitolo",
    programme_chapter: "Capitolo I", programme_title: "Prefazione", programme_intro: "Lo svolgimento del fine settimana, annotato nel diario di gara.",
    memory_eyebrow: "", memory_title: "RICORDI DI PERCORSO",
    nav_prev: "Pagina precedente", nav_next: "Pagina successiva", nav_cover: "Torna alla copertina",
    programme_items: [
      { titre: "Venerdì sera: Il riscaldamento delle truppe (Edizione Amici)", description: "Si aprono le ostilità con calma, davanti a un bicchiere e qualcosa da sgranocchiare.\n\nAttenzione: serata strettamente riservata al team degli amici; la famiglia è libera di riposarsi (vi servirà energia per sabato)." },
      { titre: "Sabato mattina: Operazione « Sveglia comoda »", description: "Nessun programma ufficiale al mattino! Approfittatene per sistemare l’acconciatura, stirare la camicia più bella o semplicemente dormire. Vi vogliamo freschi e riposati." },
      { titre: "Sabato, primo pomeriggio: Il « Sì » ufficiale (Accesso VIP)", description: "Passaggio lampo davanti al Sindaco per rendere tutto ufficiale. Per ragioni di capienza, questo momento si svolgerà in un gruppo molto ristretto: soltanto genitori, fratelli, sorelle e i nostri preziosi testimoni.\n\nPer tutti gli altri, appuntamento direttamente alla tappa successiva!" },
      { titre: "Sabato, tardo pomeriggio: La cerimonia laica alla tenuta", description: "È qui che ci ritroviamo tutti! Tirate fuori i fazzoletti (e gli occhiali da sole): ci diremo « sì » per davvero nel cuore della tenuta." },
      { titre: "Sabato sera: Aperitivo, cena e FIESTA", description: "Adesso si fa sul serio. In programma: bollicine, una buona cena e una pista da ballo aperta fino a notte fonda." },
      { titre: "Domenica a pranzo: Il brunch di recupero", description: "Perché non ci si saluta così in fretta, torniamo a tavola alla tenuta! Venite comodi (occhiali scuri decisamente ammessi) per commentare la serata e recuperare le forze." }
    ],
    gate_titre: "Area riservata ai corridori", gate_texte: "Inserite il codice segreto.",
    gate_ph: "Sesamo…", gate_btn: "Entra nel percorso", gate_err: "Codice errato — riprovate.",
    jours: "giorni", heures: "ore", min: "min", sec: "sec",
    chargement: "Caricamento del percorso…",
    imagerie: "Immagini © Esri",
    alti_label: "Altitudine di oggi", alti_max: "vetta a {a} m", alti_top: "🏔️ Vetta raggiunta!",
    cta: "Al via! ↓", dossard_top: "UTMB WEDDING SERIES · Futuro finisher",
installer: "📲 Installa l'app", installer_court: "Installa l'app", installe: "🎉 App installata!",
    ios_titre: "Aggiungi alla schermata Home",
    ios_1: "Toccate il pulsante Condividi (quadrato con una freccia) in basso in Safari.",
    ios_2: "Scegliete « Aggiungi alla schermata Home ».",
    ios_3: "Toccate « Aggiungi »: l'icona « BROCÉLIANDE » appare come un'app.",
    parcours_eyebrow: "Il percorso", parcours_chapter: "Capitolo II", parcours_titre: "Il Percorso",
    parcours_intro: "Toccate una tappa per trovarla sulla mappa, poi il suo indicatore per raggiungerla.",
    parcours_legend: "Le cinque tappe del percorso", map_hint: "Toccate un indicatore per raggiungere la tappa.",
    map_selected: "Tappa selezionata", map_open_stage: "Consulta la tappa",
    progress: "{n} / {t} punti di passaggio sbloccati", survol: "⟳ Sorvolo", ensemble: "⌂ Vista d'insieme",
    mode2d: "🗺️ 2D", mode3d: "⛰️ 3D", info2d: "Mappa 2D attivata su questo dispositivo.",
    galerie_eyebrow: "Ricordi di sentiero", galerie: "Galleria",
    nouveau: "Nuovo", verrouille: "Punto di passaggio bloccato", bientot: "Si sblocca a breve",
    toast_new: "🎉 Nuovo punto di passaggio sbloccato: {t}!", toast_tap: "toccate di nuovo per leggere",
    en_savoir: "Scopri di più", voir_reserver: "Vedi / prenota →",
    demo: "Modalità demo: il modulo sarà attivo una volta collegato il Google Sheet.",
    avant_le: "Risposta gradita entro il {d}.", deadline_label: "Scadenza per la risposta", deadline_date: "Entro il {d}",
    f_valider: "Conferma la mia iscrizione", f_envoyer: "Invia",
    choisir: "— Scegliere —", oui: "Sì", non: "No", requis: "risposta obbligatoria",
    e_requis: "Rispondete a « {q} ».", e_nombre: "« {q} »: indicate un numero tra {min} e {max}.",
    e_email: "Indirizzo e-mail non valido.",
    e_demo: "Modalità demo: nulla è stato inviato.", e_envoi: "Ops, invio non riuscito. Riprovate tra un istante.",
      envoi: "Invio…", ok_dossard: "Iscrizione confermata! Il vostro pettorale: n. {n} 🏅", ok: "Grazie, ricevuto!",
      ok_matos: "Non dimenticare di controllare l'attrezzatura! 🎒👟🔦⛰️",
      indice_form: "🔓 Si sblocca non appena avrete risposto a « {t} ».",
    toast_dossard: "🏅 Pettorale assegnato — ci vediamo alla partenza!",
    coach_off: "🐾 Nascondi Coach", coach_on: "🐾 Richiama Coach", coach_embeter: "😈 Stuzzica il coach",
    dossard_aria: "Il tuo pettorale: n. {n}", tampon_heb: "✓ Risposta registrata", deja_repondu: "✓ Avete già risposto da questo dispositivo.",
    map_title: "Terre di leggende", map_alt: "Mappa su pergamena delle Terre di leggende", map_aria: "Mappa interattiva del percorso di Brocéliande",
    stages_aria: "Tappe del percorso", programme_aria: "I sette momenti del fine settimana",
    lieu_titre: "Il Domaine des Hayes", lieu_desc: "Tutto si gioca nel cuore della foresta di Brocéliande, a Maxent (35380). Fate una ricognizione prima del grande giorno: GPS carico, frontale facoltativa!", lieu_btn: "Ricognizione", lieu_aria: "Ricognizione: il Domaine des Hayes su Google Maps (nuova scheda)", cover_section_aria: "Copertina del grimorio BROCÉLIANDE",
    footer_disclaimer: "Creazione privata e parodistica — senza alcuna affiliazione né partnership con UTMB® World Series."
  },
  es: {
    _nom: "Español", _locale: "es-CL",
    cover_enter: "ENTREN EN LA LEYENDA", cover_hint: "Abrir el grimorio", cover_aria: "Abrir el grimorio BROCÉLIANDE", countdown_label: "Antes de la gran largada", chapter: "Capítulo",
    programme_chapter: "Capítulo I", programme_title: "Prefacio", programme_intro: "Así será el fin de semana, anotado en la libreta de carrera.",
    memory_eyebrow: "", memory_title: "RECUERDOS DEL CAMINO",
    nav_prev: "Página anterior", nav_next: "Página siguiente", nav_cover: "Volver a la portada",
    programme_items: [
      { titre: "Viernes por la noche: El calentamiento de las tropas (Edición Amigos)", description: "Empezamos las hostilidades con calma, alrededor de una copa y algo para picar.\n\nAtención: velada estrictamente reservada al equipo de amigos; la familia queda libre para descansar (necesitarán energía para el sábado)." },
      { titre: "Sábado por la mañana: Operación « Dormir hasta tarde »", description: "¡No hay programa oficial por la mañana! Aprovechen para retocar el peinado, planchar su mejor camisa o simplemente dormir. Los queremos frescos y descansados." },
      { titre: "Sábado, primera hora de la tarde: El « Sí » oficial (Acceso VIP)", description: "Paso relámpago ante el Alcalde para hacerlo todo oficial. Por razones de capacidad, este momento será en un grupo muy reducido: únicamente los padres, hermanos y nuestros queridos testigos.\n\nPara todos los demás, ¡nos vemos directamente en la etapa siguiente!" },
      { titre: "Sábado, final de la tarde: La ceremonia laica en el fundo", description: "¡Aquí nos reunimos todos! Saquen los pañuelos (y los lentes de sol): nos diremos « sí » de verdad en medio del fundo." },
      { titre: "Sábado por la noche: Aperitivo, cena y FIESTA", description: "Ahora empieza lo bueno. En el programa: espumante, una buena cena y una pista de baile abierta hasta que salga el sol." },
      { titre: "Domingo al mediodía: El brunch de recuperación", description: "Como no vamos a despedirnos tan rápido, ¡volvemos a poner la mesa en el fundo! Vengan cómodos (los lentes oscuros están más que permitidos) para comentar la noche y recuperar fuerzas." }
    ],
    gate_titre: "Zona de acceso de corredores", gate_texte: "Ingresen el código secreto.",
    gate_ph: "Sésamo…", gate_btn: "Entrar al recorrido", gate_err: "Código incorrecto — inténtenlo de nuevo.",
    jours: "días", heures: "horas", min: "min", sec: "seg",
    chargement: "Cargando el recorrido…",
    imagerie: "Imágenes © Esri",
    alti_label: "Altitud de hoy", alti_max: "cumbre a {a} m", alti_top: "🏔️ ¡Cumbre alcanzada!",
    cta: "¡A la largada! ↓", dossard_top: "UTMB WEDDING SERIES · Futuro finisher",
installer: "📲 Instalar la app", installer_court: "Instalar la app", installe: "🎉 ¡App instalada!",
    ios_titre: "Agregar a la pantalla de inicio",
    ios_1: "Toquen el botón Compartir (cuadrado con una flecha) abajo en Safari.",
    ios_2: "Elijan « Agregar a pantalla de inicio ».",
    ios_3: "Toquen « Agregar »: el ícono « BROCÉLIANDE » aparece como una app.",
    parcours_eyebrow: "El recorrido", parcours_chapter: "Capítulo II", parcours_titre: "El Recorrido",
    parcours_intro: "Toquen una etapa para ubicarla en el mapa y luego su marcador para ir a ella.",
    parcours_legend: "Las cinco paradas del recorrido", map_hint: "Toquen un marcador para ir a la etapa.",
    map_selected: "Etapa seleccionada", map_open_stage: "Ver la etapa",
    progress: "{n} / {t} puntos de paso desbloqueados", survol: "⟳ Sobrevuelo", ensemble: "⌂ Vista general",
    mode2d: "🗺️ 2D", mode3d: "⛰️ 3D", info2d: "Mapa 2D activado en este dispositivo.",
    galerie_eyebrow: "Recuerdos de senderos", galerie: "Galería",
    nouveau: "Nuevo", verrouille: "Punto de paso bloqueado", bientot: "Se desbloquea pronto",
    toast_new: "🎉 ¡Nuevo punto de paso desbloqueado: {t}!", toast_tap: "toquen de nuevo para leer",
    en_savoir: "Más información", voir_reserver: "Ver / reservar →",
    demo: "Modo demo: el formulario estará activo cuando se conecte el Google Sheet.",
    avant_le: "Respuesta deseada antes del {d}.", deadline_label: "Fecha límite de respuesta", deadline_date: "Antes del {d}",
    f_valider: "Confirmar mi inscripción", f_envoyer: "Enviar",
    choisir: "— Elegir —", oui: "Sí", non: "No", requis: "respuesta obligatoria",
    e_requis: "Respondan a « {q} ».", e_nombre: "« {q} »: indiquen un número entre {min} y {max}.",
    e_email: "Correo electrónico no válido.",
    e_demo: "Modo demo: no se envió nada.", e_envoi: "Uy, el envío falló. Inténtenlo de nuevo en un momento.",
      envoi: "Enviando…", ok_dossard: "¡Inscripción confirmada! Su dorsal: n.º {n} 🏅", ok: "¡Gracias, recibido!",
      ok_matos: "¡No olvides revisar tu equipo! 🎒👟🔦⛰️",
      indice_form: "🔓 Se desbloquea en cuanto respondan a « {t} ».",
    toast_dossard: "🏅 Dorsal asignado — ¡nos vemos en la largada!",
    coach_off: "🐾 Ocultar Coach", coach_on: "🐾 Traer de vuelta a Coach", coach_embeter: "😈 Molestar al coach",
    dossard_aria: "Tu dorsal: n.º {n}", tampon_heb: "✓ Respuesta registrada", deja_repondu: "✓ Ya respondieron desde este dispositivo.",
    map_title: "Tierras de leyendas", map_alt: "Mapa en pergamino de las Tierras de leyendas", map_aria: "Mapa interactivo del recorrido de Brocéliande",
    stages_aria: "Etapas del recorrido", programme_aria: "Los siete momentos del fin de semana",
    lieu_titre: "El Domaine des Hayes", lieu_desc: "Todo se juega en el corazón del bosque de Brocéliande, en Maxent (35380). Reconozcan el terreno antes del gran día: GPS cargado, ¡linterna frontal opcional!", lieu_btn: "Reconocimiento", lieu_aria: "Reconocimiento: el Domaine des Hayes en Google Maps (nueva pestaña)", cover_section_aria: "Portada del grimorio BROCÉLIANDE",
    footer_disclaimer: "Creación privada y paródica — sin afiliación ni asociación con UTMB® World Series."
  }
};

/* Drapeaux en SVG (les émojis drapeaux ne s'affichent pas sous Windows) — "es" = drapeau chilien */
window.UTMB_FLAGS = {
  fr: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#002654"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE1126"/></svg>',
  it: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="1" height="2" fill="#009246"/><rect x="1" width="1" height="2" fill="#fff"/><rect x="2" width="1" height="2" fill="#CE2B37"/></svg>',
  es: '<svg viewBox="0 0 3 2" aria-hidden="true"><rect width="3" height="2" fill="#D52B1E"/><rect width="3" height="1" fill="#fff"/><rect width="1" height="1" fill="#0039A6"/><polygon fill="#fff" points="0.500,0.200 0.567,0.407 0.785,0.407 0.609,0.535 0.676,0.743 0.500,0.615 0.324,0.743 0.391,0.535 0.215,0.407 0.433,0.407"/></svg>'
};
/* V3.19.0 — Traductions des textes du Google Sheet (onglets Etapes, Hebergements, Programme).
   Clé = texte français EXACT du Sheet (majuscules, apostrophes et espaces indifférents).
   Texte modifié dans le Sheet sans traduction ici → le français s'affiche (aucune casse).
   Pour ajouter une traduction : "texte français": ["italiano", "español"], */
window.UTMB_SHEET_I18N = {
  /* Etapes */
  "Départ": ["Partenza", "Largada"],
  "Présence": ["Presenza", "Asistencia"],
  "Confirmez votre inscription": ["Confermate la vostra iscrizione", "Confirmen su inscripción"],
  "Retrait des dossards": ["Ritiro dei pettorali", "Retiro de dorsales"],
  "Pas de dossard sans inscription ! Dites-nous si vous serez sur la ligne de départ.":
    ["Niente pettorale senza iscrizione! Diteci se sarete sulla linea di partenza.", "¡Sin inscripción no hay dorsal! Cuéntennos si estarán en la largada."],
  /* V3.20.0 — « Ravito » : « Stazione di rifornimento » (IT) / « Estación de repostaje » (ES), partout. */
  "Ravito": ["Stazione di rifornimento", "Estación de repostaje"],
  "Ravito 1": ["Stazione di rifornimento 1", "Estación de repostaje 1"],
  "Ravito 2": ["Stazione di rifornimento 2", "Estación de repostaje 2"],
  "Ravito 3": ["Stazione di rifornimento 3", "Estación de repostaje 3"],
  "Ravito 4": ["Stazione di rifornimento 4", "Estación de repostaje 4"],
  "Vérification du matériel obligatoire": ["Controllo del materiale obbligatorio", "Control de equipo obligatorio"],
  "Hébergement": ["Alloggio", "Alojamiento"],
  "Où poser le sac": ["Dove posare lo zaino", "Dónde dejar la mochila"],
  "Voici quelques adresses pour récupérer après l'effort.":
    ["Ecco qualche indirizzo per recuperare dopo lo sforzo.", "Aquí van algunas direcciones para recuperarse después del esfuerzo."],
  "Base vie": ["Base vita", "Base de vida"],
  "Barrière horaire": ["Cancello orario", "Tiempo de corte"],
  "Programme": ["Programma", "Programa"],
  "Le Jour J minute par minute": ["Il grande giorno minuto per minuto", "El gran día minuto a minuto"],
  "Le dernier kilomètre": ["L'ultimo chilometro", "El último kilómetro"],
  "Plan du site": ["Mappa del luogo", "Plano del lugar"],
  "Repérage du terrain": ["Ricognizione del terreno", "Reconocimiento del terreno"],
  "Arrivée": ["Arrivo", "Meta"],
  "Graal…et champagne": ["Graal… e champagne", "Grial… y champaña"],
  "Graal… et champagne": ["Graal… e champagne", "Grial… y champaña"],
  "Grimoire d'Or": ["Grimorio d'Oro", "Grimorio de Oro"],
  "Livre d'or des finishers": ["Libro d'oro dei finisher", "Libro de oro de los finishers"],
  "Débloqué prochainement": ["Si sblocca a breve", "Se desbloquea pronto"],
  /* Hebergements */
  "Sur place": ["In loco", "En el lugar"],
  "Alentours de Maxent": ["Dintorni di Maxent", "Alrededores de Maxent"],
  "67€/personne pour 2 nuits ou 45€/personne pour 1 nuit":
    ["67 €/persona per 2 notti o 45 €/persona per 1 notte", "67 €/persona por 2 noches o 45 €/persona por 1 noche"],
  "Liste Airbnb non exhaustive": ["Elenco Airbnb non esaustivo", "Lista de Airbnb no exhaustiva"]
};
/* V3.21.0 — Points de passage (colonne « cp » de l'onglet Etapes) : vocabulaire trail imposé en IT / ES.
   Clés : texte français ET formes déjà traduites automatiquement par l'Apps Script. Un numéro final est conservé
   (« Ravito 3 » → « Stazione di rifornimento 3 »). */
window.UTMB_SHEET_I18N_CP = {
  "Base vie": ["Base vita", "Base de vida"],
  "alloggi": ["Base vita", "Base de vida"], "alloggio": ["Base vita", "Base de vida"],
  "alojamiento": ["Base vita", "Base de vida"], "alojamientos": ["Base vita", "Base de vida"],
  "Base vita": ["Base vita", "Base de vida"], "Base de vida": ["Base vita", "Base de vida"],
  "Ravito": ["Stazione di rifornimento", "Estación de repostaje"],
  "Ristoro": ["Stazione di rifornimento", "Estación de repostaje"],
  "Rifornimento": ["Stazione di rifornimento", "Estación de repostaje"],
  "Avituallamiento": ["Stazione di rifornimento", "Estación de repostaje"],
  "Abastecimiento": ["Stazione di rifornimento", "Estación de repostaje"]
};
~~~~

### `prologue.js`

~~~~javascript
/* BROCÉLIANDE V3.27.0 — Prologue interactif de Merlin.
   S'intercale entre l'ouverture du grimoire (couverture) et le Programme.
   - Dialogue façon jeu vidéo : boîte de dialogue + effet machine à écrire.
   - Module autonome : styles injectés à la 1re lecture, aucune dépendance.
   - Réglages : config.js > prologue (actif, frequence, vitesse, image, lieu).
   - Test dans le banc : ?prologue=1 force la lecture à chaque ouverture ; ?prologue=0 la désactive.
   API : window.BroceliandePrologue = { doitJouer, jouer, enCours } ;
   événement émis à la fin : « broceliande:prologue-fin ». */
(() => {
  'use strict';
  const C = window.UTMB_CONFIG || {};
  const CFG = Object.assign({
    actif: true, frequence: 'premiere', vitesse: 24,
    image: 'assets/coach/coach.webp', lieu: 'Domaine des Hayes',
    lienLieu: 'https://www.domaine-des-hayes.fr/'
  }, C.prologue || {});
  const VU_KEY = 'utmb_prologue_vu';
  const params = new URLSearchParams(location.search);
  const reduit = matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Textes ----------
     **texte** = mis en valeur (doré) · \n = retour à la ligne · [libellé](https://…) = lien (nouvel onglet)
     Jetons : {date} {prenoms} {lieu} {lienLieu}
     V3.15.1 : texte FR validé (7 bulles) + lien vers le Domaine des Hayes dans la dernière bulle.
     V3.17.0 : traductions IT et ES (Chili) en dur, mêmes effets (doré, retours à la ligne, lien, émojis). */
  const TEXTES = {
    fr: {
      ui: { passer: 'Passer', suivant: 'Suivant', precedent: 'Précédent', go: 'Commencer l’aventure',
            revoir: 'Revoir le prologue de Merlin', aria: 'Prologue — Merlin, coach enchanteur',
            nom: 'Merlin', titre: 'Coach enchanteur', prenoms: 'nos deux mariés', date: 'cet été' },
      pages: [
        'Salut ! Je suis **Merlin**, coach enchanteur !\nBravo, tu viens d’être sélectionné pour participer à un **événement légendaire** !',
        'Le **{date}**, Marie et Lorenzo s’aligneront sur une ligne de départ pas comme les autres… et ils ont décidé de t’embarquer dans cette folle aventure !',
        'Nos deux amis de la nature ont trouvé qu’un mariage ressemblait drôlement à un ultra-trail. Ils ont donc fait appel à mes services pour organiser l’**UTMB Brocéliande** ! L’Ultra Trail du Mariage Bossi, seule course du circuit mondial où le ravito final se sert en **coupe de champagne** !🥂',
        'Brocéliande ? C’est **mon jardin** ; j’y ai coaché Arthur et ses zigotos, je peux bien te coacher, toi.\n\nCe grimoire sera ton **carnet de course** : chaque nouvelle page te rapprochera de l’arrivée. Festin assuré !',
        'Ici, l’échauffement s’appelle l’**apéro**, et il est obligatoire ! Commence par la **Préface** pour découvrir le déroulé du week-end, puis jette un œil à la **carte du Parcours** : chaque halte y est indiquée.',
        'Confirme d’abord ta présence pour recevoir ton **dossard**, puis organise ton hébergement. Les autres étapes se débloquent au fil des semaines : guette le badge **Nouveau** !\n\nN’hésite pas à installer l’app sur ton téléphone pour optimiser ta prépa (repère le 📲)',
        'Rendez-vous sur la ligne de départ (ou d’arrivée 🤪) : le **{lieu}**, à Maxent (35380), au cœur de la forêt de Brocéliande. [Jette un œil !]({lienLieu}) D’ici là, chausse tes plus belles baskets et garde le rythme.\nPrêt ? Alors, que l’aventure commence !'
      ]
    },
    it: {
      ui: { passer: 'Salta', suivant: 'Avanti', precedent: 'Indietro', go: 'Inizia l’avventura',
            revoir: 'Rivedi il prologo di Merlin', aria: 'Prologo — Merlin, coach incantatore',
            nom: 'Merlin', titre: 'Coach incantatore', prenoms: 'i nostri sposi', date: 'quest’estate' },
      pages: [
        'Ciao! Sono **Merlin**, coach incantatore!\nComplimenti, sei appena stato selezionato per partecipare a un **evento leggendario**!',
        'Il **{date}**, Marie e Lorenzo si schiereranno su una linea di partenza davvero speciale… e hanno deciso di trascinarti in questa folle avventura!',
        'I nostri due amanti della natura hanno pensato che un matrimonio somigliasse parecchio a un ultra-trail. Così si sono affidati a me per organizzare l’**UTMB Brocéliande**! L’Ultra Trail du Mariage Bossi, l’unica gara del circuito mondiale dove l’ultimo ristoro si serve in **flûte di champagne**!\uD83E\uDD42',
        'Brocéliande? È **il mio giardino**: qui ho allenato Artù e la sua banda di scalmanati: figurati se non posso allenare te!\n\nQuesto grimorio sarà il tuo **diario di gara**: ogni nuova pagina ti avvicinerà al traguardo. Banchetto assicurato!',
        'Qui il riscaldamento si chiama **aperitivo**, ed è obbligatorio! Comincia dalla **Prefazione** per scoprire lo svolgimento del weekend, poi dai un’occhiata alla **mappa del Percorso**: ogni tappa è segnata.',
          'Prima di tutto conferma la tua presenza per ricevere il tuo **pettorale**, poi organizza il tuo alloggio. Le altre tappe si sbloccano col passare delle settimane: tieni d’occhio il badge **Nuovo**!\n\nNon esitare a installare l’app sul tuo telefono per ottimizzare la tua preparazione (cerca il 📲)',
        'Appuntamento sulla linea di partenza (o d’arrivo \uD83E\uDD2A): il **{lieu}**, a Maxent (35380), nel cuore della foresta di Brocéliande. [Dai un’occhiata!]({lienLieu}) Nel frattempo, allaccia le tue scarpe più belle e mantieni il ritmo.\nPronto? Allora, che l’avventura abbia inizio!'
      ]
    },
    es: {
      ui: { passer: 'Saltar', suivant: 'Siguiente', precedent: 'Anterior', go: 'Comenzar la aventura',
            revoir: 'Volver a ver el prólogo de Merlin', aria: 'Prólogo — Merlin, coach encantador',
            nom: 'Merlin', titre: 'Coach encantador', prenoms: 'nuestros novios', date: 'este verano' },
      pages: [
        '¡Hola! ¡Soy **Merlin**, coach encantador!\n¡Felicitaciones, acabas de ser seleccionado para participar en un **evento legendario**!',
        'El **{date}**, Marie y Lorenzo se pararán en una línea de largada muy especial… ¡y decidieron embarcarte en esta loca aventura!',
        'Nuestros dos amantes de la naturaleza encontraron que un matrimonio se parecía harto a un ultra-trail. Así que me encargaron organizar el **UTMB Brocéliande**. ¡El Ultra Trail du Mariage Bossi, la única carrera del circuito mundial donde el último avituallamiento se sirve en **copa de champaña**!\uD83E\uDD42',
        '¿Brocéliande? Es **mi jardín**: aquí entrené al rey Arturo y a su pandilla de chiflados, así que entrenarte a ti es pan comido.\n\nEste grimorio será tu **libreta de carrera**: cada nueva página te acercará a la meta. ¡Banquete asegurado!',
        'Aquí el calentamiento se llama **la previa**, ¡y es obligatoria! Empieza por el **Prefacio** para descubrir cómo será el fin de semana, y luego échale un vistazo al **mapa del Recorrido**: cada parada está marcada.',
          'Primero confirma tu asistencia para recibir tu **dorsal**, y luego organiza tu alojamiento. Las demás etapas se desbloquean con el paso de las semanas: ¡atento a la insignia **Nuevo**!\n\nNo dudes en instalar la app en tu teléfono para optimizar tu preparación (busca el 📲)',
        'Nos vemos en la largada (¿o en la meta? \uD83E\uDD2A): el **{lieu}**, en Maxent (35380), en el corazón del bosque de Brocéliande. [¡Échale un vistazo!]({lienLieu}) Mientras tanto, ponte tus zapatillas más bonitas y mantén el ritmo.\n¿Listo? ¡Entonces, que comience la aventura!'
      ]
    }
  };

  /* ---------- Utilitaires ---------- */
  const lang = () => { const l = (document.documentElement.lang || 'fr').slice(0, 2).toLowerCase(); return TEXTES[l] ? l : 'fr'; };
  const ui = () => Object.assign({}, TEXTES.fr.ui, TEXTES[lang()].ui);
  const pagesBrutes = () => TEXTES[lang()].pages || TEXTES.fr.pages;
  const lireVu = () => { try { return localStorage.getItem(VU_KEY) === '1'; } catch (e) { return false; } };
  const ecrireVu = () => { try { localStorage.setItem(VU_KEY, '1'); } catch (e) {} };

  function jetons(txt) {
    const L = lang(), U = ui(), infos = window.UTMB_INFOS || {};
    const p = String(infos.prenoms || '').trim();
    const prenoms = p && !p.includes('[') ? p : U.prenoms;
    let d = infos.date instanceof Date && !isNaN(infos.date) ? infos.date : new Date(C.dateMariage || '');
    const date = isNaN(d) ? U.date : d.toLocaleDateString(L === 'fr' ? 'fr-FR' : L === 'it' ? 'it-IT' : 'es-CL',
      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return txt.replace(/\{date\}/g, date).replace(/\{prenoms\}/g, prenoms).replace(/\{lieu\}/g, CFG.lieu || '')
      .replace(/\{lienLieu\}/g, CFG.lienLieu || '');
  }
  /* Lien : uniquement https (sécurité). Sinon le libellé reste du texte simple. */
  const urlSure = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch (e) { return ''; } };
  const texteSimple = txt => txt.replace(/\[([^\]]+)\]\(([^)\s]*)\)/g, '$1').replace(/\*\*/g, '').replace(/\n/g, ' ');

  /* ---------- Styles (injectés une seule fois, à la 1re lecture) ---------- */
  const CSS = `
#prologue{position:fixed;inset:0;z-index:2147482000;width:100%;height:100vh;height:100dvh;overflow:hidden;
  background:#000;color:#f3ead2;font-family:"Alegreya Sans","Segoe UI",Arial,sans-serif;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;overscroll-behavior:contain;
  --pro-or:#e3c37b;--pro-or2:#b88b45;--pro-fs:clamp(16px,calc(.8rem + .55vw),21px);
  transition:opacity .6s ease;cursor:pointer;user-select:none;-webkit-user-select:none}
#prologue *{box-sizing:border-box}
#prologue.est-fini{opacity:0;pointer-events:none}
.pro-fond{position:absolute;inset:0;opacity:0;transition:opacity 1s ease;
  background:radial-gradient(110% 80% at 25% 90%,rgba(201,160,90,.18),transparent 55%),
             radial-gradient(90% 75% at 50% 38%,#10402e 0%,#072217 48%,#020a06 100%)}
#prologue.est-ouvert .pro-fond{opacity:1}
.pro-luciole{position:absolute;left:var(--x);top:var(--y);width:var(--t);height:var(--t);border-radius:50%;opacity:0;
  background:radial-gradient(circle,#fff6d1 0%,#f0c96a 45%,rgba(240,201,106,0) 72%);
  animation:pro-flotte var(--d) ease-in-out var(--r) infinite alternate,pro-scintille calc(var(--d) * .55) ease-in-out var(--r) infinite alternate}
@keyframes pro-flotte{from{transform:translate(0,0)}to{transform:translate(var(--dx),var(--dy))}}
@keyframes pro-scintille{0%{opacity:.05}60%{opacity:.85}100%{opacity:.25}}

.pro-passer{position:absolute;z-index:5;top:max(12px,env(safe-area-inset-top));right:max(12px,env(safe-area-inset-right));
  font:600 14px/1 "Alegreya Sans","Segoe UI",Arial,sans-serif;letter-spacing:.04em;color:#e9dcb8;
  background:rgba(3,16,11,.55);border:1px solid rgba(227,195,123,.45);border-radius:999px;padding:8px 14px;cursor:pointer;
  opacity:0;transition:opacity .6s ease .8s,border-color .2s}
#prologue.est-ouvert .pro-passer{opacity:1}
.pro-passer:hover{border-color:var(--pro-or)}

.pro-scene{position:absolute;inset:0;display:grid;margin-inline:auto;max-width:1400px;
  padding:max(56px,calc(env(safe-area-inset-top) + 48px)) max(12px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
.pro-zone{position:relative;min-height:0;display:flex;align-items:flex-end;justify-content:center}
.pro-perso{position:relative;aspect-ratio:2/3;opacity:0}
.pro-perso img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block;
  filter:drop-shadow(0 18px 26px rgba(0,0,0,.55));transform-origin:50% 90%}
.pro-halo{position:absolute;left:50%;top:48%;width:120%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%) scale(0);opacity:0;pointer-events:none;
  background:radial-gradient(circle,rgba(255,236,170,.9) 0%,rgba(227,195,123,.45) 28%,rgba(227,195,123,0) 66%)}
.pro-etoile{position:absolute;left:50%;top:48%;width:10px;height:10px;opacity:0;pointer-events:none;
  background:radial-gradient(circle,#fffbe8 0%,#f3cf73 40%,rgba(243,207,115,0) 70%);border-radius:50%}
.pro-eclat{position:absolute;left:21.3%;top:5.6%;width:9%;aspect-ratio:1;transform:translate(-50%,-50%);pointer-events:none;opacity:0;
  background:radial-gradient(circle,rgba(255,248,214,.95) 0%,rgba(255,220,130,.5) 30%,rgba(255,220,130,0) 70%)}
#prologue.merlin-la .pro-perso{opacity:1;animation:pro-apparition 1s cubic-bezier(.2,1.25,.35,1) both}
#prologue.merlin-la .pro-halo{animation:pro-halo 1.1s ease-out both}
#prologue.merlin-la .pro-etoile{animation:pro-etoile 1.05s ease-out var(--r) both}
#prologue.merlin-la .pro-eclat{animation:pro-eclat 2.6s ease-in-out 1s infinite}
#prologue.merlin-flotte .pro-perso{animation:pro-respire 3.6s ease-in-out infinite}
#prologue.parle .pro-perso img{animation:pro-parle .42s ease-in-out infinite alternate}
#prologue .pro-perso.saute img{animation:pro-saute .42s cubic-bezier(.3,1.6,.5,1)}
@keyframes pro-apparition{0%{opacity:0;transform:translateY(8%) scale(.55)}60%{opacity:1}100%{opacity:1;transform:none}}
@keyframes pro-halo{0%{opacity:0;transform:translate(-50%,-50%) scale(.1)}35%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.25)}}
@keyframes pro-etoile{0%{opacity:0;transform:translate(-50%,-50%)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--ex)),calc(-50% + var(--ey))) scale(.4)}}
@keyframes pro-eclat{0%,100%{opacity:.15;transform:translate(-50%,-50%) scale(.7)}50%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}}
@keyframes pro-respire{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.4%)}}
@keyframes pro-parle{from{transform:rotate(-.9deg)}to{transform:rotate(.9deg) translateY(-.4%)}}
@keyframes pro-saute{0%{transform:none}45%{transform:translateY(-3.5%) scale(1.02)}100%{transform:none}}
#prologue.sortie .pro-perso{animation:pro-envol .7s cubic-bezier(.5,-0.3,.6,1) forwards}
@keyframes pro-envol{0%{opacity:1;transform:none}30%{transform:translateY(2%) scale(.98)}100%{opacity:0;transform:translateY(-14%) scale(1.06)}}

.pro-boite{position:relative;z-index:2;width:100%;opacity:0;transform:translateY(22px);
  transition:opacity .45s ease,transform .45s cubic-bezier(.2,1,.3,1);
  background:linear-gradient(145deg,rgba(5,29,20,.96),rgba(12,54,39,.95));
  border:1px solid rgba(227,195,123,.92);outline:1px solid rgba(184,139,69,.55);outline-offset:4px;border-radius:16px;
  box-shadow:0 18px 48px rgba(0,0,0,.55),inset 0 0 0 1px rgba(255,244,208,.12);
  padding:calc(var(--pro-fs) * 1.35) calc(var(--pro-fs) * 1.4) calc(var(--pro-fs) * .75)}
#prologue.boite-la .pro-boite{opacity:1;transform:none}
#prologue.sortie .pro-boite{opacity:0;transform:translateY(16px)}
.pro-boite::before{content:"";position:absolute;width:18px;height:18px;background:#082a1e;
  border-left:1px solid rgba(227,195,123,.92);border-top:1px solid rgba(227,195,123,.92)}
.pro-nom{position:absolute;top:0;left:calc(var(--pro-fs) * 1.1);transform:translateY(-55%);display:flex;align-items:baseline;gap:.5em;
  padding:.35em .9em;border-radius:999px;background:#0a3324;border:1px solid rgba(227,195,123,.92);white-space:nowrap;
  box-shadow:0 4px 12px rgba(0,0,0,.4)}
.pro-nom b{font:700 calc(var(--pro-fs) * .82)/1 "Cinzel Decorative","Cinzel",Georgia,serif;color:var(--pro-or);letter-spacing:.04em}
.pro-nom span{font:600 calc(var(--pro-fs) * .66)/1 "Alegreya Sans","Segoe UI",Arial,sans-serif;color:#cdbf98;text-transform:uppercase;letter-spacing:.12em}
.pro-pages{display:grid}
.pro-page{grid-area:1/1;margin:0;font-size:var(--pro-fs);line-height:1.5;font-weight:500;color:#f3ead2;text-wrap:pretty}
.pro-page strong{color:#f1d28c;font-weight:700}
.pro-lien{color:#f1d28c;font-weight:700;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:.18em;
  pointer-events:none;cursor:pointer;border-radius:4px}
.pro-page.est-active.est-finie .pro-lien{pointer-events:auto}
.pro-lien:hover{color:#ffe3a3}
#prologue .pro-lien:focus-visible{outline:2px solid #ffe3a3;outline-offset:2px}
.pro-c{visibility:hidden}
.pro-page.est-active .pro-c.v{visibility:visible}
.pro-bas{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:calc(var(--pro-fs) * .7)}
.pro-points{display:flex;gap:6px;flex-wrap:nowrap;flex-shrink:1;min-width:0}
.pro-points i{width:7px;height:7px;border-radius:50%;background:rgba(227,195,123,.25);transition:background .3s,transform .3s}
.pro-points i.vu{background:rgba(227,195,123,.6)}
.pro-points i.ici{background:var(--pro-or);transform:scale(1.35)}
.pro-actions{display:flex;align-items:center;gap:8px}
.pro-btn{font:600 calc(var(--pro-fs) * .82)/1 "Alegreya Sans","Segoe UI",Arial,sans-serif;color:#f3ead2;cursor:pointer;
  background:#123b2b;border:1px solid rgba(227,195,123,.6);border-radius:999px;padding:.6em 1.1em;min-height:40px;
  display:inline-flex;align-items:center;gap:.45em;white-space:nowrap;transition:border-color .2s,background .2s,opacity .2s}
.pro-btn:hover{border-color:var(--pro-or)}
#prologue [hidden]{display:none!important}
.pro-btn[disabled]{opacity:.35;cursor:default}
.pro-prec{padding:.6em .85em}
.pro-fleche{display:inline-block;color:var(--pro-or)}
#prologue.attend .pro-fleche{animation:pro-invite .9s ease-in-out infinite}
@keyframes pro-invite{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
.pro-go{background:linear-gradient(180deg,#e3c37b,#b88b45);color:#1b140a;border-color:#e3c37b;font-weight:800}
.pro-go:hover{background:linear-gradient(180deg,#efd295,#c69a52)}
#prologue.attend .pro-go{animation:pro-pulse 1.6s ease-in-out infinite}
@keyframes pro-pulse{0%,100%{box-shadow:0 0 0 0 rgba(227,195,123,.55)}50%{box-shadow:0 0 0 8px rgba(227,195,123,0)}}
#prologue button:focus-visible{outline:2px solid #ffe3a3;outline-offset:3px}
.pro-sr{position:absolute;width:1px;height:1px;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}

/* Paysage : PC, tablette paysage, mobile tenu en paysage — Merlin à gauche, bulle à droite */
@media (orientation:landscape){
  .pro-scene{grid-template-columns:auto minmax(0,1fr);align-items:end;column-gap:clamp(8px,2.2vw,36px)}
  .pro-zone{height:100%}
  .pro-perso{height:min(86dvh,880px)}
  .pro-boite{align-self:end;max-width:860px;margin-bottom:clamp(10px,7dvh,90px);margin-right:clamp(0px,1.6vw,24px)}
  .pro-boite::before{left:-10px;bottom:28%;transform:rotate(-45deg)}
}
/* Portrait : mobile, tablette portrait — Merlin au-dessus, bulle en bas */
@media (orientation:portrait){
  .pro-scene{grid-template-rows:minmax(0,1fr) auto;grid-template-columns:minmax(0,1fr);justify-items:center}
  .pro-zone{height:100%;width:100%}
  .pro-perso{height:min(70dvh,100%,calc((100vw - 24px) * 1.5))}
  .pro-boite{max-width:660px;margin-top:-4dvh}
  .pro-boite::before{right:22%;top:-10px;transform:rotate(45deg)}
}
/* Petits écrans en largeur : boutons sur une ligne */
@media (max-width:420px){
  .pro-bas{gap:8px}
  .pro-points{gap:4px}
  .pro-points i{width:6px;height:6px}
  .pro-actions{gap:6px}
  .pro-go{padding:.6em .85em}
}
/* Petites hauteurs (mobile en paysage) */
@media (orientation:landscape) and (max-height:480px){
  #prologue{--pro-fs:15px}
  .pro-scene{padding-top:max(10px,env(safe-area-inset-top))}
  .pro-perso{height:94dvh}
  .pro-boite{margin-bottom:8px}
  .pro-passer{padding:6px 10px;font-size:13px}
}
/* V3.19.0 — « Réduire les animations » : version douce (fondus, scintillement, machine à écrire),
   sans zoom, saut ni déplacement. Sélecteurs #prologue : ils priment sur la règle générale de style.css. */
@media (prefers-reduced-motion:reduce){
  #prologue,#prologue .pro-fond,#prologue .pro-boite,#prologue .pro-passer{transition:opacity .5s ease!important}
  #prologue .pro-boite,#prologue .pro-perso img{transform:none!important}
  #prologue.merlin-la .pro-perso{animation:pro-fondu .9s ease both!important}
  #prologue.merlin-flotte .pro-perso{animation:none!important;opacity:1}
  #prologue.parle .pro-perso img,#prologue .pro-perso.saute img{animation:none!important}
  #prologue.sortie .pro-perso{animation:pro-fondu-sortie .5s ease forwards!important}
  #prologue .pro-luciole{animation:pro-scintille 3.2s ease-in-out var(--r) infinite alternate!important}
  #prologue.merlin-la .pro-eclat{animation:pro-eclat-doux 2.6s ease-in-out 1s infinite!important}
  #prologue.attend .pro-fleche,#prologue.attend .pro-go{animation:none!important}
  #prologue .pro-halo,#prologue .pro-etoile{display:none}
}
@keyframes pro-fondu{from{opacity:0}to{opacity:1}}
@keyframes pro-fondu-sortie{from{opacity:1}to{opacity:0}}
@keyframes pro-eclat-doux{0%,100%{opacity:.15}50%{opacity:.9}}`;
  function injecterStyles() {
    if (document.getElementById('prologue-styles')) return;
    const st = document.createElement('style');
    st.id = 'prologue-styles';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ---------- État ---------- */
  let ouvert = false, el = null, pages = [], index = 0, minuteur = 0, frappe = null, onFin = null;
  const inertes = [];
  let overflowAvant = '';

  function doitJouer() {
    const p = params.get('prologue');
    if (p === '0' || params.has('reglage')) return false;
    try { if (sessionStorage.getItem('utmb_prologue_force') === '1') return true; } catch (e) {}   // V3.18.0 — changement de langue à la 1re ouverture
    if (p === '1') return true;
    if (CFG.actif === false) return false;
    return CFG.frequence === 'toujours' || !lireVu();
  }

  /* Texte → caractères individuels (la place est réservée dès le départ : aucun saut de mise en page) */
  function construirePage(brut) {
    const txt = jetons(brut), p = document.createElement('p');
    p.className = 'pro-page';
    p.setAttribute('aria-hidden', 'true');
    const chars = [], liens = [];
    const ecrire = (cible, texte) => texte.split('\n').forEach((ligne, i) => {
      if (i) { cible.appendChild(document.createElement('br')); chars.push({ br: true }); }
      for (const ch of ligne) {
        const s = document.createElement('span');
        s.className = 'pro-c'; s.textContent = ch;
        cible.appendChild(s); chars.push({ s, ch });
      }
    });
    txt.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]*\))/).forEach(seg => {
      if (!seg) return;
      if (/^\*\*[^*]+\*\*$/.test(seg)) { ecrire(p.appendChild(document.createElement('strong')), seg.slice(2, -2)); return; }
      const m = seg.match(/^\[([^\]]+)\]\(([^)\s]*)\)$/);
      if (m) {
        const url = urlSure(m[2]);
        if (!url) { ecrire(p, m[1]); return; }
        const a = p.appendChild(document.createElement('a'));
        a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.className = 'pro-lien';
        a.tabIndex = -1;                                     // activé seulement quand la bulle est affichée en entier
        ecrire(a, m[1]); liens.push(a);
        return;
      }
      ecrire(p, seg);
    });
    return { p, chars, liens, simple: texteSimple(txt), fini: false };
  }

  function construire() {
    const U = ui();
    el = document.createElement('div');
    el.id = 'prologue';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', U.aria);
    el.lang = lang();
    const lucioles = Array.from({ length: 16 }, (_, i) => {
      const r = (n) => ((Math.sin((i + 1) * n) + 1) / 2);            // pseudo-aléatoire stable
      return `<i class="pro-luciole" style="--x:${(r(12.9) * 96 + 2).toFixed(1)}%;--y:${(r(78.2) * 90 + 4).toFixed(1)}%;` +
        `--t:${(4 + r(3.7) * 5).toFixed(1)}px;--d:${(5 + r(9.1) * 6).toFixed(1)}s;--r:${(-r(5.3) * 6).toFixed(1)}s;` +
        `--dx:${((r(2.3) - .5) * 70).toFixed(0)}px;--dy:${((r(7.7) - .5) * 70).toFixed(0)}px"></i>`;
    }).join('');
    const etoiles = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2, d = 38 + (i % 3) * 10;
      return `<i class="pro-etoile" style="--ex:${(Math.cos(a) * d).toFixed(0)}cqh;--ey:${(Math.sin(a) * d * .8).toFixed(0)}cqh;--r:${(i % 4) * 40}ms"></i>`;
    }).join('');
    el.innerHTML = `
      <div class="pro-fond" aria-hidden="true">${lucioles}</div>
      <button type="button" class="pro-passer">${U.passer} <span aria-hidden="true">»</span></button>
      <div class="pro-scene">
        <div class="pro-zone" aria-hidden="true">
          <div class="pro-perso" style="container-type:size">
            <span class="pro-halo"></span>${etoiles}
            <img src="${CFG.image}" alt="" decoding="async" draggable="false">
            <span class="pro-eclat"></span>
          </div>
        </div>
        <div class="pro-boite">
          <div class="pro-nom"><b>${U.nom}</b><span>${U.titre}</span></div>
          <div class="pro-pages"></div>
          <p class="pro-sr" aria-live="polite"></p>
          <div class="pro-bas">
            <div class="pro-points" aria-hidden="true"></div>
            <div class="pro-actions">
              <button type="button" class="pro-btn pro-prec" aria-label="${U.precedent}">◂</button>
              <button type="button" class="pro-btn pro-suiv">${U.suivant} <span class="pro-fleche" aria-hidden="true">▸</span></button>
              <button type="button" class="pro-btn pro-go" hidden>${U.go} <span aria-hidden="true">➜</span></button>
            </div>
          </div>
        </div>
      </div>`;
    const conteneur = el.querySelector('.pro-pages'), points = el.querySelector('.pro-points');
    pages = pagesBrutes().map(construirePage);
    pages.forEach(pg => { conteneur.appendChild(pg.p); points.appendChild(document.createElement('i')); });
    const img = el.querySelector('.pro-perso img');
    img.addEventListener('error', () => { el.querySelector('.pro-zone').style.visibility = 'hidden'; });

    el.querySelector('.pro-passer').addEventListener('click', ev => { ev.stopPropagation(); terminer(); });
    el.querySelector('.pro-prec').addEventListener('click', ev => { ev.stopPropagation(); reculer(); });
    el.querySelector('.pro-suiv').addEventListener('click', ev => { ev.stopPropagation(); avancer(); });
    el.querySelector('.pro-go').addEventListener('click', ev => { ev.stopPropagation(); terminer(); });
    el.addEventListener('click', ev => { if (!ev.target.closest('button,a')) avancer(); });
    el.addEventListener('touchmove', ev => ev.preventDefault(), { passive: false });
  }

  /* ---------- Machine à écrire ---------- */
  function arreterFrappe() { clearTimeout(minuteur); frappe = null; el && el.classList.remove('parle'); }
  function pauseApres(ch) {
    const base = Math.max(8, Number(CFG.vitesse) || 24);
    if ('.!?…'.includes(ch)) return base * 11;
    if (',;:'.includes(ch)) return base * 5;
    return base;
  }
  function taper(pg) {
    arreterFrappe();
    if (pg.fini) { completer(pg); return; }          // V3.19.0 : machine à écrire conservée en mode « animations réduites »
    let i = pg.chars.findIndex(c => c.s && !c.s.classList.contains('v'));
    if (i < 0) { completer(pg); return; }
    el.classList.add('parle'); el.classList.remove('attend');
    frappe = pg;
    const pas = () => {
      while (i < pg.chars.length && !pg.chars[i].s) i++;               // <br>
      if (i >= pg.chars.length) { completer(pg); return; }
      const c = pg.chars[i++];
      c.s.classList.add('v');
      minuteur = setTimeout(pas, pauseApres(c.ch));
    };
    pas();
  }
  function completer(pg) {
    clearTimeout(minuteur); frappe = null;
    pg.chars.forEach(c => c.s && c.s.classList.add('v'));
    pg.fini = true;
    pg.p.classList.add('est-finie');
    const active = pages[index] === pg;
    pg.liens.forEach(a => { a.tabIndex = active ? 0 : -1; });
    if (pg.liens.length && active) pg.p.removeAttribute('aria-hidden');   // lien accessible au lecteur d'écran
    el.classList.remove('parle'); el.classList.add('attend');
  }

  function afficher(i, sauter) {
    index = Math.max(0, Math.min(pages.length - 1, i));
    const dernier = index === pages.length - 1;
    pages.forEach((pg, k) => {
      pg.p.classList.toggle('est-active', k === index);
      if (k !== index || !pg.fini || !pg.liens.length) pg.p.setAttribute('aria-hidden', 'true');
      pg.liens.forEach(a => { a.tabIndex = k === index && pg.fini ? 0 : -1; });
    });
    el.querySelectorAll('.pro-points i').forEach((d, k) => {
      d.classList.toggle('ici', k === index); d.classList.toggle('vu', k < index || pages[k].fini);
    });
    el.querySelector('.pro-prec').disabled = index === 0;
    const suiv = el.querySelector('.pro-suiv'), go = el.querySelector('.pro-go');
    const focusSuiv = document.activeElement === suiv || document.activeElement === go;
    suiv.hidden = dernier; go.hidden = !dernier;
    if (focusSuiv) (dernier ? go : suiv).focus({ preventScroll: true });
    el.querySelector('.pro-sr').textContent = pages[index].simple;
    if (sauter && !reduit.matches) {
      const perso = el.querySelector('.pro-perso');
      perso.classList.remove('saute'); void perso.offsetWidth; perso.classList.add('saute');
    }
    taper(pages[index]);
  }
  function avancer() {
    if (!ouvert || !el.classList.contains('boite-la')) return;
    if (frappe) { completer(frappe); return; }
    if (index < pages.length - 1) afficher(index + 1, true);
  }
  function reculer() {
    if (!ouvert || index === 0) return;
    if (frappe) completer(frappe);
    afficher(index - 1, true);
  }

  function clavier(ev) {
    if (!ouvert) return;
    const surBouton = ev.target && ev.target.closest && ev.target.closest('#prologue button, #prologue a');
    if (ev.key === 'Escape') { ev.preventDefault(); terminer(); return; }
    if (ev.key === 'Tab') {                                               // focus maintenu dans le prologue
      const f = [...el.querySelectorAll('button:not([hidden]):not([disabled]), .pro-page.est-active a[tabindex="0"]')];
      if (!f.length) return;
      const pos = f.indexOf(document.activeElement);
      if (ev.shiftKey && pos <= 0) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && pos === f.length - 1) { ev.preventDefault(); f[0].focus(); }
      return;
    }
    if (surBouton && (ev.key === 'Enter' || ev.key === ' ')) return;     // clic natif du bouton
    if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'ArrowRight') { ev.preventDefault(); avancer(); }
    else if (ev.key === 'ArrowLeft') { ev.preventDefault(); reculer(); }
  }

  /* ---------- Ouverture / fermeture ---------- */
  function figerPage(oui) {
    if (oui) {
      [...document.body.children].forEach(n => {
        if (n === el || n.id === 'reglageHote' || n.tagName === 'SCRIPT' || n.hasAttribute('inert')) return;
        n.setAttribute('inert', ''); inertes.push(n);
      });
      overflowAvant = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
    } else {
      inertes.splice(0).forEach(n => n.removeAttribute('inert'));
      document.documentElement.style.overflow = overflowAvant;
    }
  }

  function jouer(opts) {
    if (ouvert) return;
    opts = opts || {};
    try { sessionStorage.removeItem('utmb_prologue_force'); } catch (e) {}
    onFin = typeof opts.onFin === 'function' ? opts.onFin : allerAuProgramme;
    injecterStyles();
    construire();
    ouvert = true;
    document.body.appendChild(el);
    document.body.classList.add('prologue-ouvert');
    figerPage(true);
    document.addEventListener('keydown', clavier, true);
    if (window.UTMB_COACH && typeof window.UTMB_COACH.masquer === 'function') { try { window.UTMB_COACH.masquer(); } catch (e) {} }

    const lancer = () => {
      el.classList.add('boite-la');
      el.querySelector('.pro-suiv').focus({ preventScroll: true });
      afficher(0, false);
    };
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('est-ouvert')));
    setTimeout(() => ouvert && el.classList.add('merlin-la'), 450);
    setTimeout(() => ouvert && el.classList.add('merlin-flotte'), 1500);
    setTimeout(() => ouvert && lancer(), 1250);
  }

  function terminer() {
    if (!ouvert || el.classList.contains('sortie')) return;
    arreterFrappe();
    ecrireVu();
    el.classList.remove('merlin-flotte', 'attend');
    el.classList.add('sortie');
    const fin = el, rapide = false;
    setTimeout(() => {
      figerPage(false);                     // la page redevient active avant le défilement
      try { onFin && onFin(); } catch (e) {}
      fin.classList.add('est-fini');
      setTimeout(() => {
        fin.remove();
        ouvert = false; el = null; pages = [];
        document.removeEventListener('keydown', clavier, true);
        document.body.classList.remove('prologue-ouvert');
        const titre = document.getElementById('programmeTitle');
        if (titre) { titre.setAttribute('tabindex', '-1'); titre.focus({ preventScroll: true }); }
        window.dispatchEvent(new CustomEvent('broceliande:prologue-fin'));
      }, rapide ? 0 : 620);
    }, rapide ? 0 : 520);
  }

  function allerAuProgramme() {
    const cible = document.getElementById('programme');
    if (cible) cible.scrollIntoView({ block: 'start', behavior: 'auto' });
  }

  /* ---------- Bouton « Revoir le prologue » (pied de page) ---------- */
  function boutonRevoir() {
    if (CFG.actif === false) return;
    const pied = document.getElementById('footer');
    if (!pied || document.getElementById('prologueRevoir')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'prologueRevoir'; b.className = 'coach-toggle prologue-revoir';
    b.textContent = ui().revoir;
    b.addEventListener('click', () => jouer());
    pied.appendChild(b);
  }

  /* ---------- Préchargement discret de Merlin (uniquement si le prologue va être joué) ---------- */
  function precharger() {
    if (!doitJouer()) return;
    const go = () => { const im = new Image(); im.decoding = 'async'; im.src = CFG.image; };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 3000 }); else setTimeout(go, 1200);
  }

  window.BroceliandePrologue = Object.freeze({ doitJouer, jouer, enCours: () => ouvert });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => { boutonRevoir(); precharger(); });
  else { boutonRevoir(); precharger(); }
})();
~~~~

### `cover.js`

~~~~javascript
/* BROCÉLIANDE V3.19.0 — couverture : ouverture cinématique + géométrie ancrée sur l'image.
   V3.16.0 : ouverture = zoom prononcé vers le sigle BROCÉLIANDE + montée de brume, puis noir
   (réglages : config.js > coverTransition).
   V3.15.0 : à l'ouverture par la couverture, le prologue de Merlin (prologue.js) s'intercale avant le Programme.
   - Deux profils, un par visuel : « paysage » (PC, tablette paysage, mobile paysage)
     et « portrait » (mobile, tablette portrait). Choix par orientation de l'écran,
     exactement comme la balise <source media="(orientation: portrait)"> de index.html.
   - Inscription et chrono sont positionnés et dimensionnés en % de l'IMAGE :
     ils restent collés au visuel quel que soit l'écran.
   - Mode réglage visuel : ajouter ?reglage=1 à l'adresse (charge reglage.js). */
(() => {
  'use strict';
  const cover = document.getElementById('bookCover');
  const trigger = document.getElementById('bookCoverOpen');
  if (!cover || !trigger) {
    document.body.classList.remove('book-closed');
    return;
  }

  /* V3.18.0 — changement de langue hors 1re ouverture : la couverture est sautée, on reste sur la page en cours. */
  try {
    if (sessionStorage.getItem('utmb_skip_cover') === '1') {
      sessionStorage.removeItem('utmb_skip_cover');
      cover.hidden = true;
      document.body.classList.remove('book-closed');
    }
  } catch (e) {}

  /* ---------- Géométrie ancrée ---------- */
  const C = window.UTMB_CONFIG || {};
  const PORTRAIT_QUERY = '(orientation: portrait)';      // doit rester identique à index.html
  const portraitMq = matchMedia(PORTRAIT_QUERY);
  const DEFAUTS = {
    paysage:  { imageRatio:1.5,    frameZoom:1.01, frameX:50, frameY:50, titleX:53.6, titleY:68.5, titleSize:1.88, titleWidth:72, countdownX:53,   countdownY:86.7, countdownWidth:27 },
    portrait: { imageRatio:0.7467, frameZoom:1.01, frameX:50, frameY:50, titleX:56.3, titleY:62.4, titleSize:2.05, titleWidth:55, countdownX:55.2, countdownY:79.3, countdownWidth:49.5 }
  };
  /* Bornes de sécurité : aucune valeur, même saisie à la main, ne peut casser l'affichage. */
  const BORNES = {
    imageRatio:[.5,2.5], frameZoom:[1.01,1.35], frameX:[45,55], frameY:[45,55],
    titleX:[0,100], titleY:[0,100], titleSize:[.5,8], titleWidth:[20,98],
    countdownX:[0,100], countdownY:[0,100], countdownWidth:[10,95]
  };
  let surcharge = null;                                   // utilisé uniquement par le mode réglage

  const profil = () => (portraitMq.matches ? 'portrait' : 'paysage');
  function valeurs(nom) {
    nom = nom || profil();
    const brut = Object.assign({}, DEFAUTS[nom], ((C.coverAnchors || {})[nom] || {}), (surcharge && surcharge(nom)) || {});
    const out = {};
    Object.keys(BORNES).forEach(k => {
      const n = Number(brut[k]), [min, max] = BORNES[k];
      out[k] = Math.min(max, Math.max(min, Number.isFinite(n) ? n : DEFAUTS[nom][k]));
    });
    return out;
  }
  function appliquer() {
    const nom = profil(), v = valeurs(nom);
    /* Le décalage du cadre reste limité à la marge réellement recadrée :
       aucun bord du visuel ne peut entrer dans l'écran. */
    const vw = Math.max(1, innerWidth), vh = Math.max(1, innerHeight);
    const frameW = Math.max(vw, vh * v.imageRatio) * v.frameZoom;
    const frameH = Math.max(vh, vw / v.imageRatio) * v.frameZoom;
    const safeX = Math.max(0, (frameW - vw) / 2 - 1), safeY = Math.max(0, (frameH - vh) / 2 - 1);
    const shiftX = ((v.frameX - 50) / 5) * safeX, shiftY = ((v.frameY - 50) / 5) * safeY;
    const s = cover.style;
    cover.dataset.coverProfile = nom;
    s.setProperty('--cover-art-ratio', v.imageRatio);
    s.setProperty('--cover-frame-zoom', v.frameZoom);
    s.setProperty('--cover-frame-x', `calc(50% + ${shiftX.toFixed(2)}px)`);
    s.setProperty('--cover-frame-y', `calc(50% + ${shiftY.toFixed(2)}px)`);
    s.setProperty('--cover-title-x', v.titleX + '%');
    s.setProperty('--cover-title-y', v.titleY + '%');
    s.setProperty('--cover-title-size', v.titleSize + 'cqw');
    s.setProperty('--cover-title-width', v.titleWidth + 'cqw');
    s.setProperty('--cover-countdown-x', v.countdownX + '%');
    s.setProperty('--cover-countdown-y', v.countdownY + '%');
    s.setProperty('--cover-countdown-width', v.countdownWidth + 'cqw');
    window.dispatchEvent(new CustomEvent('broceliande:cover-geometry', { detail: { profil: nom, valeurs: v } }));
  }
  let raf = 0;
  const planifier = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; appliquer(); }); };
  addEventListener('resize', planifier, { passive: true });
  if (portraitMq.addEventListener) portraitMq.addEventListener('change', planifier);
  else if (portraitMq.addListener) portraitMq.addListener(planifier);
  appliquer();                                            // immédiat : pas de saut au chargement

  const geometrie = Object.freeze({
    profil, valeurs, appliquer, DEFAUTS, BORNES, PORTRAIT_QUERY,
    definirSurcharge(fn) { surcharge = typeof fn === 'function' ? fn : null; appliquer(); }
  });

  /* ---------- Ouverture ---------- */
  let opening = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const reglage = new URLSearchParams(location.search).has('reglage');

  function allerA(target, instant) {
    if (target) {
      const destination = document.querySelector(target);
      if (destination) destination.scrollIntoView({ block: 'start', behavior: instant || reduced.matches ? 'auto' : 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function finish(target, viaCouverture) {
    /* Prologue de Merlin : uniquement à l'ouverture par la couverture (pas via les liens de la bannière).
       Il est affiché AVANT de masquer la couverture : le noir de fin d'animation s'enchaîne sans flash. */
    const P = window.BroceliandePrologue;
    const prologue = !!(viaCouverture && P && P.doitJouer());
    if (prologue) P.jouer({ onFin: () => allerA(target, true) });
    cover.hidden = true;
    document.body.classList.remove('book-closed', 'book-opening');
    opening = false;
    if (!prologue) allerA(target, false);
    window.dispatchEvent(new CustomEvent('broceliande:cover-opened'));
  }

  /* ---------- V3.16.0 — transition : zoom vers le sigle + brume, puis noir ----------
     Le centre du zoom est le sigle BROCÉLIANDE, exprimé en % de l'IMAGE (un point par visuel),
     converti en coordonnées écran au moment du clic : juste sur tous les formats. */
  const TR = Object.assign({ duree: 1.6, zoom: 4,
    paysage: { x: 52, y: 41 }, portrait: { x: 52, y: 49.5 } }, C.coverTransition || {});
  function preparerTransition() {
    const art = cover.querySelector('.book-cover-art'), vis = cover.querySelector('.book-cover-visual');
    const duree = Math.min(4, Math.max(.6, Number(TR.duree) || 1.6));
    const zoom = Math.min(8, Math.max(1.5, Number(TR.zoom) || 4));
    if (art && vis) {
      const s = Object.assign({ x: 50, y: 50 }, TR[profil()] || {});
      const a = art.getBoundingClientRect(), v = vis.getBoundingClientRect();
      const ox = v.left - a.left + v.width * (Number(s.x) || 50) / 100;
      const oy = v.top - a.top + v.height * (Number(s.y) || 50) / 100;
      cover.style.setProperty('--zoom-ox', ox.toFixed(1) + 'px');
      cover.style.setProperty('--zoom-oy', oy.toFixed(1) + 'px');
    }
    cover.style.setProperty('--zoom-fin', zoom);
    cover.style.setProperty('--zoom-duree', (reduced.matches ? Math.min(duree, 1.3) : duree) + 's');
    if (!cover.querySelector('.cover-brume')) {
      const b = document.createElement('div');
      b.className = 'cover-brume'; b.setAttribute('aria-hidden', 'true');
      b.innerHTML = '<i class="cb-1"></i><i class="cb-2"></i><i class="cb-3"></i><i class="cb-noir"></i>';
      cover.appendChild(b);
    }
    return (reduced.matches ? Math.min(duree, 1.3) : duree) * 1000;
  }

  function openCover(target, viaCouverture) {
    if (opening || cover.hidden || reglage) return;      // en mode réglage, la couverture reste affichée
    opening = true;
    const duree = preparerTransition();          // V3.19.0 : version douce aussi si « Réduire les animations »
    document.body.classList.add('book-opening');
    cover.classList.add('is-opening');
    window.setTimeout(() => finish(target || '#programme', viaCouverture === true), duree);
  }

  trigger.addEventListener('click', () => openCover('#programme', true));

  function reopenCover() {
    opening = false;
    cover.classList.remove('is-opening');
    const brume = cover.querySelector('.cover-brume'); if (brume) brume.remove();
    cover.hidden = false;
    document.body.classList.remove('book-opening');
    document.body.classList.add('book-closed');
    window.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
  }

  window.BroceliandeCover = Object.freeze({ open: target => openCover(target, false), reopen: reopenCover, geometrie });

  /* Les liens de la bannière restent utilisables même lorsque la couverture est fermée. */
  document.addEventListener('click', event => {
    if (cover.hidden || opening || reglage) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const target = link.getAttribute('href');
    if (!target || target === '#') return;
    event.preventDefault();
    openCover(target);
  }, true);

  /* Mode réglage : chargé uniquement sur demande, jamais pour les invités. */
  if (reglage) {
    const sc = document.createElement('script');
    sc.src = 'reglage.js?v=' + (C.version || Date.now());
    document.body.appendChild(sc);
  }
})();
~~~~

### `app.js`

~~~~javascript
/* BROCÉLIANDE — moteur du site V3.11.0 (socle fonctionnel préservé, couverture immersive) */
(() => {
  'use strict';
  const C = window.UTMB_CONFIG, I18N = window.UTMB_I18N, FLAGS = window.UTMB_FLAGS;
  const $ = (s, r = document) => r.querySelector(s);
  const SEEN_KEY = 'utmb_seen', DOSSARD_KEY = 'utmb_dossard', GATE_KEY = 'utmb_ok', LANG_KEY = 'utmb_lang',
        SCROLL_KEY = 'utmb_scroll', FORMS_KEY = 'utmb_forms', UNLOCK_KEY = 'utmb_unlock';
  const NOUVEAU_PERSO_H = 48;                     // durée (heures) du badge « Nouveau » après un déblocage personnel
  let DATA = null, DATA_SIG = '', RAW = null, deferredInstall = null, selectedMapStage = null;
  let chronoTarget = null, chronoTimer = null, slideTimer = null;
  /* V3.18.0 — compteur d'ouvertures du site (une par session de navigation). */
  const VISITES_KEY = 'utmb_visites', SESSION_KEY = 'utmb_session';
  try {
    if (!sessionStorage.getItem(SESSION_KEY)) {
      sessionStorage.setItem(SESSION_KEY, '1');
      localStorage.setItem(VISITES_KEY, String((+localStorage.getItem(VISITES_KEY) || 0) + 1));
    }
  } catch (e) {}
  const premiereVisite = () => { try { return (+localStorage.getItem(VISITES_KEY) || 1) <= 1; } catch (e) { return false; } };

  /* ---------- Langue ---------- */
  const LANGS = (C.langues || ['fr']).filter(l => I18N[l]);
  const LANG = (() => {
    const q = (new URLSearchParams(location.search).get('lang') || '').toLowerCase();
    if (LANGS.includes(q)) { localStorage.setItem(LANG_KEY, q); return q; }
    const s = localStorage.getItem(LANG_KEY); if (LANGS.includes(s)) return s;
    const n = (navigator.language || '').slice(0, 2).toLowerCase(); if (LANGS.includes(n)) return n;
    return LANGS[0] || 'fr';
  })();
  let CORRECTIONS = [], CORRECTIONS_SIG = '', corrObserver = null;
  const corrTextState = new WeakMap(), corrAttrState = new WeakMap();
  const CACHE_KEY = 'utmb_data_v1_' + LANG;

  /* Corrections éditables depuis le Sheet — appliquées à TOUT texte visible de la page.
     Le suivi de la valeur source évite les doubles remplacements, même si le DOM est redessiné. */
  const echapperRegExp = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function compilerCorrections(liste) {
    const alpha = 'A-Za-zÀ-ÖØ-öø-ÿ0-9';
    return (Array.isArray(liste) ? liste : [])
      .filter(c => c && String(c.source || '').trim())
      .map(c => {
        const source = String(c.source).trim(), remplacement = String(c.remplacement == null ? '' : c.remplacement);
        const debut = new RegExp('^[' + alpha + ']$').test(source.charAt(0));
        const fin = new RegExp('^[' + alpha + ']$').test(source.charAt(source.length - 1));
        return { source, remplacement, re: new RegExp((debut ? '(^|[^' + alpha + '])' : '()') + '(' + echapperRegExp(source) + ')' + (fin ? '(?=$|[^' + alpha + '])' : ''), 'gi') };
      })
      .sort((a, b) => b.source.length - a.source.length);
  }
  function corrigerTexte(valeur) {
    let out = String(valeur == null ? '' : valeur);
    CORRECTIONS.forEach(c => { out = out.replace(c.re, (_, avant) => (avant || '') + c.remplacement); });
    return out;
  }
  const t = (k, v = {}) => {
    const texte = String((I18N[LANG] && I18N[LANG][k]) ?? I18N.fr[k] ?? k).replace(/\{(\w+)\}/g, (_, x) => v[x] ?? '');
    return k === '_locale' ? texte : corrigerTexte(texte);
  };

  const CORR_ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const ignorerTexte = n => !n.parentElement || !!n.parentElement.closest('script,style,noscript,template');
  function corrigerNoeudTexte(n, force) {
    if (!n || n.nodeType !== Node.TEXT_NODE || ignorerTexte(n)) return;
    const precedent = corrTextState.get(n), courant = n.nodeValue || '';
    const source = precedent && (force || courant === precedent.rendu) ? precedent.source : courant;
    const rendu = corrigerTexte(source);
    corrTextState.set(n, { source, rendu });
    if (courant !== rendu) n.nodeValue = rendu;
  }
  function corrigerAttribut(el, nom, force) {
    if (!el || el.nodeType !== Node.ELEMENT_NODE || !el.hasAttribute(nom)) return;
    let etat = corrAttrState.get(el); if (!etat) { etat = {}; corrAttrState.set(el, etat); }
    const courant = el.getAttribute(nom) || '', precedent = etat[nom];
    const source = precedent && (force || courant === precedent.rendu) ? precedent.source : courant;
    const rendu = corrigerTexte(source); etat[nom] = { source, rendu };
    if (courant !== rendu) el.setAttribute(nom, rendu);
  }
  function appliquerCorrectionsPage(force, racine) {
    const root = racine || document;
    if (root.nodeType === Node.TEXT_NODE) corrigerNoeudTexte(root, force);
    if (root.nodeType === Node.ELEMENT_NODE) CORR_ATTRS.forEach(a => corrigerAttribut(root, a, force));
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) corrigerNoeudTexte(n, force);
    if (root.querySelectorAll) root.querySelectorAll('*').forEach(el => CORR_ATTRS.forEach(a => corrigerAttribut(el, a, force)));
  }
  function observerCorrections() {
    if (corrObserver) return;
    corrObserver = new MutationObserver(mutations => mutations.forEach(m => {
      if (m.type === 'characterData') corrigerNoeudTexte(m.target, false);
      else if (m.type === 'attributes') corrigerAttribut(m.target, m.attributeName, false);
      else m.addedNodes.forEach(n => appliquerCorrectionsPage(false, n));
    }));
    corrObserver.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: CORR_ATTRS });
  }
  function activerCorrections(liste) {
    const propres = (Array.isArray(liste) ? liste : []).map(c => ({ source: String(c.source || ''), remplacement: String(c.remplacement == null ? '' : c.remplacement) }));
    const sig = JSON.stringify(propres);
    if (sig !== CORRECTIONS_SIG) { CORRECTIONS_SIG = sig; CORRECTIONS = compilerCorrections(propres); appliquerCorrectionsPage(true); }
    observerCorrections();
  }

  /* V3.18.0 — 1re ouverture du site : retour à la couverture, et le prologue sera rejoué dans la nouvelle langue.
     Ouvertures suivantes : la langue change sur la page en cours (couverture sautée, position conservée). */
  function switchLang(l) {
    if (!LANGS.includes(l) || l === LANG) return;
    localStorage.setItem(LANG_KEY, l);
    const couvertureOuverte = !!document.getElementById('bookCover')?.hidden;
    try {
      sessionStorage.removeItem(SCROLL_KEY);
      if (premiereVisite()) sessionStorage.setItem('utmb_prologue_force', '1');
      else if (couvertureOuverte) { sessionStorage.setItem(SCROLL_KEY, String(scrollY)); sessionStorage.setItem('utmb_skip_cover', '1'); }
    } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.delete('lang');
    history.replaceState(null, '', u.toString());
    location.reload();
  }
  function applyStaticI18n() {
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
    document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.setAttribute('alt', t(el.dataset.i18nAlt)); });
    document.querySelectorAll('[data-lang-switch]').forEach(box => {
      box.innerHTML = LANGS.map(l => `<button type="button" data-lang="${l}" aria-pressed="${l === LANG}" title="${I18N[l]._nom}" aria-label="${I18N[l]._nom}">${FLAGS[l] || l.toUpperCase()}</button>`).join('');
      box.addEventListener('click', ev => {
        const b = ev.target.closest('button[data-lang]'); if (!b) return;
        ev.preventDefault(); switchLang(b.dataset.lang);
      });
    });
  }

  /* ---------- Utilitaires ---------- */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const md = s => esc(s).split(/\n{2,}/).map(p => '<p>' + p
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\n/g, '<br>') + '</p>').join('');
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isNaN(n) ? null : n; };
  const statut = e => { const s = norm(e.statut); return s.startsWith('nouv') ? 'nouveau' : s.startsWith('ouv') ? 'ouvert' : 'verrouille'; };
  const isOpen = e => statut(e) !== 'verrouille';
  const photos = key => (DATA.photos && DATA.photos[key]) || [];
  const toast = (msg, ms = 4000) => { const el = $('#toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(el._h); el._h = setTimeout(() => el.classList.remove('show'), ms); };
  /* Miniatures Drive : on demande une taille adaptée à l'écran (beaucoup plus léger sur téléphone) */
  const sized = (u, w) => String(u).replace(/sz=w\d+/, 'sz=w' + Math.round(w));
  const ecranW = () => Math.min(2000, Math.round((window.innerWidth || 1000) * Math.min(2, window.devicePixelRatio || 1)));
  const imgTag = (src, alt = '') => `<img src="${esc(sized(src, 700))}" alt="${esc(alt)}" loading="lazy" decoding="async" data-zoom data-full="${esc(src)}">`;
  const fmtNum = n => Number(n).toLocaleString(t('_locale'));
  /* V3.18.0 — distance et dénivelé positif (colonne « altitude » du Sheet) ; vides = non affichés. */
  const kmTxt = e => e && e.km !== '' && e.km != null ? 'km ' + e.km : '';
  const dplusTxt = e => { const n = num(e && e.altitude); return n === null || n <= 0 ? '' : fmtNum(Math.round(n)) + 'm D+'; };

  /* Dates : « 2027-07-24 », « 2027-07-24T15:00 », « 24/07/2027 », « 24/07/2027 15:00 » → heure locale */
  function parseDate(v) {
    if (!v) return null;
    const s = String(v).trim();
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ T](\d{1,2})[:h](\d{2}))?$/);
    if (m) return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0));
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
    if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
    const d = new Date(s); return isNaN(d) ? null : d;
  }

  /* ---------- Mémoire de l'appareil : formulaires envoyés ---------- */
  const lireJSON = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
  const formsFaits = () => lireJSON(FORMS_KEY, {});
  const nouveauJeton = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 12));
  function marquerForm(form, jeton, reponses) {
    const f = formsFaits(); f[form] = { j: jeton, r: reponses || {} }; localStorage.setItem(FORMS_KEY, JSON.stringify(f));
  }
  /* Règle de déblocage (colonne « debloquer_si » de l'onglet Etapes) :
     « presence » = dès que le formulaire Présence est envoyé ; « presence=Oui » = selon une réponse */
  function regleOk(regle) {
    const r = String(regle || '').trim(); if (!r) return true;
    const f = formsFaits(), m = r.match(/^([\w-]+)\s*(!=|=)\s*(.*)$/);
    if (!m) return !!f[norm(r)];
    const vals = m[3].split('|').map(norm);
    for (const k in f) {
      const v = f[k].r && f[k].r[m[1]];
      if (v === undefined) continue;
      const has = Array.isArray(v) ? v.some(x => vals.includes(norm(x))) : vals.includes(norm(v));
      return m[2] === '=' ? has : !has;
    }
    return false;
  }
  const formDeRegle = regle => { const r = String(regle || '').trim(), m = r.match(/^([\w-]+)\s*(!=|=)/); return m ? null : norm(r); };

  /* ---------- Porte d'accès ---------- */
  async function sha256(txt) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt.trim().toUpperCase()));
    return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function gate() {
    if (!C.accessCodeHash) return;
    if (localStorage.getItem(GATE_KEY) === C.accessCodeHash) return;
    const urlCode = new URLSearchParams(location.search).get('code');
    if (urlCode && await sha256(urlCode) === C.accessCodeHash) { localStorage.setItem(GATE_KEY, C.accessCodeHash); return; }
    const g = $('#gate'); g.hidden = false; document.body.style.overflow = 'hidden';
    /* V3.23.0 — bouton mis en lumière dès qu'un code est saisi (même erroné) */
    const gi = $('#gateInput'), gb = $('#gateForm button[type=submit]');
    const majGate = () => { if (gb) gb.classList.toggle('pret', gi.value.trim() !== ''); };
    gi.addEventListener('input', () => { majGate(); $('#gateError').textContent = ''; });
    majGate();
    await new Promise(resolve => {
      $('#gateForm').addEventListener('submit', async ev => {
        ev.preventDefault();
        if (await sha256($('#gateInput').value) === C.accessCodeHash) {
          localStorage.setItem(GATE_KEY, C.accessCodeHash); g.hidden = true; document.body.style.overflow = ''; resolve();
        } else { $('#gateError').textContent = t('gate_err'); }
      });
    });
  }

  /* ---------- Données : affichage immédiat depuis le cache, puis mise à jour ---------- */
  function readCache() {
    if (!C.apiUrl) return C.demo;
    try { const c = localStorage.getItem(CACHE_KEY); return c ? JSON.parse(c) : null; } catch (e) { return null; }
  }
  async function fetchData() {
    if (!C.apiUrl) return null;
    const ctrl = 'AbortController' in window ? new AbortController() : null;
    const to = ctrl && setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(C.apiUrl + (C.apiUrl.includes('?') ? '&' : '?') + 'lang=' + LANG + '&t=' + Date.now(), ctrl ? { signal: ctrl.signal } : {});
      const txt = await r.text();
      const d = JSON.parse(txt);
      if (!d || !d.etapes) throw new Error('format');
      try { localStorage.setItem(CACHE_KEY, txt); } catch (e) {}
      return d;
    } catch (e) { return null; } finally { if (to) clearTimeout(to); }
  }
  /* V3.19.0 — textes du Sheet traduits via i18n.js > UTMB_SHEET_I18N (clé = texte français).
     Sans traduction connue, le texte du Sheet reste affiché tel quel. */
  const cleSheet = s => String(s ?? '').normalize('NFC').replace(/[’‘]/g, "'").replace(/\.\.\./g, '…')
    .replace(/\s+/g, ' ').trim().toLowerCase();
  const DICO_SHEET = (() => {
    const src = window.UTMB_SHEET_I18N || {}, col = { it: 0, es: 1 }[LANG], out = new Map();
    if (col === undefined) return out;
    Object.keys(src).forEach(k => { const v = src[k] && src[k][col]; if (v) out.set(cleSheet(k), v); });
    return out;
  })();
  const trSheet = v => (typeof v === 'string' && v.trim() && DICO_SHEET.get(cleSheet(v))) || v;
  function traduireSheet(d) {
    if (!DICO_SHEET.size) return;
    const champs = (liste, cles) => (liste || []).forEach(x => x && cles.forEach(k => { if (x[k] != null) x[k] = trSheet(x[k]); }));
      champs(d.etapes, ['titre', 'sous_titre', 'cp', 'lieu', 'contenu', 'indice', 'lien_libelle']);
      /* V3.21.0 — colonne « cp » (points de passage) : vocabulaire trail imposé, y compris quand
         l'Apps Script a déjà traduit automatiquement le texte (« alloggi », « Alojamiento »…). */
      const cpMap = window.UTMB_SHEET_I18N_CP || {}, col = { it: 0, es: 1 }[LANG];
      if (col !== undefined) {
        const dico = new Map(Object.keys(cpMap).map(k => [cleSheet(k), cpMap[k][col]]));
        (d.etapes || []).forEach(e => {
          if (!e || typeof e.cp !== 'string') return;
          const m = e.cp.trim().match(/^(.*?)(\s+\d+)?$/), v = dico.get(cleSheet(m[1]));
          if (v) e.cp = v + (m[2] || '');
        });
      }
    champs(d.hebergements, ['nom', 'type', 'distance', 'prix', 'description']);
    champs(d.programme, ['titre', 'lieu', 'description']);
  }
  function prepare(d) {
    activerCorrections(d.corrections || []);
    traduireSheet(d);
    d.parametres = d.parametres || {};
    d.etapes = (d.etapes || []).filter(e => e.titre)
      .map((e, i) => ({ ...e, ordre: Number(e.ordre) || i + 1, lat: num(e.lat) ?? NaN, lng: num(e.lng) ?? NaN }))
      .sort((a, b) => a.ordre - b.ordre);
      d.etapes.forEach((e, i) => { if (!e.id) e.id = 'etape-' + (i + 1); });
      /* Déblocage personnel : section verrouillée tant que la personne n'a pas répondu au formulaire indiqué */
      const unl = lireJSON(UNLOCK_KEY, {}), maintenant = Date.now();
      d.etapes.forEach(e => {
        if (!String(e.debloquer_si || '').trim()) return;
        if (regleOk(e.debloquer_si)) {
          if (!unl[e.id]) unl[e.id] = maintenant;
          e.statut = (maintenant - unl[e.id]) < NOUVEAU_PERSO_H * 3600e3 ? 'nouveau' : 'ouvert';
        } else {
          delete unl[e.id];
          e.statut = 'verrouille';
          if (!String(e.indice || '').trim()) {
            const f = formDeRegle(e.debloquer_si) || 'presence';
            const src = d.etapes.find(x => norm(x.type) === f || norm(x.type) === 'formulaire:' + f);
            e.indice = t('indice_form', { t: src ? src.titre : f });
          }
        }
      });
      try { localStorage.setItem(UNLOCK_KEY, JSON.stringify(unl)); } catch (err) {}

      /* Badge « Nouveau » : une seule étape à la fois.
         - dès qu'une étape plus récente est nouvelle, les précédentes repassent ouvertes ;
         - si le formulaire de l'étape courante a déjà été envoyé et que la suivante reste verrouillée,
           son badge disparaît également (ex. Hébergement renseigné, étape 4 encore bloquée). */
      const nouveaux = d.etapes.filter(e => statut(e) === 'nouveau');
      if (nouveaux.length) {
        const courant = nouveaux[nouveaux.length - 1];
        nouveaux.slice(0, -1).forEach(e => { e.statut = 'ouvert'; });
        const ty = norm(courant.type), form = ty.startsWith('formulaire:') ? norm(ty.split(':')[1])
          : (['presence', 'hebergement'].includes(ty) ? ty : '');
        const idx = d.etapes.indexOf(courant), suivant = d.etapes[idx + 1];
        if (form && formsFaits()[form] && (!suivant || statut(suivant) === 'verrouille')) courant.statut = 'ouvert';
      }
    d.hebergements = d.hebergements || []; d.programme = d.programme || []; d.photos = d.photos || {};
    return d;
  }

  /* ---------- Accueil : compte à rebours + altimètre ---------- */
  const PROFIL = [[0,62],[22,56],[44,59],[68,48],[92,52],[116,41],[140,45],[164,33],[188,37],[212,26],[236,29],[258,17],[280,8],[300,13]];
  function profilY(x) {
    for (let i = 1; i < PROFIL.length; i++) {
      const [x1, y1] = PROFIL[i], [x0, y0] = PROFIL[i - 1];
      if (x <= x1) return y0 + (y1 - y0) * ((x - x0) / (x1 - x0 || 1));
    }
    return PROFIL[PROFIL.length - 1][1];
  }
  function initAltimetre() {
    const d = 'M0,70 ' + PROFIL.map(p => 'L' + p.join(',')).join(' ') + ' L300,70 Z';
    $('#altiBase').setAttribute('d', d); $('#altiFill').setAttribute('d', d);
    $('#altiMax').textContent = t('alti_max', { a: fmtNum(C.altitudeSommet) });
    $('#alti').hidden = false;
  }
  function majAltimetre(target) {
    const start = parseDate(C.departChrono) || new Date();
    const total = target - start, done = Date.now() - start;
    const p = total > 0 ? Math.min(1, Math.max(0, done / total)) : 1;
    const alt = Math.round(C.altitudeDepart + (C.altitudeSommet - C.altitudeDepart) * p);
    const x = Math.max(3, Math.min(297, p * 300));
    $('#altiClipRect').setAttribute('width', (p * 300).toFixed(1));
    $('#altiDot').setAttribute('cx', x.toFixed(1));
    $('#altiDot').setAttribute('cy', profilY(x).toFixed(1));
    $('#altiVal').textContent = fmtNum(alt);
    if (p >= 1) $('#altiMax').textContent = t('alti_top');
  }

  /* Compte à rebours : un seul minuteur, même si l'accueil est redessiné */
  function startChrono(target) {
    if (chronoTarget && +chronoTarget === +target) return;
    chronoTarget = target;
    $('#heroDate').textContent = target.toLocaleDateString(t('_locale'), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('#chrono').hidden = false;
    const coverCountdown = $('#coverCountdown');
    if (coverCountdown) coverCountdown.hidden = false;
    initAltimetre();
    let last = -1;
    const tick = () => {
      let s = Math.max(0, Math.floor((chronoTarget - Date.now()) / 1000));
      const values = {
        J: Math.floor(s / 86400),
        H: String(Math.floor((s % 86400) / 3600)).padStart(2, '0'),
        M: String(Math.floor((s % 3600) / 60)).padStart(2, '0'),
        S: String(s % 60).padStart(2, '0')
      };
      Object.entries(values).forEach(([unit, value]) => {
        const hero = $('#c' + unit), coverValue = $('#cc' + unit);
        if (hero) hero.textContent = value;
        if (coverValue) coverValue.textContent = value;
      });
      const minute = Math.floor(Date.now() / 60000);
      if (minute !== last) { last = minute; majAltimetre(chronoTarget); }
    };
    clearInterval(chronoTimer); tick(); chronoTimer = setInterval(tick, 1000);
  }
  /* Accueil minimal, affiché avant même l'arrivée des données */
  function renderHeroInstant() {
    const target = parseDate(C.dateMariage);
    if (target) startChrono(target);
  }

  /* V3.14.0 — géométrie de couverture : source unique dans cover.js (profils paysage/portrait
     ancrés sur l'image, valeurs dans config.js > coverAnchors). Jamais pilotée par le Google Sheet. */
  function renderCoverSettings() {
    const g = window.BroceliandeCover && window.BroceliandeCover.geometrie;
    if (g) g.appliquer();
  }

  /* ---------- Studio : tailles de TOUS les textes, sans modifier le rendu à 100 % ---------- */
  const FONT_ORIG = new WeakMap();
  let fontResizeTimer = null;
  const TYPO_FAMILLES = ['couverture','chronometre','titres_chapitres','titres','sous_titres','paragraphes','programme','parcours','etapes','formulaires','boutons','navigation','badges','coach'];
  function typoBreakpoint() { return innerWidth <= 600 ? 'mobile' : innerWidth <= 1024 ? 'tablette' : 'pc'; }
  function typoValeur(famille, bp) {
    const p = (DATA && DATA.parametres) || {}, cle = 'typo_' + famille + '_' + bp, n = num(p[cle]);
    const min = famille === 'global' ? 80 : ['couverture','titres_chapitres','titres'].includes(famille) ? 70 : 80;
    const max = famille === 'global' ? 125 : ['couverture','titres_chapitres','titres'].includes(famille) ? 150 : 135;
    return Math.min(max, Math.max(min, n === null ? 100 : n));
  }
  function typoSection(el) {
    if (el.closest('#bookCover')) return el.closest('.cover-countdown') ? 'chronometre' : 'couverture';
    if (el.closest('form,.form,.gate-card')) return 'formulaires';
    if (el.closest('#programme')) return 'programme';
    if (el.closest('#parcours')) return 'parcours';
    if (el.closest('.stage')) return 'etapes';
    return null;
  }
  function typoType(el) {
    if (el.matches('.cover-inscription-localized') || el.closest('.cover-inscription-localized')) return 'titres';
    if (el.closest('.nav')) return 'navigation';
    if (el.matches('button,.btn,[role="button"]') || el.closest('button,.btn,[role="button"]')) return 'boutons';
    if (el.matches('.badge,.stage-new,.badge-coin,.nl-badge,.chip') || el.closest('.badge,.stage-new,.badge-coin,.nl-badge,.chip')) return 'badges';
    if (el.matches('.eyebrow,.stage-chapter,.programme-chapter,.chapter-kicker') || el.closest('.eyebrow,.stage-chapter,.programme-chapter,.chapter-kicker')) return 'titres_chapitres';
    if (el.matches('h1,h2,h3,h4,.hero-title,.programme-title,.cp-title,.row-title')) return 'titres';
    if (el.matches('.hero-sub,.stage-sub,.programme-intro,.cp-meta,.form-legende')) return 'sous_titres';
    return 'paragraphes';
  }
  function appliquerTypographieStudio() {
    if (!DATA) return;
    const selecteur = 'h1,h2,h3,h4,h5,h6,p,li,dt,dd,a,button,label,input,select,textarea,legend,small,strong,em,span';
    const els = [...document.querySelectorAll(selecteur)].filter(el => !el.closest('script,style,svg,#bookCover') && (el.textContent || el.matches('input,select,textarea')));
    els.forEach(el => { if (!FONT_ORIG.has(el)) FONT_ORIG.set(el, el.style.fontSize || ''); el.style.fontSize = FONT_ORIG.get(el); el.classList.remove('font-studio-scaled'); });
    const bp = typoBreakpoint(), global = typoValeur('global', bp) / 100;
    const bases = new Map(els.map(el => [el, parseFloat(getComputedStyle(el).fontSize) || 16]));
    /* V3.21.0 — un élément « en ligne » (mot insécable, émoji, gras, lien…) qui a la même taille que son parent
       n'est plus redimensionné séparément : il hérite de la taille de son parent. Corrige les mots plus gros
       au milieu d'un titre (ex. « après-midi » dans la Préface) quand le Studio n'est pas à 100 %. */
    /* V3.26.0 — le parent est aussi comparé quand il n'est pas lui-même redimensionné (ex. div .stage-cp) :
       un élément en ligne de même taille que son parent n'est JAMAIS redimensionné seul. */
    const herite = el => {
      if (!el.matches('span,strong,em,small,a,b,i')) return false;
      const p = el.parentElement; if (!p) return false;
      const tp = bases.has(p) ? bases.get(p) : (parseFloat(getComputedStyle(p).fontSize) || 16);
      return Math.abs(bases.get(el) - tp) < .01;
    };
    const mesures = els.filter(el => !herite(el)).map(el => {
      const section = typoSection(el), type = typoType(el), sectionFacteur = section ? typoValeur(section,bp)/100 : 1;
      const facteur = Math.min(1.6, Math.max(.65, global * sectionFacteur * typoValeur(type,bp)/100));
      return { el, facteur, base: bases.get(el) };
    });
    mesures.forEach(x => { if (Math.abs(x.facteur - 1) < .001) return; x.el.style.fontSize = (x.base * x.facteur).toFixed(2) + 'px'; x.el.classList.add('font-studio-scaled'); });
  }
  /* ---------- V3.16.0 — Titres et sous-titres sur une seule ligne ----------
     Après le Studio : si un titre déborde sur une ligne, sa taille est réduite juste ce qu'il faut,
     sans descendre sous un plancher de lisibilité. Si cela ne suffit pas, le titre passe à la ligne
     ENTRE deux mots (jamais au milieu d'un mot, voir style.css V3.16.0). */
  const LIGNE_UNIQUE = [
    ['.programme-heading h2,.parcours-heading h2,.stage-head h2,.memory-ribbon-heading h2,.gate-card h2,.galerie .section-head h2', 20],
    ['.parchment-map-heading h3,.stage-index-title,.modal-card h3', 16],
    ['.map-kicker', 10],
    ['.stage-sub,.stage-cp', 11],
    ['.parcours-book .cp-title,.row h3', 13],
    ['.parcours-book .cp-meta', 9]                      // V3.25.0 — ligne d'infos des étapes sur une ligne
  ];
  function ajusterLignes() {
    if (!DATA) return;                                // après le 1er rendu seulement (cohérence avec le Studio)
    LIGNE_UNIQUE.forEach(([sel, plancher]) => document.querySelectorAll(sel).forEach(el => {
      if (el.dataset.fitPose !== undefined && el.style.fontSize === el.dataset.fitPose) el.style.fontSize = el.dataset.fitAvant || '';
      delete el.dataset.fitPose; delete el.dataset.fitAvant;
      el.classList.remove('fit-retour');
      if (!el.offsetParent && getComputedStyle(el).position !== 'fixed') return;      // masqué : traité plus tard
      el.classList.add('fit-mesure');
      const dispo = el.clientWidth, besoin = el.scrollWidth;
      if (dispo > 0 && besoin > dispo + 1) {
        const taille = parseFloat(getComputedStyle(el).fontSize) || 16;
        const cible = Math.floor(taille * (dispo / besoin) * 0.98 * 10) / 10;
        const finale = Math.max(Math.min(plancher, taille), cible);
        el.dataset.fitAvant = el.style.fontSize;
        el.style.fontSize = finale + 'px';
        el.dataset.fitPose = el.style.fontSize;
        if (finale > cible) el.classList.add('fit-retour');                        // plancher atteint : retour entre deux mots
      }
      el.classList.remove('fit-mesure');
    }));
    ajusterDossard(); ajusterTampons();
  }
  /* Mots composés (« Dites-nous », « week-end »…) : jamais coupés au trait d'union.
     Ponctuation française : « Oui », « : », « ! »… ne se retrouvent jamais seuls en début de ligne. */
  function motsComposesInsecables() {
    const racines = document.querySelectorAll('#programme, #parcours, #sections, #galerie');
    const motif = /[\p{L}\p{N}’']+(?:-[\p{L}\p{N}’']+)+/gu;
    racines.forEach(racine => {
      const tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (!n.parentElement || n.parentElement.closest('script,style,textarea,select,option,.mot-insecable'))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const noeuds = []; let n; while ((n = tw.nextNode())) noeuds.push(n);
      noeuds.forEach(noeud => {
        const ponctue = noeud.data.replace(/« /g, '«\u00A0').replace(/ ([»:;!?])/g, '\u00A0$1');
        if (ponctue !== noeud.data) noeud.data = ponctue;
        if (!/\S-\S/.test(noeud.data)) return;
        const txt = noeud.data, frag = document.createDocumentFragment(); let dernier = 0, m;
        motif.lastIndex = 0;
        while ((m = motif.exec(txt))) {
          if (m[0].length > 28) continue;                                 // très long : laissé libre
          frag.appendChild(document.createTextNode(txt.slice(dernier, m.index)));
          const s = document.createElement('span'); s.className = 'mot-insecable'; s.textContent = m[0];
          frag.appendChild(s); dernier = m.index + m[0].length;
        }
        if (!dernier) return;
        frag.appendChild(document.createTextNode(txt.slice(dernier)));
        noeud.parentNode.replaceChild(frag, noeud);
      });
    });
  }
  /* V3.20.0 — aucun émoji en italique : chaque émoji des zones de texte est isolé en style droit. */
  const RE_EMOJI = /(?![©®™])(?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})|[\u{1F3FB}-\u{1F3FF}])*/gu;
  function emojisDroits() {
    document.querySelectorAll('#programme, #parcours, #sections, #galerie, .footer').forEach(racine => {
      const tw = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
        acceptNode: n => (!n.parentElement || n.parentElement.closest('script,style,textarea,select,option,.emoji-droit'))
          ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
      });
      const noeuds = []; let n; while ((n = tw.nextNode())) { RE_EMOJI.lastIndex = 0; if (RE_EMOJI.test(n.data)) noeuds.push(n); }
      noeuds.forEach(noeud => {
        const txt = noeud.data, frag = document.createDocumentFragment(); let dernier = 0, m;
        RE_EMOJI.lastIndex = 0;
        while ((m = RE_EMOJI.exec(txt))) {
          frag.appendChild(document.createTextNode(txt.slice(dernier, m.index)));
          const s = document.createElement('span'); s.className = 'emoji-droit'; s.textContent = m[0];
          frag.appendChild(s); dernier = m.index + m[0].length;
        }
        frag.appendChild(document.createTextNode(txt.slice(dernier)));
        noeud.parentNode.replaceChild(frag, noeud);
      });
    });
  }
  let lignesTimer = null;
  const programmerLignes = () => { clearTimeout(lignesTimer); lignesTimer = setTimeout(ajusterLignes, 60); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(programmerLignes);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', programmerLignes);
  addEventListener('broceliande:cover-opened', programmerLignes);
  addEventListener('broceliande:prologue-fin', programmerLignes);

  /* Le titre et le chrono sont exclus du Studio : config.js est l'unique source de géométrie. */
  function ajusterInscriptionCouverturePc() { /* Modèle ancré : aucun recalcul lié au viewport. */ }
  function programmerTypographie() {
    clearTimeout(fontResizeTimer);
    fontResizeTimer = setTimeout(() => { renderCoverSettings(); appliquerTypographieStudio(); ajusterLignes(); }, 120);
  }

  function renderHero() {
    const p = DATA.parametres;
    $('#heroTitre').textContent = p.course_nom || 'BROCÉLIANDE';
    $('#heroSousTitre').textContent = p.sous_titre || '';
    $('#heroPrenoms').textContent = p.prenoms || '';
    $('#heroLieu').textContent = p.lieu || '';
    $('#introMessage').textContent = p.message_accueil || '';
    document.title = `UTMB WEDDING SERIES — ${p.course_nom || 'BROCÉLIANDE'}`;

    const target = parseDate(p.date_mariage) || parseDate(C.dateMariage);
    if (target) {
      startChrono(target);
    }
    window.UTMB_INFOS = { prenoms: p.prenoms || '', date: target || null };   // V3.15.0 — lu par le prologue de Merlin

    const bg = $('#heroBg'), imgs = photos('accueil').slice();
    if (!imgs.length && C.heroFallback) imgs.push(C.heroFallback);
    /* Cadrage de la photo d'accueil (onglet Parametres) : 0 = gauche/haut, 50 = centre, 100 = droite/bas */
    const pc = (v, d) => { const n = num(v); return n === null ? d : Math.min(100, Math.max(0, n)); };
    const px = pc(p.accueil_position_h, 50), py = pc(p.accueil_position_v, 50);
    const zm = Math.min(3, Math.max(1, num(p.accueil_zoom) ?? 1));
    bg.style.setProperty('--px', px + '%'); bg.style.setProperty('--py', py + '%'); bg.style.setProperty('--z', zm);
    bg.style.setProperty('--pxm', pc(p.accueil_position_h_mobile, px) + '%'); bg.style.setProperty('--pym', pc(p.accueil_position_v_mobile, py) + '%');
    clearInterval(slideTimer);
    bg.classList.toggle('empty', !imgs.length);
    /* Photo plein écran (comme avant la V1.5) */
    bg.innerHTML = imgs.map((u, i) =>
      `<div class="slide"><img src="${esc(sized(u, ecranW()))}" alt="" decoding="async"${i ? ' loading="lazy"' : ' fetchpriority="high"'}></div>`).join('');
    const els = bg.querySelectorAll('.slide');
    if (els.length) {
      let k = 0; els[0].classList.add('on');
      if (els.length > 1) slideTimer = setInterval(() => { els[k].classList.remove('on'); k = (k + 1) % els.length; els[k].classList.add('on'); }, 6000);
    }

    const strip = photos('bandeau');
    $('#strip').hidden = !strip.length;
    $('#stripTrack').innerHTML = stripTrack(strip);

      const d = lireJSON(DOSSARD_KEY, null);
      if (d) showDossard(d); else hideDossard();
  }
  /* Bandeau défilant : photos répétées pour toujours remplir la largeur, boucle sans à-coup */
  function stripBase(list) { let b = list.slice(); while (b.length && b.length < 8) b = b.concat(list); return b; }
  function stripTrack(list) { const h = stripBase(list).map(u => imgTag(u)).join(''); return h + h; }
  function stripHtml(list) {
    if (!list.length) return '';
    return `<div class="strip strip-in"><div class="strip-track">${stripTrack(list)}</div></div>`;
  }
  /* Défilement des bandeaux en JavaScript : iOS/Safari fige les animations CSS en % quand les photos
     se chargent après le démarrage. Ici la largeur est mesurée en continu → défilement fiable partout. */
  const STRIP_VITESSE = 32;                                   // pixels par seconde
  const strips = new Map();
  let stripRaf = null, stripLast = 0;
  function initStrips() {
    document.querySelectorAll('.strip-track').forEach(tr => {
      if (strips.has(tr)) return;
      const st = { x: 0, pause: false, half: 0, visible: true };
      const mesure = () => { st.half = tr.scrollWidth / 2; };
      tr.querySelectorAll('img').forEach(im => { if (!im.complete) im.addEventListener('load', mesure, { once: true }); });
      mesure();
      const box = tr.parentElement;
      box.addEventListener('mouseenter', () => { st.pause = true; });
      box.addEventListener('mouseleave', () => { st.pause = false; });
      box.addEventListener('touchstart', () => { st.pause = true; }, { passive: true });
      box.addEventListener('touchend', () => { setTimeout(() => { st.pause = false; }, 1200); }, { passive: true });
      if ('IntersectionObserver' in window) new IntersectionObserver(en => { st.visible = en[0].isIntersecting; }).observe(box);
      strips.set(tr, st);
    });
    strips.forEach((st, tr) => { if (!tr.isConnected) strips.delete(tr); });
    if (!stripRaf && strips.size) { stripLast = performance.now(); stripRaf = requestAnimationFrame(stripTick); }
  }
  function stripTick(now) {
    const dt = Math.min(0.1, (now - stripLast) / 1000); stripLast = now;
    strips.forEach((st, tr) => {
      if (!tr.isConnected) { strips.delete(tr); return; }
      if (st.pause || !st.visible || document.hidden) return;
      if (!st.half) st.half = tr.scrollWidth / 2;
      if (st.half < 10) return;
      st.x -= STRIP_VITESSE * dt;
      if (-st.x >= st.half) st.x += st.half;
      tr.style.transform = `translate3d(${st.x.toFixed(2)}px,0,0)`;
    });
    stripRaf = strips.size ? requestAnimationFrame(stripTick) : null;
  }
  addEventListener('resize', () => strips.forEach((st, tr) => { st.half = tr.scrollWidth / 2; }));

    function hideDossard() { $('#dossard').hidden = true; majDossardSection(); }
    function showDossard(d) {
      $('#dossard').hidden = false;
    $('#dossardNum').textContent = String(d.num).padStart(3, '0');
    $('#dossardName').textContent = d.nom;
    majDossardSection();
  }
  /* V3.18.0 — dossard épinglé en biais dans le coin de la section d'inscription (mémorisé sur l'appareil). */
  function majDossardSection() {
    document.querySelectorAll('.stage-dossard').forEach(x => x.remove());
    document.querySelectorAll('.stage.has-dossard').forEach(s => s.classList.remove('has-dossard'));
    const d = lireJSON(DOSSARD_KEY, null);
    if (!d || !d.num || !DATA) return;
    const e = DATA.etapes.find(x => norm(x.type) === 'presence'); if (!e) return;
    const sec = document.getElementById(e.id); if (!sec || sec.classList.contains('locked')) return;
    const head = sec.querySelector('.stage-head'); if (!head) return;
    const n = String(d.num).padStart(3, '0');
    const el = document.createElement('div');
    el.className = 'stage-dossard'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', t('dossard_aria', { n }));
    el.innerHTML = `<span class="sd-top" aria-hidden="true">BROCÉLIANDE</span><span class="sd-num" aria-hidden="true">${esc(n)}</span>` +
      `<span class="sd-nom" aria-hidden="true">${esc(d.nom || 'UTMB')}</span>`;
    head.appendChild(el); sec.classList.add('has-dossard');
    ajusterDossard();
  }
  /* V3.28.0 — mention « Réponse enregistrée » posée en biais en haut à droite de la section Hébergement
     dès qu'une réponse est mémorisée sur l'appareil (formulaire « hebergement »). */
  function majTamponsSections() {
    /* V3.29.0 — mention discrète sous chaque bouton d'envoi : réponse déjà enregistrée depuis cet appareil */
    const faits = formsFaits();
    document.querySelectorAll('form.form').forEach(f => {
      const m = f.querySelector('.form-deja'); if (m) m.hidden = !faits[f.dataset.type];
    });
    document.querySelectorAll('.stage-tampon').forEach(x => x.remove());
    document.querySelectorAll('.stage.has-tampon').forEach(s => s.classList.remove('has-tampon'));
    if (!DATA || !formsFaits().hebergement) return;
    const e = DATA.etapes.find(x => norm(x.type) === 'hebergement'); if (!e) return;
    const sec = document.getElementById(e.id); if (!sec || sec.classList.contains('locked')) return;
    const head = sec.querySelector('.stage-head'); if (!head) return;
    const el = document.createElement('div');
    el.className = 'stage-tampon'; el.setAttribute('role', 'note');
    el.innerHTML = `<span class="st-txt">${esc(t('tampon_heb'))}</span>`;
    head.appendChild(el); sec.classList.add('has-tampon');
    ajusterTampons();
  }
  /* Toujours sur une ligne : taille réduite juste ce qu'il faut si la mention déborde. */
  function ajusterTampons() {
    document.querySelectorAll('.stage-tampon .st-txt').forEach(el => {
      el.style.fontSize = '';
      let taille = parseFloat(getComputedStyle(el).fontSize) || 11, n = 0;
      while (el.scrollWidth > el.clientWidth + .5 && taille > 7 && n++ < 30) { taille -= .25; el.style.fontSize = taille + 'px'; }
    });
  }
  /* V3.22.0 — « BROCÉLIANDE » toujours sur une seule ligne dans le bandeau du dossard :
     si le mot déborde (police, écran, zoom), sa taille est réduite juste ce qu'il faut. */
  function ajusterDossard() {
    document.querySelectorAll('.stage-dossard .sd-top').forEach(el => {
      el.style.fontSize = '';
      let taille = parseFloat(getComputedStyle(el).fontSize) || 9, n = 0;
      while (el.scrollWidth > el.clientWidth + .5 && taille > 5 && n++ < 30) { taille -= .25; el.style.fontSize = taille + 'px'; }
    });
  }

  /* ---------- Installation en appli ---------- */
  function initInstall() {
    const btn = $('#btnInstall');
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
    if (standalone) return;
    if (ios) btn.hidden = false;
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredInstall = e; btn.hidden = false; });
    addEventListener('appinstalled', () => { btn.hidden = true; deferredInstall = null; toast(t('installe')); });
    btn.addEventListener('click', async () => {
      if (deferredInstall) {
        deferredInstall.prompt();
        try { const r = await deferredInstall.userChoice; if (r.outcome === 'accepted') btn.hidden = true; } catch (e) {}
        deferredInstall = null;
      } else { $('#iosModal').hidden = false; }
    });
    const closeModal = () => { $('#iosModal').hidden = true; };
    $('#iosClose').addEventListener('click', closeModal);
    $('#iosModal').addEventListener('click', e => { if (e.target.id === 'iosModal') closeModal(); });
  }

  /* ---------- Navigation (pastilles sur mobile) ---------- */
  function renderNav() {
    $('#navLinks').innerHTML = DATA.etapes.map((e, i) => {
      const open = isOpen(e), nv = statut(e) === 'nouveau';
      return `<a href="#${esc(e.id)}" class="${open ? '' : 'locked'}${nv ? ' nouveau' : ''}" title="${esc(e.titre)}" aria-label="${i + 1}. ${esc(e.titre)}${nv ? ' — ' + esc(t('nouveau')) : ''}">` +
        `<span class="nl-num" aria-hidden="true">${open ? i + 1 : '🔒'}</span><span class="nl-txt">${open ? '' : '🔒 '}${esc(e.titre)}</span>` +
        `${nv ? `<span class="badge nl-badge" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}</a>`;
    }).join('') +
      (hasGalerie() ? `<a href="#galerie" class="nl-gal" title="${esc(t('galerie'))}" aria-label="${esc(t('galerie'))}"><span class="nl-num" aria-hidden="true">📷</span><span class="nl-txt">${esc(t('galerie'))}</span></a>` : '');
  }
  let spy = null;
  function initScrollSpy() {
    if (!('IntersectionObserver' in window)) return;
    if (spy) spy.disconnect();
    const links = [...document.querySelectorAll('#navLinks a')];
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        links.forEach(a => a.classList.toggle('current', a.getAttribute('href') === '#' + en.target.id));
        const a = links.find(l => l.classList.contains('current')), box = $('#navLinks');
        if (a && box.scrollWidth > box.clientWidth) box.scrollTo({ left: a.offsetLeft - box.clientWidth / 2, behavior: 'smooth' });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spy = io;
    document.querySelectorAll('#programme, #parcours, .stage, #galerie').forEach(s => io.observe(s));
  }

  /* ---------- Progression ---------- */
  const mapStages = () => DATA ? DATA.etapes.slice(0, Math.max(1, Number(C.parchmentMap?.limit) || 5)) : [];
  function renderProgress() {
    const stages = mapStages(), total = stages.length, open = stages.filter(isOpen);
    const last = open[open.length - 1];
    const maxKm = Math.max(...stages.map(e => Number(e.km) || 0), 1);
    const pct = total ? Math.round(((last ? Number(last.km) || 0 : 0) / maxKm) * 100) : 0;
    setTimeout(() => $('#progressFill').style.width = Math.max(pct, open.length ? 6 : 0) + '%', 300);
    /* V3.17.0 — « km X » dans son propre bloc : passe sous « … débloqués · » sur mobile (style.css). */
    const pt = $('#progressText'), km = last ? [kmTxt(last), dplusTxt(last)].filter(Boolean).join(' · ') : '';
    pt.textContent = t('progress', { n: open.length, t: total }) + (km ? ' · ' : '');
    if (km) { const s = document.createElement('span'); s.className = 'progress-km'; s.textContent = km; pt.appendChild(s); }
  }

  /* ---------- Carte parchemin : cinq étapes issues du Sheet ---------- */
  function parchmentPosition(e, i) {
    const fallback = C.parchmentMap?.positions?.[i] || { x: 50, y: 50 };
    const clamp = (v, def) => Math.min(96, Math.max(4, num(v) ?? def));
    return { x: clamp(e.carte_x, fallback.x), y: clamp(e.carte_y, fallback.y) };
  }

  function renderPanel() {
    $('#cpPanel').innerHTML = mapStages().map((e, i) => {
      const st = statut(e);
      return `<button type="button" class="cp ${st === 'verrouille' ? 'locked' : ''}${st === 'nouveau' ? ' is-new' : ''}" data-map-stage="${esc(e.id)}">
        <span class="cp-num">${i + 1}</span>${st === 'nouveau' ? `<span class="badge badge-coin" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}
        <span><span class="cp-title">${esc(e.titre)} ${st === 'nouveau' ? `<span class="badge badge-inline">${esc(t('nouveau'))}</span>` : ''}</span>
        <span class="cp-meta">${[e.cp, e.lieu, kmTxt(e)].filter(Boolean).map(esc).concat(dplusTxt(e) ? [`<span class="dplus">${esc(dplusTxt(e))}</span>`] : []).join('\u00A0· ')}</span></span>
      </button>`;
    }).join('');
    updateMobileStageWindow(true);
  }

  /* Mobile V3.8 : les cinq étapes restent visibles. La sélection est portée
     directement par la liste et synchronisée avec les pastilles de la carte. */
  function updateMobileStageWindow() {
    const panel = $('#cpPanel'); if (!panel) return;
    panel.classList.remove('is-rolling');
    panel.style.removeProperty('--mobile-stage-start');
    panel.querySelectorAll('.cp').forEach(button => {
      button.removeAttribute('aria-hidden');
      button.removeAttribute('tabindex');
    });
  }

  function renderParchmentMap() {
    const stages = mapStages();
    $('#mapMarkers').innerHTML = stages.map((e, i) => {
      const st = statut(e), locked = st === 'verrouille', p = parchmentPosition(e, i);
      return `<button type="button" class="map-pin ${locked ? 'locked' : st}${p.y < 30 ? ' label-bas' : ''}" style="--map-x:${p.x}%;--map-y:${p.y}%" data-map-stage="${esc(e.id)}" aria-label="${i + 1}. ${esc(e.titre)} — ${esc(e.lieu || '')}">
        <span class="map-pin-core" aria-hidden="true">${i + 1}</span>
        <span class="map-pin-label">${esc(e.titre)}</span>
      </button>`;
    }).join('');
    const selected = stages.find(e => e.id === selectedMapStage) || stages[0];
    if (selected) selectStage(selected.id, false, true);
  }

  function selectStage(id, fly, silent) {
    const e = DATA.etapes.find(x => x.id === id); if (!e) return;
    selectedMapStage = id;
    document.querySelectorAll('[data-map-stage]').forEach(b => {
      const active = b.dataset.mapStage === id;
      b.classList.toggle('active', active);
      if (b.classList.contains('cp')) b.setAttribute('aria-pressed', String(active));
    });
    if (silent) return;
    if (!isOpen(e)) toast(`🔒 ${e.titre} — ${e.indice || t('bientot')}`);
  }

  function announceNew() {
    const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '[]');
    const fresh = DATA.etapes.filter(e => statut(e) === 'nouveau' && !seen.includes(e.id));
    if (fresh.length) {
      const e = fresh[fresh.length - 1];
      setTimeout(() => toast(t('toast_new', { t: e.titre }), 5000), 1200);
      coachEvent('deblocage', { id: e.id, t: e.titre });
      if (mapStages().some(x => x.id === e.id)) selectStage(e.id, false, true);
    }
    localStorage.setItem(SEEN_KEY, JSON.stringify(DATA.etapes.filter(isOpen).map(e => e.id)));
  }
  /* ---------- Sections ---------- */
  function photosHtml(key) { const p = photos(key); return p.length ? `<div class="stage-photos">${p.map(u => imgTag(u)).join('')}</div>` : ''; }
  function linkHtml(e) { return e.lien_url ? `<p><a class="btn btn-ghost" href="${esc(e.lien_url)}" target="_blank" rel="noopener">${esc(e.lien_libelle || t('en_savoir'))} →</a></p>` : ''; }
  const formOff = () => C.apiUrl ? '' : `<p class="form-off">${esc(t('demo'))}</p>`;

  /* ---------- Formulaires dynamiques (onglet « Questions » du Sheet) ---------- */
  const DEMI = ['texte', 'email', 'telephone', 'nombre', 'date', 'liste'];
  const formulaires = () => (DATA.formulaires && Object.keys(DATA.formulaires).length) ? DATA.formulaires : (C.demo.formulaires || {});
  const vide = v => v == null || (Array.isArray(v) ? v.length === 0 : String(v).trim() === '');
  const choixMultiple = q => q.type === 'cases' || (q.type === 'pastilles' && norm(q.mode_selection) === 'multiple');

  /* « presence=Oui », « presence!=Non », « besoin=A|B » */
  function condOk(si, rep) {
    if (!si) return true;
    const m = String(si).match(/^\s*([\w-]+)\s*(!=|=)\s*(.*)$/);
    if (!m) return true;
    const vals = m[3].split('|').map(s => norm(s)), v = rep[m[1]];
    const has = Array.isArray(v) ? v.some(x => vals.includes(norm(x))) : vals.includes(norm(v));
    return m[2] === '=' ? has : !has;
  }

  function champHtml(q, form) {
    const id = `f-${form}-${q.id}`, req = q.obligatoire ? ' <span class="req" aria-hidden="true">*</span>' : '';
    const nm = esc(q.id), ph = q.aide ? ` placeholder="${esc(q.aide)}"` : '', rq = q.obligatoire ? ' aria-required="true"' : '';
    const def = q.defaut != null && q.defaut !== '' ? String(q.defaut) : '';
    const lab = `<label for="${id}">${esc(q.question)}${req}</label>`;
    const opts = q.options || [];
    let inner;
    switch (q.type) {
      case 'texte_long': inner = lab + `<textarea id="${id}" name="${nm}" maxlength="1000"${ph}${rq}>${esc(def)}</textarea>`; break;
      case 'email': inner = lab + `<input id="${id}" name="${nm}" type="email" maxlength="120" autocomplete="email" value="${esc(def)}"${ph}${rq}>`; break;
      case 'telephone': inner = lab + `<input id="${id}" name="${nm}" type="tel" maxlength="30" autocomplete="tel" value="${esc(def)}"${ph}${rq}>`; break;
      case 'nombre': inner = lab + `<input id="${id}" name="${nm}" type="number" inputmode="numeric" min="${q.min}" max="${q.max}" step="1" value="${esc(def)}"${ph}${rq}>`; break;
      case 'date': inner = lab + `<input id="${id}" name="${nm}" type="date" value="${esc(def)}"${rq}>`; break;
      case 'liste': inner = lab + `<select id="${id}" name="${nm}"${rq}><option value="">${esc(t('choisir'))}</option>` +
        opts.map(o => `<option value="${esc(o.v)}"${norm(o.v) === norm(def) ? ' selected' : ''}>${esc(o.l)}</option>`).join('') + '</select>'; break;
      case 'choix': case 'ouinon': case 'cases': case 'pastilles': {
        const multi = choixMultiple(q), pastilles = q.type === 'pastilles';
        const list = q.type === 'ouinon' && !opts.length ? [{ v: 'Oui', l: t('oui') }, { v: 'Non', l: t('non') }] : opts;
        const defs = def.split(';').map(norm);
        inner = `<fieldset class="choice-set${pastilles ? ' pills-set' : ''}"><legend>${esc(q.question)}${req}</legend>${q.aide ? `<p class="q-aide">${esc(q.aide)}</p>` : ''}<div class="choice${pastilles ? ` pills pills-${multi ? 'multi' : 'single'}` : ''}"${pastilles && !multi ? ' role="radiogroup"' : ''}>` +
          list.map(o => `<label><input type="${multi ? 'checkbox' : 'radio'}" name="${nm}" value="${esc(o.v)}"${defs.includes(norm(o.v)) && def ? ' checked' : ''}${rq}><span class="opt">${esc(o.l)}</span></label>`).join('') +
          '</div></fieldset>';
        break;
      }
      default: inner = lab + `<input id="${id}" name="${nm}" type="text" maxlength="200" value="${esc(def)}"${ph}${rq}>`;
    }
    return `<div class="q" data-q="${nm}" data-type="${esc(q.type)}"${q.si ? ` data-si="${esc(q.si)}"` : ''}>${inner}</div>`;
  }

  function formHtml(form) {
    const qs = formulaires()[form] || [];
    if (!qs.length) return '';
    const lim = DATA.parametres.date_limite_reponse;
    const intro = form === 'presence' && lim && !String(lim).includes('[') ? `<div class="form-deadline" role="note">
      <span class="form-deadline-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false" aria-hidden="true" fill="none" stroke="#d8c3a5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3v4M17 3v4M4 9h16M5.5 5h13A1.5 1.5 0 0 1 20 6.5v12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-12A1.5 1.5 0 0 1 5.5 5Z"/></svg></span><span class="form-deadline-text">
      <span class="form-deadline-label">${esc(t('deadline_label'))}</span><strong class="form-deadline-date">${esc(t('deadline_date', { d: lim }))}</strong></span></div>` : '';
    return `<form class="form" data-type="${esc(form)}" novalidate>${intro}
      <div class="form-grid">${qs.map(q => champHtml(q, form)).join('')}</div>
      <p class="form-legende"><span class="req">*</span> ${esc(t('requis'))}</p>
      <input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn-gold" type="submit">${esc(t(form === 'presence' ? 'f_valider' : 'f_envoyer'))}</button>
      <p class="form-deja" hidden>${esc(t('deja_repondu'))}</p>
      <p class="form-msg" aria-live="polite"></p>${formOff()}
    </form>`;
  }

  function lireReponses(f) {
    const fd = new FormData(f), qs = formulaires()[f.dataset.type] || [], rep = {};
    qs.forEach(q => { rep[q.id] = choixMultiple(q) ? fd.getAll(q.id) : (fd.get(q.id) ?? ''); });
    return rep;
  }

  /* Affiche / masque les questions conditionnelles + mise en page 2 colonnes */
  function majConditions(f) {
    const rep = lireReponses(f);
    let run = [];
    const flush = () => { run.forEach((el, i) => el.classList.toggle('q-pleine', run.length % 2 === 1 && i === run.length - 1)); run = []; };
    f.querySelectorAll('.q').forEach(el => {
      const ok = condOk(el.dataset.si, rep);
      el.hidden = !ok;
      el.querySelectorAll('input,select,textarea').forEach(i => { i.disabled = !ok; });
      if (!ok) return;
      if (DEMI.includes(el.dataset.type)) { el.classList.remove('q-pleine'); run.push(el); }
      else { el.classList.add('q-pleine'); flush(); }
    });
    flush();
    majPret(f);
  }
  /* V3.18.0 — bouton d'envoi mis en lumière dès que toutes les réponses obligatoires sont renseignées. */
  function majPret(f) {
    const btn = f.querySelector('button[type=submit]'); if (!btn) return;
    const qs = formulaires()[f.dataset.type] || [], rep = lireReponses(f);
    const ok = qs.length > 0 && qs.every(q => !q.obligatoire || !condOk(q.si, rep) || !vide(rep[q.id]));
    btn.classList.toggle('pret', ok);
  }
  function initForms() {
    document.querySelectorAll('form.form').forEach(f => {
      majConditions(f);
      f.addEventListener('change', () => majConditions(f));
      f.addEventListener('input', ev => { ev.target.closest('.q')?.classList.remove('q-err'); majPret(f); });
      f.addEventListener('submit', submitForm);
    });
  }

  function hebergementsHtml() {
    const h = DATA.hebergements.filter(x => x.nom && norm(x.visible) !== 'non');
    if (!h.length) return '';
    return `<div class="rows">${h.map(x => `<article class="row">
      <div class="row-id">${x.type ? `<span class="tag">${esc(x.type)}</span>` : ''}<h3>${esc(x.nom)}</h3>
        ${[x.distance, x.prix].filter(Boolean).length ? `<span class="meta">${[x.distance, x.prix].filter(Boolean).map(esc).join(' · ')}</span>` : ''}</div>
      <p class="row-desc">${x.description ? esc(x.description) : ''}</p>
      ${x.lien ? `<a class="row-lien" href="${esc(x.lien)}" target="_blank" rel="noopener">${esc(t('voir_reserver'))}</a>` : '<span></span>'}
    </article>`).join('')}</div>`;
  }
  function programmeData() {
    const sheet = (DATA.programme || []).filter(x => x && x.titre && !String(x.titre).includes('[à compléter]'));
    const base = sheet.length ? sheet : ((I18N[LANG] && I18N[LANG].programme_items) || I18N.fr.programme_items || []);
    /* V3.20.0 — 7e étape fixe : le lieu du mariage, avec lien vers l'itinéraire. */
    const L = C.programmeLieu || {};
    if (L.actif === false || !L.lien) return base;
    return base.concat([{ titre: t('lieu_titre'), description: t('lieu_desc'), lieuLien: L.lien }]);
  }
  function programmeEntryHtml(x, i) {
     const time = x.heure ? `<span class="programme-time">${esc(x.heure)}</span>` : '';
     const symbols = ['✦', '☀', '✓', '♥', '♫', '☕', '⌖'];
     const number = String(i + 1).padStart(2, '0');
     return `<article class="programme-entry programme-entry-${i + 1}${x.lieuLien ? ' programme-entry-lieu' : ''}" style="--programme-order:${i}">
       <span class="programme-marker" aria-hidden="true"><span class="programme-symbol">${symbols[i] || '✦'}</span><small>${number}</small></span>
       <div class="programme-entry-copy">${time}<h3>${esc(x.titre)}</h3>${x.lieu ? `<p class="programme-place">⌖ ${esc(x.lieu)}</p>` : ''}<div class="programme-description">${md(x.description || '')}</div>${x.lieuLien ? `<a class="programme-lieu-btn" href="${esc(x.lieuLien)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(t('lieu_aria'))}"><span class="pl-ico" aria-hidden="true">🧭</span>${esc(t('lieu_btn'))}<span aria-hidden="true">→</span></a>` : ''}</div>
     </article>`;
   }
  function renderProgrammeIntro() {
    const list = programmeData(), split = Math.ceil(list.length / 2);
    $('#programmeCol1').innerHTML = list.slice(0, split).map((x, i) => programmeEntryHtml(x, i)).join('');
    $('#programmeCol2').innerHTML = list.slice(split).map((x, i) => programmeEntryHtml(x, i + split)).join('');
  }
  function renderMemoryRibbon() {
    const own = photos('bandeau');
    const box = $('#souvenirs');
    if (!box) return;
    box.hidden = !own.length;
    $('#memoryRibbonTrack').innerHTML = own.length ? stripTrack(own) : '';
  }

  function programmeHtml() {
    const p = DATA.programme.filter(x => x.titre);
    if (!p.length) return '';
    return `<ol class="timeline">${p.map(x => `<li><div class="tl-time">${esc(x.heure)}</div>
      <div class="tl-title">${esc(x.titre)}</div>${x.lieu ? `<div class="tl-place">📍 ${esc(x.lieu)}</div>` : ''}
      ${x.description ? `<div>${esc(x.description)}</div>` : ''}</li>`).join('')}</ol>`;
  }

  const stagePageNav = () => "";
  const ROMAN_CHAPTERS = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
  const chapterLabel = number => `${t('chapter')} ${ROMAN_CHAPTERS[number - 1] || number}`;

  function renderSections() {
    $('#sections').innerHTML = DATA.etapes.map((e, i) => {
      const st = statut(e), locked = st === 'verrouille';
      let body;
      if (locked) {
        body = `<div><div class="lock-ico">🔒</div><strong>${esc(t('verrouille'))}</strong><br>${esc(e.indice || t('bientot'))}</div>`;
      } else {
        body = md(e.contenu || '');
        const ty = norm(e.type);
        if (ty === 'presence') body += formHtml('presence');
        if (ty === 'hebergement') body += hebergementsHtml() + stripHtml(photos('hebergement')) + formHtml('hebergement');
        if (ty.startsWith('formulaire')) body += formHtml(ty.split(':')[1]?.trim() || '');
        if (ty === 'plan') body += photosHtml('plan');
        if (ty === 'programme') body += programmeHtml();
        body += photosHtml(e.id) + linkHtml(e);
      }
      return `<section class="stage ${locked ? 'locked' : ''}${st === 'nouveau' ? ' is-new' : ''}" id="${esc(e.id)}">
        <header class="stage-head">
          <div class="stage-title-block">
            <span class="eyebrow stage-chapter">${esc(chapterLabel(i + 3))}</span>
            <h2>${esc(e.titre)}</h2>
            ${e.sous_titre ? `<p class="stage-sub">${esc(e.sous_titre)}</p>` : ''}
            <div class="stage-cp">${[e.cp, e.lieu, kmTxt(e)].filter(Boolean).map(esc).concat(dplusTxt(e) ? [`<span class="dplus">${esc(dplusTxt(e))}</span>`] : []).join('\u00A0· ')}</div>
          </div>
          ${st === 'nouveau' ? `<span class="badge badge-coin" aria-hidden="true">${esc(t('nouveau'))}</span>` : ''}
        </header>
        ${st === 'nouveau' ? `<span class="badge stage-new badge-inline">${esc(t('nouveau'))}</span>` : ''}
        <div class="stage-body">${body}</div>
        ${stagePageNav(i)}
      </section>`;
    }).join('');
    initForms();
    majDossardSection();
    majTamponsSections();
  }

  function hasGalerie() { return photos('galerie').length > 0; }
  function renderGalerie() {
    if (!hasGalerie()) return;
    $('#galerie').hidden = false;
    $('#galerieGrid').innerHTML = photos('galerie').map(u => imgTag(u)).join('');
  }

  /* ---------- Envoi des formulaires ---------- */
  async function submitForm(ev) {
    ev.preventDefault();
    const f = ev.currentTarget, msg = f.querySelector('.form-msg'), btn = f.querySelector('button[type=submit]');
    const form = f.dataset.type, qs = formulaires()[form] || [];
    const label = btn.textContent;
    msg.className = 'form-msg';
    f.querySelectorAll('.q-err').forEach(el => el.classList.remove('q-err'));
    const rep = lireReponses(f), envoi = {};
    const err = (txt, q) => {
      msg.textContent = txt; msg.classList.add('err');
      const el = q && f.querySelector(`.q[data-q="${CSS.escape(q.id)}"]`);
      if (el) { el.classList.add('q-err'); el.querySelector('input,select,textarea')?.focus(); }
    };
    for (const q of qs) {
      if (!condOk(q.si, rep)) continue;               // question masquée : ignorée
      let v = rep[q.id];
      if (q.obligatoire && vide(v)) return err(t('e_requis', { q: q.question }), q);
      if (vide(v)) { envoi[q.id] = choixMultiple(q) ? [] : ''; continue; }
      if (q.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return err(t('e_email'), q);
      if (q.type === 'nombre') {
        const n = Number(v);
        if (!Number.isFinite(n) || n < q.min || n > q.max) return err(t('e_nombre', { q: q.question, min: q.min, max: q.max }), q);
        v = Math.round(n);
      }
      envoi[q.id] = v;
    }
    if (!C.apiUrl) return err(t('e_demo'));
    btn.disabled = true; btn.textContent = t('envoi');
    try {
        const deja = formsFaits()[form];
        const jeton = deja && deja.j && !String(deja.j).startsWith('d:') ? deja.j : nouveauJeton();   // même appareil = même jeton
        const body = { type: form, langue: LANG, jeton, website: new FormData(f).get('website') || '', reponses: envoi };
      const r = await fetch(C.apiUrl, { method: 'POST', body: JSON.stringify(body) });
      const res = await r.json();
      if (!res.ok) throw new Error(res.error || 'Erreur');
        f.reset(); majConditions(f);
        /* Mémoire de l'appareil : réponses courtes (choix) pour les déblocages conditionnels */
        const courtes = {};
        qs.forEach(q => { if (['choix', 'ouinon', 'liste', 'cases', 'pastilles'].includes(q.type) && envoi[q.id] !== undefined) courtes[q.id] = envoi[q.id]; });
        marquerForm(form, jeton, courtes);
        let texte;
        if (form === 'presence' && res.dossard) {
          const d = { num: res.dossard, nom: String(envoi.nom || '').trim(), j: jeton };
          localStorage.setItem(DOSSARD_KEY, JSON.stringify(d)); showDossard(d);
          texte = t('ok_dossard', { n: String(res.dossard).padStart(3, '0') });
          toast(t('toast_dossard'), 5000);
          coachEvent('dossard', { n: res.dossard });
        } else {
          if (form === 'presence') { localStorage.removeItem(DOSSARD_KEY); hideDossard(); }   // réponse « Non » : pas de dossard
          texte = form === 'hebergement' ? t('ok') + ' ' + t('ok_matos') : t('ok');
          if (form === 'hebergement') coachEvent('hebergement');          // V3.28.0 — confirmation par Merlin
        }
          msg.textContent = texte; msg.classList.add('ok');
          majTamponsSections();
        /* Une section dépend de ce formulaire ? On la débloque tout de suite */
        if (RAW && rerenderSiDeblocage()) {
          const nf = document.querySelector(`form.form[data-type="${CSS.escape(form)}"] .form-msg`);
          if (nf) { nf.textContent = texte; nf.className = 'form-msg ok'; }
        }
    } catch (e) {
      err(String(e.message || '').startsWith('requis:') ? t('e_requis', { q: e.message.slice(7) }) : t('e_envoi'));
    } finally { btn.disabled = false; btn.textContent = label; }
  }

  /* ---------- Visionneuse : flèches, clavier, glisser du doigt ---------- */
  let lbList = [], lbIdx = 0;
  function lbShow(i) {
    if (!lbList.length) return;
    lbIdx = (i + lbList.length) % lbList.length;
    $('#lbImg').src = sized(lbList[lbIdx], 2400);
    const multi = lbList.length > 1;
    $('#lbPrev').hidden = !multi; $('#lbNext').hidden = !multi;
    $('#lbCount').textContent = multi ? `${lbIdx + 1} / ${lbList.length}` : '';
    if (multi) [lbIdx - 1, lbIdx + 1].forEach(k => { const im = new Image(); im.src = sized(lbList[(k + lbList.length) % lbList.length], 2400); });
  }
  function initLightbox() {
    document.addEventListener('click', e => {
      const img = e.target.closest('img[data-zoom]'); if (!img) return;
      const zone = img.closest('.strip-track, .stage-photos, .grid') || img.parentElement;
      const full = el => el.dataset.full || el.src;
      lbList = [...new Set([...zone.querySelectorAll('img[data-zoom]')].map(full))];   // bandeaux : photos dédoublonnées
      $('#lightbox').hidden = false; document.body.style.overflow = 'hidden';
      lbShow(Math.max(0, lbList.indexOf(full(img))));
    });
    const closeLb = () => { $('#lightbox').hidden = true; $('#lbImg').src = ''; document.body.style.overflow = ''; };
    $('#lbClose').addEventListener('click', closeLb);
    $('#lbPrev').addEventListener('click', ev => { ev.stopPropagation(); lbShow(lbIdx - 1); });
    $('#lbNext').addEventListener('click', ev => { ev.stopPropagation(); lbShow(lbIdx + 1); });
    $('#lightbox').addEventListener('click', e => { if (e.target.id === 'lightbox') closeLb(); });
    addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (!$('#lightbox').hidden) closeLb(); $('#iosModal').hidden = true; }
      if ($('#lightbox').hidden) return;
      if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    });
    let x0 = null, y0 = null;
    $('#lightbox').addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    $('#lightbox').addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) lbShow(lbIdx + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* ---------- Navigation interne sans « #ancre » dans l'adresse ---------- */
  function goTo(id) {
     if (id === 'bookCover') { window.BroceliandeCover?.reopen(); return; }
     if (id === 'top') return scrollTo({ top: 0, behavior: 'smooth' });
     const target = document.getElementById(id); if (!target) return;
     const navHeight = document.getElementById('nav')?.getBoundingClientRect().height || 0;
     const breathingRoom = matchMedia('(max-width:600px)').matches ? 10 : 18;
     const top = Math.max(0, target.getBoundingClientRect().top + scrollY - navHeight - breathingRoom);
     scrollTo({ top, behavior: 'smooth' });
   }
  function initAnchors() {
    document.addEventListener('click', ev => {
      const coverButton = ev.target.closest('[data-book-cover]');
      if (coverButton) { ev.preventDefault(); window.BroceliandeCover?.reopen(); return; }
      const a = ev.target.closest('a[href^="#"]'); if (!a) return;
      const id = a.getAttribute('href').slice(1); if (!id) return;
      ev.preventDefault(); goTo(id);
    });
  }

  /* ---------- Rendu complet (rejouable sans doublon) ---------- */
  const formulaireEnCours = () => [...document.querySelectorAll('form.form')].some(f =>
    [...f.elements].some(el => (el.type === 'radio' || el.type === 'checkbox') ? el.checked !== el.defaultChecked
      : (el.name && el.name !== 'website' && 'defaultValue' in el && el.value !== el.defaultValue)));
    function renderAll(d, maj, force) {
      const sig = JSON.stringify(d);
      if (sig === DATA_SIG && !force) return false;
      if (maj && formulaireEnCours()) return false;    // l'invité remplit un formulaire : on ne touche à rien
      RAW = d; DATA_SIG = sig; DATA = prepare(JSON.parse(sig));
    renderCoverSettings(); renderHero(); renderProgrammeIntro(); renderMemoryRibbon(); renderNav(); renderProgress(); renderPanel(); renderParchmentMap(); renderSections(); renderGalerie(); initScrollSpy(); initStrips();
    appliquerCorrectionsPage(false);
    motsComposesInsecables(); emojisDroits(); appliquerTypographieStudio(); ajusterLignes(); ajusterInscriptionCouverturePc();
    document.body.classList.remove('chargement');
    return true;
  }

    /* Re-calcule les déblocages personnels ; re-dessine seulement si quelque chose change */
    function rerenderSiDeblocage() {
      const avant = DATA.etapes.map(e => e.id + ':' + statut(e)).join('|');
      const apres = prepare(JSON.parse(JSON.stringify(RAW))).etapes.map(e => e.id + ':' + statut(e)).join('|');
      if (avant === apres) return false;
      renderAll(RAW, false, true);
      setTimeout(announceNew, 1800);
      return true;
    }

    /* Vérifie auprès du Sheet que les réponses mémorisées sur l'appareil existent encore
       (réponses effacées dans le Sheet → dossard et déblocages retirés de l'appareil) */
    async function verifierMemoire() {
      if (!C.apiUrl) return;
      const f = formsFaits(), dos = lireJSON(DOSSARD_KEY, null), q = {};
      Object.keys(f).forEach(k => { if (f[k] && f[k].j) q[k] = f[k].j; });
      if (dos && !q.presence) q.presence = dos.j || ('d:' + dos.num + ':' + (dos.nom || ''));   // dossard d'avant la V1.9
      if (!Object.keys(q).length) return;
      try {
        const r = await fetch(C.apiUrl + (C.apiUrl.includes('?') ? '&' : '?') + 'action=verif&j=' + encodeURIComponent(JSON.stringify(q)) + '&t=' + Date.now());
        const res = await r.json();
        if (!res || res.ok !== true || !res.forms) return;          // pas de réponse fiable : on ne touche à rien
        const ff = formsFaits();
        Object.keys(q).forEach(k => {
          if (res.forms[k] === false) delete ff[k];
          else if (res.forms[k] === true && !ff[k]) ff[k] = { j: q[k], r: k === 'presence' ? { presence: 'Oui' } : {} };
        });
        localStorage.setItem(FORMS_KEY, JSON.stringify(ff));
        majTamponsSections();
        if (res.dossard && res.dossard.num) {
          const d = { num: res.dossard.num, nom: res.dossard.nom || (dos && dos.nom) || '', j: ff.presence && ff.presence.j };
          localStorage.setItem(DOSSARD_KEY, JSON.stringify(d)); showDossard(d);
        } else { localStorage.removeItem(DOSSARD_KEY); hideDossard(); }
        if (RAW) rerenderSiDeblocage();
      } catch (e) {}
    }

    /* ---------- Démarrage ---------- */
  /* ---------- Coach Merlin : AUCUN fichier Coach chargé au démarrage ----------
     Le module (assets/coach/coach.js + coach.webp) n'est téléchargé qu'au moment
     de la 1re apparition (25-50 s après l'ouverture, navigateur au repos) ou après une action de l'invité. */
  const T0 = performance.now();
  let coachProm = null, coachPlanifie = false, coachPending = null;
  function coachCfg() {
    const p = (DATA && DATA.parametres) || {}, d = C.coach || {};
    const v = (k, def) => { const n = num(p['coach_' + k]); return n === null ? def : n; };
    const b = (k, def) => { const x = norm(p['coach_' + k]); return x ? ['oui', '1', 'true', 'vrai', 'yes', 'si'].includes(x) : def; };
    return { active: b('active', d.active !== false), mobile: b('mobile', d.mobile !== false), evenements: b('evenements', d.evenements !== false),
      delaiMin: v('delai_min', d.delaiMin ?? 25), delaiMax: v('delai_max', d.delaiMax ?? 50),
      intervalleMin: v('intervalle_min', d.intervalleMin ?? 120), intervalleMax: v('intervalle_max', d.intervalleMax ?? 300),
      maxVisite: v('max_visite', d.maxVisite ?? 3), taillePc: v('taille_pc', d.taillePc ?? 230), tailleMobile: v('taille_mobile', d.tailleMobile ?? 160),
      textePc: typoValeur('coach','pc'), texteTablette: typoValeur('coach','tablette'), texteMobile: typoValeur('coach','mobile') };
  }
  const coachParam = () => new URLSearchParams(location.search).get('coach');
  const coachOff = () => localStorage.getItem('utmb_coach_off') === '1';
  function coachPossible(cfg) {
    if (!cfg.active || coachOff() || coachParam() === '0') return false;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    if (!cfg.mobile && matchMedia('(max-width:820px)').matches) return false;
    return true;
  }
  function chargerCoach() {
    if (coachProm) return coachProm;
    coachProm = new Promise((ok, ko) => {
      const s = document.createElement('script'); s.src = 'assets/coach/coach.js?v=' + C.version; s.async = true;
      s.onload = () => {
        if (!window.UTMB_COACH) return ko();
        window.UTMB_COACH.init({ lang: LANG, cfg: coachCfg(), goTo, onToggle: majCoachToggle });
        ok(window.UTMB_COACH);
      };
      s.onerror = () => { coachProm = null; ko(); };
      document.head.appendChild(s);
    });
    return coachProm;
  }
  const auRepos = fn => ('requestIdleCallback' in window) ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 300);
  const alea = (a, b) => (a + Math.random() * Math.max(0, b - a)) * 1000;
  /* V3.15.0 — Coach n'apparaît jamais pendant le prologue de Merlin.
     S'il devait apparaître pendant celui-ci, il attend la fin du prologue + le délai indiqué. */
  function apresPrologue(fn, delaiMs) {
    const P = window.BroceliandePrologue;
    if (!P || !P.enCours()) return fn();
    addEventListener('broceliande:prologue-fin', () => setTimeout(fn, delaiMs || 0), { once: true });
  }
  function planifierCoach() {
    majCoachToggle();
    if (coachParam() === 'demo') {                       // contrôle qualité : les 7 animations à la suite
      setTimeout(() => chargerCoach().then(m => m.demo()).catch(() => {}), 3000);
      return;
    }
    if (coachPlanifie) return;
    const cfg = coachCfg();
    if (!coachPossible(cfg)) return;
    coachPlanifie = true;
    setTimeout(() => apresPrologue(() => auRepos(() => chargerCoach().then(m => {
      if (coachPending) { const p = coachPending; coachPending = null; m.evenement(p.type, p.info); m.start(alea(cfg.intervalleMin, cfg.intervalleMax) / 1000); }
      else m.start();
    }).catch(() => {})), alea(cfg.delaiMin, cfg.delaiMax)), alea(cfg.delaiMin, cfg.delaiMax));
  }
  function coachEvent(type, info) {
    const cfg = coachCfg();
    if (!coachPossible(cfg) || !cfg.evenements) return;
    const age = performance.now() - T0;
    /* Pendant les 15 premières secondes : l'événement attend la 1re apparition programmée (aucun chargement au démarrage) */
    if (age < 15000 && !coachProm) { coachPending = { type, info }; return; }
    apresPrologue(() => auRepos(() => chargerCoach().then(m => m.evenement(type, info)).catch(() => {})), 4000);
  }
  function majCoachToggle() {
    const btn = $('#coachToggle'); if (!btn) return;
    const cfg = coachCfg();
    btn.hidden = !cfg.active || matchMedia('(prefers-reduced-motion: reduce)').matches;
    btn.textContent = t(coachOff() ? 'coach_on' : 'coach_off');
    const emb = $('#coachEmbeter');
    if (emb) { emb.hidden = btn.hidden; emb.textContent = t('coach_embeter'); }
  }
  function initCoachToggle() {
    /* V3.18.0 — « Embêter le coach » : une animation tirée au sort, même si Coach est masqué. */
    const emb = $('#coachEmbeter');
    if (emb) emb.addEventListener('click', () => { chargerCoach().then(m => m.embeter && m.embeter()).catch(() => {}); });
    const btn = $('#coachToggle'); if (!btn) return;
    btn.addEventListener('click', () => {
      if (coachOff()) {
        localStorage.removeItem('utmb_coach_off'); majCoachToggle();
        chargerCoach().then(m => m.coucou()).catch(() => {});
        coachPlanifie = false; planifierCoach();
      } else {
        localStorage.setItem('utmb_coach_off', '1'); majCoachToggle();
        if (window.UTMB_COACH) window.UTMB_COACH.masquer();
      }
    });
  }

  async function start() {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const y = sessionStorage.getItem(SCROLL_KEY);
    if (y === null) {                                 // lancement normal : toujours sur l'accueil
      if (location.hash) history.replaceState(null, '', location.pathname + location.search);
      scrollTo(0, 0);
    }
    applyStaticI18n();
    renderHeroInstant();                              // titres + compte à rebours tout de suite
    initInstall(); initLightbox(); initAnchors(); initCoachToggle();
    const mobileQuery = matchMedia('(max-width:600px)');
    const refreshMobileStageWindow = () => updateMobileStageWindow(false);
    if (mobileQuery.addEventListener) mobileQuery.addEventListener('change', refreshMobileStageWindow);
    else if (mobileQuery.addListener) mobileQuery.addListener(refreshMobileStageWindow);
    const nav = $('#nav'), upd = () => nav.classList.toggle('scrolled', scrollY > 60);
    addEventListener('scroll', upd, { passive: true }); upd();
    addEventListener('resize', programmerTypographie, { passive: true });
    /* V3.17.0 — Liste → carte : l'étape est sélectionnée sur la carte ; si la carte n'est pas
       entièrement visible (mobile), la page défile jusqu'à elle. Carte → section : la pastille
       est mise en évidence puis la page descend jusqu'à la section (même verrouillée). */
    $('#parcours').addEventListener('click', ev => {
      const stage = ev.target.closest('[data-map-stage]');
      if (stage) {
        const id = stage.dataset.mapStage, reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
        selectStage(id, false, true);
        if (stage.closest('#mapMarkers')) { setTimeout(() => goTo(id), reduit ? 0 : 160); return; }
        const carte = document.getElementById('parchmentMap');
        if (!carte) return;
        const r = carte.getBoundingClientRect(), navH = document.getElementById('nav')?.getBoundingClientRect().height || 0;
        if (r.top >= navH - 2 && r.bottom <= innerHeight + 2) return;            // carte déjà à l'écran (PC)
        setTimeout(() => {
          const marge = (innerHeight - navH - r.height) / 2;                     // carte centrée si elle tient à l'écran
          const top = r.top + scrollY - navH - Math.max(8, marge);
          scrollTo({ top: Math.max(0, top), behavior: reduit ? 'auto' : 'smooth' });
        }, reduit ? 0 : 120);
        return;
      }
      const open = ev.target.closest('[data-map-go]');
      if (open) goTo(open.dataset.mapGo);
    });

    const cache = readCache();                         // permet aussi de corriger immédiatement l'écran d'accès
    if (cache) activerCorrections(cache.corrections || []);
    const frais = fetchData();                        // la requête part tout de suite, même pendant le code d'accès
    frais.then(d => { if (d) activerCorrections(d.corrections || []); }).catch(() => {});
    await gate();
    if (cache) { renderAll(cache); announceNew(); }   // visite suivante : tout s'affiche instantanément
    const d = await frais;
    if (d) { const premier = !DATA; renderAll(d, !premier); if (premier) announceNew(); }
    else if (!DATA) { renderAll(C.demo); announceNew(); }

      if (y !== null) { sessionStorage.removeItem(SCROLL_KEY); setTimeout(() => scrollTo({ top: +y, behavior: 'instant' }), 80); }
      verifierMemoire();
      planifierCoach();
  }
  start();
})();
~~~~

### `reglage.js`

~~~~javascript
/* BROCÉLIANDE V3.14.1 — mode réglage de la couverture.
   Chargé uniquement avec ?reglage=1 (jamais pour les invités).
   - Glisser l'inscription ou le chrono pour les déplacer ; molette dessus pour les agrandir.
   - Clic sur un élément puis clavier : flèches = 0,1 % · Maj+flèches = 1 % · +/− = taille · Échap = désélection.
   - « Profil réglé » : régler le profil d'un autre écran à distance (ex. Portrait depuis la fenêtre PC
     du banc) ; les autres fenêtres du banc se mettent à jour en direct.
   - Les réglages sont mémorisés sur cet ordinateur (un brouillon par profil) puis
     « Copier pour config.js » donne le bloc coverAnchors complet à coller.
   Aucune donnée envoyée, aucun impact sur le site publié tant que config.js n'est pas modifié. */
(() => {
  'use strict';
  const COVER = window.BroceliandeCover, G = COVER && COVER.geometrie, C = window.UTMB_CONFIG || {};
  const cover = document.getElementById('bookCover');
  if (!G || !cover || document.getElementById('reglageHote')) return;

  const NOMS = { paysage: 'Paysage — PC / tablette', portrait: 'Portrait — mobile' };
  const CHAMPS = [
    { groupe: 'Visuel d’accueil', k: 'frameZoom',  l: 'Zoom',                 pas: .01 },
    { groupe: 'Visuel d’accueil', k: 'frameX',     l: 'Recadrage horizontal', pas: .1 },
    { groupe: 'Visuel d’accueil', k: 'frameY',     l: 'Recadrage vertical',   pas: .1 },
    { groupe: 'Inscription',      k: 'titleSize',  l: 'Taille',               pas: .01 },
    { groupe: 'Inscription',      k: 'titleX',     l: 'Position horizontale', pas: .1 },
    { groupe: 'Inscription',      k: 'titleY',     l: 'Position verticale',   pas: .1 },
    { groupe: 'Chrono',           k: 'countdownWidth', l: 'Taille',           pas: .1 },
    { groupe: 'Chrono',           k: 'countdownX', l: 'Position horizontale', pas: .1 },
    { groupe: 'Chrono',           k: 'countdownY', l: 'Position verticale',   pas: .1 }
  ];
  const ORDRE = ['imageRatio','frameZoom','frameX','frameY','titleX','titleY','titleSize','titleWidth','countdownX','countdownY','countdownWidth'];

  /* ---------- Brouillons (un par profil, partagés entre les fenêtres du banc) ---------- */
  const cle = n => 'utmb_reglage_' + n;
  const lire = n => { try { return JSON.parse(localStorage.getItem(cle(n))) || null; } catch (e) { return null; } };
  const ecrire = (n, v) => { try { localStorage.setItem(cle(n), JSON.stringify(v)); } catch (e) {} };
  const effacer = n => { try { localStorage.removeItem(cle(n)); } catch (e) {} };
  const borne = (k, v) => { const [a, b] = G.BORNES[k]; return Math.min(b, Math.max(a, v)); };
  const arrondi = v => Math.round(v * 100) / 100;
  function depuisConfig(n) {
    const brut = Object.assign({}, G.DEFAUTS[n], (C.coverAnchors || {})[n] || {}), out = {};
    ORDRE.forEach(k => { const x = Number(brut[k]); out[k] = borne(k, Number.isFinite(x) ? x : G.DEFAUTS[n][k]); });
    return out;
  }
  G.definirSurcharge(n => lire(n));

  /* Profil réglé : celui de cet écran (auto) ou l'autre, réglé « à distance ». */
  let choix = 'auto';
  try { choix = sessionStorage.getItem('utmb_reglage_cible') || 'auto'; } catch (e) {}
  const cible = () => (choix === 'paysage' || choix === 'portrait') ? choix : G.profil();
  const local = () => cible() === G.profil();

  function modifier(k, v) {
    const n = cible(), d = Object.assign(G.valeurs(n), lire(n) || {});
    d[k] = arrondi(borne(k, v));
    ecrire(n, d); G.appliquer();
  }

  /* ---------- Panneau (Shadow DOM : isolé des styles et du Studio typographique du site) ---------- */
  const hote = document.createElement('div');
  hote.id = 'reglageHote';
  hote.style.cssText = 'position:fixed;z-index:2147483000;right:8px;bottom:8px;left:auto;top:auto';
  const root = hote.attachShadow({ mode: 'open' });
  root.innerHTML = `
  <style>
    :host{all:initial}
    *{box-sizing:border-box}
    .p{width:min(310px,calc(100vw - 16px));max-height:min(78vh,640px);display:flex;flex-direction:column;
       font:13px/1.35 "Segoe UI",Arial,sans-serif;color:#f3ead2;background:rgba(10,30,22,.96);
       border:1px solid #b88b45;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.5);overflow:hidden}
    .p.ferme{width:auto}
    .p.ferme .corps{display:none}
    .p.ferme .tete b{font-size:0}
    .p.ferme .tete b::before{content:"⚙";font-size:15px}
    .tete{display:flex;align-items:center;gap:6px;padding:8px 10px;background:#123b2b;border-bottom:1px solid rgba(184,139,69,.5)}
    .tete b{flex:1;color:#e3c37b;font-size:13px}
    button{font:inherit;color:#f3ead2;background:#1d4a37;border:1px solid rgba(227,195,123,.55);border-radius:7px;padding:5px 8px;cursor:pointer}
    button:hover{border-color:#e3c37b}
    button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #e3c37b;outline-offset:1px}
    .corps{overflow:auto;padding:8px 10px 10px;display:flex;flex-direction:column;gap:8px}
    .info{font-size:11.5px;color:#cbbd98}
    .info .mod{color:#ffcf70;font-weight:600}
    .info .dist{color:#9fe0b4;font-weight:600}
    fieldset{border:1px solid rgba(184,139,69,.35);border-radius:8px;margin:0;padding:6px 8px 8px}
    legend{padding:0 4px;color:#e3c37b;font-weight:600}
    .ligne{display:grid;grid-template-columns:1fr 64px;gap:2px 6px;align-items:center;margin-top:5px}
    .ligne label{grid-column:1/-1;font-size:11.5px;color:#d9ccaa}
    input[type=range]{width:100%;accent-color:#c9a05a}
    input[type=number]{width:64px;font:inherit;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:5px;padding:2px 4px}
    select{flex:1;font:inherit;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:5px;padding:2px 4px}
    .actions{display:flex;flex-wrap:wrap;gap:6px}
    .actions .main{background:#b88b45;color:#1b140a;font-weight:700;border-color:#b88b45}
    .chk{display:flex;gap:6px;align-items:center;font-size:12px}
    textarea{width:100%;height:120px;font:11px/1.3 Consolas,monospace;color:#10241e;background:#fff8e3;border:1px solid #b88b45;border-radius:6px;display:none}
    textarea.vu{display:block}
    .msg{min-height:16px;font-size:11.5px;color:#9fe0b4}
    .aide{margin:0;font-size:11px;color:#bfb08a}
  </style>
  <div class="p" id="p">
    <div class="tete"><b>⚙ Réglage couverture</b>
      <button type="button" id="pos" title="Panneau en haut / en bas">⇅</button>
      <button type="button" id="plier" title="Replier / déplier">–</button></div>
    <div class="corps">
      <label class="chk" for="cible">Profil réglé
        <select id="cible">
          <option value="auto">Celui de cet écran</option>
          <option value="paysage">Paysage — PC / tablette</option>
          <option value="portrait">Portrait — mobile</option>
        </select></label>
      <div class="info" id="info" aria-live="polite"></div>
      <p class="aide">Glisse l’inscription ou le chrono sur l’image (molette : taille). Clique un élément puis affine au clavier : flèches = 0,1 % · Maj+flèches = 1 % · +/− = taille · Échap = fin.</p>
      <div id="champs"></div>
      <label class="chk"><input type="checkbox" id="reperes"> Afficher les repères</label>
      <div class="actions">
        <button type="button" class="main" id="copier">Copier pour config.js</button>
        <button type="button" id="annuler" title="Revenir aux valeurs de config.js pour le profil réglé">Annuler ce profil</button>
      </div>
      <div class="msg" id="msg" role="status"></div>
      <textarea id="code" readonly aria-label="Bloc coverAnchors à coller dans config.js"></textarea>
    </div>
  </div>`;
  document.body.appendChild(hote);
  const $ = s => root.getElementById(s);

  /* Construction des champs par groupe */
  const groupes = {};
  CHAMPS.forEach(c => {
    if (!groupes[c.groupe]) {
      const fs = document.createElement('fieldset');
      fs.innerHTML = `<legend>${c.groupe}</legend>`;
      $('champs').appendChild(fs); groupes[c.groupe] = fs;
    }
    const [min, max] = G.BORNES[c.k], id = 'f_' + c.k;
    const div = document.createElement('div'); div.className = 'ligne';
    div.innerHTML = `<label for="${id}">${c.l}</label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${c.pas}">
      <input type="number" id="${id}_n" min="${min}" max="${max}" step="${c.pas}" aria-label="${c.groupe} — ${c.l}">`;
    groupes[c.groupe].appendChild(div);
    const r = div.querySelector('input[type=range]'), nb = div.querySelector('input[type=number]');
    r.addEventListener('input', () => { nb.value = r.value; modifier(c.k, parseFloat(r.value)); });
    nb.addEventListener('change', () => {
      const v = parseFloat(String(nb.value).replace(',', '.'));
      if (!Number.isFinite(v)) { rafraichir(); return; }
      modifier(c.k, v);
    });
  });

  function rafraichir() {
    const n = cible(), v = G.valeurs(n), base = depuisConfig(n);
    CHAMPS.forEach(c => {
      const r = $('f_' + c.k), nb = $('f_' + c.k + '_n');
      if (root.activeElement !== r) r.value = v[c.k];
      if (root.activeElement !== nb) nb.value = v[c.k];
    });
    const modifie = ORDRE.some(k => Math.abs(v[k] - base[k]) > 1e-9);
    const vis = cover.querySelector('.book-cover-visual'), b = vis ? vis.getBoundingClientRect() : null;
    $('info').innerHTML = `Profil réglé : <b>${NOMS[n]}</b>` +
      (local() ? '' : '<br><span class="dist">↗ Réglage à distance : regarde la fenêtre de ce profil</span>') +
      `<br>Cet écran ${innerWidth}×${innerHeight} · image ${b ? Math.round(b.width) + '×' + Math.round(b.height) : '?'} px` +
      (modifie ? '<br><span class="mod">● Réglages non reportés dans config.js</span>' : '<br>= valeurs de config.js');
  }
  addEventListener('broceliande:cover-geometry', rafraichir);
  addEventListener('storage', e => { if (e.key && e.key.startsWith('utmb_reglage_')) { G.appliquer(); rafraichir(); } });

  $('cible').value = choix;
  $('cible').addEventListener('change', e => {
    choix = e.target.value;
    try { sessionStorage.setItem('utmb_reglage_cible', choix); } catch (err) {}
    document.body.classList.toggle('reglage-distant', !local());
    rafraichir();
  });

  /* ---------- Panneau : repli, position ---------- */
  $('plier').addEventListener('click', () => { const f = $('p').classList.toggle('ferme'); $('plier').textContent = f ? '+' : '–'; });
  $('pos').addEventListener('click', () => {
    const enHaut = hote.style.top !== 'auto';
    hote.style.top = enHaut ? 'auto' : '8px'; hote.style.bottom = enHaut ? '8px' : 'auto';
  });
  if (innerWidth < 600) { $('p').classList.add('ferme'); $('plier').textContent = '+'; }

  /* ---------- Repères ---------- */
  const st = document.createElement('style');
  st.textContent = `
    body.reglage-actif .cover-inscription-localized,body.reglage-actif .cover-countdown{pointer-events:auto!important;cursor:move!important;touch-action:none!important;user-select:none!important}
    body.reglage-actif.reglage-distant .cover-inscription-localized,body.reglage-actif.reglage-distant .cover-countdown{cursor:not-allowed!important}
    body.reglage-reperes .cover-inscription-localized{outline:1px dashed #7fe3a5!important;outline-offset:2px!important}
    body.reglage-reperes .cover-countdown{box-shadow:0 0 0 2px #7fe3a5!important}
    body.reglage-actif .reglage-choisi{outline:2px solid #ffcf70!important;outline-offset:3px!important}
    body.reglage-actif .book-cover-hit{cursor:default!important}`;
  document.head.appendChild(st);
  document.body.classList.add('reglage-actif');
  document.body.classList.toggle('reglage-distant', !local());
  $('reperes').addEventListener('change', e => document.body.classList.toggle('reglage-reperes', e.target.checked));

  /* La couverture ne s'ouvre pas en mode réglage (sécurité en plus de cover.js). */
  addEventListener('click', e => {
    if (e.composedPath().includes(hote)) return;
    if (cover.contains(e.target)) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- Glisser-déposer, molette et sélection directement sur l'image ---------- */
  const cibles = [
    { el: cover.querySelector('.cover-inscription-localized'), x: 'titleX', y: 'titleY', taille: 'titleSize', pasTaille: .02 },
    { el: cover.querySelector('.cover-countdown'), x: 'countdownX', y: 'countdownY', taille: 'countdownWidth', pasTaille: .5 }
  ].filter(c => c.el);

  let choisi = null;
  function selection(c) {
    cibles.forEach(x => x.el.classList.toggle('reglage-choisi', x === c));
    choisi = c;
  }

  cibles.forEach(c => {
    let depart = null;
    c.el.addEventListener('pointerdown', e => {
      e.preventDefault(); e.stopPropagation();
      if (!local()) { $('msg').textContent = 'Profil réglé ≠ cet écran : choisis « Celui de cet écran » pour agir ici.'; return; }
      selection(c);
      const vis = cover.querySelector('.book-cover-visual').getBoundingClientRect(), v = G.valeurs();
      depart = { px: e.clientX, py: e.clientY, x: v[c.x], y: v[c.y], w: vis.width, h: vis.height };
      try { c.el.setPointerCapture(e.pointerId); } catch (err) {}
    });
    c.el.addEventListener('pointermove', e => {
      if (!depart) return;
      const n = G.profil(), d = Object.assign(G.valeurs(n), lire(n) || {});
      d[c.x] = arrondi(borne(c.x, depart.x + (e.clientX - depart.px) / depart.w * 100));
      d[c.y] = arrondi(borne(c.y, depart.y + (e.clientY - depart.py) / depart.h * 100));
      ecrire(n, d); G.appliquer();
    });
    const fin = () => { depart = null; };
    c.el.addEventListener('pointerup', fin);
    c.el.addEventListener('pointercancel', fin);
    c.el.addEventListener('wheel', e => {
      e.preventDefault();
      if (!local()) return;
      modifier(c.taille, G.valeurs()[c.taille] + (e.deltaY < 0 ? c.pasTaille : -c.pasTaille));
    }, { passive: false });
  });

  /* ---------- Réglage fin au clavier sur l'élément sélectionné ---------- */
  addEventListener('keydown', e => {
    if (!choisi || !local() || e.composedPath().includes(hote)) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    const pas = e.shiftKey ? 1 : .1, v = G.valeurs();
    const pasT = choisi.pasTaille * (e.shiftKey ? 5 : 1) / 2;
    let k = null, val = 0;
    switch (e.key) {
      case 'ArrowLeft':  k = choisi.x; val = v[k] - pas; break;
      case 'ArrowRight': k = choisi.x; val = v[k] + pas; break;
      case 'ArrowUp':    k = choisi.y; val = v[k] - pas; break;
      case 'ArrowDown':  k = choisi.y; val = v[k] + pas; break;
      case '+': case '=': case 'PageUp':   k = choisi.taille; val = v[k] + pasT; break;
      case '-': case '_': case 'PageDown': k = choisi.taille; val = v[k] - pasT; break;
      case 'Escape': selection(null); return;
      default: return;
    }
    e.preventDefault(); e.stopPropagation();
    modifier(k, val);
  }, true);

  /* ---------- Export ---------- */
  function bloc() {
    const fmt = v => String(Math.round(v * 10000) / 10000);
    const prof = n => {
      const v = Object.assign(depuisConfig(n), lire(n) || {});
      return `    ${n}: {\n` +
        `      imageRatio: ${fmt(v.imageRatio)}, frameZoom: ${fmt(v.frameZoom)}, frameX: ${fmt(v.frameX)}, frameY: ${fmt(v.frameY)},\n` +
        `      titleX: ${fmt(v.titleX)}, titleY: ${fmt(v.titleY)}, titleSize: ${fmt(v.titleSize)}, titleWidth: ${fmt(v.titleWidth)},\n` +
        `      countdownX: ${fmt(v.countdownX)}, countdownY: ${fmt(v.countdownY)}, countdownWidth: ${fmt(v.countdownWidth)}\n    }`;
    };
    return `  coverAnchors: {\n${prof('paysage')},\n${prof('portrait')}\n  },`;
  }
  $('copier').addEventListener('click', async () => {
    const txt = bloc(), ta = $('code');
    ta.value = txt; ta.classList.add('vu');
    try { await navigator.clipboard.writeText(txt); $('msg').textContent = 'Copié ✔ — remplace le bloc coverAnchors de config.js.'; }
    catch (e) { ta.focus(); ta.select(); $('msg').textContent = 'Copie auto impossible : Ctrl+C sur le texte sélectionné.'; }
  });
  $('annuler').addEventListener('click', () => {
    effacer(cible()); G.appliquer(); rafraichir();
    $('msg').textContent = 'Profil revenu aux valeurs de config.js.';
  });

  window.BroceliandeReglage = Object.freeze({ bloc });
  rafraichir();
})();
~~~~

### `sw.js`

~~~~javascript
/* BROCÉLIANDE — service worker (appli installable + secours hors ligne)
   Stratégie « réseau d'abord » : les mises à jour du site sont toujours prises en compte. */
const CACHE = 'utmb-broceliande-v3.30.0';
const BASE = [
  './', 'index.html', 'style.css?v=3.30.0', 'app.js?v=3.30.0', 'i18n.js?v=3.30.0',
  'config.js?v=3.30.0', 'cover.js?v=3.30.0', 'prologue.js?v=3.30.0', 'manifest.webmanifest',
  'icons/icon-192.png', 'assets/cover/cover-main-v333.png', 'assets/cover/Accueil_Mobile_Reference_V2.0.jpg',
  'assets/book/page-vierge.webp', 'assets/book/page-vierge-gauche.webp', 'assets/book/parchment-full-v370.webp',
  'assets/map/carte-broceliande.webp'
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {}));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  }).catch(() => caches.match(req).then(m => m || caches.match('index.html'))));
});
~~~~

### `assets/coach/coach.js`

~~~~javascript
/* BROCÉLIANDE — Coach Merlin (moteur d'animation V2.4.2 préservé, visuel V3.11.0)
   V3.17.0 : le défilement n'écourte plus l'apparition (Merlin reste à sa place à l'écran
   et repart à la fin de son animation) ; il ne part plus vite que si l'invité commence à écrire.
   Bulle sur une seule ligne, émoji compris ; sinon, l'émoji reste collé au dernier mot.
   V3.28.0 : événement « hebergement » (confirmation après envoi du formulaire Hébergement).
   V3.30.0 : « Embêter le coach » — 4 répliques par animation (16 au total), tirées au sort.
   Module chargé À LA DEMANDE uniquement (jamais au démarrage de la page) par app.js.
   1 seule image (coach.webp) + animations Web Animations API (transform / opacity).
   7 animations : coucou, jumelles, montre, ravito (aléatoires) + dossard, deblocage, matos (événements). */
(() => {
  'use strict';
  if (window.UTMB_COACH) return;
  const BASE = (document.currentScript && document.currentScript.src.replace(/coach\.js.*$/, '')) || 'assets/coach/';
  const IMG = BASE + 'coach.webp?v=3.11.0';
  const RATIO = 1024 / 1536;                     // largeur / hauteur du Merlin fourni
  const VUES_KEY = 'utmb_coach_vues', OFF_KEY = 'utmb_coach_off';

  /* ---------- Pancartes FR / IT / ES ---------- */
  const TXT = {
    fr: { coucou: ['Coucou ! 👋', 'Salut la compagnie ! 👋', 'Toujours là ? Moi aussi ! 😄'],
          jumelles: ['Je garde un œil sur vous 👀', 'Marie et Lorenzo vous surveillent 👀', 'Je repère le prochain ravito… 🔭'],
          montre: ['Le chrono tourne, on avance ! ⏱️', 'Courage, la ligne approche !', 'Allez, on garde le rythme ! 💪'],
          ravito: ['Ravito bientôt ! 💧', 'Pense à bien t\'hydrater ! 💧', 'Une petite gorgée et on repart ! 🧃'],
          dossard: ['Bienvenue dans la course ! 🏅', 'Bienvenue dans la course ! Dossard n° {n} 🏅'],
          deblocage: ['Nouveau passage débloqué ! 🔓', 'Nouveau passage débloqué : {t} ! 🔓'],
          matos: ['N\'oublie pas de vérifier ton matos ! 🎒'],
          hebergement: ['Base vie validée, c\'est noté ! 🛏️', 'Ton couchage est enregistré ! 🛏️', 'Bien reçu pour la base vie ! ⛺'],
          /* V3.30.0 — une liste de répliques par animation (agacé, trépigne, sursaut, boude) */
          embeter: [
            ['Quoi encore ?! 😤', 'Encore toi ? Va plutôt t\'étirer ! 🙄', 'Tu cliques plus vite que tu ne cours ! 😏', 'Insiste encore et je te change en crapaud ! 🐸'],
            ['J\'ai pas l\'impression que tu sois prêt… 🤨', 'Tes mollets ne vont pas s\'entraîner seuls ! 🦵', 'Moins de clics, plus de fractionné ! ⏱️', 'Allez, 10 bornes et on en reparle ! 👟'],
            ['Tu crois que ton dossard va courir tout seul ? 🏃', 'Aaah ! J\'ai failli lâcher ma baguette ! 🪄', 'Tu m\'as fait rater mon sortilège ! ✨', 'Doucement, j\'ai des genoux de 1 500 ans ! 🧓'],
            ['Hé ! Je suis en pleine sieste de récup ! 😴', 'Pfff… je retourne coacher Arthur. 👑', 'Va donc chercher Excalibur, ça t\'occupera ! 🗡️', 'Je boude jusqu\'au prochain ravito. 🥨']
          ],
          voir: 'Voir', masquer: 'Masquer Coach' },
    it: { coucou: ['Ciao! 👋', 'Ciao a tutti! 👋', 'Ancora qui? Anch\'io! 😄'],
          jumelles: ['Vi tengo d\'occhio 👀', 'Marie e Lorenzo vi tengono d\'occhio 👀', 'Cerco il prossimo ristoro… 🔭'],
          montre: ['Il cronometro corre, avanti! ⏱️', 'Coraggio, il traguardo si avvicina!', 'Dai, teniamo il ritmo! 💪'],
          ravito: ['Ristoro in arrivo! 💧', 'Ricordati di bere! 💧', 'Un sorso e si riparte! 🧃'],
          dossard: ['Benvenuti in gara! 🏅', 'Benvenuti in gara! Pettorale n. {n} 🏅'],
          deblocage: ['Nuovo passaggio sbloccato! 🔓', 'Nuovo passaggio sbloccato: {t}! 🔓'],
          matos: ['Non dimenticare di controllare l\'attrezzatura! 🎒'],
          hebergement: ['Base vita confermata, preso nota! 🛏️', 'Il tuo alloggio è registrato! 🛏️', 'Ricevuto per la base vita! ⛺'],
          embeter: [
            ['Che c\'è ancora?! 😤', 'Ancora tu? Vai piuttosto a fare stretching! 🙄', 'Clicchi più veloce di quanto corri! 😏', 'Insisti ancora e ti trasformo in rospo! 🐸'],
            ['Non mi sembri molto pronto… 🤨', 'I polpacci non si allenano da soli! 🦵', 'Meno clic, più ripetute! ⏱️', 'Dai, 10 km e poi ne riparliamo! 👟'],
            ['Pensi che il pettorale corra da solo? 🏃', 'Aaah! Per poco non perdevo la bacchetta! 🪄', 'Mi hai fatto sbagliare l\'incantesimo! ✨', 'Piano, ho le ginocchia di 1500 anni! 🧓'],
            ['Ehi! Sono in pieno pisolino di recupero! 😴', 'Uffa… torno ad allenare Artù. 👑', 'Vai a cercare Excalibur, così ti tieni occupato! 🗡️', 'Tengo il broncio fino al prossimo ristoro. 🥨']
          ],
          voir: 'Vedi', masquer: 'Nascondi Coach' },
    es: { coucou: ['¡Hola! 👋', '¡Hola a todos! 👋', '¿Siguen ahí? ¡Yo también! 😄'],
          jumelles: ['Los tengo vigilados 👀', 'Marie y Lorenzo los están vigilando 👀', 'Busco el próximo avituallamiento… 🔭'],
          montre: ['El cronómetro corre, ¡a avanzar! ⏱️', '¡Ánimo, la meta se acerca!', '¡Vamos, mantengamos el ritmo! 💪'],
          ravito: ['¡Avituallamiento pronto! 💧', '¡No olvides hidratarte! 💧', '¡Un sorbo y seguimos! 🧃'],
          dossard: ['¡Bienvenidos a la carrera! 🏅', '¡Bienvenidos a la carrera! Dorsal n.º {n} 🏅'],
          deblocage: ['¡Nuevo punto desbloqueado! 🔓', '¡Nuevo punto desbloqueado: {t}! 🔓'],
          matos: ['¡No olvides revisar tu equipo! 🎒'],
          hebergement: ['¡Base de vida confirmada, anotado! 🛏️', '¡Tu alojamiento quedó registrado! 🛏️', '¡Recibido para la base de vida! ⛺'],
          embeter: [
            ['¡¿Qué pasa ahora?! 😤', '¿Otra vez tú? ¡Anda a elongar! 🙄', '¡Haces clic más rápido de lo que corres! 😏', '¡Insiste y te convierto en sapo! 🐸'],
            ['No te veo muy listo… 🤨', '¡Las pantorrillas no se entrenan solas! 🦵', '¡Menos clics, más series! ⏱️', '¡Ya, 10 km y después hablamos! 👟'],
            ['¿Crees que el dorsal va a correr solo? 🏃', '¡Aaah! ¡Casi se me cae la varita! 🪄', '¡Me hiciste fallar el hechizo! ✨', '¡Despacio, tengo rodillas de 1500 años! 🧓'],
            ['¡Oye! ¡Estoy en plena siesta de recuperación! 😴', 'Uf… vuelvo a entrenar a Arturo. 👑', '¡Anda a buscar Excalibur, así te entretienes! 🗡️', 'Me enojo hasta el próximo avituallamiento. 🥨']
          ],
          voir: 'Ver', masquer: 'Ocultar Coach' }
  };

  /* ---------- Les 7 animations ----------
     Coach conserve uniquement ses mouvements et ses bulles : aucun accessoire emoji n'est superposé au personnage. */
  const ANIMS = {
    coucou:    { cote: 'droite', duree: 3600 },
    jumelles:  { cote: 'any',    duree: 4200 },
    montre:    { cote: 'gauche', duree: 3800 },
    ravito:    { cote: 'any',    duree: 3800 },
    dossard:   { cote: 'bas',    duree: 4600 },
    deblocage: { cote: 'any',    duree: 4600 },
    matos:     { cote: 'bas',    duree: 4200 },
    /* V3.28.0 — confirmation après envoi du formulaire Hébergement */
    hebergement: { cote: 'bas',  duree: 4400 },
    /* V3.18.0 — « Embêter le coach » (bouton du pied de page) : un message par animation */
    agace:     { cote: 'any',    duree: 3400 },
    impatient: { cote: 'gauche', duree: 3600 },
    sursaut:   { cote: 'bas',    duree: 3600 },
    boude:     { cote: 'any',    duree: 3900 }
  };
  const EMBETER = ['agace', 'impatient', 'sursaut', 'boude'];          // même ordre que TXT.*.embeter
  let dernierEmbet = -1, derniereRepl = '';
  const ALEATOIRES = ['coucou', 'jumelles', 'montre', 'ravito'];

  let ctx = null, stage = null, anchor = null, busy = false, current = null, timer = null, lastKind = '';
  let suspenduJusqua = 0, imgReady = null, scrollBase = 0, scrollRaf = null, perchEl = null;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const T = () => TXT[ctx.lang] || TXT.fr;
  const mobile = () => matchMedia('(max-width:820px)').matches;
  const reduit = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desactive = () => localStorage.getItem(OFF_KEY) === '1';

  /* ---------- Styles (injectés au premier chargement du module) ---------- */
  function injectCss() {
    const s = document.createElement('style');
    s.textContent = `
.coach-stage{position:fixed;inset:0;z-index:70;pointer-events:none;overflow:hidden;contain:strict}
.coach-anchor{position:absolute;left:0;top:0;width:100%;height:0;will-change:transform}
.coach{position:absolute;top:0;left:0;will-change:transform}
.coach-body{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}
.coach-gest{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}
.coach-body img{transform-origin:50% 100%;width:100%;height:100%;display:block;pointer-events:auto;cursor:pointer;user-select:none;-webkit-user-drag:none;
  filter:drop-shadow(0 10px 14px rgba(20,30,24,.38)) drop-shadow(0 2px 3px rgba(0,0,0,.25))}
.coach-shadow{position:absolute;left:18%;right:18%;bottom:-2%;height:6%;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.35),transparent);filter:blur(2px)}
.coach-bubble{position:absolute;pointer-events:auto;width:max-content;max-width:calc(100vw - 16px);background:#fffdf8;color:#24382c;font:700 var(--coach-bubble-font-size,.92rem)/1.3 'Inter',system-ui,sans-serif;
  padding:.6rem .8rem;border-radius:16px;border:2px solid #24382c;box-shadow:0 10px 24px -10px rgba(0,0,0,.45);opacity:0;white-space:nowrap}
.coach-bubble.cb-2l{white-space:normal;max-width:min(300px,calc(100vw - 16px));text-wrap:balance}
.coach-bubble .cb-t{hyphens:none;word-break:normal;overflow-wrap:normal}
.coach-bubble::after{content:"";position:absolute;bottom:-9px;width:14px;height:14px;background:#fffdf8;border-right:2px solid #24382c;border-bottom:2px solid #24382c;transform:rotate(45deg)}
.coach-bubble.q-g::after{left:18px}.coach-bubble.q-d::after{right:18px}
.coach-bubble .cb-go{display:inline-block;margin-top:.35rem;font:700 var(--coach-button-font-size,.8rem) 'Inter',sans-serif;color:#fff;background:#b08d57;border:0;border-radius:999px;padding:.3rem .7rem;cursor:pointer}
.coach-bubble .cb-x{position:absolute;top:-10px;right:-10px;width:22px;height:22px;border-radius:50%;border:2px solid #24382c;background:#fff;color:#24382c;font:700 12px/1 sans-serif;cursor:pointer;display:grid;place-items:center;padding:0}
.coach-bubble .cb-x:focus-visible,.coach-bubble .cb-go:focus-visible{outline:3px solid #c9a66b;outline-offset:2px}
.coach-confetti{position:absolute;width:8px;height:12px;border-radius:2px;pointer-events:none}
.coach-nudge{display:inline-block;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
@media (max-width:820px){.coach-bubble{font-size:var(--coach-bubble-font-size,.82rem);padding:.5rem .65rem}}`;
    document.head.appendChild(s);
  }

  function build() {
    injectCss();
    stage = document.createElement('div'); stage.className = 'coach-stage'; stage.setAttribute('aria-live', 'polite');
    anchor = document.createElement('div'); anchor.className = 'coach-anchor';
    stage.appendChild(anchor); document.body.appendChild(stage);
    imgReady = new Promise(ok => { const i = new Image(); i.decoding = 'async'; i.onload = i.onerror = () => ok(); i.src = IMG; });
    /* L'invité commence à remplir un formulaire : Coach file aussitôt et se tait 90 s */
    const fuir = ev => {
      if (!ev.target.closest || !ev.target.closest('form')) return;
      suspenduJusqua = Date.now() + 90000;
      if (current) partir(true);
    };
    document.addEventListener('focusin', fuir, true);
    document.addEventListener('input', fuir, true);
    document.addEventListener('pointerdown', fuir, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden && current) partir(true); });
    addEventListener('scroll', suivreScroll, { passive: true });
  }

  /* V3.17.0 — Le défilement ne déplace plus Merlin et ne le fait plus partir : il reste à sa place
     à l'écran jusqu'à la fin de son animation. Seul effet : s'il était appuyé sur un titre,
     le titre est relâché dès que la page défile (le titre s'éloigne, Merlin reste). */
  function suivreScroll() {
    if (!current || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = null;
      if (current && perchEl && Math.abs(scrollY - scrollBase) > 12) pousserTitre(current, false);
    });
  }
  /* Texte de bulle : espaces insécables avant la ponctuation française et avant l'émoji final,
     pour que l'émoji ne se retrouve jamais seul sur une ligne. */
  function texteBulle(t) {
    return String(t)
      .replace(/ ([!?:;»])/g, '\u00A0$1')
      .replace(/« /g, '«\u00A0')
      .replace(/\s+((?:\p{Extended_Pictographic}|\uFE0F|\u200D)+)\s*$/u, '\u00A0$1');
  }

  /* ---------- Conditions d'apparition ---------- */
  function bloque(evenement) {
    if (desactive() || reduit() || document.hidden) return true;
    if (!evenement && Date.now() < suspenduJusqua) return true;
    if (mobile() && !ctx.cfg.mobile) return true;
    const vis = s => { const el = document.querySelector(s); return el && !el.hidden; };
    if (vis('#gate') || vis('#lightbox') || vis('#iosModal')) return true;
    const a = document.activeElement;
    if (!evenement && a && a.closest && a.closest('form') && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return true;
    return false;
  }

  /* Un titre visible au milieu de l'écran ? Coach vient s'y percher (interaction avec le texte) */
  function titreVisible() {
    const zone = [innerHeight * 0.22, innerHeight * 0.72];
    const cands = [...document.querySelectorAll('.stage h2, .section-head h2, .intro-message')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.height && r.top > zone[0] && r.bottom < zone[1] && !el.closest('.stage.locked .stage-body');
    });
    return cands.length ? pick(cands) : null;
  }

  /* ---------- Construction d'une apparition ---------- */
  function creer(kind, texte, opts) {
    const a = ANIMS[kind];
    const H = Math.round(mobile() ? ctx.cfg.tailleMobile : ctx.cfg.taillePc), W = Math.round(H * RATIO);
    let cote = a.cote === 'any' ? (Math.random() < 0.5 ? 'gauche' : 'droite') : a.cote;
    const el = document.createElement('div'); el.className = 'coach';
    el.style.width = W + 'px'; el.style.height = H + 'px';
    el.innerHTML = `<div class="coach-shadow"></div><div class="coach-body"><div class="coach-gest"><img src="${IMG}" alt="Coach Merlin" draggable="false"></div></div>`;
    /* Position */
    perchEl = null;
    let x, y;
    if (cote === 'bas') {
      x = Math.round(rnd(0.08, 0.92) * innerWidth - W / 2);
      x = Math.max(4, Math.min(innerWidth - W - 4, x));
      y = innerHeight - H * 0.8;
      const toast = document.querySelector('#toast.show');            // ne pas se cacher derrière un message
      if (toast) y = Math.min(y, innerHeight - toast.offsetHeight - 28 - H * 0.98);
    } else {
      const titre = opts && opts.libre ? null : titreVisible();
      if (titre) {
        perchEl = titre;
        const r = titre.getBoundingClientRect();
        y = r.top + r.height / 2 - H * 0.55;
      } else y = rnd(0.32, 0.62) * innerHeight - H / 2;
      y = Math.max(70, Math.min(innerHeight - H * 0.85, y));
      x = cote === 'gauche' ? -W * 0.34 : innerWidth - W * 0.66;
    }
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    el.dataset.cote = cote;

    /* Bulle */
    const b = document.createElement('div');
    b.className = 'coach-bubble ' + (cote === 'droite' ? 'q-d' : 'q-g');
    b.setAttribute('role', 'status');
    b.innerHTML = `<span class="cb-t"></span><button type="button" class="cb-x" aria-label="${T().masquer}" title="${T().masquer}">✕</button>`;
    b.querySelector('.cb-t').textContent = texteBulle(texte);
    if (opts && opts.go) {
      const g = document.createElement('button'); g.type = 'button'; g.className = 'cb-go'; g.textContent = T().voir + ' →';
      g.addEventListener('click', () => { opts.go(); partir(); });
      b.appendChild(document.createElement('br')); b.appendChild(g);
    }
    b.querySelector('.cb-x').addEventListener('click', () => { localStorage.setItem(OFF_KEY, '1'); ctx.onToggle && ctx.onToggle(false); partir(true); });
    el.appendChild(b);
    el.querySelector('img').addEventListener('click', () => sauterEtPartir());
    return { el, b, cote, W, H, kind, x, y };
  }

  function placerBulle(c) {
    const b = c.b;
    b.classList.remove('cb-2l');
    if (b.offsetWidth > innerWidth - 16) b.classList.add('cb-2l');          // ne tient pas : 2 lignes, émoji collé au dernier mot
    const bw = b.offsetWidth || 200, bh = b.offsetHeight || 50;
    let left = c.cote === 'droite' ? c.W * 0.25 - bw : c.W * 0.6;      // bulle toujours côté écran
    if (c.cote === 'bas') left = c.W * 0.62;
    let top = -bh - 6 + c.H * 0.06;
    /* bulle toujours dans l'écran */
    const ox = c.x, oy = c.y;
    const finalX = ox;
    if (finalX + left + bw > innerWidth - 8) left = innerWidth - 8 - bw - finalX;
    if (finalX + left < 8) left = 8 - finalX;
    if (oy + top < 64) top = c.H * 0.35;
    b.style.left = left.toFixed(1) + 'px'; b.style.top = top.toFixed(1) + 'px';
    b.classList.toggle('q-d', left < 0); b.classList.toggle('q-g', left >= 0);
  }

  /* ---------- Mouvements ---------- */
  const EASE_IN = 'cubic-bezier(.34,1.45,.64,1)', EASE_OUT = 'cubic-bezier(.5,0,.75,0)';
  function entree(c) {
    const body = c.el.querySelector('.coach-body');
    if (c.cote === 'bas') return body.animate([{ transform: `translateY(${c.H * 0.85}px)` }, { transform: 'translateY(0)' }],
      { duration: 650, easing: EASE_IN, fill: 'both' });
    const dx = c.cote === 'gauche' ? -c.W * 0.7 : c.W * 0.7;
    const lean = c.cote === 'gauche' ? 7 : -7;
    return body.animate([
      { transform: `translateX(${dx}px) rotate(0deg)` },
      { transform: `translateX(${dx * -0.04}px) rotate(${lean * 1.3}deg)`, offset: .7 },
      { transform: `translateX(0) rotate(${lean}deg)` }],
      { duration: 700, easing: EASE_IN, fill: 'both' });
  }
  function sortie(c, rapide) {
    const body = c.el.querySelector('.coach-body');
    const d = rapide ? 230 : 520;
    if (c.cote === 'bas') return body.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${c.H * 0.95}px)` }],
      { duration: d, easing: EASE_OUT, fill: 'forwards' });
    const dx = c.cote === 'gauche' ? -c.W * 0.75 : c.W * 0.75, lean = c.cote === 'gauche' ? 7 : -7;
    return body.animate([{ transform: `translateX(0) rotate(${lean}deg)` }, { transform: `translateX(${dx}px) rotate(0deg)` }],
      { duration: d, easing: EASE_OUT, fill: 'forwards' });
  }
  function respiration(c) {
    const img = c.el.querySelector('img');
    return img.animate([{ transform: 'scale(1,1)' }, { transform: 'scale(1.012,0.988)' }, { transform: 'scale(1,1)' }],
      { duration: 1600, iterations: Infinity, easing: 'ease-in-out' });
  }
  function bulle(c, on) {
    return c.b.animate(on
      ? [{ opacity: 0, transform: 'translateY(8px) scale(.85)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }]
      : [{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px) scale(.9)' }],
      { duration: on ? 320 : 200, easing: on ? EASE_IN : 'ease-in', fill: 'forwards' });
  }

  /* Gestuelle propre à chaque animation (après l'entrée) */
  function geste(c) {
    const img = c.el.querySelector('.coach-gest');
    const lean = c.cote === 'gauche' ? 7 : c.cote === 'droite' ? -7 : 0;
    const R = d => `rotate(${d}deg)`;
    switch (c.kind) {
      case 'coucou':   // la patte levée salue : balancier du buste
        return img.animate([R(0), R(-6), R(5), R(-6), R(5), R(-3), R(0)].map(t => ({ transform: t })),
          { duration: 1500, easing: 'ease-in-out' });
      case 'jumelles': // scrute l'horizon lentement
        return img.animate([R(0), R(-5), R(-5), R(5), R(5), R(0)].map((t, i) => ({ transform: t, offset: [0, .2, .45, .65, .9, 1][i] })),
          { duration: 2400, easing: 'ease-in-out' });
      case 'montre':   // tapote la montre, impatient
        return img.animate([0, -7, 0, -7, 0, -7, 0].map(v => ({ transform: `translateY(${v}px)` })), { duration: 1500, easing: 'ease-in-out', delay: 200 });
      case 'ravito':   // mouvement du buste, sans accessoire superposé
        return img.animate([R(0), R(-10), R(-10), R(2), R(0)].map((t, i) => ({ transform: t, offset: [0, .25, .7, .85, 1][i] })),
          { duration: 1900, easing: 'ease-in-out' });
      case 'dossard':  // saute de joie (2 sauts avec écrasement à l'atterrissage) + confettis
        confettis(c);
        return img.animate([
          { transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.06,.92)', offset: .1 },
          { transform: 'translateY(-34px) scale(.96,1.05)', offset: .3 }, { transform: 'translateY(0) scale(1.07,.92)', offset: .48 },
          { transform: 'translateY(-26px) scale(.97,1.04)', offset: .68 }, { transform: 'translateY(0) scale(1.05,.95)', offset: .86 },
          { transform: 'translateY(0) scale(1,1)' }], { duration: 1500, easing: 'ease-in-out' });
      case 'deblocage': // pointe le contenu : penché vers l'écran + cadenas qui s'ouvre
        return img.animate([R(0), R(-lean * 0.9), R(-lean * 0.3), R(-lean * 0.9), R(0)].map(t => ({ transform: t })),
          { duration: 1700, easing: 'ease-in-out' });
      case 'agace':    // secoue la tête, agacé
        return img.animate([0, -7, 7, -7, 7, -5, 5, 0].map(v => ({ transform: `translateX(${v}px) rotate(${v / 3}deg)` })),
          { duration: 750, iterations: 2, easing: 'ease-in-out' });
      case 'impatient': // trépigne
        return img.animate([0, -9, 0, -9, 0, -9, 0, -9, 0].map(v => ({ transform: `translateY(${v}px)` })), { duration: 1500, easing: 'ease-in-out' });
      case 'sursaut':  // bondit de surprise
        return img.animate([
          { transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(0) scale(1.08,.9)', offset: .12 },
          { transform: 'translateY(-58px) scale(.94,1.07)', offset: .38 }, { transform: 'translateY(0) scale(1.08,.9)', offset: .7 },
          { transform: 'translateY(0) scale(1,1)' }], { duration: 1100, easing: 'ease-in-out' });
      case 'boude':    // tourne le dos, vexé, puis revient
        return img.animate([
          { transform: 'scaleX(1)' }, { transform: 'scaleX(-1)', offset: .15 }, { transform: 'scaleX(-1) rotate(4deg)', offset: .45 },
          { transform: 'scaleX(-1) rotate(-2deg)', offset: .8 }, { transform: 'scaleX(1)' }], { duration: 2300, easing: 'ease-in-out' });
      case 'hebergement': // hoche la tête, satisfait, puis petit saut
        return img.animate([
          { transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(0) rotate(-5deg)', offset: .15 },
          { transform: 'translateY(0) rotate(4deg)', offset: .3 }, { transform: 'translateY(0) rotate(-3deg)', offset: .45 },
          { transform: 'translateY(0) rotate(0) scale(1.05,.94)', offset: .6 }, { transform: 'translateY(-26px) scale(.97,1.04)', offset: .78 },
          { transform: 'translateY(0) scale(1,1)' }], { duration: 1600, easing: 'ease-in-out' });
      case 'matos':    // fouille son sac : petites secousses
        return img.animate([R(0), R(3), R(-3), R(3), R(-3), R(0)].map(t => ({ transform: t })), { duration: 1400, easing: 'ease-in-out', delay: 300 });
    }
    return null;
  }

  function confettis(c) {
    const cols = ['#b08d57', '#24382c', '#c0563b', '#e0b56e', '#6b7f5a', '#ffffff'];
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('span'); p.className = 'coach-confetti';
      p.style.background = pick(cols); p.style.left = (c.W * 0.5) + 'px'; p.style.top = (c.H * 0.25) + 'px';
      c.el.appendChild(p);
      const ang = rnd(-Math.PI * 0.95, -Math.PI * 0.05), dist = rnd(c.H * 0.4, c.H * 0.9);
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
                 { transform: `translate(${dx}px,${dy}px) rotate(${rnd(180, 540)}deg)`, opacity: 1, offset: .6 },
                 { transform: `translate(${dx * 1.1}px,${dy + c.H * 0.6}px) rotate(${rnd(540, 900)}deg)`, opacity: 0 }],
        { duration: rnd(1300, 1900), easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).finished.then(() => p.remove(), () => p.remove());
    }
  }

  /* Le titre visé réagit discrètement quand Coach s'y appuie */
  function pousserTitre(c, on) {
    if (!perchEl) return;
    if (on) { perchEl.classList.add('coach-nudge'); perchEl.style.transform = `translateX(${c.cote === 'gauche' ? 6 : -6}px)`; }
    else { perchEl.style.transform = ''; const el = perchEl; perchEl = null; setTimeout(() => el.classList.remove('coach-nudge'), 400); }
  }

  /* ---------- Lecture d'une animation ---------- */
  const EVENEMENTS = ['dossard', 'deblocage', 'matos'];
  async function jouer(kind, texte, opts) {
    if (busy) {
      if (!(opts && opts.prioritaire)) return false;
      if (current && EMBETER.includes(current.kind) && EMBETER.includes(kind)) return false;   // clics répétés : une seule à la fois
      if (current && ALEATOIRES.includes(current.kind)) await partir(true);   // un événement interrompt une apparition aléatoire
      while (busy) await attendre(150);                                       // …mais attend la fin d'un autre événement
    }
    if (!(opts && opts.force) && bloque(opts && opts.prioritaire)) return false;
    busy = true; lastKind = kind;
    await imgReady;
    const c = creer(kind, texte, opts);
    current = c; scrollBase = scrollY; anchor.style.transform = 'translate3d(0,0,0)';
    anchor.appendChild(c.el);
    placerBulle(c);
    try {
      const breathe = respiration(c);
      await entree(c).finished;
      if (current !== c) return true;
      pousserTitre(c, true);
      bulle(c, true);
      const g = geste(c); if (g) await g.finished.catch(() => {});
      if (current !== c) return true;
      await attendre(Math.max(900, ANIMS[kind].duree - 2300));
      if (current !== c) return true;
      breathe.cancel();
      await partir();
    } catch (e) { if (current === c) await partir(true); }
    return true;
  }
  const attendre = ms => new Promise(ok => setTimeout(ok, ms));

  async function partir(rapide) {
    const c = current; if (!c) { busy = false; return; }
    current = null;
    pousserTitre(c, false);
    try { bulle(c, false); await sortie(c, rapide).finished; } catch (e) {}
    c.el.remove(); busy = false;
  }
  function sauterEtPartir() {
    const c = current; if (!c) return;
    c.el.querySelector('.coach-gest').animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }], { duration: 300 });
    setTimeout(() => partir(), 250);
  }

  /* ---------- Planification des apparitions aléatoires ---------- */
  const vues = () => +(sessionStorage.getItem(VUES_KEY) || 0);
  function planifier(sec) {
    clearTimeout(timer);
    if (vues() >= ctx.cfg.maxVisite) return;
    timer = setTimeout(tour, sec * 1000);
  }
  async function tour() {
    if (bloque() || busy) return planifier(15);                // pas le bon moment : on retente plus tard
    const kind = pick(ALEATOIRES.filter(k => k !== lastKind));
    const ok = await jouer(kind, pick(T()[kind]));
    if (ok) sessionStorage.setItem(VUES_KEY, String(vues() + 1));
    planifier(ok ? rnd(ctx.cfg.intervalleMin, ctx.cfg.intervalleMax) : 15);
  }

  /* ---------- API appelée par app.js ---------- */
  let file = Promise.resolve();
  function evt(type, info) { return window.UTMB_COACH._evt(type, info); }
  window.UTMB_COACH = {
    init(c) {
      ctx = c; if (!stage) build();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const largeur = innerWidth <= 600 ? 'mobile' : innerWidth <= 1024 ? 'tablette' : 'pc';
      const pct = largeur === 'mobile' ? Number(ctx.cfg.texteMobile || 100) : largeur === 'tablette' ? Number(ctx.cfg.texteTablette || 100) : Number(ctx.cfg.textePc || 100);
      if (Math.abs(pct - 100) > .001) {
        const base = largeur === 'mobile' ? .82 : .92;
        stage.style.setProperty('--coach-bubble-font-size', (base * rem * pct / 100).toFixed(2) + 'px');
        stage.style.setProperty('--coach-button-font-size', (.8 * rem * pct / 100).toFixed(2) + 'px');
      }
    },
    /* Première apparition aléatoire (déjà temporisée par app.js), puis suivantes */
    start(sec) { if (sec) planifier(sec); else tour(); },
    /* Événements : dossard / deblocage / matos */
    evenement(type, info) { file = file.then(() => evt(type, info)).catch(() => {}); return file; },
    /* Contrôle qualité : ?coach=demo joue les 7 animations à la suite */
    async demo() {
      for (const k of ['coucou', 'jumelles', 'montre', 'ravito', 'dossard', 'deblocage', 'matos']) {
        await jouer(k, k === 'dossard' ? T().dossard[1].replace('{n}', '007') : pick(T()[k]), { force: true, prioritaire: true, libre: k === 'deblocage' });
        await attendre(900);
      }
    },
    _evt(type, info) {
      const L = T()[type]; if (!L) return;
      let txt = L[0];
      if (type === 'dossard' && info && info.n) txt = L[1].replace('{n}', String(info.n).padStart(3, '0'));
      if (type === 'deblocage' && info && info.t) txt = L[1].replace('{t}', info.t);
      if (type === 'hebergement') txt = pick(L);
      const opts = { prioritaire: true };
      if (type === 'deblocage' && info && info.id && ctx.goTo) opts.go = () => ctx.goTo(info.id);
      if (type === 'deblocage') opts.libre = true;
      return jouer(type, txt, opts);
    },
    /* Bouton du pied de page : réactivation = coucou immédiat */
    coucou() { return jouer('coucou', pick(T().coucou), { force: true, prioritaire: true }); },
    /* V3.18.0 — bouton « Embêter le coach » : animation tirée au sort (jamais deux fois la même d'affilée) */
    embeter() {
      let i; do { i = Math.floor(Math.random() * EMBETER.length); } while (i === dernierEmbet && EMBETER.length > 1);
      dernierEmbet = i;
      /* V3.30.0 — réplique tirée au sort parmi celles de l'animation (jamais deux fois la même d'affilée) */
      const R = [].concat(T().embeter[i]); let txt;
      do { txt = pick(R); } while (txt === derniereRepl && R.length > 1);
      derniereRepl = txt;
      return jouer(EMBETER[i], txt, { force: true, prioritaire: true, libre: true });
    },
    masquer() { if (current) partir(true); clearTimeout(timer); }
  };
})();
~~~~
