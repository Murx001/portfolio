(function () {
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // barra de progresso
  var barra = document.createElement("div"); barra.className = "progresso"; document.body.appendChild(barra);
  addEventListener("scroll", function () {
    var h = document.documentElement; barra.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100) + "%";
  }, { passive: true });
  // brilho que segue o mouse
  if (!reduz && matchMedia("(hover:hover)").matches) {
    var b = document.createElement("div"); b.className = "brilho"; document.body.appendChild(b);
    addEventListener("mousemove", function (e) { b.style.transform = "translate(" + e.clientX + "px," + e.clientY + "px)"; });
  }
  // texto digitado
  var alvo = document.getElementById("digita");
  if (alvo) {
    var frases = ["Painéis que reúnem várias plataformas", "Automações de WhatsApp que respondem sozinhas", "Sites e landing pages que vendem", "Sistemas de produção e estoque"];
    if (reduz) alvo.textContent = frases[0];
    else (function () {
      var f = 0, i = 0, apaga = false;
      function passo() {
        var t = frases[f];
        alvo.textContent = t.slice(0, i);
        if (!apaga && i === t.length) { apaga = true; return setTimeout(passo, 1700); }
        if (apaga && i === 0) { apaga = false; f = (f + 1) % frases.length; }
        i += apaga ? -1 : 1;
        setTimeout(passo, apaga ? 22 : 48);
      }
      passo();
    })();
  }
  // revelar ao rolar
  function observa(raiz) {
    var els = (raiz || document).querySelectorAll(".revela:not(.vis)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("vis"); }); return; }
    var io = new IntersectionObserver(function (l) {
      l.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("vis"); io.unobserve(x.target); } });
    }, { threshold: .12 });
    els.forEach(function (e) { io.observe(e); });
  }
  document.querySelectorAll("section h2, .numeros li, .bloco, .nota").forEach(function (e) { e.classList.add("revela"); });
  observa();
  // inclinação 3D e luz nos cartões (delegação)
  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest(".card,.oferta"); if (!c) return;
    var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.setProperty("--mx", x + "px"); c.style.setProperty("--my", y + "px");
    if (!reduz) c.style.transform = "perspective(900px) rotateX(" + ((.5 - y / r.height) * 5) + "deg) rotateY(" + ((x / r.width - .5) * 6) + "deg) translateY(-3px)";
  });
  document.addEventListener("mouseout", function (e) {
    var c = e.target.closest && e.target.closest(".card,.oferta"); if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
  });
})();
