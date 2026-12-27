const SONS = { 'Dó': 0, 'Ré': 2, 'Mi': 4, 'Fá': 5, 'Sol': 7, 'Lá': 9, 'Si': 11 }
const INTERVALOS = { maior: [0, 4, 7], menor: [0, 3, 7], 'dim.': [0, 3, 6] }
const ULTIMA_CASA = 9

// Número da nota, de 0 (Dó) a 11 (Si)
export function som(nota) {
  if (nota.endsWith('#')) return (SONS[nota.slice(0, -1)] + 1) % 12
  if (nota.endsWith('b')) return (SONS[nota.slice(0, -1)] + 11) % 12
  return SONS[nota]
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

// Experimenta as combinações possíveis e devolve a mais fácil, por exemplo '0003'
export function procurarPosicao(cordas, { nota, tipo }) {
  const doAcorde = INTERVALOS[tipo].map((intervalo) => (som(nota) + intervalo) % 12)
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
    const completo = doAcorde.every((s) => tocadas.includes(s))
    if (!completo || abertura > 3 || contarDedos(casas) > 4) return

    const valor = dificuldade(casas)
    if (!melhor || valor < melhor.valor) melhor = { casas, valor }
  }

  tentar([])
  return melhor && melhor.casas.map((casa) => casa ?? 'x').join('')
}