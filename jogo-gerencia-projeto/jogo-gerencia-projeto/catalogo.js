// HU03 + HU05: catálogo compatível e seleção prévia dos níveis habilitados.
const listaJogos = document.getElementById("listaJogos");
const busca = document.getElementById("busca");
const categoria = document.getElementById("categoria");
const dificuldade = document.getElementById("dificuldade");
const quantidadeResultados = document.getElementById("quantidadeResultados");
const semResultados = document.getElementById("semResultados");
const limparFiltros = document.getElementById("limparFiltros");
const areaJogo = document.getElementById("areaJogo");
const quadroJogo = document.getElementById("quadroJogo");
const tituloJogoAtual = document.getElementById("tituloJogoAtual");
const fecharJogo = document.getElementById("fecharJogo");
const seletorDificuldade = document.getElementById("seletorDificuldade");
const tituloSelecao = document.getElementById("tituloSelecao");
const opcoesDificuldade = document.getElementById("opcoesDificuldade");
const fecharSelecao = document.getElementById("fecharSelecao");

const dadosAluno = sessionStorage.getItem("alunoLogado");
let aluno = null;
try { aluno = dadosAluno ? JSON.parse(dadosAluno) : null; } catch (e) { aluno = null; }

if (!aluno || aluno.perfil !== "aluno") {
  window.location.replace("index.html");
} else {
  document.getElementById("boasVindas").textContent =
    `Jogos compatíveis com ${aluno.turma || "sua turma"}${aluno.faixaEtaria ? " • " + aluno.faixaEtaria : ""}.`;
  aplicarFiltros();
}

function idadeNumerica(valor) {
  if (typeof valor === "number") return valor;
  const achado = String(valor || "").match(/\d+/);
  return achado ? Number(achado[0]) : null;
}
function compativelComAluno(jogo) {
  const turma = Array.isArray(jogo.turmas) && jogo.turmas.includes(aluno.turma);
  const idade = idadeNumerica(aluno.faixaEtaria);
  const porIdade = idade !== null && idade >= Number(jogo.idadeMin) && idade <= Number(jogo.idadeMax);
  return turma || porIdade;
}
function nomeDificuldades(niveis) {
  const nomes = { facil: "Fácil", medio: "Médio", dificil: "Difícil" };
  return (niveis || []).map(n => nomes[n] || n).join(", ");
}
function criarCard(jogo) {
  const card = document.createElement("article");
  card.className = "jogo-card";
  const capa = document.createElement("img");
  capa.className = "capa-jogo";
  capa.src = jogo.imagem || "../assets/capas/caca-numero.svg";
  capa.alt = "Imagem de capa do jogo " + jogo.nome;
  const tag = document.createElement("span");
  tag.className = "categoria-tag";
  tag.textContent = jogo.categoriaNome || "Jogo educativo";
  const titulo = document.createElement("h2");
  titulo.textContent = jogo.nome;
  const descricao = document.createElement("p");
  descricao.className = "descricao-jogo";
  descricao.textContent = jogo.descricao;
  const publico = document.createElement("p");
  publico.className = "detalhe-jogo";
  publico.textContent = "Indicado: " + ((jogo.turmas || []).join(", ") || "Não especificada") +
    (jogo.idadeMin && jogo.idadeMax ? ` • ${jogo.idadeMin} a ${jogo.idadeMax} anos` : "");
  const nivel = document.createElement("p");
  nivel.className = "nivel-jogo";
  nivel.textContent = "Dificuldades: " + nomeDificuldades(jogo.dificuldades);
  const acoes = document.createElement("div");
  acoes.className = "acoes-card";
  const acao = document.createElement("button");
  acao.type = "button"; acao.className = "botao-iniciar"; acao.textContent = "Jogar";
  acao.addEventListener("click", () => mostrarSelecao(jogo));
  const ranking = document.createElement("a");
  ranking.className = "botao-ranking";
  ranking.href = `ranking.html?jogo=${encodeURIComponent(jogo.id)}`;
  ranking.textContent = "Ver ranking";
  acoes.append(acao, ranking);
  card.append(capa, tag, titulo, descricao, publico, nivel, acoes);
  return card;
}
function renderizarJogos(lista) {
  listaJogos.replaceChildren();
  lista.forEach(jogo => listaJogos.appendChild(criarCard(jogo)));
  quantidadeResultados.textContent = `${lista.length} ${lista.length === 1 ? "jogo encontrado" : "jogos encontrados"}`;
  semResultados.classList.toggle("hidden", lista.length > 0);
}
function aplicarFiltros() {
  if (!aluno) return;
  const termo = busca.value.trim().toLocaleLowerCase("pt-BR");
  const cat = categoria.value;
  const nivel = dificuldade.value;
  const filtrados = obterJogos().filter(jogo => {
    if (!jogo.ativo || !compativelComAluno(jogo)) return false;
    const texto = (jogo.nome + " " + jogo.descricao).toLocaleLowerCase("pt-BR");
    return texto.includes(termo) &&
      (cat === "todas" || (jogo.categoria || "") === cat) &&
      (nivel === "todas" || (jogo.dificuldades || []).includes(nivel));
  });
  renderizarJogos(filtrados);
}
function mostrarSelecao(jogo) {
  const atual = obterJogos().find(item => item.id === jogo.id);
  if (!atual || !atual.ativo || !compativelComAluno(atual)) {
    alert("Este jogo não está disponível para seu perfil.");
    aplicarFiltros(); return;
  }
  const niveis = (atual.dificuldades || []).filter(n => ["facil","medio","dificil"].includes(n));
  tituloSelecao.textContent = `Escolha a dificuldade – ${atual.nome}`;
  opcoesDificuldade.replaceChildren();
  const rotulos = {facil:"Fácil",medio:"Médio",dificil:"Difícil"};
  niveis.forEach(nivel => {
    const botao = document.createElement("button");
    botao.type = "button"; botao.className = "opcao-nivel";
    botao.textContent = rotulos[nivel];
    botao.addEventListener("click", () => iniciarJogoNoIframe(atual, nivel));
    opcoesDificuldade.appendChild(botao);
  });
  seletorDificuldade.classList.remove("hidden");
  areaJogo.classList.add("hidden");
  seletorDificuldade.scrollIntoView({behavior:"smooth",block:"start"});
}
function iniciarJogoNoIframe(jogo, nivel) {
  const atual = obterJogos().find(item => item.id === jogo.id);
  if (!atual || !atual.ativo || !(atual.dificuldades || []).includes(nivel)) {
    alert("O jogo ou nível selecionado não está mais disponível.");
    aplicarFiltros(); return;
  }
  seletorDificuldade.classList.add("hidden");
  tituloJogoAtual.textContent = atual.nome + " – " + ({facil:"Fácil",medio:"Médio",dificil:"Difícil"}[nivel]);
  quadroJogo.src = atual.caminho + `?jogo=${encodeURIComponent(atual.id)}&nivel=${encodeURIComponent(nivel)}`;
  areaJogo.classList.remove("hidden");
  areaJogo.scrollIntoView({behavior:"smooth",block:"start"});
}
function encerrarJogo() {
  quadroJogo.src = "about:blank";
  areaJogo.classList.add("hidden");
}
busca.addEventListener("input", aplicarFiltros);
categoria.addEventListener("change", aplicarFiltros);
dificuldade.addEventListener("change", aplicarFiltros);
limparFiltros.addEventListener("click", () => {
  busca.value = ""; categoria.value = "todas"; dificuldade.value = "todas"; aplicarFiltros();
});
fecharJogo.addEventListener("click", encerrarJogo);
fecharSelecao.addEventListener("click", () => seletorDificuldade.classList.add("hidden"));
window.addEventListener("storage", evento => {
  if (evento.key === CHAVE_CATALOGO) aplicarFiltros();
});
