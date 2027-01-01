import { useEffect, useState } from 'react'
import Menu from './components/Menu/Menu'
import Escalas from './components/Escalas/Escalas'
import Acordes from './components/Acordes/Acordes'
import Afinador from './components/Afinador/Afinador'
import Definicoes from './components/Definicoes/Definicoes'

const ECRAS = {
  escalas: Escalas,
  acordes: Acordes,
  afinador: Afinador,
  definicoes: Definicoes,
}

export default function App() {
  const [separador, setSeparador] = useState('escalas')
  // As Definições são uma entrada no histórico, para o botão Voltar do telemóvel as fechar
  const [emDefinicoes, setEmDefinicoes] = useState(() => history.state === 'definicoes')
  const [tonica, setTonica] = useState('Dó')
  const [modo, setModo] = useState('maior')
  const [notacao, setNotacao] = useState(() => localStorage.getItem('notacao') ?? 'Dó Ré Mi')
  const ecra = emDefinicoes ? 'definicoes' : separador
  const EcraAtual = ECRAS[ecra]

  useEffect(() => {
    const aoNavegar = (e) => setEmDefinicoes(e.state === 'definicoes')
    window.addEventListener('popstate', aoNavegar)
    return () => window.removeEventListener('popstate', aoNavegar)
  }, [])

  function mudarEcra(novo) {
    if (novo !== 'definicoes') {
      setSeparador(novo)
      if (emDefinicoes) history.back()
    } else if (!emDefinicoes) {
      history.pushState('definicoes', '')
      setEmDefinicoes(true)
    }
  }

  function mudarNotacao(nova) {
    setNotacao(nova)
    localStorage.setItem('notacao', nova)
  }

  return (
    <>
      <main>
        <EcraAtual
          tonica={tonica}
          mudarTonica={setTonica}
          modo={modo}
          mudarModo={setModo}
          notacao={notacao}
          mudarNotacao={mudarNotacao}
          voltar={() => history.back()}
        />
      </main>
      <Menu ecra={ecra} mudarEcra={mudarEcra} />
    </>
  )
}