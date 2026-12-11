// Resumo de uma área para o aluno: disciplinas da trilha, quantas já cursou e vagas abertas em Natal.
import { avaliarExpressao, cumpreCodigo } from '@/lib/requisitos'
import { aprovadasDoAluno, situacaoDisciplina, situacaoEtapa } from '@/lib/trilha'

/** Códigos da trilha, sem repetição, na ordem das etapas. */
export function codigosDaArea(area) {
  return [...new Set(area.etapas.flatMap((e) => e.disciplinas))]
}

/**
 * Código(s) aprovado(s) que cumprem `codigo` por equivalência, para a legenda "por equivalência (…)".
 * null se foi aprovado na própria disciplina ou ainda não a cumpriu. Equivalências com combinação E
 * ("IMD0001 e IMD0002") viram os códigos aprovados que, juntos, satisfazem a expressão.
 */
export function equivalenciaUsada(codigo, aprovadas, componentes) {
  if (aprovadas.has(codigo) || !cumpreCodigo(codigo, aprovadas, componentes)) return null
  // equivalente único, em qualquer sentido
  const unico = [...aprovadas].find((outro) => cumpreCodigo(codigo, new Set([outro]), componentes))
  if (unico) return unico
  // combinação E: os códigos aprovados da expressão de equivalências que bastam para satisfazê-la
  const expr = componentes[codigo]?.equivalencias
  const usados = folhas(expr).filter((c) => aprovadas.has(c))
  if (usados.length && avaliarExpressao(expr, new Set(usados), componentes)) {
    const minimos = usados.filter((c) => !avaliarExpressao(expr, new Set(usados.filter((u) => u !== c)), componentes))
    return (minimos.length ? minimos : usados).join(' e ')
  }
  return 'equivalente'
}

function folhas(expr) {
  if (!expr) return []
  if (typeof expr === 'string') return [expr]
  return [...new Set(expr.args.flatMap(folhas))]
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

/** Etapas da área com a situação de cada disciplina para o aluno. */
export function etapasComSituacao(area, aluno, catalogo) {
  const aprovadas = aprovadasDoAluno(aluno)
  const niveis = Object.fromEntries(
    (catalogo.matrizes?.geral?.componentes ?? []).map((c) => [c.codigo, c]),
  )
  return area.etapas.map((etapa, indice) => {
    const disciplinas = etapa.disciplinas.map((codigo) => ({
      codigo,
      componente: catalogo.componentes[codigo] ?? { codigo, nome: codigo, ch: 0 },
      situacao: situacaoDisciplina(codigo, aluno, catalogo, area.id),
      equivalencia: equivalenciaUsada(codigo, aprovadas, catalogo.componentes),
      nivel: niveis[codigo]?.nivel,
    }))
    return {
      ...etapa,
      numero: indice + 1,
      estado: situacaoEtapa(etapa, aluno, catalogo),
      disciplinas,
      cursadas: disciplinas.filter((d) => d.situacao === 'aprovada').length,
    }
  })
}
