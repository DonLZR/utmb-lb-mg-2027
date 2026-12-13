/* =========================================================
   UTMB – Ultra Trail du Mariage Bossi — config.js
   Tes clés sont dans cles.js (jamais livré). Les réglages du Sheet
   priment sur le contenu éditorial, mais PAS sur la géométrie de couverture
   V3.14.0 : accueil, inscription et chrono sont pilotés par coverAnchors.
   ========================================================= */
window.UTMB_CONFIG = {
  version: "3.22.0",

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
