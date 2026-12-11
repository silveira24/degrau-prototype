// Compatibilidade do aluno com uma vaga: requisitos atendidos e o que falta.
import { cumpreCodigo } from './requisitos.js'
import { aprovadasDoAluno } from './trilha.js'

/** Percentual (0–100) → 'alta' (≥ 80) | 'parcial' (50–79) | 'baixa' (< 50 ou inválido). Fonte única (lib/status.js reexporta). */
export function nivelCompatibilidade(percentual) {
  if (percentual == null || !Number.isFinite(Number(percentual))) return 'baixa'
  percentual = Number(percentual)
  if (percentual >= 80) return 'alta'
  if (percentual >= 50) return 'parcial'
  return 'baixa'
}

export function requisitoAtendido(requisito, aprovadasSet, componentes) {
  return requisito.disciplinas.some((c) => cumpreCodigo(c, aprovadasSet, componentes))
}

// Etapa da trilha (da área do aluno ou, se não houver, da área da vaga) com
// uma disciplina que cumpre o requisito (a própria ou uma equivalente).
function etapaDoRequisito(requisito, areas, componentes) {
  for (const area of areas) {
    if (!area) continue
    for (const etapa of area.etapas) {
      const cobre = etapa.disciplinas.some((d) =>
        requisito.disciplinas.some((r) => cumpreCodigo(r, new Set([d]), componentes)),
      )
      if (cobre) return etapa.id
    }
  }
  return null
}

export function avaliarVaga(vaga, aluno, catalogo) {
  const componentes = catalogo?.componentes || {}
  const aprovadas = aprovadasDoAluno(aluno)
  const areas = [catalogo?.areas?.[aluno?.areaId], catalogo?.areas?.[vaga.areaId]]

  const atendidos = []
  const faltando = []
  for (const requisito of vaga.requisitos) {
    if (requisitoAtendido(requisito, aprovadas, componentes)) atendidos.push(requisito)
    else faltando.push({ requisito, etapaId: etapaDoRequisito(requisito, areas, componentes) })
  }
  const total = vaga.requisitos.length
  const percentual = total ? Math.round((atendidos.length / total) * 100) : 0
  return { atendidos, faltando, percentual, nivel: nivelCompatibilidade(percentual) }
}
