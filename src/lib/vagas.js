// Lista de vagas: filtros padrão, ordem (compatibilidade, depois distância) e filtragem.
// Usada pelo mapa de vagas (E6, via pages/vagas/filtros.js) e pelo Início (E8). Testada em vagas.test.js.
import { avaliarVaga } from './compatibilidade.js'
import { vagasProximas } from './geo.js'

export const OPCOES_RAIO = [
  { valor: '2', rotulo: 'Até 2 km', km: 2 },
  { valor: '5', rotulo: 'Até 5 km', km: 5 },
  { valor: '10', rotulo: 'Até 10 km', km: 10 },
  { valor: 'todos', rotulo: 'Toda a região', km: null },
]

/** Raio em km do valor do filtro ('2' | '5' | '10' | 'todos'); null = toda a região. */
export function raioKm(raio) {
  return OPCOES_RAIO.find((o) => o.valor === raio)?.km ?? null
}

/** Filtros iniciais: toda a região e só a área escolhida (sem área: todas). */
export function filtrosPadrao(aluno) {
  return { raio: 'todos', area: aluno?.areaId ?? 'todas', nivel: 'todos', modalidade: 'todas' }
}

const ORDEM_COMPAT = { alta: 0, parcial: 1, baixa: 2 }

/** Ordem da lista: compatibilidade (alta → baixa), depois distância, depois título. */
export function compararResultados(a, b) {
  return (
    (ORDEM_COMPAT[a.compat.nivel] ?? 3) - (ORDEM_COMPAT[b.compat.nivel] ?? 3) ||
    a.distanciaKm - b.distanciaKm ||
    a.vaga.titulo.localeCompare(b.vaga.titulo, 'pt-BR')
  )
}

/**
 * Vagas que passam nos filtros, já com distância e compatibilidade, na ordem da lista.
 * Retorna [{ vaga, distanciaKm, compat }] (compat = avaliarVaga()).
 */
export function filtrarVagas(vagas, { origem, aluno, catalogo, filtros }) {
  const f = { ...filtrosPadrao(aluno), ...filtros }
  const candidatas = vagas.filter(
    (v) =>
      (f.area === 'todas' || v.areaId === f.area) &&
      (f.nivel === 'todos' || v.nivel === f.nivel) &&
      (f.modalidade === 'todas' || v.modalidade === f.modalidade),
  )
  return vagasProximas(candidatas, origem, raioKm(f.raio))
    .map(({ vaga, distanciaKm }) => ({ vaga, distanciaKm, compat: avaliarVaga(vaga, aluno, catalogo) }))
    .sort(compararResultados)
}
