import { useState } from 'react'
import Diagrama from '../Diagrama/Diagrama'
import EscolhaInstrumento from '../EscolhaInstrumento/EscolhaInstrumento'
import { VARIANTES, acordesDaTonalidade, comVariante, escrever, notasDoAcorde } from '../../musica/acordes'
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
  // A variante escolhida em cada cartão, pelo grau: { I: '7M', V: '7m' }
  const [variantes, setVariantes] = useState({})

  function escolherInstrumento(novo) {
    setId(novo.id)
    localStorage.setItem('instrumento', novo.id)
  }

  // Noutra tonalidade, os cartões voltam aos acordes simples
  function escolherTonalidade(valor) {
    const [novaTonica, novoModo] = valor.split(' ')
    mudarTonica(novaTonica)
    mudarModo(novoModo)
    setVariantes({})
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
        {acordes.map((acorde) => (
          <Acorde
            key={acorde.grau}
            acorde={acorde}
            variante={variantes[acorde.grau]}
            escolherVariante={(v) => setVariantes((antes) => ({ ...antes, [acorde.grau]: v }))}
            instrumento={instrumento}
            notacao={notacao}
          />
        ))}
      </ol>
    </>
  )
}

// Um cartão: o nome, os botões das variantes e o diagrama
function Acorde({ acorde, variante, escolherVariante, instrumento, notacao }) {
  const mostrado = variante ? comVariante(acorde, variante) : acorde
  // Sem trastes, ou se não houver posição que se toque, mostra só as notas
  const posicao = !instrumento.semTrastes && posicaoDoAcorde(instrumento, mostrado)

  return (
    <li>
      <small>{acorde.grau}</small>
      <strong>{escrever(mostrado.nome, notacao)}</strong>
      <div className={styles.variantes}>
        {VARIANTES[acorde.tipo].map(([v]) => (
          <button
            key={v}
            className={v === variante ? styles.ativa : ''}
            aria-pressed={v === variante}
            onClick={() => escolherVariante(v === variante ? null : v)}
          >
            {v}
          </button>
        ))}
      </div>
      {posicao ? (
        <Diagrama posicao={posicao} />
      ) : (
        <p className={styles.notas}>
          {notasDoAcorde(mostrado).map((nota) => escrever(nota, notacao)).join(' · ')}
        </p>
      )}
    </li>
  )
}