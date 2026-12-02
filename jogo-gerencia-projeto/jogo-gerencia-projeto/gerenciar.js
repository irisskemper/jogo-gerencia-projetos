// HU04 - cadastro, edição e alteração de status dos jogos.
const usuarioAdmin = JSON.parse(sessionStorage.getItem("usuarioLogado") || "null");
if (!usuarioAdmin || usuarioAdmin.perfil !== "professor") {
  alert("Acesso não autorizado. Entre com uma conta de professor.");
  window.location.replace("index.html");
}

const form = document.getElementById("formJogo");
const campoId = document.getElementById("idJogo");
const titulo = document.getElementById("titulo");
const descricao = document.getElementById("descricao");
const turmas = document.getElementById("turmas");
const idadeMin = document.getElementById("idadeMin");
const idadeMax = document.getElementById("idadeMax");
const caminho = document.getElementById("caminho");
const imagem = document.getElementById("imagem");
const statusJogo = document.getElementById("status");
const categoria = document.getElementById("categoria");
const mensagem = document.getElementById("mensagemFormulario");
const lista = document.getElementById("listaGerenciamento");
const tituloFormulario = document.getElementById("tituloFormulario");
const botaoSalvar = document.getElementById("salvarJogo");
const cancelarEdicao = document.getElementById("cancelarEdicao");

function dificuldadesSelecionadas() {
  return [...document.querySelectorAll('input[name="dificuldades"]:checked')].map(c => c.value);
}
function definirDificuldades(valores) {
  document.querySelectorAll('input[name="dificuldades"]').forEach(c => c.checked = valores.includes(c.value));
}
function caminhoInternoValido(valor) {
  const v = valor.trim();
  return !!v && !/^([a-z]+:)?\/\//i.test(v) && !/^(javascript:|data:)/i.test(v) &&
    !v.includes("..") && !v.startsWith("/") && !v.includes("\\");
}
function mostrarMensagem(texto, erro=false) {
  mensagem.textContent = texto;
  mensagem.classList.toggle("erro", erro);
}
function limparFormulario() {
  form.reset();
  campoId.value = "";
  definirDificuldades([]);
  tituloFormulario.textContent = "Cadastrar novo jogo";
  botaoSalvar.textContent = "Cadastrar jogo";
  cancelarEdicao.classList.add("hidden");
  mostrarMensagem("");
}
function renderizarLista() {
  const jogos = obterJogos();
  lista.replaceChildren();
  document.getElementById("totalJogos").textContent = `${jogos.length} jogo(s)`;
  document.getElementById("listaVazia").classList.toggle("hidden", jogos.length > 0);

  jogos.forEach(jogo => {
    const item = document.createElement("article");
    item.className = "item-gerenciamento";
    const info = document.createElement("div");
    info.className = "info-jogo";
    const nome = document.createElement("h3");
    nome.textContent = jogo.nome;
    const detalhes = document.createElement("p");
    detalhes.textContent = `Turmas: ${(jogo.turmas || []).join(", ") || "—"} | Idade: ${jogo.idadeMin || "—"} a ${jogo.idadeMax || "—"} | Níveis: ${(jogo.dificuldades || []).join(", ")}`;
    const caminhoTexto = document.createElement("p");
    caminhoTexto.className = "caminho-item";
    caminhoTexto.textContent = "Arquivo: " + (jogo.caminho || "não informado");
    const selo = document.createElement("span");
    selo.className = jogo.ativo ? "status status-ativo" : "status status-inativo";
    selo.textContent = jogo.ativo ? "Ativo" : "Inativo";
    info.append(nome, detalhes, caminhoTexto, selo);
    const acoes = document.createElement("div");
    acoes.className = "acoes-item";
    const editar = document.createElement("button");
    editar.type = "button"; editar.className = "btn-secundario"; editar.textContent = "Editar";
    editar.addEventListener("click", () => carregarEdicao(jogo.id));
    const alternar = document.createElement("button");
    alternar.type = "button"; alternar.className = "btn-secundario";
    alternar.textContent = jogo.ativo ? "Inativar" : "Ativar";
    alternar.addEventListener("click", () => alterarStatus(jogo.id));
    acoes.append(editar, alternar);
    item.append(info, acoes);
    lista.append(item);
  });
}
function carregarEdicao(id) {
  const jogo = obterJogos().find(j => j.id === id);
  if (!jogo) return;
  campoId.value = jogo.id;
  titulo.value = jogo.nome || "";
  descricao.value = jogo.descricao || "";
  turmas.value = (jogo.turmas || []).join(", ");
  idadeMin.value = jogo.idadeMin || "";
  idadeMax.value = jogo.idadeMax || "";
  caminho.value = jogo.caminho || "";
  imagem.value = jogo.imagem || "";
  statusJogo.value = jogo.ativo ? "ativo" : "inativo";
  categoria.value = jogo.categoria || "outros";
  definirDificuldades(jogo.dificuldades || []);
  tituloFormulario.textContent = "Editar jogo";
  botaoSalvar.textContent = "Salvar alterações";
  cancelarEdicao.classList.remove("hidden");
  mostrarMensagem("Editando: " + jogo.nome);
  window.scrollTo({top: 0, behavior: "smooth"});
}
function alterarStatus(id) {
  const jogos = obterJogos();
  const jogo = jogos.find(j => j.id === id);
  if (!jogo) return;
  jogo.ativo = !jogo.ativo;
  salvarJogos(jogos);
  renderizarLista();
  mostrarMensagem(`${jogo.nome} foi ${jogo.ativo ? "ativado" : "inativado"}. O histórico de pontuações não foi alterado.`);
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const niveis = dificuldadesSelecionadas();
  const listaTurmas = turmas.value.split(",").map(t => t.trim()).filter(Boolean);
  const min = idadeMin.value === "" ? null : Number(idadeMin.value);
  const max = idadeMax.value === "" ? null : Number(idadeMax.value);
  const caminhoValor = caminho.value.trim();

  if (!listaTurmas.length && (min === null || max === null)) {
    mostrarMensagem("Informe pelo menos uma turma ou a faixa etária completa (idade mínima e máxima).", true); return;
  }
  if ((min !== null && max === null) || (min === null && max !== null) || (min !== null && max !== null && (min < 3 || max < min))) {
    mostrarMensagem("Informe uma faixa etária válida, com idade mínima e máxima.", true); return;
  }
  if (!niveis.length) {
    mostrarMensagem("Selecione pelo menos um nível de dificuldade.", true); return;
  }
  if (!caminhoInternoValido(caminhoValor)) {
    mostrarMensagem("Informe um caminho interno válido, como jogo.html. Caminhos externos ou com ../ não são permitidos.", true); return;
  }

  const jogos = obterJogos();
  const idAtual = campoId.value;
  const jogoExistente = idAtual ? jogos.find(j => j.id === idAtual) : null;
  const categoriaNomes = {raciocinio:"Raciocínio lógico", matematica:"Matemática", idiomas:"Idiomas", outros:"Outros"};
  const registro = {
    id: idAtual || "jogo-" + Date.now(),
    nome: titulo.value.trim(),
    descricao: descricao.value.trim(),
    turmas: listaTurmas,
    idadeMin: min,
    idadeMax: max,
    caminho: caminhoValor,
    imagem: imagem.value.trim(),
    dificuldades: niveis,
    ativo: statusJogo.value === "ativo",
    categoria: categoria.value,
    categoriaNome: categoriaNomes[categoria.value] || "Outros"
  };

  if (jogoExistente) {
    // Atualiza o registro mantendo seu identificador. Nenhum resultado é apagado.
    Object.assign(jogoExistente, registro);
  } else {
    jogos.push(registro);
  }
  salvarJogos(jogos);
  limparFormulario();
  renderizarLista();
  mostrarMensagem(jogoExistente ? "Jogo atualizado com sucesso." : "Jogo cadastrado com sucesso.");
});
cancelarEdicao.addEventListener("click", limparFormulario);
renderizarLista();
