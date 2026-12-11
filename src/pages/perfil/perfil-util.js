// Funções do Perfil (E9): busca no catálogo, disciplinas das trilhas e aviso de pré-requisito.
import { codigosFaltantes, descreverFaltantes } from '@/lib/requisitos'
import { ORDEM_AREAS } from '@/data/areas'

/** Situação do histórico ('aprovado') → chave de exibição do StatusBadge ('aprovada'). */
export const SITUACAO_EXIBICAO = { aprovado: 'aprovada', reprovado: 'reprovada', andamento: 'andamento' }

/** Opções do Select de situação por linha (DESIGN.md §5, formulários). */
export const OPCOES_SITUACAO = [
  { valor: 'aprovado', rotulo: 'Aprovada' },
  { valor: 'andamento', rotulo: 'Em andamento' },
  { valor: 'reprovado', rotulo: 'Reprovada' },
]

/** "Introdução às Técnicas" → "introducao as tecnicas" (busca sem acento e sem caixa). */
export function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
}

/**
 * Onde cada código aparece nas trilhas: Map<codigo, [{ areaId, etapa (1..5), titulo }]>.
 * A área do aluno vem primeiro.
 */
export function indiceTrilhas(areas, areaDoAluno) {
  const ordem = areaDoAluno ? [areaDoAluno, ...ORDEM_AREAS.filter((a) => a !== areaDoAluno)] : ORDEM_AREAS
  const indice = new Map()
  for (const areaId of ordem) {
    const area = areas[areaId]
    if (!area) continue
    area.etapas.forEach((etapa, i) => {
      for (const codigo of etapa.disciplinas) {
        if (!indice.has(codigo)) indice.set(codigo, [])
        indice.get(codigo).push({ areaId, etapa: i + 1, titulo: etapa.titulo })
      }
    })
  }
  return indice
}

/**
 * Busca por código ou nome. Sem termo, sugere as disciplinas das trilhas ainda não aprovadas
 * (só a trilha do aluno, se ele tiver área). Disciplinas da trilha do aluno vêm primeiro.
 */
/** Texto pesquisável de cada componente ("imd0029 estrutura de dados basicas i"), calculado uma vez. */
export function indiceBusca(componentes) {
  return Object.keys(componentes).map((c) => [c, normalizar(`${c} ${componentes[c].nome}`)])
}

export function buscarComponentes({ termo, componentes, indice, trilhas, areaDoAluno, aprovadas, limite = 8 }) {
  const q = normalizar(termo)
  const naTrilhaDoAluno = (c) => Boolean(areaDoAluno && trilhas.get(c)?.some((t) => t.areaId === areaDoAluno))
  const etapaDe = (c) => trilhas.get(c)?.[0]?.etapa ?? 99

  let candidatos
  if (!q) {
    candidatos = [...trilhas.keys()].filter(
      (c) => componentes[c] && !aprovadas.has(c) && (!areaDoAluno || naTrilhaDoAluno(c)),
    )
  } else {
    candidatos = indice.filter(([, texto]) => texto.includes(q)).map(([c]) => c)
  }

  const peso = (c) => {
    let p = 0
    if (q && c.toLowerCase().startsWith(q)) p -= 1000
    if (naTrilhaDoAluno(c)) p -= 300
    else if (trilhas.has(c)) p -= 200
    return p + etapaDe(c)
  }
  const ordenados = candidatos.sort((a, b) => peso(a) - peso(b) || a.localeCompare(b))
  return { total: ordenados.length, itens: ordenados.slice(0, limite) }
}

/**
 * Texto do aviso se os pré-requisitos de `codigo` não estão cumpridos pelas `aprovadas` (Set, de aprovadasDoAluno)
 * ("Falta cursar IMD0029 ou equivalente"); '' se estão.
 */
export function avisoPreRequisito(codigo, aprovadas, componentes) {
  const expr = componentes[codigo]?.preRequisitos
  if (!expr) return ''
  return descreverFaltantes(codigosFaltantes(expr, aprovadas, componentes))
}

/** Entrada aprovada do código em um período diferente de `periodo` (ou null). */
export function aprovacaoEmOutroPeriodo(historico, codigo, periodo) {
  return historico.find((h) => h.codigo === codigo && h.situacao === 'aprovado' && h.periodo !== periodo) ?? null
}
