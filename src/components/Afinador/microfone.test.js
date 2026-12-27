import assert from 'node:assert'
import test from 'node:test'
import { calcularDesvio, cordaMaisProxima, detetarFrequencia } from './microfone.js'

// Imita uma corda: a nota e os seus harmónicos
function corda(frequencia, taxa, volume = 0.1) {
  return Float32Array.from({ length: 4096 }, (_, i) =>
    [0.6, 1, 0.5, 0.3].reduce(
      (soma, forca, h) => soma + volume * forca * Math.sin((2 * Math.PI * frequencia * (h + 1) * i) / taxa + h),
      0,
    ),
  )
}

test('mede cordas da mais grave à mais aguda com erro abaixo de 2 cents', () => {
  for (const taxa of [44100, 48000]) {
    for (const [nota, certa] of [['Mi', 82.41], ['Lá', 110], ['Sol', 196], ['Dó#', 554.37], ['Mi', 659.26], ['Si', 987.77]]) {
      for (const cents of [-40, 0, 30]) {
        const medida = detetarFrequencia(corda(certa * 2 ** (cents / 1200), taxa), taxa)
        assert.ok(Math.abs(calcularDesvio(medida, nota) - cents) < 2, `${nota} ${certa} Hz ${cents} -> ${medida}`)
      }
    }
  }
})

test('escolhe a corda que está a ser tocada, mesmo desafinada', () => {
  const viola = { cordas: ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi'], oitavas: [2, 2, 3, 3, 3, 4] }
  const ukulele = { cordas: ['Sol', 'Dó', 'Mi', 'Lá'], oitavas: [4, 4, 4, 4] }
  const certas = [
    [viola, [82.41, 110, 146.83, 196, 246.94, 329.63]],
    [ukulele, [392, 261.63, 329.63, 440]],
  ]
  for (const [instrumento, frequencias] of certas) {
    frequencias.forEach((certa, i) => {
      for (const cents of [-70, 0, 70]) {
        for (const atual of frequencias.keys()) {
          assert.equal(cordaMaisProxima(certa * 2 ** (cents / 1200), instrumento, atual), i, `${certa} Hz ${cents}`)
        }
      }
    })
  }
})

test('não inventa notas no silêncio nem no ruído', () => {
  assert.equal(detetarFrequencia(new Float32Array(4096), 48000), null)
  assert.equal(detetarFrequencia(corda(110, 48000, 0.0005), 48000), null)
  let x = 1
  const ruido = Float32Array.from({ length: 4096 }, () => ((x = (x * 16807) % 2147483647) / 2147483647 - 0.5) * 0.2)
  assert.equal(detetarFrequencia(ruido, 48000), null)
})
