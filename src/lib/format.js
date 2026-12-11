// Formatação para exibição (DESIGN.md §3). Os dados originais nunca são alterados.

const MINUSCULAS = new Set([
  'a', 'à', 'ao', 'aos', 'as', 'às', 'com', 'da', 'das', 'de', 'do', 'dos',
  'e', 'em', 'na', 'nas', 'no', 'nos', 'o', 'os', 'ou', 'para', 'por', 'sem',
  'and', 'to', 'of',
])

const SIGLAS = {
  ti: 'TI', ia: 'IA', ai: 'AI', so: 'SO', iot: 'IoT', bti: 'BTI', imd: 'IMD',
  ufrn: 'UFRN', sql: 'SQL', api: 'API', tcc: 'TCC', pes: 'PES', ui: 'UI', ux: 'UX',
}

const ROMANOS = /^(?=[ivxlc]+$)c{0,3}(xc|xl|l?x{0,3})(ix|iv|v?i{0,3})$/i

function capitalizar(palavra) {
  return palavra.charAt(0).toLocaleUpperCase('pt-BR') + palavra.slice(1)
}

function formatarPalavra(original, primeira) {
  // separa pontuação nas bordas (aspas, parênteses, dois-pontos)
  const m = original.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}][\p{L}\p{N}'’.-]*?)?([^\p{L}\p{N}]*)$/u)
  if (!m || !m[2]) return original
  const [, antes, miolo, depois] = m
  const baixo = miolo.toLocaleLowerCase('pt-BR')
  let saida
  if (antes && /[“"'(]/.test(antes) && miolo.length === 1) {
    saida = miolo.toLocaleUpperCase('pt-BR') // Tópicos Especiais “A”
  } else if (SIGLAS[baixo]) {
    saida = SIGLAS[baixo]
  } else if (ROMANOS.test(baixo) && baixo.length > 0 && !primeira) {
    saida = baixo.toUpperCase()
  } else if (!primeira && MINUSCULAS.has(baixo)) {
    saida = baixo
  } else if (baixo.length === 1 && /\p{L}/u.test(baixo)) {
    saida = baixo.toLocaleUpperCase('pt-BR') // letras soltas: "Grupo B"
  } else {
    saida = baixo.split('-').map(capitalizar).join('-')
  }
  return antes + saida + depois
}

/** "ESTRUTURA DE DADOS BÁSICAS I" → "Estrutura de Dados Básicas I" */
export function tituloCaixa(nome) {
  if (nome == null) return ''
  const texto = String(nome).trim().replace(/\s+/g, ' ')
  if (!texto) return ''
  return texto
    .split(' ')
    .map((palavra, i) => formatarPalavra(palavra, i === 0))
    .join(' ')
}

const numero = (casas) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })

/** 60 → "60h" */
export function formatarCH(horas) {
  if (horas == null || Number.isNaN(Number(horas))) return '—'
  return `${Math.round(Number(horas))}h`
}

/** 2.437 → "2,4 km" */
export function formatarDistancia(km) {
  if (km == null || Number.isNaN(Number(km))) return '—'
  return `${numero(1).format(Number(km))} km`
}

/** 1200 → "R$ 1.200" (sem centavos); texto pronto ("Bolsa de R$ 1.000") passa como está */
export function formatarMoeda(valor) {
  if (typeof valor === 'string' && valor.trim() && Number.isNaN(Number(valor))) return valor.trim()
  if (valor == null || Number.isNaN(Number(valor))) return 'A combinar'
  return `R$ ${numero(0).format(Math.round(Number(valor)))}`
}

/** 0.534 ou 53.4 → "53%" (aceita fração 0–1 só se `fracao` for true) */
export function formatarPercentual(valor, { fracao = false } = {}) {
  if (valor == null || Number.isNaN(Number(valor))) return '—'
  const v = fracao ? Number(valor) * 100 : Number(valor)
  return `${Math.round(v)}%`
}

/** "2026-12-10T13:00:00.000Z" → "10/12/2026" */
export function formatarData(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'America/Fortaleza' }).format(d)
}

/** "Ana Beatriz Souza Lima" → "AL" */
export function iniciais(nome) {
  const partes = String(nome ?? '').trim().split(/\s+/).filter(Boolean)
  if (partes.length === 0) return '?'
  if (partes.length === 1) return partes[0].charAt(0).toLocaleUpperCase('pt-BR')
  return (partes[0].charAt(0) + partes[partes.length - 1].charAt(0)).toLocaleUpperCase('pt-BR')
}

/** "Ana Beatriz Souza Lima" → "Ana Beatriz" */
export function nomeCurto(nome) {
  return String(nome ?? '').trim().split(/\s+/).slice(0, 2).join(' ')
}

/** 6 → "6º período" */
export function formatarPeriodo(periodo) {
  if (periodo == null) return ''
  return `${periodo}º período`
}

/** (1, 'vaga', 'vagas') → "1 vaga"; (8, ...) → "8 vagas" */
export function plural(n, singular, pluralForma = `${singular}s`) {
  return `${n} ${n === 1 ? singular : pluralForma}`
}

const NIVEIS = { estagio: 'Estágio', junior: 'Júnior' }
const MODALIDADES = { presencial: 'Presencial', hibrido: 'Híbrido', remoto: 'Remoto' }

export function formatarNivel(nivel) {
  return NIVEIS[nivel] ?? nivel ?? ''
}

export function formatarModalidade(modalidade) {
  return MODALIDADES[modalidade] ?? modalidade ?? ''
}
