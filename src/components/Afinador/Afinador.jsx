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

const DESBLOQUEAR = window.Capacitor
  ? 'O microfone está bloqueado. Nas definições do telemóvel, abre Aplicações > Cravelha > Permissões e permite o Microfone.'
  : 'O microfone está bloqueado neste site. Toca no ícone ao lado do endereço, abre as definições do site e, em Microfone, escolhe Permitir.'

export default function Afinador({ notacao }) {
  const [instrumento, setInstrumento] = useState(instrumentoGuardado)
  const [corda, setCorda] = useState(0)
  const [automatico, setAutomatico] = useState(true)
  const [frequencia, setFrequencia] = useState(null)
  const [falha, setFalha] = useState(null) // null, 'erro' ou 'bloqueado'
  const [tentativa, setTentativa] = useState(0)

  const aoOuvir = useEffectEvent((ouvida) => {
    setFalha(null)
    setFrequencia(ouvida)
    if (automatico && ouvida) setCorda(cordaMaisProxima(ouvida, instrumento, corda))
  })

  const aoFalhar = useEffectEvent((bloqueado) => {
    setFrequencia(null)
    setFalha(bloqueado ? 'bloqueado' : 'erro')
  })

  // Cada tentativa volta a pedir o microfone
  useEffect(() => {
    const ligar = () => ouvirMicrofone((ouvida) => aoOuvir(ouvida), (bloqueado) => aoFalhar(bloqueado))
    let desligar = ligar()

    // Ao sair da app ou mudar de separador, larga o microfone. Ao voltar, liga-o outra vez
    function aoMudarVisibilidade() {
      if (document.hidden) {
        desligar()
        desligar = () => {}
        aoOuvir(null)
      } else {
        desligar = ligar()
      }
    }

    document.addEventListener('visibilitychange', aoMudarVisibilidade)
    return () => {
      document.removeEventListener('visibilitychange', aoMudarVisibilidade)
      desligar()
    }
  }, [tentativa])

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
        aviso={falha ? 'Sem acesso ao microfone' : undefined}
      />

      {falha && (
        <div className={styles.microfone} role="status">
          {falha === 'bloqueado' && <p>{DESBLOQUEAR}</p>}
          <button onClick={() => setTentativa(tentativa + 1)}>Ativar microfone</button>
        </div>
      )}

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