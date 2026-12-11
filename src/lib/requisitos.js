// Avaliação de expressões E/OU de pré-requisitos, co-requisitos e equivalências.
// Uma expressão é null, um código ('IMD0029') ou { op: 'E' | 'OU', args: [...] }.
// Um código conta como cumprido se o aluno foi aprovado nele ou em um equivalente,
// nos dois sentidos (se A lista B em equivalencias, B cumpre A e A cumpre B).

// Índice reverso: para cada código B, os componentes A cuja expressão de
// equivalências tem B como alternativa direta (fora de grupos E). Só inclui B do catálogo.
const indicesReversos = new WeakMap()

function alternativasDiretas(expr, saida = []) {
  if (!expr) return saida
  if (typeof expr === 'string') {
    saida.push(expr)
  } else if (expr.op === 'OU') {
    for (const arg of expr.args) alternativasDiretas(arg, saida)
  }
  // Grupos E não valem isoladamente para cada membro.
  return saida
}

function indiceReverso(componentes) {
  let indice = indicesReversos.get(componentes)
  if (!indice) {
    indice = new Map()
    for (const comp of Object.values(componentes)) {
      for (const alvo of alternativasDiretas(comp.equivalencias)) {
        // Códigos antigos fora do catálogo não são cumpridos pelo sentido inverso:
        // senão IMD1004 "cumpriria" IMD0019, alternativa antiga em vários pré-requisitos.
        if (!componentes[alvo]) continue
        if (!indice.has(alvo)) indice.set(alvo, [])
        indice.get(alvo).push(comp.codigo)
      }
    }
    indicesReversos.set(componentes, indice)
  }
  return indice
}

// Avalia a expressão só com aprovações literais (sem seguir equivalências).
function avaliarLiteral(expr, aprovadasSet) {
  if (!expr) return true
  if (typeof expr === 'string') return aprovadasSet.has(expr)
  if (expr.op === 'E') return expr.args.every((a) => avaliarLiteral(a, aprovadasSet))
  return expr.args.some((a) => avaliarLiteral(a, aprovadasSet))
}

export function cumpreCodigo(codigo, aprovadasSet, componentes = {}) {
  if (aprovadasSet.has(codigo)) return true
  // Sentido direto: a disciplina lista equivalências que o aluno cursou.
  const equivalencias = componentes[codigo]?.equivalencias
  if (equivalencias && avaliarLiteral(equivalencias, aprovadasSet)) return true
  // Sentido inverso: o aluno cursou uma disciplina que lista esta como equivalente.
  const reversos = indiceReverso(componentes).get(codigo) || []
  return reversos.some((outro) => aprovadasSet.has(outro))
}

export function avaliarExpressao(expr, aprovadasSet, componentes = {}) {
  if (!expr) return true
  if (typeof expr === 'string') return cumpreCodigo(expr, aprovadasSet, componentes)
  if (expr.op === 'E') return expr.args.every((a) => avaliarExpressao(a, aprovadasSet, componentes))
  return expr.args.some((a) => avaliarExpressao(a, aprovadasSet, componentes))
}

/** Todos os códigos citados numa expressão E/OU, sem repetição. */
export function folhas(expr) {
  if (!expr) return []
  if (typeof expr === 'string') return [expr]
  return [...new Set(expr.args.flatMap(folhas))]
}

const LIMITE_ALTERNATIVAS = 64

function minimizar(grupos) {
  const unicos = []
  const vistos = new Set()
  for (const g of grupos) {
    const ordenado = [...new Set(g)].sort()
    const chave = ordenado.join('|')
    if (!vistos.has(chave)) {
      vistos.add(chave)
      unicos.push(ordenado)
    }
  }
  // Remove grupos que contêm outro grupo inteiro (não são mínimos).
  const minimos = unicos.filter(
    (g) => !unicos.some((h) => h !== g && h.length < g.length && h.every((c) => g.includes(c))),
  )
  return minimos.slice(0, LIMITE_ALTERNATIVAS)
}

// Forma normal disjuntiva do que falta: cada grupo é um conjunto de códigos
// que, cursados juntos, cumprem a expressão. [[]] = nada falta.
function faltantesDNF(expr, aprovadasSet, componentes) {
  if (!expr) return [[]]
  if (typeof expr === 'string') {
    return cumpreCodigo(expr, aprovadasSet, componentes) ? [[]] : [[expr]]
  }
  const filhos = expr.args.map((a) => faltantesDNF(a, aprovadasSet, componentes))
  if (expr.op === 'OU') {
    const todos = filhos.flat()
    if (todos.some((g) => g.length === 0)) return [[]]
    return minimizar(todos)
  }
  // E: produto cartesiano dos grupos de cada argumento.
  let resultado = [[]]
  for (const grupos of filhos) {
    const proximo = []
    for (const parcial of resultado) {
      for (const g of grupos) proximo.push([...parcial, ...g])
    }
    resultado = minimizar(proximo)
  }
  return resultado
}

export function codigosFaltantes(expr, aprovadasSet, componentes = {}) {
  const grupos = faltantesDNF(expr, aprovadasSet, componentes)
  if (grupos.some((g) => g.length === 0)) return []
  // Códigos antigos (fora do catálogo) são ignorados, desde que reste uma alternativa.
  const noCatalogo = grupos.filter((g) => g.every((c) => componentes[c]))
  const escolhidos = noCatalogo.length > 0 ? noCatalogo : grupos
  return [...escolhidos].sort((a, b) => a.length - b.length)
}

export function descreverFaltantes(grupos) {
  if (!grupos || grupos.length === 0) return ''
  if (grupos.length === 1) {
    const [grupo] = grupos
    if (grupo.length === 1) return `Falta cursar ${grupo[0]} ou equivalente`
    return `Falta cursar ${juntar(grupo, 'e')}`
  }
  return `Falta cursar ${grupos.map((g) => g.join(' e ')).join(' ou ')}`
}

function juntar(lista, conectivo) {
  if (lista.length <= 1) return lista.join('')
  return `${lista.slice(0, -1).join(', ')} ${conectivo} ${lista[lista.length - 1]}`
}
