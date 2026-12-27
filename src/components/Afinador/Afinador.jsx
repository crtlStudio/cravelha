import { useEffect, useEffectEvent, useState } from 'react'
import EscolhaInstrumento from '../EscolhaInstrumento/EscolhaInstrumento'
import Mostrador from '../Mostrador/Mostrador'
import { escrever } from '../../musica/acordes'
import { INSTRUMENTOS } from '../../musica/instrumento'
import { calcularDesvio, cordaMaisProxima, ouvirMicrofone } from './microfone'
import styles from './Afinador.module.css'

function instrumentoGuardado() {
  const id = localStorage.getItem('instrumento')
  return INSTRUMENTOS.find((i) => i.id === id) ?? INSTRUMENTOS[0]
}

export default function Afinador({ notacao }) {
  const [instrumento, setInstrumento] = useState(instrumentoGuardado)
  const [corda, setCorda] = useState(0)
  const [automatico, setAutomatico] = useState(true)
  const [frequencia, setFrequencia] = useState(null)
  const [semMicrofone, setSemMicrofone] = useState(false)

  const aoOuvir = useEffectEvent((ouvida) => {
    setFrequencia(ouvida)
    if (automatico && ouvida) setCorda(cordaMaisProxima(ouvida, instrumento, corda))
  })

  useEffect(() => ouvirMicrofone((ouvida) => aoOuvir(ouvida), () => setSemMicrofone(true)), [])

  function escolherCorda(i) {
    setCorda(i)
    setAutomatico(false)
  }

  function escolherInstrumento(novo) {
    setInstrumento(novo)
    setCorda(0)
    localStorage.setItem('instrumento', novo.id)
  }

  return (
    <>
      <h1 className={styles.titulo}>Afinador</h1>
      <EscolhaInstrumento instrumento={instrumento} escolher={escolherInstrumento} notacao={notacao} />

      <Mostrador
        nota={escrever(instrumento.cordas[corda], notacao)}
        legenda={`${instrumento.cordas.length - corda}ª corda`}
        desvio={frequencia && calcularDesvio(frequencia, instrumento.cordas[corda])}
        aviso={semMicrofone ? 'Sem acesso ao microfone' : undefined}
      />

      <div className={styles.cordas}>
        {instrumento.cordas.map((nota, i) => (
          <button
            key={i}
            className={i === corda ? styles.ativa : ''}
            aria-pressed={i === corda}
            onClick={() => escolherCorda(i)}
          >
            {escrever(nota, notacao)}
          </button>
        ))}
      </div>
      <div className={styles.legenda}>
        <span>{!instrumento.reentrante && 'Mais grossa'}</span>
        <button aria-pressed={automatico} onClick={() => setAutomatico(!automatico)}>Automático</button>
        <span>{!instrumento.reentrante && 'Mais fina'}</span>
      </div>
    </>
  )
}