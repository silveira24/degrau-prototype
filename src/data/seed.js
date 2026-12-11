// Estado inicial da store (sem a sessão). Usado por resetDemo().
import listaComponentes from './componentes.json'
import listaMatrizes from './matrizes.json'
import { areas } from './areas.js'
import { vagas } from './vagas.js'
import { alunos } from './alunos.js'

export const PERIODO_ATUAL = '2026.2'

export function criarEstadoInicial() {
  const componentes = Object.fromEntries(listaComponentes.map((c) => [c.codigo, c]))
  const geral = listaMatrizes.find((m) => m.id === 'geral')
  // Cópia profunda: a store pode alterar o estado sem mexer nos módulos.
  return structuredClone({
    catalogo: { componentes, matrizes: { geral }, areas, vagas },
    alunos,
  })
}
