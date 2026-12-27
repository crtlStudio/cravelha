import { useState } from 'react'
import Diagrama from '../Diagrama/Diagrama'
import EscolhaInstrumento from '../EscolhaInstrumento/EscolhaInstrumento'
import { acordesDaTonalidade, escrever } from '../../musica/acordes'
import { INSTRUMENTOS, posicaoDoAcorde } from '../../musica/instrumento'
import styles from './Acordes.module.css'

// Tónicas maiores, pela ordem em que aparecem na lista.
// As menores usam a maior com os mesmos acordes: Mib -> Dó menor
const TONICAS = {
  maior: ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Láb', 'Lá', 'Sib', 'Si'],
  menor: ['Mib', 'Mi', 'Fá', 'Fá#', 'Sol', 'Láb', 'Lá', 'Sib', 'Si', 'Dó', 'Réb', 'Ré'],
}

export default function Acordes({ tonica, mudarTonica, modo, mudarModo, notacao }) {
  const [id, setId] = useState(() => localStorage.getItem('instrumento') ?? 'viola')
  const instrumento = INSTRUMENTOS.find((i) => i.id === id) ?? INSTRUMENTOS[0]
  const acordes = acordesDaTonalidade(tonica, modo)

  function escolherInstrumento(novo) {
    setId(novo.id)
    localStorage.setItem('instrumento', novo.id)
  }

  function escolherTonalidade(valor) {
    const [novaTonica, novoModo] = valor.split(' ')
    mudarTonica(novaTonica)
    mudarModo(novoModo)
  }

  return (
    <>
      <h1 className={styles.titulo}>Acordes</h1>

      <EscolhaInstrumento instrumento={instrumento} escolher={escolherInstrumento} notacao={notacao}>
        <label>
          Tonalidade
          <select value={`${tonica} ${modo}`} onChange={(e) => escolherTonalidade(e.target.value)}>
            {['maior', 'menor'].map((m) => (
              <optgroup key={m} label={m === 'maior' ? 'Maiores' : 'Menores'}>
                {TONICAS[m].map((t) => (
                  <option key={t} value={`${t} ${m}`}>{escrever(acordesDaTonalidade(t, m)[0].nota, notacao)} {m}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
      </EscolhaInstrumento>

      <ol className={styles.lista}>
        {acordes.map((acorde, i) => (
          <li key={acorde.grau}>
            <small>{acorde.grau}</small>
            <strong>{escrever(acorde.nome, notacao)}</strong>
            {instrumento.semTrastes ? (
              <p className={styles.notas}>
                {[0, 2, 4].map((salto) => escrever(acordes[(i + salto) % 7].nota, notacao)).join(' · ')}
              </p>
            ) : (
              <Diagrama posicao={posicaoDoAcorde(instrumento, acorde)} />
            )}
          </li>
        ))}
      </ol>
    </>
  )
}