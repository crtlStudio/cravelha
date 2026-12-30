import { useState } from 'react'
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
  const [ecra, setEcra] = useState('escalas')
  const [anterior, setAnterior] = useState('escalas')
  const [tonica, setTonica] = useState('Dó')
  const [modo, setModo] = useState('maior')
  const [notacao, setNotacao] = useState(() => localStorage.getItem('notacao') ?? 'Dó Ré Mi')
  const EcraAtual = ECRAS[ecra]

  function mudarEcra(novo) {
    if (ecra !== 'definicoes') setAnterior(ecra)
    setEcra(novo)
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
          voltar={() => setEcra(anterior)}
        />
      </main>
      <Menu ecra={ecra} mudarEcra={mudarEcra} />
    </>
  )
}