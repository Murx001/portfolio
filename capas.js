/* capas passando: andam sozinhas, e a pessoa pode puxar para o lado (mouse, dedo, barra ou roda) */
(function () {
  var caixa = document.querySelector(".capas"), trilho = document.getElementById("capas");
  if (!caixa || !trilho || !trilho.children.length) return;
  var VEL = 40, ESPERA = 1500;                 // pixels por segundo; pausa depois de mexer
  var pos = 0, antes = 0, livreEm = 0, sobre = false, toque = false, puxa = null, arrastou = false;
  var volta = function () { return trilho.children[trilho.children.length / 2].offsetLeft - trilho.children[0].offsetLeft; };
  var segura = function () { livreEm = performance.now() + ESPERA; };
  trilho.querySelectorAll("a, img").forEach(function (e) { e.draggable = false; });

  function ajusta(x) { var v = volta(); if (v <= 0) return x; while (x >= v) x -= v; while (x < 0) x += v; return x; }

  function quadro(t) {
    var dt = Math.min(50, t - antes) / 1000; antes = t;
    if (!sobre && !toque && !puxa && t > livreEm) {
      pos = ajusta(pos + VEL * dt); caixa.scrollLeft = pos;
    } else {
      pos = caixa.scrollLeft;
      // nas pontas, salta uma volta (as capas se repetem, então não dá para ver o salto)
      if (!toque && (pos <= 1 || pos >= caixa.scrollWidth - caixa.clientWidth - 1)) {
        var novo = pos <= 1 ? pos + volta() : pos - volta();
        if (puxa) puxa.inicio += novo - pos;
        caixa.scrollLeft = pos = novo;
      }
    }
    requestAnimationFrame(quadro);
  }

  caixa.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") sobre = true; });
  caixa.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") sobre = false; });
  caixa.addEventListener("touchstart", function () { toque = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(function (n) { caixa.addEventListener(n, function () { toque = false; segura(); }, { passive: true }); });
  caixa.addEventListener("scroll", function () { if (Math.abs(caixa.scrollLeft - pos) > 2) segura(); }, { passive: true });
  caixa.addEventListener("wheel", segura, { passive: true });

  caixa.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    arrastou = false; puxa = { x: e.clientX, inicio: caixa.scrollLeft };
  });
  addEventListener("pointermove", function (e) {
    if (!puxa) return;
    var d = e.clientX - puxa.x;
    if (Math.abs(d) > 5) { arrastou = true; caixa.classList.add("puxando"); }
    if (arrastou) caixa.scrollLeft = puxa.inicio - d;
  });
  addEventListener("pointerup", function () { if (!puxa) return; puxa = null; caixa.classList.remove("puxando"); segura(); });
  // soltar depois de arrastar não abre a demo
  caixa.addEventListener("click", function (e) { if (arrastou) { e.preventDefault(); e.stopPropagation(); arrastou = false; } }, true);

  requestAnimationFrame(function (t) { antes = t; requestAnimationFrame(quadro); });
})();
