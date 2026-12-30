import assert from 'node:assert'
import test from 'node:test'
import { VARIANTES, acordesDaTonalidade, comVariante, notasDoAcorde } from './acordes.js'
import { INSTRUMENTOS, posicaoDoAcorde } from './instrumento.js'
import { notasPrecisas, som } from './posicoes.js'

const TONICAS = ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Láb', 'Lá', 'Sib', 'Si']

const nomes = (tonica, modo) => acordesDaTonalidade(tonica, modo).map((a) => a.nome)

// Todos os acordes que a app mostra: os simples e as suas variantes
function todosOsAcordes() {
  const acordes = new Map()
  for (const tonica of TONICAS) {
    for (const modo of ['maior', 'menor']) {
      for (const acorde of acordesDaTonalidade(tonica, modo)) {
        for (const forma of [acorde, ...VARIANTES[acorde.tipo].map(([v]) => comVariante(acorde, v))]) {
          acordes.set(forma.nome, forma)
        }
      }
    }
  }
  return [...acordes.values()]
}

test('dá os sete acordes certos de cada tonalidade', () => {
  assert.deepEqual(nomes('Dó', 'maior'), ['Dó', 'Rém', 'Mim', 'Fá', 'Sol', 'Lám', 'Si°'])
  assert.deepEqual(nomes('Dó', 'menor'), ['Lám', 'Si°', 'Dó', 'Rém', 'Mim', 'Fá', 'Sol'])
  assert.deepEqual(nomes('Sib', 'maior'), ['Sib', 'Dóm', 'Rém', 'Mib', 'Fá', 'Solm', 'Lá°'])
  assert.deepEqual(nomes('Mib', 'menor'), ['Dóm', 'Ré°', 'Mib', 'Fám', 'Solm', 'Láb', 'Sib'])
  assert.deepEqual(nomes('Fá#', 'maior'), ['Fá#', 'Sol#m', 'Lá#m', 'Si', 'Dó#', 'Ré#m', 'Mi#°'])
})

test('dá as variantes com o nome e as notas certas', () => {
  const [dó, ré, , , sol, , si] = acordesDaTonalidade('Dó', 'maior')
  const variante = (acorde, v) => [comVariante(acorde, v).nome, notasDoAcorde(comVariante(acorde, v)).join(' ')]

  assert.deepEqual(VARIANTES.maior.map(([simbolo]) => simbolo), ['7', '7M', '6', 'sus4'])
  assert.deepEqual(VARIANTES.menor.map(([simbolo]) => simbolo), ['m7', 'm6'])
  assert.deepEqual(VARIANTES['dim.'].map(([simbolo]) => simbolo), ['°7', 'm7(b5)'])

  assert.deepEqual(variante(dó, '7'), ['Dó7', 'Dó Mi Sol Sib'])
  assert.deepEqual(variante(dó, '7M'), ['Dó7M', 'Dó Mi Sol Si'])
  assert.deepEqual(variante(dó, '6'), ['Dó6', 'Dó Mi Sol Lá'])
  assert.deepEqual(variante(dó, 'sus4'), ['Dósus4', 'Dó Fá Sol'])
  assert.deepEqual(variante(sol, '7'), ['Sol7', 'Sol Si Ré Fá'])
  assert.deepEqual(variante(ré, 'm7'), ['Rém7', 'Ré Fá Lá Dó'])
  assert.deepEqual(variante(ré, 'm6'), ['Rém6', 'Ré Fá Lá Si'])
  assert.deepEqual(variante(si, '°7'), ['Si°7', 'Si Ré Fá Láb'])
  assert.deepEqual(variante(si, 'm7(b5)'), ['Sim7(b5)', 'Si Ré Fá Lá'])

  // Notas com dois sinais, que aparecem nas tonalidades com muitos bemóis
  const dóDiminuto = acordesDaTonalidade('Réb', 'maior')[6]
  assert.deepEqual(variante(dóDiminuto, '°7'), ['Dó°7', 'Dó Mib Solb Sibb'])
  assert.equal(som('Sibb'), 9)
  assert.equal(som('Dó##'), 2)
})

// Cada posição tem de tocar as notas do acorde, e mais nenhuma, sem afastar os dedos
// mais de três casas. Nos acordes de quatro notas, a quinta pode faltar.
// Se não houver posição, a app mostra as notas, por isso só se aceita em variantes
test('todas as posições de todos os instrumentos tocam o acorde certo', () => {
  for (const instrumento of INSTRUMENTOS.filter((i) => !i.semTrastes)) {
    for (const acorde of todosOsAcordes()) {
      const posicao = posicaoDoAcorde(instrumento, acorde)
      const onde = `${instrumento.id} ${acorde.nome}: ${posicao}`
      if (!posicao && acorde.variante) continue
      assert.ok(posicao, `${instrumento.id} ${acorde.nome}: sem posição`)
      assert.equal(posicao.length, instrumento.cordas.length, onde)

      const doAcorde = acorde.intervalos.map((i) => (som(acorde.nota) + i) % 12)
      const precisas = notasPrecisas(acorde.intervalos).map((i) => (som(acorde.nota) + i) % 12)
      const tocadas = [...posicao].flatMap((casa, i) =>
        casa === 'x' ? [] : [(som(instrumento.cordas[i]) + Number(casa)) % 12],
      )
      assert.ok(precisas.every((s) => tocadas.includes(s)), `${onde} falta uma nota`)
      assert.ok(tocadas.every((s) => doAcorde.includes(s)), `${onde} tem uma nota a mais`)
      if (instrumento.tonicaNoBaixo && acorde.variante) assert.equal(tocadas[0], doAcorde[0], `${onde} não tem a tónica no baixo`)

      const pisadas = [...posicao].filter((casa) => casa !== 'x' && casa !== '0').map(Number)
      if (pisadas.length) assert.ok(Math.max(...pisadas) - Math.min(...pisadas) <= 3, `${onde} demasiado aberta`)
    }
  }
})
