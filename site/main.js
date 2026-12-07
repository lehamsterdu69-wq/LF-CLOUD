(function () {
  var MAILS = { axel: 'axel.legroux@lfcloud.fr', eloi: 'eloi.forgeotdarc@lfcloud.fr' };

  // Apparition au défilement, bloc par bloc
  var motionOk = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (motionOk && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('[data-reveal]').forEach(function (block) {
      block.classList.add('reveal');
      observer.observe(block);
    });
  }

  var form = document.getElementById('formulaire');
  if (!form) { return; } // pages sans formulaire
  var boxes = form.querySelectorAll('input[name="pour[]"]');
  var feedback = document.getElementById('retour');

  // « Écrire à … » coche la bonne personne
  document.querySelectorAll('[data-to]').forEach(function (button) {
    button.addEventListener('click', function () {
      boxes.forEach(function (box) { box.checked = box.value === button.dataset.to; });
    });
  });

  function checkRecipients() {
    var one = Array.prototype.some.call(boxes, function (box) { return box.checked; });
    boxes[0].setCustomValidity(one ? '' : 'Cochez au moins une personne.');
  }
  form.addEventListener('change', checkRecipients);
  form.querySelector('button').addEventListener('click', checkRecipients);

  // Si le serveur ne peut pas envoyer, on prépare un e-mail à la place
  function fallback(data) {
    var names = data.getAll('pour[]').map(function (v) { return v === 'axel' ? 'Axel' : 'Éloi'; });
    var body = data.get('message') + '\n\n' +
      [data.get('nom'), data.get('entreprise'), data.get('email'), data.get('telephone')]
        .filter(Boolean).join('\n');
    var link = document.createElement('a');
    link.className = 'link';
    link.href = 'mailto:' + data.getAll('pour[]').map(function (v) { return MAILS[v]; }).join(',') +
      '?subject=' + encodeURIComponent('Pour ' + names.join(' et ')) +
      '&body=' + encodeURIComponent(body);
    link.textContent = 'cliquez ici';
    feedback.textContent = 'Votre messagerie s’ouvre avec le message prêt : il reste à l’envoyer. Sinon, ';
    feedback.appendChild(link);
    feedback.appendChild(document.createTextNode('.'));
    window.location.href = link.href;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var data = new FormData(form);
    feedback.textContent = 'Envoi…';
    fetch(form.getAttribute('action'), { method: 'POST', body: data })
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (!result.ok) { throw new Error('refus'); }
        form.reset();
        feedback.textContent = 'Message envoyé, merci.';
      })
      .catch(function () { fallback(data); });
  });

  // Un clic sur une adresse la copie
  var state = document.getElementById('copie-etat');
  document.querySelectorAll('.adresse').forEach(function (address) {
    address.addEventListener('click', function (event) {
      if (!navigator.clipboard || !window.isSecureContext) { return; }
      event.preventDefault();
      navigator.clipboard.writeText(address.textContent).then(
        function () { state.textContent = 'Adresse copiée.'; },
        function () { window.location.href = address.href; }
      );
    });
  });
})();
