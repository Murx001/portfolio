/* Catálogo de demos à venda.
   categoria: "site" | "landing" | "automacao"
   preco: texto livre (ex.: "a partir de R$ 600"). Troque pelos seus valores.
   demo: caminho da página de demonstração. */
const WHATSAPP = "5537999139231"; // só números, com 55 e DDD

const CATALOGO = [
  {
    id: "etiqueta-uma-pagina",
    categoria: "automacao",
    titulo: "Etiqueta de envio + checklist em uma só",
    descricao: "Junta etiqueta e lista de empacotamento em uma única etiqueta térmica 100x150 mm. Menos papel, menos tempo no empacotamento.",
    inclui: ["Teste com a sua etiqueta", "Roda no navegador", "Saída em ZPL", "Kits mantêm originais"],
    preco: "Sob consulta",
    prazo: "7 a 15 dias",
    demo: "demos/etiqueta-shopee.html",
    cor: "#22c55e",
    mini: "assets/mini-etiqueta.jpg"
  },
  {
    id: "painel-marketplaces",
    categoria: "sistema",
    titulo: "Painel de vendas multiplataforma",
    descricao: "Reúne os dados das suas lojas e marketplaces em um só site, no computador e no celular: faturamento, pedidos, anúncios, estoque e atrasos.",
    inclui: ["Integração por API", "Servidor MCP", "Filtro por loja e canal", "Funciona no celular"],
    preco: "Sob consulta",
    prazo: "15 a 30 dias",
    demo: "demos/painel-marketplaces.html",
    cor: "#6366f1",
    mini: "assets/mini-painel.jpg"
  },
  {
    id: "controle-producao",
    categoria: "sistema",
    titulo: "Sistema de controle de produção",
    descricao: "Estoque por modelo e numeração, entrada e saída pelo leitor de código de barras, fichas de produção e relatórios.",
    inclui: ["Leitor de código de barras", "Saldo por tamanho com metas", "Fichas de produção", "Relatórios"],
    preco: "Sob consulta",
    prazo: "15 a 30 dias",
    projeto: "Controle de Produção",
    cor: "#f59e0b",
    mini: "assets/mini-producao.jpg"
  },
  {
    id: "landing-lanchonete",
    categoria: "landing",
    titulo: "Landing page para delivery",
    descricao: "Página única que vende: chamada forte, cardápio, depoimentos e formulário de pedido. Pronta para receber o tráfego do Instagram ou de anúncios.",
    inclui: ["Visual personalizado", "Botão de WhatsApp", "Formulário de pedido", "Abre rápido no celular"],
    preco: "Sob consulta",
    prazo: "3 a 5 dias",
    demo: "demos/landing-lanchonete.html",
    cor: "#e8590c",
    mini: "assets/mini-lanchonete.jpg"
  },
  {
    id: "site-fabrica",
    categoria: "site",
    titulo: "Site institucional",
    descricao: "Site completo para indústrias e empresas: quem somos, produtos, números e contato. Passa confiança para quem pesquisa antes de comprar.",
    inclui: ["Várias seções", "Catálogo de produtos", "Formulário de contato", "Pronto para o Google"],
    preco: "Sob consulta",
    prazo: "7 a 10 dias",
    demo: "demos/site-fabrica.html",
    cor: "#0f6fb0",
    mini: "assets/mini-fabrica.jpg"
  },
  {
    id: "automacao-whatsapp",
    categoria: "automacao",
    titulo: "Atendimento automático no WhatsApp",
    descricao: "Um assistente que responde 24 horas: mostra cardápio ou catálogo, consulta o status do pedido e chama um atendente quando precisa.",
    inclui: ["Menu com botões", "Respostas por palavra-chave", "Passa para atendente", "Integração com seu sistema"],
    preco: "Sob consulta",
    prazo: "7 a 14 dias",
    demo: "demos/automacao-whatsapp.html",
    cor: "#00a884",
    mini: "assets/mini-whatsapp.jpg"
  }
];

const CATEGORIAS = [
  { id: "todos", nome: "Todos" },
  { id: "sistema", nome: "Sistemas" },
  { id: "site", nome: "Sites" },
  { id: "landing", nome: "Landing pages" },
  { id: "automacao", nome: "Automações" }
];
