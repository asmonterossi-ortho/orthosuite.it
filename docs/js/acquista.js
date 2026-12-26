/*
 * Pulsanti "Acquista" di Ortho Suite.
 * Lo script di Freemius viene caricato SOLO quando l'utente clicca "Acquista":
 * prima del clic il sito non fa nessuna richiesta a domini esterni.
 * Qui ci sono solo ID e chiavi PUBBLICHE: la chiave segreta non va mai messa nel sito.
 */
(function () {
  var PRODOTTI = {
    deck:  { product_id: 48500, plan_id: 85738, public_key: 'pk_3da8225a268fd79f01fe40abfb129', immagine: '/img/ortho-deck.png' },
    route: { product_id: 48504, plan_id: 85739, public_key: 'pk_bbcaffbeaa84871d0066996eb7b58', immagine: '/img/ortho-route.png' },
    suite: { product_id: 48506, plan_id: 85741, public_key: 'pk_fcff8fd86bc277ed74276d4b0fa6a', immagine: '/img/ortho-route.png', licenze: 2 }  // 2 attivazioni: una per Ortho Route, una per Ortho Deck
  };
  var SCRIPT_FREEMIUS = 'https://checkout.freemius.com/js/v1/';
  var caricamento = null;

  function caricaFreemius() {
    if (window.FS && window.FS.Checkout) return Promise.resolve();
    if (caricamento) return caricamento;
    caricamento = new Promise(function (ok, errore) {
      var s = document.createElement('script');
      s.src = SCRIPT_FREEMIUS;
      s.async = true;
      s.onload = ok;
      s.onerror = function () { caricamento = null; errore(); };
      document.head.appendChild(s);
    });
    return caricamento;
  }

  function avviso(el, testo) {
    var p = el.parentNode.querySelector('.acquista-avviso');
    if (!p) {
      p = document.createElement('p');
      p.className = 'acquista-avviso';
      p.setAttribute('role', 'status');
      p.style.cssText = 'margin:8px 0 0;font-size:14px;color:#B91C1C';
      el.insertAdjacentElement('afterend', p);
    }
    p.textContent = testo;
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-acquista]') : null;
    if (!el) return;
    var p = PRODOTTI[el.getAttribute('data-acquista')];
    if (!p) return;
    e.preventDefault();
    var ciclo = el.getAttribute('data-ciclo') || 'monthly';
    el.setAttribute('aria-busy', 'true');
    caricaFreemius().then(function () {
      var checkout = new window.FS.Checkout({
        product_id: p.product_id,
        plan_id: p.plan_id,
        public_key: p.public_key,
        image: location.origin + p.immagine
      });
      var opzioni = { licenses: p.licenze || 1, billing_cycle: ciclo };
      if (el.hasAttribute('data-prova')) opzioni.trial = true; // prova gratuita di 7 giorni (senza carta, come da piano)
      return checkout.open(opzioni);
    }).catch(function () {
      avviso(el, 'Il pagamento non si è aperto. Controlla la connessione e riprova, oppure scrivi a info@orthosuite.it.');
    }).then(function () { el.removeAttribute('aria-busy'); });
  });
})();
