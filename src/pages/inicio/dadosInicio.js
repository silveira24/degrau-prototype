// Dados do Início (E8), derivados da store com as mesmas funções da trilha (E5) e do mapa (E6),
// para que os números batam com essas telas. Lógica pura, testada em dadosInicio.test.js.
import { avaliarVaga } from '@/lib/compatibilidade'
import { distanciaKm } from '@/lib/geo'
import { etapasComSituacao, progressoTrilha } from '@/lib/trilha'
import { posicaoDoBairro } from '@/data/locais'
import { filtrarVagas, filtrosPadrao } from '@/lib/vagas'

/** Quantas vagas o Início mostra em "perto de você". */
export const LIMITE_VAGAS_PERTO = 3

/** Link para a trilha com a etapa (e a disciplina, se houver) em destaque. */
export function linkTrilha(etapaId, codigo) {
  const p = new URLSearchParams()
  if (etapaId) p.set('etapa', etapaId)
  if (codigo) p.set('disciplina', codigo)
  const qs = p.toString()
  return qs ? `/trilha?${qs}` : '/trilha'
}

/**
 * Progresso na trilha da área do aluno: o mesmo de /trilha, mais as etapas com estado,
 * a etapa atual e o próximo passo com a etapa de cada disciplina recomendada.
 * Sem área: null.
 */
export function resumoTrilha(aluno, catalogo) {
  const area = aluno?.areaId ? catalogo?.areas?.[aluno.areaId] : null
  if (!area) return null
  const progresso = progressoTrilha(aluno, area.id, catalogo)
  const etapas = etapasComSituacao(area, aluno, catalogo)
  const indiceAtual = etapas.findIndex((e) => e.id === progresso.etapaAtual)
  const etapaAtual = indiceAtual >= 0 ? etapas[indiceAtual] : null
  // o próximo passo fica na etapa atual ou na seguinte (lib/trilha.js): procura a partir da atual
  const etapaDe = (codigo) =>
    etapas.slice(Math.max(indiceAtual, 0)).find((e) => e.disciplinas.some((d) => d.codigo === codigo)) ??
    etapas.find((e) => e.disciplinas.some((d) => d.codigo === codigo))
  const proximoPasso = progresso.proximoPasso.map((codigo) => {
    const etapa = etapaDe(codigo)
    return {
      codigo,
      componente: catalogo.componentes[codigo] ?? { codigo, nome: codigo, ch: 0 },
      etapa: etapa ? { id: etapa.id, numero: etapa.numero, titulo: etapa.titulo } : null,
    }
  })
  // disciplinas da trilha em andamento (cada código uma vez, na primeira etapa em que aparece)
  const vistas = new Set()
  const emAndamento = etapas.flatMap((etapa) =>
    etapa.disciplinas
      .filter((d) => d.situacao === 'andamento' && !vistas.has(d.codigo) && vistas.add(d.codigo))
      .map((d) => ({ codigo: d.codigo, componente: d.componente, etapa: { id: etapa.id, numero: etapa.numero, titulo: etapa.titulo } })),
  )
  return { area, progresso, etapas, etapaAtual, proximoPasso, emAndamento }
}

/**
 * Vagas mais compatíveis perto do aluno: as primeiras da lista do mapa com os filtros padrão
 * (área do aluno, toda a região), na mesma ordem (compatibilidade, depois distância).
 */
export function vagasPerto(aluno, catalogo, limite = LIMITE_VAGAS_PERTO) {
  if (!aluno) return { itens: [], total: 0, altas: 0 }
  const todas = filtrarVagas(catalogo.vagas, {
    origem: posicaoDoBairro(aluno.bairro),
    aluno,
    catalogo,
    filtros: filtrosPadrao(aluno),
  })
  return { itens: todas.slice(0, limite), total: todas.length, altas: todas.filter((i) => i.compat.nivel === 'alta').length }
}

/** Vagas por id (salvas ou com candidatura), com compatibilidade e distância; ids repetidos ou que não existem são ignorados. */
export function vagasPorId(ids, aluno, catalogo) {
  const origem = posicaoDoBairro(aluno?.bairro)
  return [...new Set(ids ?? [])]
    .map((id) => catalogo.vagas.find((v) => v.id === id))
    .filter(Boolean)
    .map((vaga) => ({ vaga, compat: avaliarVaga(vaga, aluno, catalogo), distanciaKm: distanciaKm(origem, vaga) }))
}

/** Candidaturas do aluno com a vaga, da mais recente para a mais antiga; uma por vaga (a mais recente). */
export function candidaturasDoAluno(aluno, catalogo) {
  const maisRecente = new Map()
  for (const c of aluno?.candidaturas ?? []) {
    const atual = maisRecente.get(c.vagaId)
    if (!atual || String(c.data) > String(atual.data)) maisRecente.set(c.vagaId, c)
  }
  return vagasPorId([...maisRecente.keys()], aluno, catalogo)
    .map((item) => ({ ...item, data: maisRecente.get(item.vaga.id).data }))
    .sort((a, b) => String(b.data).localeCompare(String(a.data)))
}
