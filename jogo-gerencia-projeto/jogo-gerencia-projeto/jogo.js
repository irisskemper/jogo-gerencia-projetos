// HU05 + HU06 - Caça ao Número Secreto: nível recebido do catálogo e recorde pessoal.
const dificuldades = {
  facil: { nome:"Fácil", minimo:1, maximo:20, penalidade:100 },
  medio: { nome:"Médio", minimo:1, maximo:100, penalidade:60 },
  dificil: { nome:"Difícil", minimo:1, maximo:500, penalidade:40 }
};
const params = new URLSearchParams(window.location.search);
const nivelRecebido = params.get("nivel");
const jogoId = params.get("jogo") || "numero-secreto";
const alunoAtual = JSON.parse(sessionStorage.getItem("alunoLogado") || "null");

const areaDificuldade = document.getElementById("areaDificuldade");
const areaJogo = document.getElementById("areaJogo");
const botoesDificuldade = document.querySelectorAll(".difficulty");
const formulario = document.getElementById("formPalpite");
const campoPalpite = document.getElementById("palpite");
const nivelAtual = document.getElementById("nivelAtual");
const intervalo = document.getElementById("intervalo");
const tentativasElemento = document.getElementById("tentativas");
const pontuacaoElemento = document.getElementById("pontuacao");
const mensagem = document.getElementById("mensagem");
const historico = document.getElementById("historico");
const areaVitoria = document.getElementById("areaVitoria");
const resultadoFinal = document.getElementById("resultadoFinal");
const botaoNovamente = document.getElementById("jogarNovamente");
const botaoTrocar = document.getElementById("trocarDificuldade");

let numeroSecreto, dificuldadeSelecionada, tentativas, pontuacao, partidaFinalizada;
let resultadoSalvo = false;
let jogoAtual = null;

try {
  jogoAtual = (JSON.parse(localStorage.getItem("catalogoJogos")) || []).find(j => j.id === jogoId);
} catch(e) {}

function obterNiveisPermitidos() {
  return jogoAtual && Array.isArray(jogoAtual.dificuldades) ? jogoAtual.dificuldades : ["facil","medio","dificil"];
}
function configurarDificuldades() {
  const permitidos = obterNiveisPermitidos();
  botoesDificuldade.forEach(botao => {
    const habilitado = permitidos.includes(botao.dataset.level);
    botao.classList.toggle("hidden", !habilitado);
    botao.disabled = !habilitado;
  });
  if (nivelRecebido) {
    if (!permitidos.includes(nivelRecebido) || !dificuldades[nivelRecebido]) {
      document.body.innerHTML = "<main class='game-container'><h1>Nível indisponível</h1><p>Volte ao catálogo e escolha um nível habilitado.</p></main>";
      throw new Error("Nível não habilitado para este jogo.");
    }
    iniciarJogo(nivelRecebido);
  } else {
    areaDificuldade.classList.remove("hidden");
    areaJogo.classList.add("hidden");
  }
}
function iniciarJogo(nivel) {
  if (!obterNiveisPermitidos().includes(nivel)) {
    mostrarMensagem("Este nível não está habilitado para o jogo.", "error"); return;
  }
  dificuldadeSelecionada = dificuldades[nivel];
  numeroSecreto = Math.floor(Math.random() * (dificuldadeSelecionada.maximo - dificuldadeSelecionada.minimo + 1)) + dificuldadeSelecionada.minimo;
  tentativas = 0; pontuacao = 1000; partidaFinalizada = false; resultadoSalvo = false;
  areaDificuldade.classList.add("hidden"); areaJogo.classList.remove("hidden");
  nivelAtual.textContent = dificuldadeSelecionada.nome;
  intervalo.textContent = `Digite um número entre ${dificuldadeSelecionada.minimo} e ${dificuldadeSelecionada.maximo}.`;
  atualizarInformacoes();
  campoPalpite.value = ""; campoPalpite.disabled = false;
  historico.replaceChildren();
  const inicial = document.createElement("li"); inicial.textContent = "Nenhuma tentativa realizada."; historico.append(inicial);
  areaVitoria.classList.add("hidden");
  mensagem.textContent = "Boa sorte! Faça seu primeiro palpite."; mensagem.className = "message";
  document.getElementById("botaoTentar").disabled = false;
  campoPalpite.focus();
}
function atualizarInformacoes() {
  tentativasElemento.textContent = tentativas;
  pontuacaoElemento.textContent = pontuacao;
}
function mostrarMensagem(texto,tipo) {
  mensagem.textContent = texto; mensagem.className = "message";
  if (tipo) mensagem.classList.add(tipo);
}
function adicionarHistorico(numero,resultado) {
  if (tentativas === 1) historico.replaceChildren();
  const item = document.createElement("li");
  item.textContent = `Tentativa ${tentativas}: número ${numero} – ${resultado}`;
  historico.prepend(item);
}
function verificarPalpite(event) {
  event.preventDefault();
  if (partidaFinalizada) return;
  const valor = campoPalpite.value.trim();
  if (!valor) { mostrarMensagem("Digite um número antes de tentar!","error"); return; }
  const palpite = Number(valor);
  if (!Number.isInteger(palpite)) { mostrarMensagem("Digite apenas números inteiros.","error"); campoPalpite.value=""; return; }
  if (palpite < dificuldadeSelecionada.minimo || palpite > dificuldadeSelecionada.maximo) {
    mostrarMensagem(`O número precisa estar entre ${dificuldadeSelecionada.minimo} e ${dificuldadeSelecionada.maximo}.`,"error");
    campoPalpite.value=""; return;
  }
  tentativas++;
  if (palpite === numeroSecreto) { adicionarHistorico(palpite,"Acertou!"); finalizarJogo(); return; }
  pontuacao = Math.max(100,pontuacao-dificuldadeSelecionada.penalidade);
  if (palpite < numeroSecreto) {
    mostrarMensagem(`O número secreto é MAIOR que ${palpite}!`,"");
    adicionarHistorico(palpite,"O número secreto é maior.");
  } else {
    mostrarMensagem(`O número secreto é MENOR que ${palpite}!`,"");
    adicionarHistorico(palpite,"O número secreto é menor.");
  }
  atualizarInformacoes(); campoPalpite.value=""; campoPalpite.focus();
}
function salvarPontuacaoFinal() {
  if (resultadoSalvo || !alunoAtual || alunoAtual.perfil !== "aluno") return;
  resultadoSalvo = true;
  const resultado = {
    alunoId: alunoAtual.matricula,
    alunoNome: alunoAtual.nome,
    turma: alunoAtual.turma || "Não informada",
    jogoId: jogoId,
    jogoNome: jogoAtual ? jogoAtual.nome : "Caça ao Número Secreto",
    dificuldade: nivelRecebido || Object.keys(dificuldades).find(k => dificuldades[k] === dificuldadeSelecionada),
    pontuacao: pontuacao,
    dataHora: new Date().toISOString()
  };
  const registros = JSON.parse(localStorage.getItem("pontuacoesJogos") || "[]");
  const indice = registros.findIndex(r => r.alunoId === resultado.alunoId && r.jogoId === resultado.jogoId && r.dificuldade === resultado.dificuldade);
  let texto;
  if (indice === -1) {
    registros.push(resultado); texto = "Seu recorde foi registrado!";
  } else if (pontuacao > Number(registros[indice].pontuacao)) {
    registros[indice] = resultado; texto = "Novo recorde pessoal! Sua pontuação foi atualizada.";
  } else {
    texto = `Seu recorde continua sendo ${registros[indice].pontuacao} pontos.`;
  }
  localStorage.setItem("pontuacoesJogos",JSON.stringify(registros));
  const aviso = document.createElement("p");
  aviso.className = "aviso-recorde";
  aviso.textContent = texto;
  areaVitoria.appendChild(aviso);
}
function finalizarJogo() {
  partidaFinalizada = true; atualizarInformacoes();
  mostrarMensagem("Você encontrou o número secreto!","success");
  campoPalpite.disabled = true; document.getElementById("botaoTentar").disabled = true;
  areaVitoria.classList.remove("hidden");
  resultadoFinal.textContent = `O número secreto era ${numeroSecreto}. Você precisou de ${tentativas} tentativa(s) e conquistou ${pontuacao} pontos!`;
  salvarPontuacaoFinal();
}
botoesDificuldade.forEach(botao => botao.addEventListener("click",() => iniciarJogo(botao.dataset.level)));
formulario.addEventListener("submit",verificarPalpite);
botaoNovamente.addEventListener("click",() => {
  const nivel = nivelRecebido || Object.keys(dificuldades).find(k => dificuldades[k] === dificuldadeSelecionada);
  if (nivelRecebido) iniciarJogo(nivel);
  else { areaJogo.classList.add("hidden"); areaDificuldade.classList.remove("hidden"); }
});
botaoTrocar.addEventListener("click",() => {
  areaJogo.classList.add("hidden"); areaDificuldade.classList.remove("hidden");
});
configurarDificuldades();
