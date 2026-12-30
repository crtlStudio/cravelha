import { posicaoNaViola } from './viola.js'
import { posicaoNoUkulele } from './ukulele.js'
import { procurarPosicao } from './posicoes.js'

// As cordas leem-se da mais grossa para a mais fina.
// Nas cordas duplas ou triplas, conta-se cada ordem como uma corda.
// oitavas: a de cada corda (o Lá de 440 Hz é da 4.ª); nos pares em oitava, a mais grave
// reentrante: a primeira corda da lista não é a mais grave
// posicoes: as escritas à mão; as que lá não estão, ou sem este campo, são calculadas
// tonicaNoBaixo: nas posições calculadas, a nota mais grave é a do acorde, como se toca na viola
export const INSTRUMENTOS = [
  { id: 'viola', nome: 'Viola', cordas: ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi'], oitavas: [2, 2, 3, 3, 3, 4], posicoes: posicaoNaViola, tonicaNoBaixo: true },
  { id: 'viola-fado', nome: 'Viola de fado', cordas: ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi'], oitavas: [2, 2, 3, 3, 3, 4], posicoes: posicaoNaViola, tonicaNoBaixo: true },
  { id: 'guitarra-lisboa', nome: 'Guitarra de Lisboa', cordas: ['Ré', 'Lá', 'Si', 'Mi', 'Lá', 'Si'], oitavas: [3, 3, 3, 4, 4, 4] },
  { id: 'guitarra-coimbra', nome: 'Guitarra de Coimbra', cordas: ['Dó', 'Sol', 'Lá', 'Ré', 'Sol', 'Lá'], oitavas: [3, 3, 3, 4, 4, 4] },
  { id: 'cavaquinho-sol', nome: 'Cavaquinho', cordas: ['Sol', 'Sol', 'Si', 'Ré'], oitavas: [4, 4, 4, 5] },
  { id: 'cavaquinho-re', nome: 'Cavaquinho', cordas: ['Ré', 'Sol', 'Si', 'Ré'], oitavas: [4, 4, 4, 5] },
  { id: 'cavaquinho-la', nome: 'Cavaquinho', cordas: ['Lá', 'Lá', 'Dó#', 'Mi'], oitavas: [4, 4, 5, 5] },
  { id: 'cavaquinho-do', nome: 'Cavaquinho', cordas: ['Dó', 'Sol', 'Lá', 'Ré'], oitavas: [4, 4, 4, 5] },
  { id: 'braguesa-do', nome: 'Braguesa', cordas: ['Dó', 'Sol', 'Lá', 'Ré', 'Sol'], oitavas: [3, 3, 3, 4, 4] },
  { id: 'braguesa-re', nome: 'Braguesa', cordas: ['Ré', 'Lá', 'Si', 'Mi', 'Lá'], oitavas: [3, 3, 3, 4, 4] },
  { id: 'amarantina-la', nome: 'Amarantina', cordas: ['Ré', 'Lá', 'Si', 'Mi', 'Lá'], oitavas: [3, 3, 3, 4, 4] },
  { id: 'amarantina-sol', nome: 'Amarantina', cordas: ['Ré', 'Sol', 'Si', 'Fá#', 'Lá'], oitavas: [3, 3, 3, 4, 4] },
  { id: 'beiroa-re', nome: 'Beiroa', cordas: ['Lá', 'Ré', 'Sol', 'Si', 'Ré'], oitavas: [2, 3, 3, 3, 4] },
  { id: 'beiroa-mi', nome: 'Beiroa', cordas: ['Lá', 'Ré', 'Sol', 'Si', 'Mi'], oitavas: [2, 3, 3, 3, 4] },
  { id: 'toeira', nome: 'Toeira', cordas: ['Lá', 'Ré', 'Sol', 'Si', 'Mi'], oitavas: [2, 3, 3, 3, 4] },
  { id: 'campanica', nome: 'Campaniça', cordas: ['Sol', 'Dó', 'Sol', 'Si', 'Ré'], oitavas: [2, 3, 3, 3, 4] },
  { id: 'ukulele', nome: 'Ukulele', cordas: ['Sol', 'Dó', 'Mi', 'Lá'], oitavas: [4, 4, 4, 4], reentrante: true, posicoes: posicaoNoUkulele },
  { id: 'bandolim', nome: 'Bandolim', cordas: ['Sol', 'Ré', 'Lá', 'Mi'], oitavas: [3, 4, 4, 5] },
  { id: 'rabeca', nome: 'Rabeca', cordas: ['Sol', 'Ré', 'Lá', 'Mi'], oitavas: [3, 4, 4, 5], semTrastes: true },
]

export function posicaoDoAcorde(instrumento, acorde) {
  return (
    instrumento.posicoes?.(acorde) ??
    procurarPosicao(instrumento.cordas, acorde, { tonicaNoBaixo: instrumento.tonicaNoBaixo })
  )
}