(function () {
  const lista = document.getElementById("lista-projetos");
  const janela = document.getElementById("janela");
  const tit = document.getElementById("j-titulo");
  const desc = document.getElementById("j-desc");
  const telas = document.getElementById("j-telas");
  const demo = document.getElementById("j-demo");

  function el(tag, cls, txt) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt) e.textContent = txt;
    return e;
  }

  PROJETOS.forEach(function (p) {
    const card = el("button", "card");
    card.type = "button";
    const img = el("img");
    img.src = p.capa; img.alt = p.titulo; img.loading = "lazy";
    card.appendChild(img);
    const corpo = el("div", "card-corpo");
    corpo.appendChild(el("h3", "", p.titulo));
    corpo.appendChild(el("p", "", p.resumo));
    const ul = el("ul", "tags");
    p.tags.forEach(function (t) { ul.appendChild(el("li", "", t)); });
    corpo.appendChild(ul);
    corpo.appendChild(el("span", "ver", "Ver telas"));
    card.appendChild(corpo);
    card.addEventListener("click", function () { abrir(p); });
    lista.appendChild(card);
  });

  function abrir(p) {
    tit.textContent = p.titulo;
    desc.textContent = p.descricao;
    telas.innerHTML = "";
    p.telas.forEach(function (t) {
      const f = el("figure");
      const i = el("img"); i.src = t.img; i.alt = t.legenda;
      f.appendChild(i);
      f.appendChild(el("figcaption", "", t.legenda));
      telas.appendChild(f);
    });
    if (p.demo) { demo.href = p.demo; demo.textContent = "Abrir demo ao vivo"; demo.target = "_blank"; demo.rel = "noopener"; }
    else { demo.href = "#contato"; demo.textContent = "Pedir demo ao vivo"; demo.removeAttribute("target"); }
    janela.hidden = false;
    document.body.style.overflow = "hidden";
  }
  window.abrirProjeto = function (titulo) {
    const p = PROJETOS.find(function (x) { return x.titulo === titulo; });
    if (p) abrir(p);
  };
  function fechar() { janela.hidden = true; document.body.style.overflow = ""; }
  document.getElementById("fechar").addEventListener("click", fechar);
  demo.addEventListener("click", function () { if (demo.getAttribute("href") === "#contato") fechar(); });
  janela.addEventListener("click", function (e) { if (e.target === janela) fechar(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
  document.getElementById("ano").textContent = new Date().getFullYear();
})();
