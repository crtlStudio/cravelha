import { IGUAIS } from './viola.js'

// Ukulele em Sol Dó Mi Lá. As posições leem-se como na viola, da 4.ª corda para a 1.ª
const POSICOES = {
  maior: {
    'Dó': '0003', 'Dó#': '1114', 'Ré': '2220', 'Ré#': '0331',
    'Mi': '4442', 'Fá': '2010', 'Fá#': '3121', 'Sol': '0232',
    'Sol#': '5343', 'Lá': '2100', 'Lá#': '3211', 'Si': '4322',
  },
  menor: {
    'Dó': '0333', 'Dó#': '1444', 'Ré': '2210', 'Ré#': '3321',
    'Mi': '0432', 'Fá': '1013', 'Fá#': '2120', 'Sol': '0231',
    'Sol#': '4342', 'Lá': '2000', 'Lá#': '3111', 'Si': '4222',
  },
  'dim.': {
    'Dó': '5323', 'Dó#': '6434', 'Ré': '7545', 'Ré#': '2320',
    'Mi': '3431', 'Fá': '4542', 'Fá#': '2020', 'Sol': '0131',
    'Sol#': '1242', 'Lá': '2353', 'Lá#': '3101', 'Si': '4212',
  },
}

// Só os acordes simples estão escritos: as variantes são calculadas
export function posicaoNoUkulele({ nota, tipo, variante }) {
  return variante ? undefined : POSICOES[tipo][IGUAIS[nota] ?? nota]
}
