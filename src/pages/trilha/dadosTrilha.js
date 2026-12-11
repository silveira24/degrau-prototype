// Dados derivados da trilha para a tela do E5: etapas com situação, progresso e detalhe de cada disciplina.
import { codigosFaltantes, cumpreCodigo, descreverFaltantes, folhas } from '@/lib/requisitos'
import {
  aprovadasDoAluno,
  emAndamentoDoAluno,
  equivalenciaUsada,
  etapasComSituacao,
  progressoTrilha,
  situacaoDisciplina,
} from '@/lib/trilha'
import { avaliarVaga } from '@/lib/compatibilidade'
import { distanciaKm } from '@/lib/geo'
import { bairros, posicaoDoBairro } from '@/data/locais'

/** Etapas com a situação de cada disciplina, progresso e a etapa de cada código. */
export function montarTrilha(area, aluno, catalogo) {
  const etapas = etapasComSituacao(area, aluno, catalogo).map((etapa) => ({
    ...etapa,
    ch: etapa.disciplinas.reduce((soma, d) => soma + (d.componente.ch || 0), 0),
  }))
  const progresso = progressoTrilha(aluno, area.id, catalogo)
  const etapaDoCodigo = {}
  for (const etapa of etapas) {
    for (const d of etapa.disciplinas) etapaDoCodigo[d.codigo] ??= etapa.id
  }
  return { etapas, progresso, etapaDoCodigo }
}

/** Situação de um código numa expressão de requisitos: cumprido, por equivalência ou falta. */
export function avaliarCodigo(codigo, aprovadas, componentes, andamento = new Set()) {
  if (aprovadas.has(codigo)) return { cumprido: true, equivalencia: null, emAndamento: false }
  if (cumpreCodigo(codigo, aprovadas, componentes)) {
    return { cumprido: true, equivalencia: equivalenciaUsada(codigo, aprovadas, componentes), emAndamento: false }
  }
  return { cumprido: false, equivalencia: null, emAndamento: andamento.has(codigo) }
}

/** Componentes do catálogo que listam `codigo` nas próprias equivalências (sentido inverso). */
function equivalentesInversos(codigo, componentes) {
  return Object.values(componentes)
    .filter((c) => c.codigo !== codigo && folhas(c.equivalencias).includes(codigo))
    .map((c) => c.codigo)
}

/** Vagas com algum requisito cumprido por esta disciplina (a própria ou uma equivalente). */
function vagasQuePedem(codigo, aluno, catalogo) {
  const componentes = catalogo.componentes
  const origem = posicaoDoBairro(aluno?.bairro)
  const cumpre = new Set([codigo])
  return catalogo.vagas
    .map((vaga) => {
      const requisitos = vaga.requisitos.filter((r) =>
        r.disciplinas.some((d) => d === codigo || cumpreCodigo(d, cumpre, componentes)),
      )
      if (requisitos.length === 0) return null
      return {
        vaga,
        requisitos,
        compat: avaliarVaga(vaga, aluno, catalogo),
        distanciaKm: origem ? distanciaKm(origem, vaga) : null,
        bairroNome: bairros[vaga.bairro]?.nome,
      }
    })
    .filter(Boolean)
    .sort((a, b) => (a.vaga.areaId === aluno?.areaId ? 0 : 1) - (b.vaga.areaId === aluno?.areaId ? 0 : 1))
}

/** Nível sugerido na matriz geral do BTI. */
function nivelNaMatriz(codigo, catalogo) {
  const item = (catalogo.matrizes?.geral?.componentes ?? []).find((c) => c.codigo === codigo)
  if (!item) return { texto: 'Fora da matriz geral do BTI', nivel: null }
  if (item.natureza === 'obrigatoria' && item.nivel) {
    return { texto: `${item.nivel}º nível da matriz geral (obrigatória)`, nivel: item.nivel }
  }
  return { texto: 'Optativa na matriz geral, sem nível sugerido', nivel: null }
}

/** Tudo o que o painel lateral mostra sobre uma disciplina. */
export function detalheDisciplina(codigo, aluno, catalogo, area) {
  const componentes = catalogo.componentes
  const componente = componentes[codigo]
  if (!componente) return null
  const aprovadas = aprovadasDoAluno(aluno)
  const andamento = emAndamentoDoAluno(aluno)
  const situacao = situacaoDisciplina(codigo, aluno, catalogo, area?.id)

  // O que falta: pré-requisitos com o que já foi aprovado; co-requisitos podem ser cursados junto.
  let faltaPre = []
  let faltaCo = []
  if (situacao === 'bloqueada') {
    faltaPre = codigosFaltantes(componente.preRequisitos, aprovadas, componentes)
    if (faltaPre.length === 0) {
      faltaCo = codigosFaltantes(componente.coRequisitos, new Set([...aprovadas, ...andamento]), componentes)
    }
  }
  const textoFalta = faltaPre.length ? descreverFaltantes(faltaPre) : ''
  const textoCo = faltaCo.length
    ? `${descreverFaltantes(faltaCo)} antes ou no mesmo semestre (co-requisito)`
    : ''
  // Recomendada pode depender de disciplinas em andamento (a lib planeja o próximo semestre
  // contando o que está em andamento como concluído): quais são, para avisar no painel.
  let dependeDeAndamento = []
  if (situacao === 'recomendada') {
    const grupos = [
      ...codigosFaltantes(componente.preRequisitos, aprovadas, componentes),
      ...codigosFaltantes(componente.coRequisitos, aprovadas, componentes),
    ]
    // disciplina em andamento que cumpre o código (a própria ou uma equivalente)
    const cursandoPara = (c) => (andamento.has(c) ? c : [...andamento].find((a) => cumpreCodigo(c, new Set([a]), componentes)))
    const grupo = grupos.find((g) => g.every(cursandoPara))
    // co-requisito em andamento não precisa ser concluído antes
    const co = new Set(folhas(componente.coRequisitos))
    dependeDeAndamento = [...new Set((grupo ?? []).filter((c) => !co.has(c)).map(cursandoPara))]
  }
  const codigosQueFaltam = [...new Set([...faltaPre, ...faltaCo].flat())].filter((c) => componentes[c])

  const etapaIndice = area ? area.etapas.findIndex((e) => e.disciplinas.includes(codigo)) : -1

  return {
    codigo,
    componente,
    situacao,
    equivalencia: equivalenciaUsada(codigo, aprovadas, componentes),
    aprovadas,
    andamento,
    componentesCatalogo: componentes,
    etapa: etapaIndice >= 0 ? { ...area.etapas[etapaIndice], numero: etapaIndice + 1 } : null,
    nivel: nivelNaMatriz(codigo, catalogo),
    textoFalta,
    textoCo,
    codigosQueFaltam,
    dependeDeAndamento,
    equivalentesInversos: equivalentesInversos(codigo, componentes),
    vagas: vagasQuePedem(codigo, aluno, catalogo),
  }
}
