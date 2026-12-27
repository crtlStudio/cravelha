import Interruptor from '../Interruptor/Interruptor'
import Roda from '../Roda/Roda'
import { acordesDaTonalidade, escrever } from '../../musica/acordes'
import styles from './Escalas.module.css'

export default function Escalas({ tonica, mudarTonica, modo, mudarModo, notacao }) {
  const acordes = acordesDaTonalidade(tonica, modo)

  return (
    <>
      <h1 className={styles.titulo}>{escrever(acordes[0].nota, notacao)} {modo}</h1>

      <Interruptor opcoes={['maior', 'menor']} valor={modo} mudar={mudarModo} />

      <Roda tonica={tonica} mudarTonica={mudarTonica} modo={modo} notacao={notacao} />

      <ol className={styles.acordes}>
        {acordes.map((acorde) => (
          <li key={acorde.grau}>
            <small>{acorde.grau}</small>
            <strong>{escrever(acorde.nota, notacao)}</strong>
            <span className={acorde.tipo === 'maior' ? styles.maior : ''}>{acorde.tipo}</span>
          </li>
        ))}
      </ol>
    </>
  )
}