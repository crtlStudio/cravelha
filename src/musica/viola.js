// Viola de 6 cordas. Cada posição lê-se da corda mais grossa para a mais fina:
// x = não se toca, 0 = corda solta, 1, 2, 3... = casa onde se põe o dedo
export const AFINACAO = ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi']

const POSICOES = {
  maior: {
    'Dó': 'x32010', 'Dó#': 'x46664', 'Ré': 'xx0232', 'Ré#': 'x68886',
    'Mi': '022100', 'Fá': '133211', 'Fá#': '244322', 'Sol': '320003',
    'Sol#': '466544', 'Lá': 'x02220', 'Lá#': 'x13331', 'Si': 'x24442',
  },
  menor: {
    'Dó': 'x35543', 'Dó#': 'x46654', 'Ré': 'xx0231', 'Ré#': 'x68876',
    'Mi': '022000', 'Fá': '133111', 'Fá#': '244222', 'Sol': '355333',
    'Sol#': '466444', 'Lá': 'x02210', 'Lá#': 'x13321', 'Si': 'x24432',
  },
  'dim.': {
    'Dó': 'x3454x', 'Dó#': 'x4565x', 'Ré': 'xx0131', 'Ré#': 'xx1242',
    'Mi': 'xx2353', 'Fá': 'xx3464', 'Fá#': 'xx4575', 'Sol': 'xx5686',
    'Sol#': 'xx6797', 'Lá': 'x0121x', 'Lá#': 'x1232x', 'Si': 'x2343x',
  },
}

// Notas com o mesmo som mas outro nome
export const IGUAIS = { 'Réb': 'Dó#', 'Mib': 'Ré#', 'Solb': 'Fá#', 'Láb': 'Sol#', 'Sib': 'Lá#', 'Mi#': 'Fá' }

// Variantes em que a posição calculada não é a que se costuma tocar.
// As que não estão aqui são calculadas
const VARIANTES = {
  '6': { 'Lá': 'x02222' },
  sus4: { 'Ré': 'xx0233' },
}

// Devolve undefined quando a posição não está escrita, para ser calculada
export function posicaoNaViola({ nota, tipo, variante }) {
  const tabela = variante ? VARIANTES[variante] : POSICOES[tipo]
  return tabela?.[IGUAIS[nota] ?? nota]
}