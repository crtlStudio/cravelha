import styles from './Diagrama.module.css'

const CASAS = 4
const LARGURA = 14 // entre cordas
const ALTURA = 18 // entre trastes

// Recebe uma posição, por exemplo 'x32010', e desenha o braço
export default function Diagrama({ posicao }) {
  const cordas = [...posicao].map((c) => (c === 'x' ? null : Number(c)))
  const pisadas = cordas.filter((casa) => casa > 0)
  const menor = Math.min(...pisadas)
  const primeira = Math.max(...pisadas) <= CASAS ? 1 : menor

  // Há pestana quando não há cordas soltas e a casa mais baixa se repete
  const naPestana = cordas.flatMap((casa, i) => (casa === menor ? [i] : []))
  const temPestana = !cordas.includes(0) && naPestana.length > 1

  const x = (corda) => corda * LARGURA
  const y = (casa) => (casa - primeira + 0.5) * ALTURA
  const largura = x(cordas.length - 1)
  const altura = CASAS * ALTURA

  return (
    <svg className={styles.diagrama} viewBox={`-20 -16 ${largura + 40} ${altura + 22}`} aria-hidden="true">
      {Array.from({ length: CASAS + 1 }, (_, i) => (
        <line key={i} className={styles.traste} x2={largura} y1={i * ALTURA} y2={i * ALTURA} />
      ))}
      {cordas.map((_, i) => (
        <line key={i} className={styles.corda} x1={x(i)} x2={x(i)} y2={altura} strokeWidth={1.8 - i * 0.2} />
      ))}

      {primeira === 1
        ? <line className={styles.pestanaBraco} x2={largura} />
        : <text className={styles.casa} x="-13" y={y(primeira)}>{primeira}ª</text>}

      {temPestana && (
        <line
          className={styles.pestana}
          x1={x(naPestana[0])}
          x2={x(naPestana.at(-1))}
          y1={y(menor)}
          y2={y(menor)}
        />
      )}

      {cordas.map((casa, i) =>
        casa > 0
          ? <circle key={i} className={styles.dedo} cx={x(i)} cy={y(casa)} r="5.2" />
          : <text key={i} className={styles.topo} x={x(i)} y="-8">{casa === 0 ? '○' : '×'}</text>,
      )}
    </svg>
  )
}