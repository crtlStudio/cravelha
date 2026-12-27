import { useRef, useState } from 'react'
import { QUINTAS, acordesDaTonalidade, escrever } from '../../musica/acordes'
import styles from './Roda.module.css'

// Os três anéis, de fora para dentro: maiores, menores e diminutos
const ANEIS = [
  { fora: 164, dentro: 122 },
  { fora: 122, dentro: 82 },
  { fora: 82, dentro: 30 },
]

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

      {/* A tampa, com as casas abertas */}
      <circle className={styles.tampa} r="168" />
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

              return (
                <text
                  key={nota + a}
                  className={`${styles[`anel${a}`]} ${aberta?.posicao === inicio ? styles.escuro : ''}`}
                  y={meio(anel) + 7}
                  transform={`rotate(${i * 30})`}
                >
                  {escrever(acorde.nome, notacao)}
                </text>
              )
            }),
          )}
        </g>
      </g>

      {/* Os graus, gravados na tampa */}
      {JANELA.map(({ casa, anel, posicao }) => (
        <text
          key={posicao}
          className={`${styles.grau} ${posicao === inicio ? styles.escuro : ''}`}
          y={meio(ANEIS[anel]) - 12}
          transform={`rotate(${casa * 30})`}
        >
          {acordeEm(posicao).grau}
        </text>
      ))}

      <text className={styles.dica} y="95">Arrasta para rodar</text>
      <circle className={styles.eixo} r="9" />
    </svg>
  )
}