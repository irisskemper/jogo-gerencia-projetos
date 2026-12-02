// HU06 - recordes pessoais armazenados localmente neste navegador.
const CHAVE_PONTUACOES = "pontuacoesJogos";

function obterPontuacoes() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_PONTUACOES));
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    return [];
  }
}

function salvarResultadoPartida(resultado) {
  const registros = obterPontuacoes();
  const indice = registros.findIndex(item =>
    item.alunoId === resultado.alunoId &&
    item.jogoId === resultado.jogoId &&
    item.dificuldade === resultado.dificuldade
  );

  // Mantém somente o recorde pessoal. Em empate, preserva a primeira marca.
  if (indice >= 0) {
    if (Number(resultado.pontuacao) > Number(registros[indice].pontuacao)) {
      registros[indice] = resultado;
      localStorage.setItem(CHAVE_PONTUACOES, JSON.stringify(registros));
      return { atualizado: true, recorde: true };
    }
    return { atualizado: false, recorde: false, pontuacaoAnterior: registros[indice].pontuacao };
  }

  registros.push(resultado);
  localStorage.setItem(CHAVE_PONTUACOES, JSON.stringify(registros));
  return { atualizado: true, recorde: true };
}
