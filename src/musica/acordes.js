const SUSTENIDOS = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si']
const BEMOIS = ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Solb', 'Sol', 'Láb', 'Lá', 'Sib', 'Si']
const TONALIDADES_COM_BEMOIS = ['Fá', 'Sib', 'Mib', 'Láb', 'Réb']

const DISTANCIAS = [0, 2, 4, 5, 7, 9, 11]
const TIPOS = ['maior', 'menor', 'menor', 'maior', 'maior', 'menor', 'dim.']
const SIMBOLOS = { maior: '', menor: 'm', 'dim.': '°' }
const GRAUS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

export const QUINTAS = ['Dó', 'Sol', 'Ré', 'Lá', 'Mi', 'Si', 'Fá#', 'Réb', 'Láb', 'Mib', 'Sib', 'Fá']

export const NOTACOES = ['Dó Ré Mi', 'C D E']
const LETRAS = { Dó: 'C', Ré: 'D', Mi: 'E', Fá: 'F', Sol: 'G', Lá: 'A', Si: 'B' }

// Só para mostrar: por dentro, as notas são sempre Dó, Ré, Mi
export function escrever(nome, notacao) {
  return notacao === 'C D E' ? nome.replace(/^(Dó|Ré|Mi|Fá|Sol|Lá|Si)/, (nota) => LETRAS[nota]) : nome
}

function notasDaEscala(tonica) {
  const notas = TONALIDADES_COM_BEMOIS.includes(tonica) ? BEMOIS : SUSTENIDOS
  const inicio = notas.indexOf(tonica)
  const escala = DISTANCIAS.map((distancia) => notas[(inicio + distancia) % 12])

  // Em Fá# maior, a sétima nota escreve-se Mi# e não Fá
  return tonica === 'Fá#' ? escala.with(6, 'Mi#') : escala
}

// Os sete acordes, por ordem. A menor usa os mesmos da maior,
// mas começa na sexta nota: Dó maior -> Lá menor
export function acordesDaTonalidade(tonicaMaior, modo) {
  const notas = notasDaEscala(tonicaMaior)
  const inicio = modo === 'menor' ? 5 : 0

  return GRAUS.map((grau, i) => {
    const posicao = (inicio + i) % 7
    const nota = notas[posicao]
    const tipo = TIPOS[posicao]
    return { grau, nota, tipo, nome: nota + SIMBOLOS[tipo] }
  })
}