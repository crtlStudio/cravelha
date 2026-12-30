export const SONS = { 'Dó': 0, 'Ré': 2, 'Mi': 4, 'Fá': 5, 'Sol': 7, 'Lá': 9, 'Si': 11 }
const ULTIMA_CASA = 9
const QUINTA = 7

// Número da nota, de 0 (Dó) a 11 (Si). Aceita mais do que um sinal, como em Dó##
export function som(nota) {
  const natural = nota.replace(/[#b]+$/, '')
  const sinais = [...nota.slice(natural.length)]
  const desvio = sinais.reduce((soma, sinal) => soma + (sinal === '#' ? 1 : -1), 0)
  return (SONS[natural] + desvio + 12) % 12
}

// Quantos dedos são precisos (uma pestana conta como um)
function contarDedos(casas) {
  const pisadas = casas.filter((casa) => casa > 0)
  const menor = Math.min(...pisadas)
  const repetidas = pisadas.filter((casa) => casa === menor).length
  const pestana = !casas.includes(0) && repetidas > 1
  return pestana ? pisadas.length - repetidas + 1 : pisadas.length
}

// Quanto mais baixo o valor, mais fácil é a posição
function dificuldade(casas) {
  const pisadas = casas.filter((casa) => casa > 0)
  const mudas = casas.filter((casa) => casa === null).length
  if (pisadas.length === 0) return mudas * 5
  const abertura = Math.max(...pisadas) - Math.min(...pisadas)
  return (contarDedos(casas) + abertura + Math.min(...pisadas)) * 2 + mudas * 5
}

// As notas que uma posição tem de tocar. Nos acordes de quatro notas, a quinta perfeita
// pode faltar, como é costume: Dó7 em x32310 e Dó6 em x32210 não têm Sol
export function notasPrecisas(intervalos) {
  return intervalos.length > 3 ? intervalos.filter((intervalo) => intervalo !== QUINTA) : intervalos
}

// Experimenta as combinações possíveis e devolve a mais fácil, por exemplo '0003'.
// tonicaNoBaixo: a corda mais grave que se toca tem de dar a nota do acorde
export function procurarPosicao(cordas, { nota, intervalos }, { tonicaNoBaixo = false } = {}) {
  const doAcorde = intervalos.map((intervalo) => (som(nota) + intervalo) % 12)
  const precisas = notasPrecisas(intervalos).map((intervalo) => (som(nota) + intervalo) % 12)
  const sons = cordas.map(som)
  let melhor = null

  function tentar(casas) {
    if (casas.length < cordas.length) {
      const corda = casas.length
      // Só as cordas mais grossas é que podem ficar por tocar
      if (corda < cordas.length - 3 && casas.every((casa) => casa === null)) tentar([...casas, null])
      for (let casa = 0; casa <= ULTIMA_CASA; casa++) {
        if (doAcorde.includes((sons[corda] + casa) % 12)) tentar([...casas, casa])
      }
      return
    }

    const pisadas = casas.filter((casa) => casa > 0)
    const abertura = pisadas.length ? Math.max(...pisadas) - Math.min(...pisadas) : 0
    const tocadas = casas.flatMap((casa, i) => (casa === null ? [] : [(sons[i] + casa) % 12]))
    const completo = precisas.every((s) => tocadas.includes(s))
    if (!completo || abertura > 3 || contarDedos(casas) > 4) return
    if (tonicaNoBaixo && tocadas[0] !== doAcorde[0]) return

    const valor = dificuldade(casas)
    if (!melhor || valor < melhor.valor) melhor = { casas, valor }
  }

  tentar([])
  return melhor && melhor.casas.map((casa) => casa ?? 'x').join('')
}