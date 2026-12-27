import { escrever } from '../../musica/acordes'
import { INSTRUMENTOS } from '../../musica/instrumento'
import styles from './EscolhaInstrumento.module.css'

const NOMES = [...new Set(INSTRUMENTOS.map((i) => i.nome))]

export default function EscolhaInstrumento({ instrumento, escolher, notacao, children }) {
  const afinacoes = INSTRUMENTOS.filter((i) => i.nome === instrumento.nome)

  return (
    <div className={styles.escolhas}>
      <label>
        Instrumento
        <select
          value={instrumento.nome}
          onChange={(e) => escolher(INSTRUMENTOS.find((i) => i.nome === e.target.value))}
        >
          {NOMES.map((nome) => (
            <option key={nome}>{nome}</option>
          ))}
        </select>
      </label>

      <label>
        Afinação
        <select
          value={instrumento.id}
          disabled={afinacoes.length === 1}
          onChange={(e) => escolher(INSTRUMENTOS.find((i) => i.id === e.target.value))}
        >
          {afinacoes.map((i) => (
            <option key={i.id} value={i.id}>{i.cordas.map((c) => escrever(c, notacao)).join(' ')}</option>
          ))}
        </select>
      </label>

      {children}
    </div>
  )
}