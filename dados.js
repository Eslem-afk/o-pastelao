/* =====================================================================
   DADOS DO COMÉRCIO: O Pastelão
   Todo o conteúdo do site fica aqui. Para mudar preço, item, horário,
   taxa etc., mexa só neste arquivo.
   Itens marcados com [CONFIRMAR] precisam ser conferidos com o dono.
   ===================================================================== */

/* Atalho pra lanches: a descrição vira a lista do que dá pra tirar
   (o pão nunca entra na lista de "tirar"). */
function lanche(nome, ingredientes, preco, extra) {
  const lista = ingredientes
    .replace(/\.$/, "")
    .split(/,\s*|\s+e\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return Object.assign(
    {
      nome,
      descricao: ingredientes,
      preco,
      tirar: lista.filter((i) => !/^p[aã]o$/i.test(i)),
    },
    extra || {}
  );
}

/* Pastel: todo sabor vem em dois tamanhos */
const TAMANHOS_PASTEL = [
  { nome: "Pastel", preco: 16 },
  { nome: "O Pastelão (grande)", preco: 32 },
];
function pastel(nome, descricao) {
  return { nome: "Pastel de " + nome, descricao, tamanhos: TAMANHOS_PASTEL };
}

const DADOS = {
  /* Deixe true na amostra (mostra a faixa "Site de demonstração") */
  demonstracao: true,

  nome: "O Pastelão",
  slogan: "Pastéis, lanches e tapiocas em Ouro Preto do Oeste",
  tipo: "Pastelaria e lanchonete",
  logo: "img/logo.webp",

  tema: {
    primaria: "#E2231A", // vermelho da logo
    primariaEscura: "#B5170F",
    destaque: "#FFD60A", // amarelo da logo
    texto: "#1F1A17",
    fundo: "#FFF8E6",
  },

  whatsapp: "5569992627447", // com 55 + DDD, só números
  whatsappTexto: "(69) 99262-7447",
  instagram: "", // [CONFIRMAR] usuário do Instagram, sem @ (vazio = não aparece)

  endereco: {
    rua: "Av. Cap. Silvio Gonçalves de Farias, 657",
    bairro: "Centro",
    cidade: "Ouro Preto do Oeste",
    uf: "RO",
    cep: "", // [CONFIRMAR]
    mapa: "https://www.google.com/maps/search/?api=1&query=O+Past%C3%A9l%C3%A3o+Av.+Cap.+Silvio+Gon%C3%A7alves+de+Farias+657+Ouro+Preto+do+Oeste+RO",
  },

  /* Fuso de Rondônia (UTC-4). Assim o "Aberto agora" fica certo
     mesmo se alguém abrir o site de outro estado. */
  fuso: "America/Porto_Velho",

  /* Horário informado em 2026-12-26: 16h às 23h.
     [CONFIRMAR] se abre todos os dias ou se fecha em algum dia.
     0 = domingo, 1 = segunda ... 6 = sábado. [] = fechado.
     Pode ter mais de um turno: [["08:00","13:00"],["17:00","23:00"]] */
  horario: {
    0: [["16:00", "23:00"]],
    1: [["16:00", "23:00"]],
    2: [["16:00", "23:00"]],
    3: [["16:00", "23:00"]],
    4: [["16:00", "23:00"]],
    5: [["16:00", "23:00"]],
    6: [["16:00", "23:00"]],
  },

  entrega: {
    taxa: 7,
    texto: "Entregamos em toda a cidade por R$ 7,00.",
    retirada: "Ou retire no balcão, sem taxa.",
  },

  /* [CONFIRMAR] formas de pagamento */
  pagamentos: ["Pix", "Dinheiro", "Cartão de débito", "Cartão de crédito"],

  /* [CONFIRMAR] quais são os mais vendidos. Por enquanto são destaques
     escolhidos por mim. Use o nome exato do item. */
  destaquesTitulo: "Destaques da casa",
  destaques: ["Pastel de Carne com Queijo", "X Tudo", "Tapioca Mista"],

  /* Adicionais: o cardápio não traz adicionais com preço.
     Exemplo de como ficaria: { nome: "Bacon extra", preco: 4 } */
  adicionais: {},

  categorias: [
    {
      nome: "Pastéis",
      icone: "🥟",
      nota: "Todo sabor sai em dois tamanhos: Pastel R$ 16 ou O Pastelão (grande) R$ 32.",
      itens: [
        pastel("Carne"),
        pastel("Carne com Queijo"),
        pastel("Carne com Catupiry"),
        pastel("Carne com Palmito"),
        pastel("Frango"),
        pastel("Frango com Queijo"),
        pastel("Frango com Catupiry"),
        pastel("Frango com Palmito"),
        pastel("Pizza", "Queijo, presunto, tomate e orégano."),
        pastel("Queijo e Presunto"),
        Object.assign(pastel("Misto", "Queijo, presunto, frango e carne."), { nome: "Pastel Misto" }),
        pastel("Carne de Sol"),
        pastel("Carne de Sol com Queijo"),
        pastel("Carne de Sol com Catupiry"),
        pastel("Carne de Sol com Palmito"),
        pastel("Queijo"),
        pastel("Queijo com Catupiry"),
        pastel("Queijo com Palmito"),
      ],
    },
    {
      nome: "Pastéis doces",
      icone: "🍫",
      /* [CONFIRMAR] o preço dos doces não aparece na placa;
         usei o mesmo dos salgados */
      nota: "Também em dois tamanhos: Pastel ou O Pastelão (grande).",
      itens: [
        pastel("Queijo com Goiabada"),
        pastel("Chocolate com Coco"),
        pastel("Chocolate"),
        pastel("Banana", "Banana, leite condensado e canela."),
      ],
    },
    {
      nome: "Lanches",
      icone: "🍔",
      itens: [
        lanche("Cachorro Quente", "Pão, bacon, salsicha, queijo, presunto, batata palha e tomate.", 20),
        lanche("Americano", "Pão, hambúrguer, ovo, queijo, presunto, tomate e alface.", 22),
        lanche("Baguncinha", "Pão, hambúrguer, presunto, queijo, ovo, salsicha, tomate e alface.", 25),
        lanche("X Bagunça", "Pão, hambúrguer, salsicha, bacon, ovo, calabresa, presunto, queijo, tomate e alface.", 30),
        lanche("X Salada", "Pão, queijo, presunto, hambúrguer, milho verde, tomate e alface.", 25),
        lanche("X Burguer", "Pão, queijo, presunto e hambúrguer.", 17), // [CONFIRMAR] 17,00
        lanche("X Calabresa", "Pão, hambúrguer, calabresa, queijo, presunto, alface e tomate.", 30),
        lanche("X Bacon", "Pão, queijo, presunto, hambúrguer, ovo, bacon, alface e tomate.", 30),
        lanche("X Tudo", "Pão, hambúrguer, ovo, queijo, presunto, salsicha, bacon, calabresa, milho verde, tomate e alface.", 35),
        lanche("X Duplo", "Pão, 2 hambúrgueres, 2 ovos, salsicha, bacon, calabresa, queijo, presunto, milho verde, alface e tomate.", 40),
        /* [CONFIRMAR] sem preço na placa: fica escondido até ter preço */
        lanche("X Pernil", "Pão, pernil, toscana, calabresa, queijo e presunto.", null, { indisponivel: true }),
        lanche("X Adventista", "Pão, filé de frango, salsicha de frango, calabresa de frango, ovo, queijo, presunto de frango, tomate e alface.", 40),
        /* [CONFIRMAR] sem preço na placa: fica escondido até ter preço */
        lanche("X Filé Mignon", "Pão, filé mignon, queijo, presunto, catupiry, tomate e alface.", null, { indisponivel: true }),
        lanche("X Filé de Frango", "Pão, filé de frango, queijo, presunto de frango, catupiry, tomate e alface.", 35),
      ],
    },
    {
      nome: "Tapiocas",
      icone: "🌮",
      itens: [
        { nome: "Tapioca de Manteiga", preco: 15 },
        { nome: "Tapioca de Queijo", preco: 20 },
        { nome: "Tapioca de Queijo com Presunto", preco: 20 },
        { nome: "Tapioca de Frango", preco: 20 },
        { nome: "Tapioca de Frango com Queijo", preco: 20 },
        { nome: "Tapioca de Frango com Catupiry", preco: 20 },
        { nome: "Tapioca de Carne de Sol", preco: 20 },
        { nome: "Tapioca de Carne de Sol com Queijo", preco: 20 },
        { nome: "Tapioca de Carne de Sol com Catupiry", preco: 20 },
        { nome: "Tapioca de Calabresa com Queijo", preco: 20 },
        { nome: "Tapioca de Calabresa com Catupiry", preco: 20 },
        { nome: "Tapioca Mista", descricao: "Queijo, presunto, frango, calabresa, carne de sol e catupiry.", preco: 20 },
      ],
    },
    {
      nome: "Tapiocas doces",
      icone: "🍯",
      itens: [
        { nome: "Tapioca de Banana com Canela", preco: 20 },
        { nome: "Tapioca de Doce de Leite", preco: 20 },
        { nome: "Tapioca de Queijo com Goiabada", preco: 20 },
        { nome: "Tapioca de Brigadeiro", preco: 20 },
        { nome: "Tapioca de Prestígio", preco: 20 },
        { nome: "Tapioca de Beijinho", preco: 20 },
      ],
    },
    {
      nome: "Sucos naturais",
      icone: "🍊",
      itens: [
        { nome: "Suco de Maracujá", tamanhos: [{ nome: "Copo 300 ml", preco: 9 }, { nome: "Jarra 700 ml", preco: 18 }] },
        { nome: "Suco de Laranja", tamanhos: [{ nome: "Copo 300 ml", preco: 9 }, { nome: "Jarra 700 ml", preco: 18 }] },
      ],
    },
    {
      nome: "Bebidas",
      icone: "🥤",
      itens: [
        /* [CONFIRMAR] preço da lata (a foto parece 7,00) */
        { nome: "Coca-Cola", tamanhos: [{ nome: "Lata", preco: 7 }, { nome: "1 litro", preco: 15 }, { nome: "2 litros", preco: 18 }] },
        { nome: "Guaraná Antarctica", tamanhos: [{ nome: "Lata", preco: 7 }, { nome: "1 litro", preco: 15 }, { nome: "2 litros", preco: 18 }] },
        { nome: "Sukita", tamanhos: [{ nome: "Lata", preco: 7 }, { nome: "1 litro", preco: 15 }, { nome: "2 litros", preco: 18 }] },
        { nome: "Tuchaua 2 litros", preco: 14 },
        /* [CONFIRMAR] sem preço na placa: fica escondido até ter preço */
        { nome: "Tupi 2 litros", preco: null, indisponivel: true },
        { nome: "H2O 500 ml", preco: 9 },
        { nome: "Água tônica", preco: 7 },
        { nome: "Água com gás", preco: 6 },
        { nome: "Água sem gás", preco: 5 },
      ],
    },
  ],

  /* Estatísticas (só no site real). Cole aqui o token do
     Cloudflare Web Analytics quando o site for publicado. */
  estatisticas: { cloudflareToken: "" },
};
