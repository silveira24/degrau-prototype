// Detalhe da vaga (E7): cada requisito com a situação e, quando falta, onde ele entra na trilha.
// Lógica pura, testada em detalheVaga.test.js.
import { avaliarVaga } from '@/lib/compatibilidade'
import { cumpreCodigo } from '@/lib/requisitos'
import { aprovadasDoAluno, equivalenciaUsada, ultimaEntrada } from '@/lib/trilha'

/** Link para a trilha que destaca a etapa e abre o painel da disciplina (E5). */
export function linkTrilha(etapaId, codigo) {
  const p = new URLSearchParams({ etapa: etapaId })
  if (codigo) p.set('disciplina', codigo)
  return `/trilha?${p}`
}

// Primeira etapa da área com uma disciplina que cumpre o requisito (a própria ou equivalente).
function localizarNaArea(requisito, area, componentes) {
  if (!area) return null
  for (const [indice, etapa] of area.etapas.entries()) {
    const codigo = etapa.disciplinas.find((d) =>
      requisito.disciplinas.some((r) => cumpreCodigo(r, new Set([d]), componentes)),
    )
    if (codigo) return { areaId: area.id, areaNome: area.nome, etapaId: etapa.id, numero: indice + 1, titulo: etapa.titulo, codigo }
  }
  return null
}

/** Etapa que cobre o requisito: primeiro na trilha do aluno, depois na área da vaga, depois nas outras. */
export function localizarRequisito(requisito, aluno, vaga, catalogo) {
  const areas = catalogo?.areas ?? {}
  const ordem = [aluno?.areaId, vaga?.areaId, ...Object.keys(areas)].filter((id, i, l) => id && l.indexOf(id) === i)
  for (const areaId of ordem) {
    const achou = localizarNaArea(requisito, areas[areaId], catalogo?.componentes ?? {})
    if (achou) return achou
  }
  return null
}

/**
 * Requisitos da vaga para o aluno, na ordem da vaga:
 * - atendido: { requisito, atendido: true, codigo, equivalencia }
 * - falta: { requisito, atendido: false, codigo, tipo, etapa, andamento }
 *   tipo: 'trilha' (etapa da trilha do aluno, com link), 'sem-area' (aluno sem área),
 *         'outra-area' (só em trilha de outra área) ou 'fora' (em nenhuma trilha)
 *   andamento: período em que o aluno está cursando uma disciplina do requisito, ou null
 */
export function detalharRequisitos(vaga, aluno, catalogo) {
  const componentes = catalogo?.componentes ?? {}
  const aprovadas = aprovadasDoAluno(aluno)
  const compat = avaliarVaga(vaga, aluno, catalogo)
  const atendidos = new Set(compat.atendidos)

  const itens = vaga.requisitos.map((requisito) => {
    if (atendidos.has(requisito)) {
      const codigo = requisito.disciplinas.find((c) => cumpreCodigo(c, aprovadas, componentes)) ?? requisito.disciplinas[0]
      return { requisito, atendido: true, codigo, equivalencia: equivalenciaUsada(codigo, aprovadas, componentes) }
    }
    const etapa = localizarRequisito(requisito, aluno, vaga, catalogo)
    let tipo = 'fora'
    if (!aluno?.areaId) tipo = 'sem-area'
    else if (etapa?.areaId === aluno.areaId) tipo = 'trilha'
    else if (etapa) tipo = 'outra-area'
    const cursando = requisito.disciplinas
      .map((c) => ultimaEntrada(c, aluno))
      .find((h) => h?.situacao === 'andamento')
    return {
      requisito,
      atendido: false,
      codigo: etapa?.codigo ?? requisito.disciplinas[0],
      tipo,
      etapa,
      andamento: cursando ? { codigo: cursando.codigo, periodo: cursando.periodo } : null,
    }
  })
  return { compat, itens, total: vaga.requisitos.length }
}
