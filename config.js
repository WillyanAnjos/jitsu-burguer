/* =====================================================================
   CONFIGURAÇÃO DA LOJA: é só este arquivo que você precisa editar.
   ===================================================================== */

const LOJA = {
  nome: "Jitsu Burguer",

  // WhatsApp que recebe os pedidos: 55 + DDD + número, só dígitos.
  // Exemplo: "5581999998888"
  whatsapp: "5581991737887",

  // Aparecem no topo e no rodapé. Deixe "" para não mostrar.
  horario: "",        // Exemplo: "Terça a domingo, 18h às 23h"
  endereco: "Av. Antônio Cabral de Souza, 85, Paulista - PE",

  // Links da loja. Deixe "" para não mostrar.
  instagram: "https://www.instagram.com/jitsuburguer_hamburgueria",
  mapa: "https://www.google.com/maps/search/?api=1&query=Av.%20Ant%C3%B4nio%20Cabral%20de%20Souza%2C%2085%2C%20Paulista%20-%20PE",

  // Taxa de entrega única. null = "a confirmar pela loja"; 0 = grátis.
  taxaEntrega: null,  // Exemplo: 5.00

  // Taxa por bairro. Se preencher, o cliente escolhe o bairro numa lista
  // e a taxa única acima é ignorada.
  // pedirBairro: true faz o cliente escrever o nome do bairro.
  bairros: [
    { nome: "Loteamento Conceição", taxa: 3 },
    { nome: "Demais localidades", taxa: 5, pedirBairro: true },
  ],

  aceitaRetirada: true,
  pagamentos: ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"],
};

/* Molhos que podem ser adicionados aos lanches */
const PRECO_MOLHO = 2.0;
const MOLHOS = ["Maionese", "Ketchup", "Barbecue"];

const CATEGORIAS = [
  { id: "combos", nome: "Combos", texto: "Hambúrguer, batata frita e Coca-Cola lata." },
  { id: "burgers", nome: "Hambúrgueres", texto: "Do faixa branca ao faixa preta: escolha até onde vai a sua fome." },
  { id: "acompanhamentos", nome: "Acompanhamentos", aba: "Extras", texto: "" },
  { id: "bebidas", nome: "Bebidas", texto: "" },
];

/* =====================================================================
   PRODUTOS
   - esgotado: true          tira o item de venda sem apagar
   - ingredientes            o cliente pode pedir para tirar cada um
   - escolha                 opção obrigatória (com preço próprio, se tiver)
   - combo                   id do combo oferecido junto com o hambúrguer
   ===================================================================== */
const PRODUTOS = [
  // ---------- Combos ----------
  {
    id: "combo-mata-leao", categoria: "combos", nome: "Combo Mata Leão", preco: 45.9,
    descricao: "Hambúrguer de carneiro, batata frita e Coca-Cola lata.",
    imagem: "img/combo-mata-leao.jpg", molhos: true,
  },
  {
    id: "combo-kimura", categoria: "combos", nome: "Combo Kimura", preco: 43.9,
    descricao: "Hambúrguer de charque, batata frita e Coca-Cola lata.",
    imagem: "img/combo-kimura.jpg", molhos: true,
  },
  {
    id: "combo-americana", categoria: "combos", nome: "Combo Americana", preco: 34.9,
    descricao: "Hambúrguer xtudão, batata frita e Coca-Cola lata.",
    imagem: "img/combo-americana.jpg", molhos: true,
  },
  {
    id: "combo-armlok", categoria: "combos", nome: "Combo Armlok", preco: 31.9,
    descricao: "Hambúrguer com salada, batata frita e Coca-Cola lata.",
    imagem: "img/combo-armlok.jpg", molhos: true,
  },
  {
    id: "combo-omoplata", categoria: "combos", nome: "Combo Omoplata", preco: 27.9,
    descricao: "Hambúrguer tradicional, batata frita e Coca-Cola lata.",
    imagem: "img/combo-omoplata.jpg", molhos: true,
  },

  // ---------- Hambúrgueres ----------
  {
    id: "omoplata", categoria: "burgers", nome: "Omoplata", preco: 12.0, faixa: "branca",
    ingredientes: ["Pão brioche", "Blend de hambúrguer 120g", "Queijo mussarela", "Barbecue", "Molho da casa"],
    imagem: "img/omoplata.jpg", molhos: true, combo: "combo-omoplata",
  },
  {
    id: "armlok", categoria: "burgers", nome: "Armlok", preco: 15.0, faixa: "azul",
    ingredientes: ["Pão brioche", "Blend de hambúrguer 150g", "Queijo mussarela", "Alface", "Tomate", "Cebola roxa", "Molho barbecue", "Molho especial"],
    imagem: "img/armlok.jpg", molhos: true, combo: "combo-armlok",
  },
  {
    id: "americana", categoria: "burgers", nome: "Americana", preco: 21.9, faixa: "roxa",
    ingredientes: ["Pão brioche", "Blend de hambúrguer 150g", "Queijo mussarela", "Ovo", "Bacon", "Tomate", "Alface", "Cebola roxa", "Barbecue", "Molho especial"],
    imagem: "img/americana.jpg", molhos: true, combo: "combo-americana",
  },
  {
    id: "kimura", categoria: "burgers", nome: "Kimura", preco: 29.9, faixa: "marrom",
    ingredientes: ["Pão brioche", "Blend de hambúrguer 150g", "Charque desfiada", "Queijo coalho", "Tomate", "Alface", "Cebola roxa", "Barbecue", "Molho especial"],
    imagem: "img/kimura.jpg", molhos: true, combo: "combo-kimura",
  },
  {
    id: "mata-leao", categoria: "burgers", nome: "Mata Leão", preco: 31.9, faixa: "preta",
    ingredientes: ["Pão brioche", "Blend de hambúrguer 150g", "Queijo coalho", "Blend de carneiro", "Barbecue", "Tomate", "Cebola roxa", "Alface", "Molho especial"],
    imagem: "img/mata-leao.jpg", molhos: true, combo: "combo-mata-leao",
  },

  // ---------- Acompanhamentos ----------
  {
    id: "batata-frita", categoria: "acompanhamentos", nome: "Batata frita", preco: 10.0,
    descricao: "Porção.", imagem: "img/batata-frita.jpg", fundoClaro: true, molhos: true,
  },
  {
    id: "molho", categoria: "acompanhamentos", nome: "Molho adicional", preco: 2.0,
    descricao: "Maionese, ketchup ou barbecue.", imagem: "img/molhos.jpg", fundoClaro: true,
    escolha: { titulo: "Qual molho?", opcoes: [{ nome: "Maionese" }, { nome: "Ketchup" }, { nome: "Barbecue" }] },
  },

  // ---------- Bebidas ----------
  {
    id: "refrigerante", categoria: "bebidas", nome: "Refrigerante lata", preco: 6.0,
    descricao: "Coca-Cola ou Guaraná Antarctica.", imagem: "img/refrigerante.jpg", fundoClaro: true,
    escolha: { titulo: "Qual refrigerante?", opcoes: [{ nome: "Coca-Cola" }, { nome: "Guaraná Antarctica" }] },
  },
  {
    id: "suco", categoria: "bebidas", nome: "Suco de fruta 500ml", preco: 7.0,
    descricao: "Diga o sabor na observação.", imagem: "img/suco.jpg",
    dicaObservacao: "Qual sabor você quer?",
    // Para listar os sabores, troque a linha acima por:
    // escolha: { titulo: "Qual sabor?", opcoes: [{ nome: "Laranja" }, { nome: "Maracujá" }] },
  },
  {
    id: "h2o", categoria: "bebidas", nome: "H2OH!", preco: 6.0,
    descricao: "Garrafa 500ml.", imagem: "img/h2o.jpg", fundoClaro: true,
  },
  {
    id: "agua", categoria: "bebidas", nome: "Água mineral", preco: 2.0,
    descricao: "Sem gás ou com gás.", imagem: "img/agua.jpg", fundoClaro: true,
    escolha: { titulo: "Com ou sem gás?", opcoes: [{ nome: "Sem gás", preco: 2.0 }, { nome: "Com gás", preco: 3.0 }] },
  },
];
