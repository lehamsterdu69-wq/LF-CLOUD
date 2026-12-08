/* Gestes et animations d’après le skill apple-design (emilkowalski/skills) */
(function () {
  'use strict';
  var MAILS = { axel: 'axel.legroux@lfcloud.fr', eloi: 'eloi.forgeotdarc@lfcloud.fr' };
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var telephone = window.matchMedia('(max-width: 759px)');
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  document.addEventListener('touchstart', function () {}, { passive: true }); // :active sur iPhone

  /* Ressort à la Apple : amortissement + réponse, repart toujours de la valeur affichée (§3, §4) */
  function ressort(depart, dessine, precision) {
    var x = depart, v = 0, cible = depart, am = 1, rep = 0.35, boucle = 0, avant = 0, fin = null;
    function pas(t) {
      var dt = Math.min(0.064, Math.max(0, (t - avant) / 1000)); avant = t;
      var k = Math.pow(2 * Math.PI / rep, 2), c = 4 * Math.PI * am / rep, n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (var i = 0; i < n; i++) { v += (-k * (x - cible) - c * v) * h; x += v * h; }
      if (Math.abs(x - cible) < precision && Math.abs(v) < precision * 10) {
        x = cible; v = 0; boucle = 0; dessine(x); if (fin) { fin(); } return;
      }
      dessine(x); boucle = requestAnimationFrame(pas);
    }
    return {
      vers: function (c, o) {
        o = o || {}; cible = c; fin = o.fin || null; am = o.amorti || 1; rep = o.reponse || 0.35;
        if (o.vitesse !== undefined) { v = o.vitesse; }
        if (calme) { this.poser(c); if (fin) { fin(); } return; }
        if (!boucle) { avant = performance.now(); boucle = requestAnimationFrame(pas); }
      },
      poser: function (val) { cancelAnimationFrame(boucle); boucle = 0; x = cible = val; v = 0; dessine(x); },
      arreter: function () { cancelAnimationFrame(boucle); boucle = 0; v = 0; },
      get valeur() { return x; }
    };
  }
  // Où le geste allait (§6) et résistance aux bords (§9)
  function projeter(v, d) { return (v / 1000) * d / (1 - d); }
  function elastique(depassement, taille) { return (depassement * taille * 0.55) / (taille + 0.55 * Math.abs(depassement)); }
  function vitesse(trace) {
    var dernier = trace[trace.length - 1], i = trace.length - 1;
    while (i > 0 && dernier.t - trace[i - 1].t < 90) { i--; }
    var premier = trace[i], dt = dernier.t - premier.t;
    return dt > 0 ? (dernier.p - premier.p) / dt * 1000 : 0;
  }

  /* Apparition bloc par bloc : le bloc entier, fond compris, monte et grandit sur un ressort */
  if (!calme && 'IntersectionObserver' in window) {
    var arrivee = location.hash && document.getElementById(location.hash.slice(1));
    var vu = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { vu.unobserve(e.target); e.target.apparaitre(); }
        else if (e.boundingClientRect.bottom < 0) { e.target.montrer(); } // déjà dépassé
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    $$('[data-reveal]').forEach(function (interieur) {
      var el = interieur.closest('.panel');
      if (el === arrivee) { return; }
      var r = ressort(0, function (p) {
        el.style.opacity = p >= 1 ? '' : Math.max(0, p * 1.5);
        el.style.transform = p === 1 ? '' : 'translateY(' + (1 - p) * 130 + 'px) scale(' + (0.9 + 0.1 * p) + ')';
      }, 0.001);
      el.style.transformOrigin = '50% 0';
      el.apparaitre = function () { r.vers(1, { amorti: 0.82, reponse: 0.7 }); };
      el.montrer = function () { vu.unobserve(el); r.poser(1); };
      r.poser(0);
      vu.observe(el);
    });
  }

  /* Lien vers une section : elle doit être à sa place avant le saut */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]');
    if (!a || a.matches('.top .btn') || !a.hash || a.pathname !== location.pathname) { return; }
    var but = document.getElementById(a.hash.slice(1));
    if (but && but.montrer) { but.montrer(); }
  }, true);

  /* Barre : matière plus épaisse quand le contenu passe dessous, repère de section */
  var barre = $('.top'), pilule = $('.pill'), liens = $$('.pill a[href^="#"]'), indic = document.createElement('span');
  indic.className = 'indic'; indic.setAttribute('aria-hidden', 'true'); pilule.appendChild(indic);
  var ix = ressort(0, function (x) { indic.style.transform = 'translateX(' + x + 'px)'; }, 0.5);
  var iw = ressort(0, function (w) { indic.style.width = w + 'px'; }, 0.5);
  var actif = null, prevu = false;
  function suivre() {
    prevu = false;
    barre.classList.toggle('defile', window.scrollY > 8);
    var trouve = null;
    liens.forEach(function (a) {
      var s = $(a.getAttribute('href')); if (!s) { return; }
      var r = s.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.45 && r.bottom > window.innerHeight * 0.45) { trouve = a; }
    });
    if (trouve === actif) { return; }
    liens.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (trouve) {
      trouve.setAttribute('aria-current', 'true');
      if (!actif) { ix.poser(trouve.offsetLeft); iw.poser(trouve.offsetWidth); }
      else { ix.vers(trouve.offsetLeft); iw.vers(trouve.offsetWidth); }
    }
    indic.style.opacity = trouve ? 1 : 0;
    actif = trouve;
  }
  window.addEventListener('scroll', function () { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } }, { passive: true });
  suivre();

  /* Carrousel des offres (téléphone) */
  function carrousel(piste) {
  var cartes = $$('.product', piste), points = document.createElement('div'), rang = 0, geste = null, glisse = false;
  points.className = 'points-nav'; piste.after(points);
  cartes.forEach(function (c, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'point';
    b.setAttribute('aria-label', 'Offre ' + (i + 1) + ' sur ' + cartes.length);
    b.addEventListener('click', function () { aller(i); });
    points.appendChild(b);
  });
  var rx = ressort(0, function (x) { piste.style.transform = telephone.matches ? 'translateX(' + x + 'px)' : ''; }, 0.5);
  function mini() { var d = cartes[cartes.length - 1]; return Math.min(0, piste.clientWidth - (d.offsetLeft - cartes[0].offsetLeft + d.offsetWidth)); }
  function cran(i) { return Math.max(mini(), -(cartes[i].offsetLeft - cartes[0].offsetLeft)); }
  function marquer() { $$('.point', points).forEach(function (p, i) { p.setAttribute('aria-current', i === rang ? 'true' : 'false'); }); }
  function aller(i, o) {
    if (i !== rang && navigator.vibrate) { navigator.vibrate(8); }
    rang = i; marquer(); rx.vers(cran(i), o);
  }
  piste.addEventListener('pointerdown', function (e) {
    if (!telephone.matches || e.button > 0) { return; }
    rx.arreter(); glisse = false; // on peut rattraper la carte en plein vol
    geste = { x: e.clientX, y: e.clientY, depart: rx.valeur, trace: [], id: e.pointerId };
  });
  piste.addEventListener('pointermove', function (e) {
    if (!geste || e.pointerId !== geste.id) { return; }
    var dx = e.clientX - geste.x, dy = e.clientY - geste.y;
    if (!glisse) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { geste = null; return; }
      if (Math.abs(dx) < 10) { return; }
      glisse = true; geste.x = e.clientX; dx = 0; piste.setPointerCapture(e.pointerId);
    }
    var x = geste.depart + dx, bas = mini();
    if (x > 0) { x = elastique(x, piste.clientWidth); }
    if (x < bas) { x = bas + elastique(x - bas, piste.clientWidth); }
    rx.poser(x); geste.trace.push({ p: x, t: e.timeStamp });
  });
  function lacher(e) {
    if (!geste || e.pointerId !== geste.id) { return; }
    if (!glisse) { geste = null; rx.vers(cran(rang)); return; }
    var v = vitesse(geste.trace), but = rx.valeur + projeter(v, 0.99), mieux = rang, ecart = Infinity;
    cartes.forEach(function (c, i) { var d = Math.abs(cran(i) - but); if (d < ecart) { ecart = d; mieux = i; } });
    mieux = Math.max(rang - 1, Math.min(rang + 1, mieux));
    geste = null;
    aller(mieux, { vitesse: v, amorti: 0.8, reponse: 0.4 });
  }
  piste.addEventListener('pointerup', lacher);
  piste.addEventListener('pointercancel', lacher);
  piste.addEventListener('click', function (e) { if (glisse) { e.preventDefault(); e.stopPropagation(); glisse = false; } }, true);
  piste.addEventListener('dragstart', function (e) { e.preventDefault(); });
  window.addEventListener('resize', function () { rx.poser(telephone.matches ? cran(rang) : 0); });
  marquer();
  // Au clavier, la carte choisie vient à l’écran
  piste.addEventListener('focusin', function (e) {
    if (!telephone.matches) { return; }
    var carte = e.target.closest('.product'); piste.closest('.panel').scrollLeft = 0;
    if (carte && !geste) { aller(cartes.indexOf(carte)); }
  });
  }
  if ($('.products')) { carrousel($('.products')); }

  /* Feuille « Nous contacter » : sort du bouton sur ordinateur, monte du bas sur téléphone */
  var bouton = $('.top .btn'), contenu = $('main'), form = $('#formulaire'), fige = false;
  function vers(qui) { return form ? '#ecrire' : '/' + (qui === 'tous' ? '' : '?pour=' + qui) + '#ecrire'; }
  var voile = document.createElement('div'); voile.className = 'voile'; voile.hidden = true;
  var feuille = document.createElement('div'); feuille.className = 'feuille'; feuille.hidden = true;
  feuille.setAttribute('role', 'dialog'); feuille.setAttribute('aria-modal', 'true'); feuille.setAttribute('aria-label', 'Nous contacter');
  feuille.innerHTML = '<div class="poignee" aria-hidden="true"></div><p class="feuille-titre">Nous contacter</p>' +
    '<a class="btn btn-dark" href="' + vers('axel') + '" data-to="axel">Écrire à Axel</a>' +
    '<a class="btn btn-dark" href="' + vers('eloi') + '" data-to="eloi">Écrire à Éloi</a>' +
    '<a class="btn btn-main" href="' + vers('tous') + '" data-to="tous">Écrire aux deux</a>' +
    '<button class="btn btn-light fermer" type="button">Fermer</button>';
  document.body.append(voile, feuille);
  var ouverte = false;
  var rf = ressort(0, function (p) {
    if (telephone.matches) {
      var h = feuille.offsetHeight + 24;
      feuille.style.transform = calme ? '' : 'translateY(' + (1 - p) * h + 'px)';
      feuille.style.opacity = calme ? p : 1; feuille.style.filter = '';
      voile.style.opacity = Math.max(0, Math.min(1, p)) * 0.45;
      if (!calme && !fige) { contenu.style.transformOrigin = '50% ' + (window.scrollY + window.innerHeight / 2) + 'px'; contenu.style.transform = p <= 0 ? '' : 'scale(' + (1 - 0.045 * Math.min(1, p)) + ')'; }
    } else {
      var q = Math.max(0, Math.min(1, p));
      feuille.style.transform = calme ? '' : 'scale(' + (0.86 + 0.14 * p) + ')';
      feuille.style.opacity = q; feuille.style.filter = q >= 1 || calme ? '' : 'blur(' + (1 - q) * 8 + 'px)';
      voile.style.opacity = 0;
    }
  }, 0.001);
  function placer() {
    feuille.style.top = feuille.style.right = '';
    if (telephone.matches) { feuille.style.transformOrigin = '50% 100%'; return; }
    var r = bouton.getBoundingClientRect();
    feuille.style.top = (r.bottom + 14) + 'px';
    feuille.style.right = Math.max(12, document.documentElement.clientWidth - r.right) + 'px';
    feuille.style.transformOrigin = 'calc(100% - ' + r.width / 2 + 'px) -14px';
  }
  function ouvrir(o) {
    ouverte = true; fige = false; voile.hidden = feuille.hidden = false; placer();
    bouton.setAttribute('aria-expanded', 'true');
    rf.vers(1, o || { amorti: 0.85, reponse: 0.32 });
    $('.btn', feuille).focus({ preventScroll: true });
  }
  function fermer(o) {
    ouverte = false; bouton.setAttribute('aria-expanded', 'false');
    o = o || {}; o.reponse = o.reponse || 0.3;
    o.fin = function () { if (!ouverte) { voile.hidden = feuille.hidden = true; contenu.style.transform = ''; } };
    voile.style.pointerEvents = 'none'; rf.vers(0, o); bouton.focus({ preventScroll: true });
  }
  bouton.setAttribute('aria-haspopup', 'dialog'); bouton.setAttribute('aria-expanded', 'false');
  bouton.addEventListener('click', function (e) { e.preventDefault(); voile.style.pointerEvents = ''; if (ouverte) { fermer(); } else { ouvrir(); } });
  voile.addEventListener('click', function () { fermer(); });
  $('.fermer', feuille).addEventListener('click', function () { fermer(); });
  document.addEventListener('keydown', function (e) {
    if (!ouverte) { return; }
    if (e.key === 'Escape') { fermer(); return; }
    if (e.key === 'Tab') {
      var f = $$('a,button', feuille), a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  var tir = null, tire = false;
  feuille.addEventListener('pointerdown', function (e) {
    if (!telephone.matches) { return; }
    rf.arreter(); tire = false;
    tir = { y: e.clientY, depart: (1 - rf.valeur) * (feuille.offsetHeight + 24), trace: [], id: e.pointerId };
  });
  feuille.addEventListener('pointermove', function (e) {
    if (!tir || e.pointerId !== tir.id) { return; }
    var dy = e.clientY - tir.y;
    if (!tire) { if (Math.abs(dy) < 8) { return; } tire = true; tir.y = e.clientY; dy = 0; feuille.setPointerCapture(e.pointerId); }
    var h = feuille.offsetHeight + 24, y = tir.depart + dy;
    if (y < 0) { y = elastique(y, h); }
    rf.poser(1 - y / h); tir.trace.push({ p: y, t: e.timeStamp });
  });
  function poserFeuille(e) {
    if (!tir || e.pointerId !== tir.id) { return; }
    if (!tire) { tir = null; if (ouverte) { rf.vers(1); } return; }
    var h = feuille.offsetHeight + 24, y = (1 - rf.valeur) * h, v = vitesse(tir.trace), but = y + projeter(v, 0.998);
    tir = null;
    if (but > h / 2) { fermer({ vitesse: -v / h }); } else { rf.vers(1, { vitesse: -v / h, amorti: 0.8, reponse: 0.3 }); }
  }
  feuille.addEventListener('pointerup', poserFeuille);
  feuille.addEventListener('pointercancel', poserFeuille);
  feuille.addEventListener('click', function (e) { if (tire) { e.preventDefault(); e.stopPropagation(); tire = false; } }, true);

  /* « Écrire à … » coche la bonne personne */
  var cases = form ? $$('input[name="pour[]"]', form) : [];
  function cocher(qui) { cases.forEach(function (c) { c.checked = qui === 'tous' || c.value === qui; }); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-to]');
    if (!a) { return; }
    cocher(a.dataset.to);
    // on remet la page à sa taille avant le saut, sinon il tombe à côté
    if (feuille.contains(a)) { fige = true; contenu.style.transform = ''; fermer(); }
  });
  if (!form) { return; } // pages sans formulaire

  var pour = /[?&]pour=(axel|eloi)\b/.exec(location.search);
  if (pour) { cocher(pour[1]); }

  var retour = $('#retour'), envoyer = $('button[type="submit"]', form);
  var messages = { nom: 'Indiquez votre nom.', email: 'Indiquez une adresse e-mail valide.', message: 'Écrivez votre message.' };
  function verifier(champ) {
    var etiquette = champ.closest('label'), note = $('.erreur', etiquette);
    if (champ.validity.valid && champ.value.trim() !== '') { champ.removeAttribute('aria-invalid'); if (note) { note.remove(); } return true; }
    champ.setAttribute('aria-invalid', 'true');
    if (!note) { note = document.createElement('small'); note.className = 'erreur'; etiquette.appendChild(note); }
    note.textContent = messages[champ.name];
    return false;
  }
  $$('[required]', form).forEach(function (champ) {
    champ.addEventListener('blur', function () { if (champ.value !== '') { verifier(champ); } });
    champ.addEventListener('input', function () { if (champ.hasAttribute('aria-invalid')) { verifier(champ); } });
  });
  form.noValidate = true;

  // Si le serveur ne peut pas envoyer, on prépare un e-mail à la place
  function secours(data) {
    var noms = data.getAll('pour[]').map(function (v) { return v === 'axel' ? 'Axel' : 'Éloi'; });
    var corps = data.get('message') + '\n\n' +
      [data.get('nom'), data.get('entreprise'), data.get('email'), data.get('telephone')].filter(Boolean).join('\n');
    var lien = document.createElement('a');
    lien.className = 'link';
    lien.href = 'mailto:' + data.getAll('pour[]').map(function (v) { return MAILS[v]; }).join(',') +
      '?subject=' + encodeURIComponent('Pour ' + noms.join(' et ')) + '&body=' + encodeURIComponent(corps);
    lien.textContent = 'cliquez ici';
    retour.textContent = 'Votre messagerie s’ouvre avec le message prêt : il reste à l’envoyer. Sinon, ';
    retour.appendChild(lien);
    retour.appendChild(document.createTextNode('.'));
    window.location.href = lien.href;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fautes = $$('[required]', form).filter(function (c) { return !verifier(c); });
    if (fautes.length) { fautes[0].focus(); retour.textContent = ''; return; }
    if (!cases.some(function (c) { return c.checked; })) { retour.textContent = 'Cochez au moins une personne.'; cases[0].focus(); return; }
    var data = new FormData(form);
    retour.textContent = 'Envoi…'; envoyer.disabled = true;
    fetch(form.getAttribute('action'), { method: 'POST', body: data })
      .then(function (reponse) { return reponse.json(); })
      .then(function (resultat) {
        if (!resultat.ok) { throw new Error('refus'); }
        form.reset();
        retour.textContent = 'Message envoyé, merci.';
      })
      .catch(function () { secours(data); })
      .then(function () { envoyer.disabled = false; });
  });

  // Un clic sur une adresse la copie
  var etat = $('#copie-etat');
  $$('.adresse').forEach(function (adresse) {
    adresse.addEventListener('click', function (e) {
      if (!navigator.clipboard || !window.isSecureContext) { return; }
      e.preventDefault();
      navigator.clipboard.writeText(adresse.textContent).then(
        function () { etat.textContent = 'Adresse copiée.'; },
        function () { window.location.href = adresse.href; }
      );
    });
  });
})();
