(function () {
  var reduz = false;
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
    // cópias invisíveis de todas as frases seguram a altura: o texto digitado não empurra a página
    frases.forEach(function (t) { var s = document.createElement("span"); s.className = "medida"; s.setAttribute("aria-hidden", "true"); s.textContent = t; alvo.appendChild(s); });
    var vivo = document.createElement("span"); vivo.className = "vivo"; alvo.appendChild(vivo);
    if (reduz) vivo.textContent = frases[0];
    else (function () {
      var f = 0, i = 0, apaga = false;
      function passo() {
        var t = frases[f];
        vivo.textContent = t.slice(0, i);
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

/* fundo: rede de nós conectados */
(function () {
  
  var c = document.createElement("canvas"); c.id = "fundo"; document.body.insertBefore(c, document.body.firstChild);
  var x = c.getContext("2d"), W, H, N = [], mouse = { x: -999, y: -999 };
  function tam() {
    // no celular a barra do navegador muda só a altura: não refaz os pontos (senão o fundo pisca)
    var mesmaLargura = W === innerWidth;
    W = c.width = innerWidth; H = c.height = innerHeight;
    if (mesmaLargura) return;
    var n = Math.min(90, Math.floor(W * H / 22000)); N = [];
    for (var i = 0; i < n; i++) N.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() < .12 ? 2.6 : 1.4 });
  }
  addEventListener("resize", tam); tam();
  addEventListener("mousemove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  function quadro() {
    x.clearRect(0, 0, W, H);
    for (var i = 0; i < N.length; i++) {
      var a = N[i]; a.x += a.vx; a.y += a.vy;
      if (a.x < 0 || a.x > W) a.vx *= -1; if (a.y < 0 || a.y > H) a.vy *= -1;
      var dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 140) { a.x += (a.x - mouse.x) * .004; a.y += (a.y - mouse.y) * .004; }
      for (var j = i + 1; j < N.length; j++) {
        var b = N[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < 150) { x.strokeStyle = "rgba(76,195,240," + (.22 * (1 - d / 150)) + ")"; x.lineWidth = 1; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); }
      }
      x.fillStyle = a.r > 2 ? "rgba(124,127,240,.9)" : "rgba(76,195,240,.6)";
      x.beginPath(); x.arc(a.x, a.y, a.r, 0, 6.283); x.fill();
    }
    requestAnimationFrame(quadro);
  }
  quadro();
})();
