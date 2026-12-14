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
        'Confirme d’abord ta présence pour recevoir ton **dossard**, puis organise ton hébergement. Les autres étapes se débloquent au fil des semaines : guette le badge **Nouveau** !\n\nN’hésite pas à installer l’app sur ton téléphone pour optimiser ta prépa (repère le 📲).',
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
          'Prima di tutto conferma la tua presenza per ricevere il tuo **pettorale**, poi organizza il tuo alloggio. Le altre tappe si sbloccano col passare delle settimane: tieni d’occhio il badge **Nuovo**!\n\nNon esitare a installare l’app sul tuo telefono per ottimizzare la tua preparazione (cerca il 📲).',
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
          'Primero confirma tu asistencia para recibir tu **dorsal**, y luego organiza tu alojamiento. Las demás etapas se desbloquean con el paso de las semanas: ¡atento a la insignia **Nuevo**!\n\nNo dudes en instalar la app en tu teléfono para optimizar tu preparación (busca el 📲).',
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
