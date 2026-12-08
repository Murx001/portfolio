(function () {
  const filtros = document.getElementById("filtros");
  const lista = document.getElementById("lista-catalogo");
  let atual = "todos";

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }
  function zap(item) {
    const msg = "Oi! Vi a demo \"" + item.titulo + "\" no seu site e quero uma proposta.";
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  }

  function desenhaFiltros() {
    filtros.innerHTML = "";
    CATEGORIAS.forEach(function (c) {
      const n = c.id === "todos" ? CATALOGO.length : CATALOGO.filter(function (i) { return i.categoria === c.id; }).length;
      const b = el("button", "filtro" + (c.id === atual ? " on" : ""), c.nome + " (" + n + ")");
      b.type = "button";
      b.addEventListener("click", function () { atual = c.id; desenhaFiltros(); desenhaLista(); });
      filtros.appendChild(b);
    });
  }

  function desenhaLista() {
    lista.innerHTML = "";
    CATALOGO.filter(function (i) { return atual === "todos" || i.categoria === atual; }).forEach(function (i) {
      const card = el("article", "oferta");
      card.style.setProperty("--cor", i.cor);
      const topo = el("div", "oferta-img");
      const im = el("img"); im.src = i.mini; im.alt = i.titulo; im.loading = "lazy"; topo.appendChild(im);
      const rotulo = (CATEGORIAS.find(function (c) { return c.id === i.categoria; }) || {}).nome || "";
      topo.appendChild(el("span", "oferta-cat", rotulo));
      card.appendChild(topo);
      const corpo = el("div", "oferta-corpo");
      corpo.appendChild(el("h3", "", i.titulo));
      corpo.appendChild(el("p", "", i.descricao));
      const ul = el("ul", "inclui");
      i.inclui.forEach(function (x) { ul.appendChild(el("li", "", x)); });
      corpo.appendChild(ul);
      const meta = el("div", "oferta-meta");
      meta.appendChild(el("span", "", i.preco));
      meta.appendChild(el("span", "", "Prazo: " + i.prazo));
      corpo.appendChild(meta);
      const acoes = el("div", "acoes");
      let demo;
      if (i.demo) {
        demo = el("a", "btn pequeno", "Ver demo");
        demo.href = i.demo; demo.target = "_blank"; demo.rel = "noopener";
      } else {
        demo = el("button", "btn pequeno", "Ver telas");
        demo.type = "button";
        demo.addEventListener("click", function () { abrirProjeto(i.projeto); });
      }
      const quero = el("a", "btn pequeno fantasma", "Quero este");
      quero.href = zap(i); quero.target = "_blank"; quero.rel = "noopener";
      acoes.appendChild(demo); acoes.appendChild(quero);
      corpo.appendChild(acoes);
      card.appendChild(corpo);
      lista.appendChild(card);
    });
  }

  desenhaFiltros();
  desenhaLista();
})();
