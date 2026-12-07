/* Chat de contacto · Anyely Huelgos
   Conversación guiada tipo WhatsApp. Al final guarda todo en Supabase
   (tabla mensajes_contacto) y Supabase te avisa por correo. */
(function () {
  "use strict";

  var cfg = window.CHAT_CONFIG || {};
  var STORE = "ah-chat-v1";
  var NEEDS = [
    "Quiero una página web",
    "Quiero vender en línea",
    "Quiero automatizar tareas",
    "Quiero usar IA en mi negocio",
    "Otra cosa"
  ];

  // ---------- estado ----------
  var state = { step: 0, data: {}, log: [], sent: false };
  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (raw) { var s = JSON.parse(raw); if (s && s.log) state = s; }
    } catch (e) {}
  }
  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  // ---------- interfaz ----------
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function hora(d) {
    d = d ? new Date(d) : new Date();
    return d.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });
  }

  var fab = el("button", "ah-chat-fab", '<span class="dot" aria-hidden="true"></span>Escríbeme');
  fab.type = "button";
  fab.setAttribute("aria-label", "Abrir el chat con Anyely");

  var box = el("div", "ah-chat");
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Chat con Anyely Huelgos");
  box.innerHTML =
    '<div class="ah-chat__head">' +
      '<div class="ah-chat__avatar" aria-hidden="true">A<span>H</span></div>' +
      '<div class="ah-chat__who"><div class="ah-chat__name">Anyely Huelgos</div>' +
      '<div class="ah-chat__status">Consultora tecnológica · te respondo personalmente</div></div>' +
      '<button class="ah-chat__close" type="button" aria-label="Cerrar el chat">&times;</button>' +
    "</div>" +
    '<div class="ah-chat__body" aria-live="polite"><div class="ah-chat__day">Hoy</div></div>' +
    '<form class="ah-chat__form" autocomplete="on">' +
      '<label class="ah-hp" aria-hidden="true">No llenar<input type="text" name="web" tabindex="-1" autocomplete="off"></label>' +
      '<textarea rows="1" maxlength="1500" placeholder="Escribe tu mensaje" aria-label="Tu mensaje"></textarea>' +
      '<button class="ah-chat__send" type="submit" aria-label="Enviar">' +
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>' +
      "</button>" +
    "</form>" +
    '<div class="ah-chat__legal">Uso tus datos solo para responderte.</div>';

  var body = box.querySelector(".ah-chat__body");
  var form = box.querySelector("form");
  var input = box.querySelector("textarea");
  var hp = box.querySelector('input[name="web"]');

  function scroll() { body.scrollTop = body.scrollHeight; }

  function paint(m) {
    var b = el("div", "ah-msg ah-msg--" + (m.from === "anyely" ? "in" : "out"));
    b.innerHTML = (m.from === "anyely" ? m.text : esc(m.text)) + "<time>" + hora(m.at) + "</time>";
    body.appendChild(b);
    scroll();
  }
  function push(from, text) {
    var m = { from: from, text: text, at: new Date().toISOString() };
    state.log.push(m); save(); paint(m);
  }
  function chips(list) {
    var c = el("div", "ah-chips");
    list.forEach(function (t) {
      var b = el("button", "", esc(t));
      b.type = "button";
      b.addEventListener("click", function () { c.remove(); answer(t); });
      c.appendChild(b);
    });
    body.appendChild(c); scroll();
  }
  function clearChips() { body.querySelectorAll(".ah-chips").forEach(function (c) { c.remove(); }); }

  var queue = Promise.resolve();
  function say(html, delay) {
    queue = queue.then(function () {
      return new Promise(function (res) {
        var t = el("div", "ah-typing", "<i></i><i></i><i></i>");
        body.appendChild(t); scroll();
        setTimeout(function () { t.remove(); push("anyely", html); res(); }, delay || 900);
      });
    });
    return queue;
  }

  // ---------- conversación ----------
  // step 0: necesidad · 1: nombre y negocio · 2: contacto · 3: detalle · 4: enviado
  function ask(step) {
    state.step = step; save();
    if (step === 0) {
      say("Hola, soy Anyely.", 700);
      say("Cuéntame, <em>¿qué te gustaría resolver en tu negocio?</em> Puedes elegir una opción o escribirlo con tus palabras.", 1100)
        .then(function () { chips(NEEDS); });
    } else if (step === 1) {
      say("Perfecto. ¿Cómo te llamas y cómo se llama tu negocio?");
    } else if (step === 2) {
      var nombre = (state.data.nombre || "").split(/[\s,]/)[0];
      say("Mucho gusto" + (nombre ? ", " + esc(nombre) : "") + ". ¿Dónde te respondo? Déjame tu correo o tu número de celular.");
    } else if (step === 3) {
      say("Última pregunta: cuéntame un poco cómo lo manejas hoy o qué te gustaría lograr. Si prefieres contármelo después, escribe <em>listo</em>.")
        .then(function () { chips(["Listo, hablemos después"]); });
    }
  }

  function validContact(t) {
    var email = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(t.trim());
    var phone = (t.replace(/\D/g, "").length >= 7);
    return email || phone;
  }

  function answer(text) {
    text = String(text || "").trim();
    if (!text || state.sent) return;
    clearChips();
    push("visitante", text);
    if (state.step === 0) { state.data.necesidad = text.slice(0, 500); ask(1); }
    else if (state.step === 1) { state.data.nombre = text.slice(0, 120); ask(2); }
    else if (state.step === 2) {
      if (!validContact(text)) {
        say("Creo que falta algo. Escríbeme un correo (por ejemplo nombre@correo.com) o un número de celular.");
        return;
      }
      state.data.contacto = text.slice(0, 160); ask(3);
    } else if (state.step === 3) {
      state.data.detalle = /^listo/i.test(text) ? "" : text.slice(0, 2000);
      enviar();
    }
    save();
  }

  function enviar() {
    state.step = 4; save();
    input.disabled = true;
    if (hp.value) { gracias(); return; } // bot: no se guarda
    var row = {
      nombre: state.data.nombre,
      necesidad: state.data.necesidad,
      contacto: state.data.contacto,
      detalle: state.data.detalle || null,
      conversacion: state.log.map(function (m) { return { de: m.from, texto: m.text.replace(/<[^>]+>/g, ""), hora: m.at }; }),
      pagina: location.href.slice(0, 300)
    };
    var ok = cfg.supabaseUrl && cfg.supabaseAnonKey && cfg.supabaseUrl.indexOf("TU-PROYECTO") === -1;
    if (!ok) { console.warn("Chat: falta configurar Supabase en config.js"); error(); return; }
    fetch(cfg.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + (cfg.tabla || "mensajes_contacto"), {
      method: "POST",
      headers: (function () {
        var h = { "Content-Type": "application/json", apikey: cfg.supabaseAnonKey, Prefer: "return=minimal" };
        // Las claves antiguas (anon, tipo JWT) también van en Authorization; las nuevas sb_publishable_ no.
        if (cfg.supabaseAnonKey.indexOf("eyJ") === 0) h.Authorization = "Bearer " + cfg.supabaseAnonKey;
        return h;
      })(),
      body: JSON.stringify(row)
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      state.sent = true; save(); gracias();
    }).catch(function (e) { console.warn("Chat:", e); error(); });
  }
  function gracias() {
    var nombre = (state.data.nombre || "").split(/[\s,]/)[0];
    say("Listo" + (nombre ? ", " + esc(nombre) : "") + ". Ya me llegó tu mensaje.", 800);
    say("Lo reviso personalmente y te escribo a <em>" + esc(state.data.contacto || "tu contacto") + "</em> en mi próximo horario de atención. Gracias por escribirme.", 1200);
  }
  function error() {
    state.step = 3; save();
    input.disabled = false;
    say("No pude enviar tu mensaje por un problema de conexión. Inténtalo de nuevo en un momento, o escríbeme por Instagram: <a href=\"https://www.instagram.com/anyelyhuelgos.dev/\" target=\"_blank\" rel=\"noopener\">@anyelyhuelgos.dev</a>.")
      .then(function () { chips(["Intentar de nuevo"]); });
    // reintento: el chip vuelve a enviar sin repetir la pregunta
    var once = function (ev) {
      var b = ev.target.closest(".ah-chips button");
      if (b && /Intentar/.test(b.textContent)) { body.removeEventListener("click", once, true); ev.stopPropagation(); clearChips(); enviar(); }
    };
    body.addEventListener("click", once, true);
  }

  // ---------- abrir / cerrar ----------
  var started = false;
  function open() {
    box.hidden = false; fab.hidden = true;
    if (!started) {
      started = true;
      if (state.log.length) {
        state.log.forEach(paint);
        if (state.sent) { input.disabled = true; }
        else if (state.step === 0) chips(NEEDS);
        else if (state.step === 3) chips(["Listo, hablemos después"]);
      } else { ask(0); }
    }
    setTimeout(function () { if (!input.disabled) input.focus(); }, 50);
  }
  function close() { box.hidden = true; fab.hidden = false; fab.focus(); }

  form.addEventListener("submit", function (e) { e.preventDefault(); var t = input.value; input.value = ""; input.style.height = ""; answer(t); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); } });
  input.addEventListener("input", function () { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; });
  box.querySelector(".ah-chat__close").addEventListener("click", close);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) close(); });
  fab.addEventListener("click", open);
  document.addEventListener("click", function (e) { if (e.target.closest("[data-abrir-chat]")) { e.preventDefault(); open(); } });

  load();
  document.body.appendChild(fab);
  document.body.appendChild(box);
})();
