import styles from './Interruptor.module.css'

export default function Interruptor({ opcoes, valor, mudar }) {
  return (
    <div className={styles.interruptor}>
      {opcoes.map((opcao) => (
        <button
          key={opcao}
          className={opcao === valor ? styles.ativo : ''}
          aria-pressed={opcao === valor}
          onClick={() => mudar(opcao)}
        >
          {opcao}
        </button>
      ))}
    </div>
  )
}
