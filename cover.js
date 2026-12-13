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
