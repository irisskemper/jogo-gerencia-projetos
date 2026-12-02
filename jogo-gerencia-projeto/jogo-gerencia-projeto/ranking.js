// HU07 - Top 10 por jogo e dificuldade, com desempate por data/hora.
const seletorJogo = document.getElementById("jogoRanking");
const corpo = document.getElementById("corpoRanking");
const vazio = document.getElementById("rankingVazio");
const info = document.getElementById("infoRanking");
let nivelAtualRanking = "facil";

const usuario = JSON.parse(sessionStorage.getItem("usuarioLogado") || "null");
const aluno = JSON.parse(sessionStorage.getItem("alunoLogado") || "null");
if ((!usuario || !["aluno","professor"].includes(usuario.perfil)) && (!aluno || aluno.perfil !== "aluno")) {
  window.location.replace("index.html");
}

function carregarJogosRanking() {
  const jogos = obterJogos();
  seletorJogo.replaceChildren();
  jogos.forEach(jogo => {
    const option = document.createElement("option");
    option.value = jogo.id; option.textContent = jogo.nome;
    seletorJogo.append(option);
  });
  const solicitado = new URLSearchParams(location.search).get("jogo");
  if (solicitado && jogos.some(j => j.id === solicitado)) seletorJogo.value = solicitado;
  renderizarRanking();
}
function renderizarRanking() {
  const jogo = obterJogos().find(j => j.id === seletorJogo.value);
  corpo.replaceChildren();
  if (!jogo) { vazio.classList.remove("hidden"); info.textContent="Nenhum jogo cadastrado."; return; }
  const niveisPermitidos = jogo.dificuldades || [];
  document.querySelectorAll(".aba").forEach(botao => {
    const habilitada = niveisPermitidos.includes(botao.dataset.nivel);
    botao.disabled = !habilitada;
    botao.classList.toggle("desabilitada",!habilitada);
    botao.classList.toggle("ativa",botao.dataset.nivel === nivelAtualRanking);
  });
  if (!niveisPermitidos.includes(nivelAtualRanking)) {
    nivelAtualRanking = niveisPermitidos[0] || "facil";
    document.querySelectorAll(".aba").forEach(b => b.classList.toggle("ativa",b.dataset.nivel === nivelAtualRanking));
  }
  const nomes = {facil:"Fácil",medio:"Médio",dificil:"Difícil"};
  const registros = obterPontuacoes()
    .filter(r => r.jogoId === jogo.id && r.dificuldade === nivelAtualRanking)
    .sort((a,b) => Number(b.pontuacao)-Number(a.pontuacao) || new Date(a.dataHora)-new Date(b.dataHora))
    .slice(0,10);
  info.textContent = `${jogo.nome} • Dificuldade ${nomes[nivelAtualRanking] || nivelAtualRanking} • Top 10`;
  registros.forEach((registro,index) => {
    const tr = document.createElement("tr");
    const valores = [`${index+1}º`,registro.alunoNome,registro.turma,`${registro.pontuacao} pts`];
    valores.forEach(valor => { const td=document.createElement("td"); td.textContent=valor; tr.append(td); });
    if (index < 3) tr.classList.add("destaque");
    corpo.append(tr);
  });
  vazio.classList.toggle("hidden",registros.length > 0);
}
document.querySelectorAll(".aba").forEach(botao => botao.addEventListener("click",() => {
  if (botao.disabled) return;
  nivelAtualRanking = botao.dataset.nivel;
  renderizarRanking();
}));
seletorJogo.addEventListener("change",renderizarRanking);
window.addEventListener("storage",renderizarRanking);
carregarJogosRanking();
