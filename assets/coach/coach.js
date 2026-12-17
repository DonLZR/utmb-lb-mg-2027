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
