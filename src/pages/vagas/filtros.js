// Filtros do mapa de vagas (E6). Lógica pura, testada em filtros.test.js.
import { OPCOES_RAIO } from '@/lib/vagas'

// Filtros padrão, ordem e filtragem ficam em lib/vagas.js (também usados pelo Início, E8).
export { OPCOES_RAIO, compararResultados, filtrarVagas, filtrosPadrao, raioKm } from '@/lib/vagas'

export const OPCOES_NIVEL = [
  { valor: 'todos', rotulo: 'Estágio e júnior' },
  { valor: 'estagio', rotulo: 'Estágio' },
  { valor: 'junior', rotulo: 'Júnior' },
]

export const OPCOES_MODALIDADE = [
  { valor: 'todas', rotulo: 'Todas' },
  { valor: 'presencial', rotulo: 'Presencial' },
  { valor: 'hibrido', rotulo: 'Híbrido' },
  { valor: 'remoto', rotulo: 'Remoto' },
]

/** Próximo raio maior (para o estado vazio "Ampliar para 10 km"); null se já é toda a região. */
export function raioMaior(raio) {
  const i = OPCOES_RAIO.findIndex((o) => o.valor === raio)
  if (i < 0 || i >= OPCOES_RAIO.length - 1) return null
  // de 2 ou 5 km salta direto para 10 km, que costuma cobrir o bairro e os vizinhos
  return i < 2 ? OPCOES_RAIO[2] : OPCOES_RAIO[i + 1]
}

export function filtrosIguais(a, b) {
  return a.raio === b.raio && a.area === b.area && a.nivel === b.nivel && a.modalidade === b.modalidade
}
