import { som } from '../../musica/posicoes.js'

const LA = 440
const MAIS_GRAVE = 60 // Hz, abaixo da corda mais grossa da viola (82 Hz)
const VOLUME_MINIMO = 0.005
const SEMELHANCA_MINIMA = 0.9 // de 0 (ruído) a 1 (nota limpa)

// Compara o som consigo próprio, atrasado: quando volta a ser igual, passou um ciclo.
// Devolve a frequência em Hz, ou null se não houver uma nota clara
export function detetarFrequencia(amostras, taxa) {
  const maior = Math.floor(taxa / MAIS_GRAVE)
  const janela = amostras.length - maior
  const volume = Math.sqrt(amostras.reduce((soma, a) => soma + a * a, 0) / amostras.length)
  if (volume < VOLUME_MINIMO) return null

  const semelhanca = Array.from({ length: maior + 1 }, (_, atraso) => {
    let produto = 0
    let energia = 0
    for (let i = 0; i < janela; i++) {
      const a = amostras[i]
      const b = amostras[i + atraso]
      produto += a * b
      energia += a * a + b * b
    }
    return energia && (2 * produto) / energia
  })

  // Os picos só contam depois da primeira descida, porque com atraso 0 é sempre igual
  const descida = semelhanca.findIndex((s) => s < 0)
  if (descida === -1) return null
  const picos = []
  for (let i = descida; i < maior; i++) {
    if (semelhanca[i] > semelhanca[i - 1] && semelhanca[i] >= semelhanca[i + 1]) picos.push(i)
  }
  const melhor = Math.max(...picos.map((i) => semelhanca[i]))
  if (!(melhor >= SEMELHANCA_MINIMA)) return null

  // O primeiro pico quase tão bom como o melhor: os seguintes são ciclos repetidos
  const pico = picos.find((i) => semelhanca[i] >= melhor * 0.95)
  // Afina o pico entre amostras, com a parábola que passa pelos três pontos.
  // Nunca divide por zero: um pico é mais alto do que o vizinho de trás
  const [antes, topo, depois] = semelhanca.slice(pico - 1, pico + 2)
  return taxa / (pico + (antes - depois) / (2 * (antes - 2 * topo + depois)))
}

// Distância à nota, em cents (100 = meio-tom): negativo = grave, positivo = agudo.
// Ignora a oitava, porque nas cordas duplas uma delas soa muitas vezes uma oitava acima
export function calcularDesvio(frequencia, nota) {
  const meiosTons = 12 * Math.log2(frequencia / LA) + som('Lá') - som(nota)
  return (meiosTons - 12 * Math.round(meiosTons / 12)) * 100
}

// Posição da corda que está a ser tocada. Conta mais a nota do que a oitava, que só serve
// para separar cordas com notas iguais ou vizinhas. Prefere a atual, para não saltitar
export function cordaMaisProxima(frequencia, { cordas, oitavas }, atual) {
  const custos = cordas.map((nota, i) => {
    const meiosTons = 12 * Math.log2(frequencia / LA) - (som(nota) - som('Lá') + 12 * (oitavas[i] - 4))
    const saltos = Math.abs(Math.round(meiosTons / 12))
    return Math.abs(calcularDesvio(frequencia, nota)) / 100 + 3 * saltos - (i === atual ? 0.5 : 0)
  })
  return custos.indexOf(Math.min(...custos))
}

// Bloqueado: o browser recusa sem voltar a perguntar. Se só fechou a pergunta, fica 'prompt'
async function estaBloqueado(erro) {
  if (erro.name !== 'NotAllowedError') return false
  if (window.Capacitor) return true
  try {
    return (await navigator.permissions.query({ name: 'microphone' })).state === 'denied'
  } catch {
    return true // há browsers que não sabem responder: mais vale explicar
  }
}

// Chama aoOuvir(frequência ou null) várias vezes por segundo, ou aoFalhar(bloqueado).
// Devolve a função que desliga
export function ouvirMicrofone(aoOuvir, aoFalhar) {
  let desligado = false
  let fluxo, contexto, relogio

  async function ligar() {
    // Os filtros de voz do telemóvel estragam o som das cordas
    fluxo = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    })
    if (desligado) return desligar() // saiu do ecrã antes de autorizar
    fluxo.getAudioTracks()[0].onended = () => {
      clearInterval(relogio)
      aoFalhar(false)
    }

    contexto = new AudioContext()
    contexto.resume()
    const analisador = new AnalyserNode(contexto, { fftSize: 4096 })
    contexto.createMediaStreamSource(fluxo).connect(analisador)

    const amostras = new Float32Array(analisador.fftSize)
    let ultimas = []
    relogio = setInterval(() => {
      analisador.getFloatTimeDomainData(amostras)
      ultimas = [...ultimas, detetarFrequencia(amostras, contexto.sampleRate)].slice(-5)
      // O valor do meio das últimas leituras, para o ponteiro não saltar
      const ouvidas = ultimas.filter((f) => f !== null).sort((a, b) => a - b)
      aoOuvir(ouvidas.length < 3 ? null : ouvidas[Math.floor(ouvidas.length / 2)])
    }, 80)
  }

  function desligar() {
    desligado = true
    clearInterval(relogio)
    fluxo?.getTracks().forEach((faixa) => faixa.stop())
    contexto?.close()
  }

  ligar().catch(async (erro) => {
    const bloqueado = await estaBloqueado(erro)
    if (!desligado) aoFalhar(bloqueado)
  })
  return desligar
}
