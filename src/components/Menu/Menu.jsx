import styles from './Menu.module.css'

const OPCOES = [
  {
    id: 'escalas',
    nome: 'Escalas',
    icone: (
      <>
        <path d="M9 17.5V5.5L19 3.5v12" />
        <ellipse cx="6.5" cy="17.5" rx="2.5" ry="2" />
        <ellipse cx="16.5" cy="15.5" rx="2.5" ry="2" />
      </>
    ),
  },
  {
    id: 'acordes',
    nome: 'Acordes',
    icone: (
      <>
        <path d="M5 4h14M5 12h14M5 20h14M5 4v16M12 4v16M19 4v16" />
        <circle cx="12" cy="8" r="1.8" fill="currentColor" />
        <circle cx="5" cy="16" r="1.8" fill="currentColor" />
      </>
    ),
  },
  {
    id: 'afinador',
    nome: 'Afinador',
    icone: <path d="M8 3v7a4 4 0 0 0 8 0V3M12 14v7" />,
  },
  {
    id: 'definicoes',
    nome: 'Definições',
    icone: (
      <>
        <path d="M3 7h9M18 7h3M3 17h3M12 17h9" />
        <circle cx="15" cy="7" r="3" />
        <circle cx="9" cy="17" r="3" />
      </>
    ),
  },
]

export default function Menu({ ecra, mudarEcra }) {
  return (
    <nav className={styles.menu}>
      {OPCOES.map((opcao) => (
        <button
          key={opcao.id}
          className={`${styles.botao} ${opcao.id === ecra ? styles.ativo : ''}`}
          aria-current={opcao.id === ecra ? 'page' : undefined}
          onClick={() => mudarEcra(opcao.id)}
        >
          <svg className={styles.icone} viewBox="0 0 24 24" aria-hidden="true">
            {opcao.icone}
          </svg>
          {opcao.nome}
        </button>
      ))}
    </nav>
  )
}