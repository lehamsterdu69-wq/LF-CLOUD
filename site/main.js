(function () {
  var MAIL = 'contact@lfcloud.fr';
  var plan = document.getElementById('plan');
  var send = document.getElementById('envoyer');
  var summary = document.getElementById('resume');
  var idle = summary.textContent;

  function update() {
    var picked = Array.prototype.map.call(
      plan.querySelectorAll('input:checked'),
      function (box) { return box.value; }
    );
    var body = 'Bonjour,\n\n' +
      (picked.length ? 'Je m’intéresse à :\n- ' + picked.join('\n- ') + '\n\n' : '') +
      'Mon entreprise et son activité :\n\n';
    send.href = 'mailto:' + MAIL +
      '?subject=' + encodeURIComponent('Demande à LF Cloud') +
      '&body=' + encodeURIComponent(body);
    summary.textContent = picked.length ? 'Votre demande : ' + picked.join(', ') + '.' : idle;
  }

  plan.addEventListener('change', update);
  plan.addEventListener('submit', function (e) { e.preventDefault(); });
  update();

  var copy = document.getElementById('copier');
  var state = document.getElementById('copie-etat');
  if (navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText(MAIL).then(
        function () { state.textContent = 'Adresse copiée.'; },
        function () { state.textContent = 'Copie impossible : sélectionnez l’adresse ci-dessus.'; }
      );
    });
  }
})();
