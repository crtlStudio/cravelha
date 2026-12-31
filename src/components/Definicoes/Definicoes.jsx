import Interruptor from '../Interruptor/Interruptor'
import { NOTACOES } from '../../musica/acordes'
import { version } from '../../../package.json'
import styles from './Definicoes.module.css'

export default function Definicoes({ notacao, mudarNotacao, voltar }) {
  return (
    <>
      <header className={styles.topo}>
        <button className={styles.voltar} aria-label="Voltar" onClick={voltar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <h1 className={styles.titulo}>Definições</h1>
      </header>
      <div className={styles.lista}>
        <div className={styles.linha} role="group" aria-label="Notas">
          <span>Notas</span>
          <Interruptor opcoes={NOTACOES} valor={notacao} mudar={mudarNotacao} />
        </div>
        <a className={`${styles.linha} ${styles.ligacao}`} href="/privacidade.html">Política de Privacidade</a>
      </div>
      <p className={styles.versao}>Versão {version}</p>
    </>
  )
}
