import styles from './Mostrador.module.css'

const MARCAS = Array.from({ length: 21 }, (_, i) => i * 5 - 50) // -50, -45 ... 50
const TOLERANCIA = 5

// desvio: de -50 (grave) a 50 (aguda); null quando não se ouve nada
function avaliar(desvio) {
  if (desvio === null) return { estado: 'parado', texto: 'Toca na corda' }
  if (Math.abs(desvio) <= TOLERANCIA) return { estado: 'afinada', texto: 'Afinada' }
  return { estado: 'fora', texto: desvio < 0 ? 'Aperta a corda' : 'Alarga a corda' }
}

export default function Mostrador({ nota, legenda, desvio = null, aviso }) {
  const { estado, texto } = avaliar(desvio)
  const angulo = Math.max(-50, Math.min(50, desvio ?? 0))

  return (
    <svg className={`${styles.ecra} ${styles[estado]}`} viewBox="0 0 320 230">
      <rect className={styles.fundo} x="1" y="1" width="318" height="228" rx="24" />

      {MARCAS.map((marca) => (
        <line
          key={marca}
          className={Math.abs(marca) <= TOLERANCIA ? styles.marcaCentro : styles.marca}
          x1="160"
          x2="160"
          y1="55"
          y2={marca % 25 === 0 ? 73 : 65}
          transform={`rotate(${marca} 160 215)`}
        />
      ))}
      <text className={styles.numero} x="26" y="100">-50</text>
      <text className={styles.numero} x="160" y="38">0</text>
      <text className={styles.numero} x="294" y="100">+50</text>

      <path className={styles.ponteiro} d="M160 58 L165 100 H155Z" style={{ transform: `rotate(${angulo}deg)` }} />

      <text className={styles.nota} x="160" y="146">{nota}</text>
      <text className={styles.texto} x="160" y="195">{aviso ?? texto}</text>
      <text className={styles.legenda} x="160" y="214">{legenda}</text>
    </svg>
  )
}