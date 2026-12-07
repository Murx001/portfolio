/* Efeitos compartilhados das demos: revelar ao rolar, contador, inclinação dos cartões */
(function () {
  function contaTexto(el) {
    if (el._feito) return; el._feito = true;
    var orig = el.textContent; if (orig.length > 40) return;
    var re = /\d[\d.,]*/g, partes = [], m, ult = 0;
    while ((m = re.exec(orig))) {
      var tok = m[0].replace(/[.,]$/, "");
      partes.push({ pre: orig.slice(ult, m.index), tok: tok, alvo: parseFloat(tok.replace(/\./g, "").replace(",", ".")), dec: tok.indexOf(",") >= 0 ? tok.split(",")[1].length : 0 });
      ult = m.index + tok.length;
    }
    if (!partes.length) return;
    var fim = orig.slice(ult), t0 = null;
    function q(t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1300), e = 1 - Math.pow(1 - p, 3), s = "";
      partes.forEach(function (x) { s += x.pre + (x.alvo * e).toLocaleString("pt-BR", { minimumFractionDigits: x.dec, maximumFractionDigits: x.dec }); });
      el.textContent = s + fim;
      if (p < 1) requestAnimationFrame(q); else el.textContent = orig;
    }
    requestAnimationFrame(q);
  }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (l) {
    l.forEach(function (x) {
      if (!x.isIntersecting) return;
      x.target.classList.add("vis");
      if (x.target.classList.contains("conta")) contaTexto(x.target);
      x.target.querySelectorAll && x.target.querySelectorAll(".conta").forEach(contaTexto);
      io.unobserve(x.target);
    });
  }, { threshold: .15 }) : null;
  function varre(raiz) {
    (raiz || document).querySelectorAll(".rev:not(.vis),.conta:not(._o)").forEach(function (e) {
      e.classList.add("_o"); if (io) io.observe(e); else { e.classList.add("vis"); if (e.classList.contains("conta")) contaTexto(e); }
    });
  }
  document.addEventListener("mousemove", function (e) {
    var c = e.target.closest && e.target.closest(".tilt"); if (!c) return;
    var r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    c.style.transform = "perspective(800px) rotateX(" + ((.5 - y / r.height) * 7) + "deg) rotateY(" + ((x / r.width - .5) * 8) + "deg) translateY(-4px)";
  });
  document.addEventListener("mouseout", function (e) {
    var c = e.target.closest && e.target.closest(".tilt"); if (c && !c.contains(e.relatedTarget)) c.style.transform = "";
  });
  window.Efeitos = { conta: contaTexto, varre: varre };
  document.addEventListener("DOMContentLoaded", function () { varre(); });
})();
