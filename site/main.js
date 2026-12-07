(function () {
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

  var copy = document.getElementById('copier');
  var state = document.getElementById('copie-etat');
  if (navigator.clipboard && window.isSecureContext) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      navigator.clipboard.writeText('contact@lfcloud.fr').then(
        function () { state.textContent = 'Adresse copiée.'; },
        function () { state.textContent = 'Copie impossible : sélectionnez l’adresse.'; }
      );
    });
  }
})();
