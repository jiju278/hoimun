/* Menu mobile */
(function () {
  var button = document.querySelector('.menu-button');
  var nav = document.getElementById('menu');
  if (!button || !nav) return;

  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    button.querySelector('.menu-button__text').textContent = open ? 'Fermer' : 'Menu';
    nav.classList.toggle('is-open', open);
  }

  button.addEventListener('click', function () {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && nav.classList.contains('is-open')) {
      setOpen(false);
      button.focus();
    }
  });
})();

/* Formulaire de contact : rappel du reCAPTCHA et retour visuel à l'envoi */
(function () {
  var form = document.querySelector('.contact-form');
  if (!form) return;

  var submit = form.querySelector('[name="submit"]');
  var error = form.querySelector('.form-error');

  // Le reCAPTCHA de Google n'est chargé qu'au début de la saisie.
  var requested = false;
  function loadCaptcha() {
    if (requested) return;
    requested = true;
    var api = document.createElement('script');
    api.src = 'https://www.google.com/recaptcha/api.js?hl=fr';
    api.async = true;
    api.onerror = function () {
      requested = false;
      api.remove();
    };
    document.head.appendChild(api);
  }
  form.addEventListener('focusin', loadCaptcha);
  form.addEventListener('pointerdown', loadCaptcha);

  form.addEventListener('submit', function (event) {
    var captcha = window.grecaptcha;
    if (!captcha || !captcha.getResponse) {
      event.preventDefault();
      loadCaptcha();
      error.textContent = 'La vérification anti-robot n’est pas encore chargée. Réessayez dans un instant ou appelez-nous au 06.71.04.65.84.';
      return;
    }
    if (!captcha.getResponse()) {
      event.preventDefault();
      error.textContent = 'Cochez la case « Je ne suis pas un robot » avant d’envoyer votre message.';
      return;
    }
    error.textContent = '';
    // Le bouton n'est pas désactivé : process_form.php attend le champ « submit ».
    submit.value = 'Envoi en cours…';
  });

  // Retour arrière du navigateur : on rétablit le libellé.
  window.addEventListener('pageshow', function () {
    submit.value = 'Envoyer';
  });
})();

/* Changement de page sans à-coup */
(function () {
  // Images visibles à l'arrivée mais pas encore chargées : affichées une fois complètes.
  document.querySelectorAll('.gate__photo, .photo, .ink-art').forEach(function (image) {
    if (image.complete || image.getBoundingClientRect().top >= window.innerHeight) return;
    function done() {
      image.classList.add('is-loaded');
      image.classList.remove('is-loading');
    }
    image.classList.add('is-loading');
    image.addEventListener('load', done);
    image.addEventListener('error', done);
  });

  // La page visée se prépare dès le survol de son lien (navigateurs compatibles).
  if (!HTMLScriptElement.supports || !HTMLScriptElement.supports('speculationrules')) return;
  var rules = document.createElement('script');
  rules.type = 'speculationrules';
  rules.textContent = JSON.stringify({
    prerender: [{
      where: { or: [{ href_matches: '/' }, { href_matches: '/*.html' }] },
      eagerness: 'moderate'
    }]
  });
  document.head.appendChild(rules);
})();

/* Apparition au défilement : une seule fois, et jamais pour ce qui est déjà à l'écran */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  // La page Contact reste immobile : on y vient pour écrire ou téléphoner.
  var blocks = document.querySelectorAll([
    '.prose',
    '.split:not(.split--contact) > div',
    '.threshold section',
    '.section > h2',
    '.band > .wrap > h2',
    '.prices',
    '.prices__note',
    '.extras > li',
    '.facts > div',
    '.photo',
    '.partner-logo',
    '.ink-art',
    '.site-footer__skyline'
  ].join(','));

  function show(block, delay) {
    observer.unobserve(block);
    block.style.transitionDelay = delay + 'ms';
    block.classList.add('is-visible');
    // L'animation finie, le bloc retrouve son style d'origine.
    setTimeout(function () {
      block.classList.remove('reveal', 'reveal--door', 'reveal--rise', 'is-visible');
      block.style.transitionDelay = '';
    }, delay + 1000);
  }

  var observer = new IntersectionObserver(function (entries) {
    // Les blocs qui arrivent ensemble se suivent de près, sans faire attendre.
    entries.filter(function (entry) {
      return entry.isIntersecting;
    }).forEach(function (entry, index) {
      show(entry.target, Math.min(index, 3) * 80);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  // Toutes les mesures d'abord, puis les changements : un seul calcul de mise en page.
  Array.prototype.filter.call(blocks, function (block) {
    return block.getBoundingClientRect().top >= window.innerHeight;
  }).forEach(function (block) {
    block.classList.add('reveal');
    if (block.matches('.photo')) block.classList.add('reveal--door');
    if (block.matches('.site-footer__skyline')) block.classList.add('reveal--rise');
    observer.observe(block);
  });

  // Navigation au clavier : un lien qui reçoit le focus est toujours visible.
  document.addEventListener('focusin', function (event) {
    var block = event.target.closest('.reveal:not(.is-visible)');
    if (block) show(block, 0);
  });
})();

/* Profondeur : les dessins à l'encre flottent devant la page.
   Ils suivent le défilement et, sur l'accueil, très légèrement le curseur. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var layers = [];

  // x, y : pixels par pixel défilé ; max : déplacement maximal ; pointer : amplitude au curseur
  function addLayers(selector, options) {
    document.querySelectorAll(selector).forEach(function (element) {
      layers.push({ element: element, options: options, start: 0, value: '' });
    });
  }
  // La grue repart par où elle s'est posée.
  addLayers('.gate__crane', { x: 0.06, y: -0.14, max: 60, pointer: 10 });
  addLayers('.gate__photo', { x: 0, y: 0, max: 0, pointer: -4 });
  addLayers('.ink-art', { x: 0, y: -0.08, max: 24, pointer: 0 });
  if (!layers.length) return;

  var target = { x: 0, y: 0 };
  var current = { x: 0, y: 0 };
  var frame = 0;
  var lastTime = 0;

  function measure() {
    layers.forEach(function (layer) {
      var rect = layer.element.getBoundingClientRect();
      var top = rect.top + window.scrollY;
      // Visible dès l'arrivée : le dessin part de sa place exacte.
      // Plus bas : il y passe au milieu de l'écran.
      layer.start = top < window.innerHeight
        ? 0
        : top + rect.height / 2 - window.innerHeight / 2;
    });
    request();
  }

  function limit(value, max) {
    return Math.max(-max, Math.min(max, value));
  }

  function render(time) {
    frame = 0;
    var follow = 1 - Math.exp(-Math.min(time - lastTime, 50) / 160);
    lastTime = time;
    current.x += (target.x - current.x) * follow;
    current.y += (target.y - current.y) * follow;
    var settled = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) < 0.005;
    if (settled) {
      current.x = target.x;
      current.y = target.y;
    }

    layers.forEach(function (layer) {
      var options = layer.options;
      var scrolled = window.scrollY - layer.start;
      var x = limit(scrolled * options.x, options.max) + current.x * options.pointer;
      var y = limit(scrolled * options.y, options.max) + current.y * options.pointer;
      var value = reduced.matches ? '' : x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      if (value !== layer.value) {
        layer.value = value;
        layer.element.style.translate = value;
      }
    });

    if (!settled && !reduced.matches) request();
  }

  function request() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  reduced.addEventListener('change', request);
  measure();

  var hero = document.querySelector('.hero');
  if (!hero) return;
  hero.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch') return;
    target.x = (event.clientX / window.innerWidth) * 2 - 1;
    target.y = (event.clientY / window.innerHeight) * 2 - 1;
    request();
  });
  hero.addEventListener('pointerleave', function () {
    target.x = 0;
    target.y = 0;
    request();
  });
})();

/* Boutons : l'encre part du point d'entrée du curseur et se retire vers sa sortie */
(function () {
  function placeInk(event) {
    var rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--x', event.clientX - rect.left + 'px');
    event.currentTarget.style.setProperty('--y', event.clientY - rect.top + 'px');
  }
  document.querySelectorAll('.button').forEach(function (button) {
    button.addEventListener('pointerenter', placeInk);
    button.addEventListener('pointerleave', placeInk);
  });
})();
