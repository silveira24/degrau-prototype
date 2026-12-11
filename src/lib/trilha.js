// Situação das disciplinas e etapas da trilha e progresso do aluno.
import { avaliarExpressao, cumpreCodigo, folhas } from './requisitos.js'

export function aprovadasDoAluno(aluno) {
  return new Set(
    (aluno?.historico || []).filter((h) => h.situacao === 'aprovado').map((h) => h.codigo),
  )
}

// Última entrada do histórico para o código (período mais recente) ou null.
export function ultimaEntrada(codigo, aluno) {
  let ultima = null
  for (const h of aluno?.historico || []) {
    if (h.codigo !== codigo) continue
    if (!ultima || String(h.periodo) >= String(ultima.periodo)) ultima = h
  }
  return ultima
}

// Última situação registrada de um código no histórico (período mais recente).
export function ultimaSituacao(codigo, aluno) {
  return ultimaEntrada(codigo, aluno)?.situacao ?? null
}

// Códigos cuja última situação no histórico é 'andamento'.
export function emAndamentoDoAluno(aluno) {
  const codigos = new Set((aluno?.historico || []).map((h) => h.codigo))
  return new Set([...codigos].filter((c) => ultimaSituacao(c, aluno) === 'andamento'))
}

// Co-requisito: cumprido se já foi aprovado, está em andamento ou pode ser
// cursado junto (os pré-requisitos dele estão cumpridos).
function coRequisitoCumprido(expr, aprovadas, andamento, componentes) {
  if (!expr) return true
  if (typeof expr === 'string') {
    if (cumpreCodigo(expr, aprovadas, componentes)) return true
    if (andamento.has(expr)) return true
    return Boolean(componentes[expr]) && avaliarExpressao(componentes[expr].preRequisitos, aprovadas, componentes)
  }
  const avaliar = (a) => coRequisitoCumprido(a, aprovadas, andamento, componentes)
  return expr.op === 'E' ? expr.args.every(avaliar) : expr.args.some(avaliar)
}

// Situação sem considerar a trilha ('recomendada' é decidida depois).
function situacaoBase(codigo, aluno, componentes, aprovadas, andamento) {
  if (cumpreCodigo(codigo, aprovadas, componentes)) return 'aprovada'
  const ultima = ultimaSituacao(codigo, aluno)
  if (ultima === 'andamento') return 'andamento'
  if (ultima === 'reprovado') return 'reprovada'
  return requisitosCumpridos(codigo, componentes, aprovadas, andamento) ? 'liberada' : 'bloqueada'
}

function requisitosCumpridos(codigo, componentes, aprovadas, andamento) {
  const comp = componentes[codigo]
  if (!comp) return true
  return (
    avaliarExpressao(comp.preRequisitos, aprovadas, componentes) &&
    coRequisitoCumprido(comp.coRequisitos, aprovadas, andamento, componentes)
  )
}

function contexto(aluno, catalogo) {
  return {
    componentes: catalogo?.componentes || {},
    aprovadas: aprovadasDoAluno(aluno),
    andamento: emAndamentoDoAluno(aluno),
  }
}

// Índice da etapa atual: a primeira etapa ainda não concluída (-1 se todas concluídas).
function indiceEtapaAtual(area, aluno, ctx) {
  if (!area) return -1
  return area.etapas.findIndex((etapa) =>
    etapa.disciplinas.some(
      (c) => situacaoBase(c, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento) !== 'aprovada',
    ),
  )
}

function areaDaEtapa(etapa, catalogo) {
  return Object.values(catalogo?.areas || {}).find((area) =>
    area.etapas.some((e) => e === etapa || e.id === etapa.id),
  )
}

// Próximo passo da trilha (planejamento do próximo semestre: as disciplinas em
// andamento contam como cumpridas). Considera a etapa atual; se nela não houver
// nada, só a etapa seguinte (nunca além); se ainda vazio, as reprovadas dessas
// etapas que podem ser refeitas.
function calcularProximoPasso(area, aluno, ctx) {
  const indiceAtual = indiceEtapaAtual(area, aluno, ctx)
  if (indiceAtual < 0) return []
  const planejado = new Set([...ctx.aprovadas, ...ctx.andamento])
  const situacao = (c) => situacaoBase(c, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento)
  const liberadaNoPlano = (c) => requisitosCumpridos(c, ctx.componentes, planejado, ctx.andamento)
  const etapas = area.etapas.slice(indiceAtual, indiceAtual + 2).map((e) => e.disciplinas)

  for (const disciplinas of etapas) {
    const candidatas = disciplinas.filter(
      (c) => ['liberada', 'bloqueada'].includes(situacao(c)) && liberadaNoPlano(c),
    )
    if (candidatas.length > 0) return candidatas
  }
  for (const disciplinas of etapas) {
    const refazer = disciplinas.filter((c) => situacao(c) === 'reprovada' && liberadaNoPlano(c))
    if (refazer.length > 0) return refazer
  }
  return []
}

// areaId é opcional: por padrão, a área escolhida pelo aluno.
// 'recomendada' vale exatamente para os códigos do próximo passo da trilha.
export function situacaoDisciplina(codigo, aluno, catalogo, areaId = aluno?.areaId) {
  const ctx = contexto(aluno, catalogo)
  const base = situacaoBase(codigo, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento)
  if (base === 'aprovada' || base === 'andamento') return base
  const area = areaId ? catalogo?.areas?.[areaId] : null
  if (area && calcularProximoPasso(area, aluno, ctx).includes(codigo)) return 'recomendada'
  return base
}

export function situacaoEtapa(etapa, aluno, catalogo) {
  const ctx = contexto(aluno, catalogo)
  const concluida = etapa.disciplinas.every(
    (c) => situacaoBase(c, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento) === 'aprovada',
  )
  if (concluida) return 'concluida'
  const area = areaDaEtapa(etapa, catalogo)
  if (!area) return 'atual'
  const atual = indiceEtapaAtual(area, aluno, ctx)
  return area.etapas[atual]?.id === etapa.id ? 'atual' : 'futura'
}

export function progressoTrilha(aluno, areaId, catalogo) {
  const area = areaId ? catalogo?.areas?.[areaId] : null
  if (!area) {
    return {
      etapasConcluidas: 0,
      totalEtapas: 0,
      chCumprida: 0,
      chTotal: 0,
      percentual: 0,
      etapaAtual: null,
      proximoPasso: [],
    }
  }
  const ctx = contexto(aluno, catalogo)
  const situacao = (c) => situacaoBase(c, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento)

  const codigos = [...new Set(area.etapas.flatMap((e) => e.disciplinas))]
  const ch = (c) => ctx.componentes[c]?.ch || 0
  const chTotal = codigos.reduce((soma, c) => soma + ch(c), 0)
  const chCumprida = codigos.filter((c) => situacao(c) === 'aprovada').reduce((s, c) => s + ch(c), 0)

  const indiceAtual = indiceEtapaAtual(area, aluno, ctx)
  const etapasConcluidas = area.etapas.filter((e) => e.disciplinas.every((c) => situacao(c) === 'aprovada')).length

  const proximoPasso = calcularProximoPasso(area, aluno, ctx)

  return {
    etapasConcluidas,
    totalEtapas: area.etapas.length,
    chCumprida,
    chTotal,
    percentual: chTotal ? Math.round((chCumprida / chTotal) * 100) : 0,
    etapaAtual: indiceAtual >= 0 ? area.etapas[indiceAtual].id : null,
    proximoPasso,
  }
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

/**
 * Etapas da área com a situação de cada disciplina para o aluno (contexto e próximo passo
 * calculados uma vez só): [{ ...etapa, numero, estado, disciplinas: [{ codigo, componente,
 * situacao, equivalencia, nivel }], cursadas }].
 */
export function etapasComSituacao(area, aluno, catalogo) {
  const ctx = contexto(aluno, catalogo)
  const proximo = new Set(calcularProximoPasso(area, aluno, ctx))
  const indiceAtual = indiceEtapaAtual(area, aluno, ctx)
  const niveis = Object.fromEntries((catalogo?.matrizes?.geral?.componentes ?? []).map((c) => [c.codigo, c]))
  const situacao = (codigo) => {
    const base = situacaoBase(codigo, aluno, ctx.componentes, ctx.aprovadas, ctx.andamento)
    if (base === 'aprovada' || base === 'andamento') return base
    return proximo.has(codigo) ? 'recomendada' : base
  }
  return area.etapas.map((etapa, indice) => {
    const disciplinas = etapa.disciplinas.map((codigo) => ({
      codigo,
      componente: ctx.componentes[codigo] ?? { codigo, nome: codigo, ch: 0 },
      situacao: situacao(codigo),
      equivalencia: equivalenciaUsada(codigo, ctx.aprovadas, ctx.componentes),
      nivel: niveis[codigo]?.nivel,
    }))
    const concluida = disciplinas.every((d) => d.situacao === 'aprovada')
    return {
      ...etapa,
      numero: indice + 1,
      estado: concluida ? 'concluida' : indice === indiceAtual ? 'atual' : 'futura',
      disciplinas,
      cursadas: disciplinas.filter((d) => d.situacao === 'aprovada').length,
    }
  })
}
