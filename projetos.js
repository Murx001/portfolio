/* Para adicionar um projeto: copie um bloco abaixo, troque os textos e coloque as imagens em assets/.
   "demo" (opcional): link de uma demo ao vivo, se existir. */
const PROJETOS = [
  {
    titulo: "Controle de Produção",
    resumo: "Estoque por modelo e numeração, leitura de código de barras, fichas de produção e relatórios.",
    descricao: "Sistema usado na rotina de um ambiente de produção: dá entrada e saída de pares pelo leitor, mostra o saldo por tamanho com metas, acompanha o andamento de cada ficha e permite desfazer lançamentos sem bagunçar o estoque. A demonstração usa dados de exemplo.",
    tags: ["Node.js", "PostgreSQL", "Código de barras", "Tempo real"],
    capa: "assets/controle-lancamento.jpg",
    telas: [
      { img: "assets/controle-lancamento.jpg", legenda: "Lançamento: entrada e saída por leitura de código" },
      { img: "assets/controle-saldos.jpg", legenda: "Saldos: estoque por tamanho, meta e status" },
      { img: "assets/controle-ordens.jpg", legenda: "Ordens de produção: andamento de cada ficha" }
    ],
    demo: ""
  },
  {
    titulo: "Gestão de Loja de Roupas",
    resumo: "PDV com leitor de código de barras, estoque por tamanho e cor, etiquetas, clientes e crediário.",
    descricao: "Sistema criado para uma loja de roupas que controlava tudo em papel. Pensado para quem tem pouca experiência com computador: botões grandes, login por PIN e o leitor de código resolve quase tudo. Faz a venda com Pix, cartão, dinheiro (com troco) e crediário parcelado, controla o estoque por tamanho e cor, imprime etiquetas com código de barras e mostra as vendas do dia. As telas abaixo usam dados fictícios.",
    tags: ["Node.js", "SQLite", "PDV", "Etiquetas", "Crediário"],
    capa: "assets/loja-vender.jpg",
    telas: [
      { img: "assets/loja-inicio.jpg", legenda: "Tela inicial: poucos botões grandes e consulta de preço pelo leitor" },
      { img: "assets/loja-vender.jpg", legenda: "Venda: bipa as peças, ajusta quantidades e recebe o pagamento" },
      { img: "assets/loja-estoque.jpg", legenda: "Produtos e estoque: saldo por produto, marca e preço" },
      { img: "assets/loja-vendas.jpg", legenda: "Vendas realizadas: total do período e forma de pagamento" }
    ],
    demo: ""
  }
  /* ,{
    titulo: "Nome do próximo projeto",
    resumo: "Uma frase.",
    descricao: "Dois ou três parágrafos curtos.",
    tags: ["Tecnologia 1", "Tecnologia 2"],
    capa: "assets/capa.jpg",
    telas: [{ img: "assets/tela1.jpg", legenda: "Legenda" }],
    demo: ""
  } */
];
