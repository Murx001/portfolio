// Medicao de visitas com Microsoft Clarity.
// Abra qualquer pagina com ?nao-medir=1 para este aparelho deixar de ser contado (?nao-medir=0 volta a contar).
(function () {
  var PROJETO = "zr5pz3wo7q";
  var guarda = {
    ler: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    gravar: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var busca = new URLSearchParams(location.search);
  if (busca.has("nao-medir")) guarda.gravar("nao-medir", busca.get("nao-medir") === "0" ? "" : "1");

  // So mede o site publicado, e nunca quem pediu para ficar de fora
  if (location.hostname !== "murx001.github.io" || guarda.ler("nao-medir") === "1") return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, "clarity", "script", PROJETO);

  // Link marcado: .../portfolio/?de=joao
  var de = (busca.get("de") || "").replace(/[^\w-]/g, "").slice(0, 40);
  if (de) window.clarity("set", "de", de);

  // Secao em que a pessoa passou mais tempo e a ultima que estava na tela
  var secoes = document.querySelectorAll("section[id]");
  if (secoes.length) {
    var tempo = {}, ultima = "", maior = "";
    setInterval(function () {
      if (document.hidden) return;
      var meio = window.innerHeight / 2, atual = "";
      secoes.forEach(function (s) {
        var q = s.getBoundingClientRect();
        if (q.top <= meio && q.bottom > meio) atual = s.id;
      });
      if (!atual) return;
      tempo[atual] = (tempo[atual] || 0) + 1;
      if (atual !== ultima) { ultima = atual; window.clarity("set", "ultima_secao", atual); }
      var campea = Object.keys(tempo).reduce(function (a, b) { return tempo[b] > tempo[a] ? b : a; });
      if (campea !== maior) { maior = campea; window.clarity("set", "secao_mais_tempo", campea); }
    }, 1000);
  }

  // Aviso, mostrado ate a pessoa responder
  if (guarda.ler("aviso-medicao")) return;
  var aviso = document.createElement("div");
  aviso.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:min(300px,calc(100vw - 24px));padding:12px 14px;background:#0d0d0f;color:#e8e8ea;border:1px solid #2c2c33;font:13px/1.45 system-ui,sans-serif";
  aviso.innerHTML = "Este site registra as visitas (Microsoft Clarity, com cookies) para melhorar as páginas." +
    "<div style='margin-top:8px;display:flex;gap:8px'>" +
    "<button type='button' data-r='ok' style='padding:5px 14px;background:#4cc3f0;color:#050505;border:0;cursor:pointer;font:inherit'>OK</button>" +
    "<button type='button' data-r='nao' style='padding:5px 14px;background:none;color:#9a9aa3;border:1px solid #2c2c33;cursor:pointer;font:inherit'>Não registrar</button></div>";
  aviso.addEventListener("click", function (e) {
    var resposta = e.target.getAttribute("data-r");
    if (!resposta) return;
    guarda.gravar("aviso-medicao", "1");
    if (resposta === "nao") { guarda.gravar("nao-medir", "1"); window.clarity("consent", false); window.clarity("stop"); }
    aviso.remove();
  });
  document.body.appendChild(aviso);
})();
