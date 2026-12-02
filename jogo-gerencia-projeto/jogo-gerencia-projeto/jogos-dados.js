// HU04 - armazenamento local do catálogo (protótipo sem back-end).
// Os dados são compartilhados entre as páginas deste mesmo navegador.
const CHAVE_CATALOGO = "catalogoJogos";

const JOGOS_INICIAIS = [
  {
    id: "numero-secreto",
    nome: "Caça ao Número Secreto",
    descricao: "Desenvolve raciocínio lógico, comparação de números e estratégia por meio de pistas de maior ou menor.",
    imagem: "../assets/capas/caca-numero.svg",
    turmas: ["5º Ano", "7º Ano"],
    idadeMin: 10,
    idadeMax: 13,
    dificuldades: ["facil", "medio", "dificil"],
    caminho: "jogo.html",
    ativo: true,
    categoria: "raciocinio",
    categoriaNome: "Raciocínio lógico"
  },
  {
    id: "calculo-relampago",
    nome: "Cálculo Relâmpago",
    descricao: "Prática de operações matemáticas e cálculo mental.",
    imagem: "",
    turmas: ["5º Ano", "7º Ano"],
    idadeMin: 10,
    idadeMax: 13,
    dificuldades: ["facil", "medio"],
    caminho: "",
    ativo: false,
    categoria: "matematica",
    categoriaNome: "Matemática"
  },
  {
    id: "memoria-bilingue",
    nome: "Memória Bilíngue",
    descricao: "Associação de palavras para ampliar vocabulário e memória.",
    imagem: "",
    turmas: ["7º Ano"],
    idadeMin: 12,
    idadeMax: 14,
    dificuldades: ["facil", "medio"],
    caminho: "",
    ativo: false,
    categoria: "idiomas",
    categoriaNome: "Idiomas"
  }
];

function obterJogos() {
  let jogos;
  try {
    jogos = JSON.parse(localStorage.getItem(CHAVE_CATALOGO));
  } catch (erro) {
    jogos = null;
  }
  if (!Array.isArray(jogos)) {
    jogos = JOGOS_INICIAIS.map(jogo => ({...jogo}));
    salvarJogos(jogos);
  }
  return jogos;
}

function salvarJogos(jogos) {
  localStorage.setItem(CHAVE_CATALOGO, JSON.stringify(jogos));
}
