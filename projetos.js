/* Para adicionar um projeto: copie um bloco abaixo, troque os textos e coloque as imagens em assets/.
   "demo" (opcional): link de uma demo ao vivo, se existir. */
const PROJETOS = [
  {
    titulo: "Etiqueta de Envio + Checklist em Uma Só",
    resumo: "Junta as duas páginas que o marketplace gera em uma única etiqueta 100x150 mm para a impressora térmica.",
    descricao: "Programa que roda no navegador e transforma a etiqueta de envio e a lista de empacotamento em uma etiqueta só, pronta para impressora térmica (ZPL). A etiqueta original é copiada sem redimensionar, para o leitor de código de barras continuar lendo, e só o essencial da checklist (produto, variação, quantidade e SKU) vira um canhoto no topo. Pedidos com 3 ou mais itens mantêm as etiquetas originais. Também reduz o calor na cabeça da impressora. Na demonstração você pode montar até 10 pedidos fictícios ou soltar o seu próprio arquivo de etiquetas, que é convertido no seu navegador sem enviar nada para servidor, e baixar o ZPL pronto. Há também um passo a passo de como baixar o arquivo certo no marketplace.",
    tags: ["JavaScript", "ZPL", "Impressão térmica", "Sem servidor", "Marketplaces"],
    capa: "assets/etiqueta-antes-depois.jpg",
    telas: [
      { img: "assets/etiqueta-antes-depois.jpg", legenda: "Antes e depois: duas folhas viram uma etiqueta com canhoto" },
      { img: "assets/etiqueta-todas.jpg", legenda: "Até 10 pedidos de teste: etiqueta única ou kit com originais" }
    ],
    demo: "demos/etiqueta-shopee.html"
  },
  {
    titulo: "Central de Marketplaces (APIs + MCP)",
    resumo: "Um painel único que reúne vendas, pedidos, estoque e anúncios de várias plataformas, no computador e no celular.",
    descricao: "O ponto forte deste projeto é a conexão entre plataformas. Cada marketplace é lido pela sua API, e um servidor MCP centraliza a comunicação para que os dados cheguem juntos em um só site. Ali dá para ver o faturamento do dia, pedidos, ticket médio, o retorno dos anúncios, produtos atrasados, estoque, conferência de envio e notas fiscais, filtrando por loja e por canal de venda. Funciona no computador e no celular. A demonstração é interativa e usa dados fictícios: clique nas lojas e nos canais para ver os números mudarem.",
    tags: ["APIs", "Servidor MCP", "Multiplataforma", "Celular e PC", "Dashboard"],
    capa: "assets/painel-vendas.jpg",
    telas: [
      { img: "assets/painel-vendas.jpg", legenda: "Vendas: faturamento, pedidos, ticket médio e retorno dos anúncios" },
      { img: "assets/painel-canal.jpg", legenda: "Filtro por canal de venda: os números mudam na hora" },
      { img: "assets/painel-celular.jpg", legenda: "No celular: o mesmo painel, com menu na parte de baixo" }
    ],
    demo: "demos/painel-marketplaces.html"
  },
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
