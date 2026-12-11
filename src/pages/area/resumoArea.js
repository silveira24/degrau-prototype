// Resumo de uma área para o aluno: disciplinas da trilha, quantas já cursou e vagas abertas em Natal.
// `equivalenciaUsada` e `etapasComSituacao` moraram aqui no E4; agora vêm de lib/trilha.js (reexportadas).
import { cumpreCodigo } from '@/lib/requisitos'
import { aprovadasDoAluno } from '@/lib/trilha'

export { equivalenciaUsada, etapasComSituacao } from '@/lib/trilha'

/** Códigos da trilha, sem repetição, na ordem das etapas. */
export function codigosDaArea(area) {
  return [...new Set(area.etapas.flatMap((e) => e.disciplinas))]
}

/** { total, cursadas, vagas } da área para o aluno. Cursada = aprovada ou cumprida por equivalência. */
export function resumoArea(area, aluno, catalogo) {
  const aprovadas = aprovadasDoAluno(aluno)
  const codigos = codigosDaArea(area)
  return {
    total: codigos.length,
    cursadas: codigos.filter((c) => cumpreCodigo(c, aprovadas, catalogo.componentes)).length,
    vagas: catalogo.vagas.filter((v) => v.areaId === area.id).length,
  }
}
