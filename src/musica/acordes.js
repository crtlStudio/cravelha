import { SONS, som } from './posicoes.js'

const SUSTENIDOS = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si']
const BEMOIS = ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Solb', 'Sol', 'Láb', 'Lá', 'Sib', 'Si']
const TONALIDADES_COM_BEMOIS = ['Fá', 'Sib', 'Mib', 'Láb', 'Réb']

const DISTANCIAS = [0, 2, 4, 5, 7, 9, 11]
const TIPOS = ['maior', 'menor', 'menor', 'maior', 'maior', 'menor', 'dim.']
const SIMBOLOS = { maior: '', menor: 'm', 'dim.': '°' }
const GRAUS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

// Cada intervalo: [meios-tons, letras que avança]. A sexta (6) e a sétima diminuta (7d)
// soam igual, mas escrevem-se com letras diferentes: Dó6 tem Lá, Si°7 tem Láb
const INTERVALOS = {
  1: [0, 0], '3m': [3, 2], '3M': [4, 2], 4: [5, 3], '5d': [6, 4], 5: [7, 4],
  6: [9, 5], '7d': [9, 6], '7m': [10, 6], '7M': [11, 6],
}

function forma(...nomes) {
  return { intervalos: nomes.map((n) => INTERVALOS[n][0]), saltos: nomes.map((n) => INTERVALOS[n][1]) }
}

const FORMAS = { maior: forma(1, '3M', 5), menor: forma(1, '3m', 5), 'dim.': forma(1, '3m', '5d') }

// As outras formas mais usadas de cada tipo de acorde, por ordem de uso: [símbolo, forma].
// O símbolo é o que se junta à nota: Dó + 7M = Dó7M. É uma lista, e não um objeto,
// porque num objeto as chaves '6' e '7' passariam para a frente
export const VARIANTES = {
  maior: [
    ['7', forma(1, '3M', 5, '7m')],
    ['7M', forma(1, '3M', 5, '7M')],
    ['6', forma(1, '3M', 5, 6)],
    ['sus4', forma(1, 4, 5)],
  ],
  menor: [
    ['m7', forma(1, '3m', 5, '7m')],
    ['m6', forma(1, '3m', 5, 6)],
  ],
  'dim.': [
    ['°7', forma(1, '3m', '5d', '7d')],
    ['m7(b5)', forma(1, '3m', '5d', '7m')],
  ],
}

const NATURAIS = Object.keys(SONS)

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
    return { grau, nota, tipo, nome: nota + SIMBOLOS[tipo], ...FORMAS[tipo] }
  })
}

// O acorde noutra forma, por exemplo com a variante '7M': Dó -> Dó7M
export function comVariante(acorde, variante) {
  const [, formaDaVariante] = VARIANTES[acorde.tipo].find(([simbolo]) => simbolo === variante)
  return { ...acorde, ...formaDaVariante, variante, nome: acorde.nota + variante }
}

// As notas do acorde, cada uma com o nome certo: em Dó7 a sétima é Sib e não Lá#
export function notasDoAcorde({ nota, intervalos, saltos }) {
  const natural = nota.replace(/[#b]+$/, '')
  return intervalos.map((intervalo, i) => {
    const letra = NATURAIS[(NATURAIS.indexOf(natural) + saltos[i]) % 7]
    const falta = (som(nota) + intervalo - SONS[letra] + 24) % 12
    return letra + (falta <= 6 ? '#'.repeat(falta) : 'b'.repeat(12 - falta))
  })
}