// Cambia los textos entre español (lo que está escrito en el HTML) e inglés (atributo data-en).
// Para enviar la versión en inglés directo: portafolio-anyely.netlify.app/?lang=en
(function () {
  var KEY = 'portafolio-lang';
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) {} }
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }

  function setLang(l) {
    document.querySelectorAll('[data-en]').forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = l === 'en' ? el.dataset.en : el.dataset.es;
    });
    document.querySelectorAll('[data-en-ph]').forEach(function (el) {
      if (el.dataset.esPh === undefined) el.dataset.esPh = el.placeholder;
      el.placeholder = l === 'en' ? el.dataset.enPh : el.dataset.esPh;
    });
    document.documentElement.lang = l;
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.lang === l ? 'true' : 'false');
    });
    var f = document.getElementById('idioma');
    if (f) f.value = l;
    save(l);
  }

  var param = new URLSearchParams(location.search).get('lang');
  var start = param === 'en' || param === 'es' ? param : (read() || 'es');
  if (start === 'en') setLang('en');

  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.dataset.lang); });
  });
})();
