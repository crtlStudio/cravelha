import { useRef, useState } from 'react'
import { QUINTAS, acordesDaTonalidade, escrever } from '../../musica/acordes'
import '@fontsource/cinzel/latin-500.css' // a letra do nome CRAVELHA, incluída na app para funcionar sem internet
import styles from './Roda.module.css'

// Os três anéis, de fora para dentro: maiores, menores e diminutos.
// texto e grau: distância ao centro do nome do acorde e do número do grau.
// Os anéis de dentro são mais estreitos, por isso o texto fica mais para fora.
// letra: tamanho do nome, que encolhe quando tem mais de 4 letras (Sol#m)
const ANEIS = [
  { fora: 166, dentro: 118, texto: 136, grau: 156, letra: 27 },
  { fora: 118, dentro: 70, texto: 90, grau: 108, letra: 16 },
  { fora: 70, dentro: 22, texto: 48, grau: 61, letra: 11 },
]

function tamanhoDaLetra(anel, nome) {
  return anel.letra * Math.min(1, 4 / nome.length)
}

// As sete casas abertas na tampa. "posicao" é o lugar do acorde na escala maior
const JANELA = [
  { casa: -1, anel: 0, posicao: 3 },
  { casa: 0, anel: 0, posicao: 0 },
  { casa: 1, anel: 0, posicao: 4 },
  { casa: -1, anel: 1, posicao: 1 },
  { casa: 0, anel: 1, posicao: 5 },
  { casa: 1, anel: 1, posicao: 2 },
  { casa: 0, anel: 2, posicao: 6 },
]

function ponto(raio, graus) {
  const rad = (graus * Math.PI) / 180
  return `${raio * Math.sin(rad)} ${-raio * Math.cos(rad)}`
}

// Desenha uma fatia de 30 graus, virada para cima
function fatia({ fora, dentro }) {
  return `M${ponto(fora, -15)} A${fora} ${fora} 0 0 1 ${ponto(fora, 15)}
    L${ponto(dentro, 15)} A${dentro} ${dentro} 0 0 0 ${ponto(dentro, -15)}Z`
}

function meio({ fora, dentro }) {
  return -(fora + dentro) / 2
}

// Setas curvas com ponta nos dois lados, <-->, à esquerda e à direita da janela,
// nos anéis dos maiores e dos menores: a roda gira para os dois lados
// inicio e fim: ângulos da seta; as dos menores são mais pequenas
const TAMANHOS = [
  { inicio: 54, fim: 80, asa: 3.5 },
  { inicio: 57, fim: 73, asa: 3 },
]
const SETAS = [0, 1].flatMap((anel) =>
  [1, -1].map((lado) => ({ raio: -meio(ANEIS[anel]), lado, ...TAMANHOS[anel] })),
)

function ponta(raio, angulo, recuo, asa) {
  return `M${ponto(raio + asa, angulo + recuo)} L${ponto(raio, angulo)} L${ponto(raio - asa, angulo + recuo)}`
}

function seta({ raio, lado, inicio, fim, asa }) {
  const [de, ate] = [inicio * lado, fim * lado]
  const recuo = (asa + 0.5) * lado
  return `M${ponto(raio, de)} A${raio} ${raio} 0 0 ${lado > 0 ? 1 : 0} ${ponto(raio, ate)}
    ${ponta(raio, de, recuo, asa)} ${ponta(raio, ate, -recuo, asa)}`
}

// O brilho do metal escovado: fatias finas à volta do centro, mais claras
// em cima à esquerda e em baixo à direita, com pequenas variações, como riscos do polimento
const RAIOS = Array.from({ length: 90 }, (_, i) => {
  const de = i * 4
  const meioDaFatia = de + 2
  const luz = (1 + Math.cos((2 * (meioDaFatia - 315) * Math.PI) / 180)) / 2
  const risco = (Math.sin(i * 12.9898) * 43758.5453) % 1
  return {
    d: `M0 0 L${ponto(168, de)} A168 168 0 0 1 ${ponto(168, de + 4.2)}Z`,
    brilho: 0.1 * luz ** 3 + 0.012 * Math.abs(risco),
  }
})

// O mostrador do logótipo: um arco com 13 marcas e a agulha ao meio,
// à volta de um centro que fica 115 abaixo do da roda
const MOSTRADOR = {
  arco: `M${ponto(70, -44)} A70 70 0 0 1 ${ponto(70, 44)}`,
  marcas: Array.from({ length: 13 }, (_, i) => (i - 6) * 6.5)
    .filter((angulo) => angulo !== 0)
    .map((angulo) => `M${ponto(58, angulo)} L${ponto(65, angulo)}`),
  agulha: `M${ponto(52, 0)} L${ponto(75, 0)}`,
}

// Ângulo do dedo em relação ao centro da roda (0 = em cima)
function anguloDoDedo(e) {
  const caixa = e.currentTarget.getBoundingClientRect()
  const x = e.clientX - (caixa.left + caixa.width / 2)
  const y = e.clientY - (caixa.top + caixa.height / 2)
  return (Math.atan2(x, -y) * 180) / Math.PI
}

function notaNoTopo(passo) {
  return QUINTAS[((Math.round(passo) % 12) + 12) % 12]
}

export default function Roda({ tonica, mudarTonica, modo, notacao }) {
  const [passo, setPasso] = useState(QUINTAS.indexOf(tonica))
  const [aRodar, setARodar] = useState(false)
  const dedo = useRef(null)

  const inicio = modo === 'menor' ? 5 : 0
  const acordes = acordesDaTonalidade(tonica, modo)
  const acordeEm = (posicao) => acordes[(posicao - inicio + 7) % 7]

  function rodarPara(novoPasso) {
    setPasso(novoPasso)
    mudarTonica(notaNoTopo(novoPasso))
  }

  function pousar(e) {
    e.currentTarget.setPointerCapture(e.pointerId)
    dedo.current = { angulo: anguloDoDedo(e), passo, rodou: 0 }
  }

  function arrastar(e) {
    if (!dedo.current) return
    const angulo = anguloDoDedo(e)
    // Diferença entre -180 e 180, para não saltar ao dar a volta
    const diferenca = ((angulo - dedo.current.angulo + 540) % 360) - 180

    dedo.current.angulo = angulo
    dedo.current.passo -= diferenca / 30
    dedo.current.rodou += Math.abs(diferenca)

    if (dedo.current.rodou > 4) {
      setARodar(true)
      rodarPara(dedo.current.passo)
    }
  }

  function largar() {
    if (!dedo.current) return
    const { angulo, passo: ultimo, rodou } = dedo.current
    dedo.current = null
    setARodar(false)

    if (rodou > 4) {
      rodarPara(Math.round(ultimo)) // encaixa na casa mais próxima
    } else {
      const casa = Math.round(angulo / 30) // foi só um toque
      if (Math.abs(casa) === 1) rodarPara(Math.round(passo) + casa)
    }
  }

  function teclar(e) {
    const casas = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]
    if (!casas) return
    e.preventDefault() // para a página não deslizar
    rodarPara(Math.round(passo) + casas)
  }

  return (
    <svg
      className={styles.roda}
      viewBox="-170 -170 340 340"
      role="slider"
      tabIndex={0}
      aria-label="Tonalidade"
      aria-valuemin={0}
      aria-valuemax={11}
      aria-valuenow={QUINTAS.indexOf(tonica)}
      aria-valuetext={`${escrever(acordes[0].nota, notacao)} ${modo}`}
      onKeyDown={teclar}
      onPointerDown={pousar}
      onPointerMove={arrastar}
      onPointerUp={largar}
      onPointerCancel={largar}
    >
      <clipPath id="janela">
        {JANELA.map(({ casa, anel, posicao }) => (
          <path key={posicao} d={fatia(ANEIS[anel])} transform={`rotate(${casa * 30})`} />
        ))}
      </clipPath>
      <filter id="desfoque" x="-10%" y="-10%" width="120%" height="120%">
        <feGaussianBlur stdDeviation="2.5" />
      </filter>
      {/* Metal escuro: mais claro ao centro, quase preto na borda */}
      <radialGradient id="metal">
        <stop offset="0" stopColor="#211b14" />
        <stop offset="0.75" stopColor="#0e0b08" />
        <stop offset="1" stopColor="#050403" />
      </radialGradient>
      <linearGradient id="ouro" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#f7e2a6" />
        <stop offset="0.5" stopColor="#d9ae55" />
        <stop offset="1" stopColor="#9a7330" />
      </linearGradient>
      <linearGradient id="aro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f5d98b" />
        <stop offset="0.3" stopColor="#8a6420" />
        <stop offset="0.5" stopColor="#f2d283" />
        <stop offset="0.75" stopColor="#6e4f19" />
        <stop offset="1" stopColor="#e8c46e" />
      </linearGradient>
      {/* O pino do centro: uma bola de latão, com o brilho em cima à esquerda */}
      <radialGradient id="pino" cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#fff6d6" />
        <stop offset="0.35" stopColor="#e0b860" />
        <stop offset="0.8" stopColor="#8a6420" />
        <stop offset="1" stopColor="#3d2a0c" />
      </radialGradient>

      {/* A tampa, de metal escovado, com as casas abertas */}
      <circle r="168" fill="url(#metal)" />
      {RAIOS.map(({ d, brilho }, i) => (
        <path key={i} className={styles.brilho} d={d} fillOpacity={brilho} />
      ))}

      {/* O mostrador do logótipo, com o nome por baixo */}
      <g className={styles.logotipo} transform="translate(0 115)">
        <path d={MOSTRADOR.arco} />
        {MOSTRADOR.marcas.map((d, i) => (
          <path key={i} d={d} />
        ))}
        <path className={styles.agulha} d={MOSTRADOR.agulha} />
      </g>
      <text className={styles.nome} y="104">CRAVELHA</text>

      {SETAS.map((s) => (
        <path key={`${s.raio}${s.lado}`} className={styles.seta} d={seta(s)} />
      ))}
      {JANELA.map(({ casa, anel, posicao }) => (
        <path
          key={posicao}
          className={posicao === inicio ? styles.tonica : styles.casa}
          d={fatia(ANEIS[anel])}
          transform={`rotate(${casa * 30})`}
        />
      ))}

      {/* O disco, que só se vê através da janela */}
      <g clipPath="url(#janela)">
        <g
          className={aRodar ? styles.preso : styles.disco}
          style={{ transform: `rotate(${passo * -30}deg)` }}
        >
          {QUINTAS.map((nota, i) =>
            ANEIS.map((anel, a) => {
              const casa = ((i - QUINTAS.indexOf(tonica) + 18) % 12) - 6
              const aberta = JANELA.find((j) => j.casa === casa && j.anel === a)
              const acorde = aberta
                ? acordeEm(aberta.posicao)
                : acordesDaTonalidade(nota, 'maior')[[0, 5, 6][a]]
              const nome = escrever(acorde.nome, notacao)

              return (
                <text
                  key={nota + a}
                  className={aberta?.posicao === inicio ? styles.escuro : ''}
                  y={-anel.texto}
                  fontSize={tamanhoDaLetra(anel, nome)}
                  transform={`rotate(${i * 30})`}
                >
                  {nome}
                </text>
              )
            }),
          )}
        </g>
      </g>

      {/* Relevo: as paredes da janela fazem sombra no disco, que fica abaixo da tampa.
          A luz vem de cima, por isso a sombra desce um pouco */}
      <g clipPath="url(#janela)">
        <g className={styles.sombra} filter="url(#desfoque)" transform="translate(0 2.5)">
          {JANELA.map(({ casa, anel, posicao }) => (
            <path key={posicao} d={fatia(ANEIS[anel])} transform={`rotate(${casa * 30})`} />
          ))}
        </g>
      </g>
      {/* A aresta da tampa, à volta das casas */}
      {JANELA.map(({ casa, anel, posicao }) => (
        <path key={posicao} className={styles.aresta} d={fatia(ANEIS[anel])} transform={`rotate(${casa * 30})`} />
      ))}

      {/* Os graus, gravados na tampa */}
      {JANELA.map(({ casa, anel, posicao }) => (
        <text
          key={posicao}
          className={`${styles.grau} ${posicao === inicio ? styles.escuro : ''}`}
          y={-ANEIS[anel].grau}
          transform={`rotate(${casa * 30})`}
        >
          {acordeEm(posicao).grau}
        </text>
      ))}

      {/* O aro dourado, por cima das casas */}
      <circle className={styles.aro} r="166.5" />
      <circle className={styles.aroDentro} r="161" />

      <text className={styles.dica} y="140">Arrasta para rodar</text>
      <circle className={styles.eixo} r="10" fill="url(#pino)" />
    </svg>
  )
}