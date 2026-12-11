// Mapeamento central de situação, etapa, área e compatibilidade → rótulo, ícone e classes (DESIGN.md §2).
// Use sempre estas funções em vez de repetir classes: uma cor, um significado.
import {
  ArrowLeftRight,
  BadgeCheck,
  ChartColumn,
  CircleCheck,
  CircleDashed,
  CircleDot,
  CircleMinus,
  CircleX,
  Clock,
  Code,
  Footprints,
  Lock,
  ShieldCheck,
  Unlock,
} from 'lucide-react'

/** Situações de disciplina na trilha (ARQUITETURA.md). */
export const SITUACOES = {
  aprovada: {
    id: 'aprovada',
    rotulo: 'Aprovada',
    Icone: CircleCheck,
    texto: 'text-status-aprovada',
    fundo: 'bg-status-aprovada-bg',
    borda: 'border-status-aprovada-border',
    hex: { texto: '#1B7A5F', fundo: '#E6F4EF', borda: '#229272' },
  },
  andamento: {
    id: 'andamento',
    rotulo: 'Em andamento',
    Icone: Clock,
    texto: 'text-status-andamento',
    fundo: 'bg-status-andamento-bg',
    borda: 'border-status-andamento-border',
    hex: { texto: '#FFFFFF', fundo: '#034EA2', borda: '#034EA2' },
  },
  liberada: {
    id: 'liberada',
    rotulo: 'Liberada',
    Icone: Unlock,
    texto: 'text-status-liberada',
    fundo: 'bg-status-liberada-bg',
    borda: 'border-status-liberada-border',
    hex: { texto: '#00699A', fundo: '#E5F6FD', borda: '#00A1E4' },
  },
  bloqueada: {
    id: 'bloqueada',
    rotulo: 'Bloqueada',
    Icone: Lock,
    texto: 'text-status-bloqueada',
    fundo: 'bg-status-bloqueada-bg',
    borda: 'border-status-bloqueada-border',
    hex: { texto: '#5A5B5D', fundo: '#EFEFEF', borda: '#95989A' },
  },
  reprovada: {
    id: 'reprovada',
    rotulo: 'Reprovada',
    Icone: CircleX,
    texto: 'text-status-reprovada',
    fundo: 'bg-status-reprovada-bg',
    borda: 'border-status-reprovada-border',
    hex: { texto: '#A8231F', fundo: '#FBE9E8', borda: '#CF2E29' },
  },
  recomendada: {
    id: 'recomendada',
    rotulo: 'Recomendada',
    Icone: Footprints,
    texto: 'text-status-recomendada',
    fundo: 'bg-status-recomendada-bg',
    borda: 'border-status-recomendada-border border-dashed',
    hex: { texto: '#7A5600', fundo: '#FFF5D6', borda: '#7A5600' },
  },
}

/** Variação "cumprida por equivalência": cor de Aprovada, ícone ArrowLeftRight. */
export const EQUIVALENCIA = {
  ...SITUACOES.aprovada,
  id: 'equivalencia',
  rotulo: 'Por equivalência',
  Icone: ArrowLeftRight,
}

export function infoSituacao(situacao) {
  return SITUACOES[situacao] ?? SITUACOES.bloqueada
}

/** Classes prontas para um selo/cartão na cor da situação. */
export function classesSituacao(situacao) {
  const s = infoSituacao(situacao)
  return `${s.texto} ${s.fundo} ${s.borda}`
}

/** Estado da etapa na trilha. */
export const ETAPAS = {
  concluida: { id: 'concluida', rotulo: 'Concluída', Icone: CircleCheck, texto: 'text-status-aprovada', borda: 'border-status-aprovada-border' },
  atual: { id: 'atual', rotulo: 'Etapa atual', Icone: CircleDot, texto: 'text-imd-blue', borda: 'border-imd-blue border-2' },
  futura: { id: 'futura', rotulo: 'Próximas etapas', Icone: CircleDashed, texto: 'text-muted-foreground', borda: 'border-border' },
}

export function infoEtapa(estado) {
  return ETAPAS[estado] ?? ETAPAS.futura
}

/** Áreas de atuação (chip com ícone e marcador lateral de 3px). */
export const AREAS = {
  web: {
    id: 'web',
    nome: 'Desenvolvimento Web',
    nomeCurto: 'Web',
    Icone: Code,
    texto: 'text-area-web',
    fundo: 'bg-area-web-bg',
    marcador: 'border-l-area-web',
    hex: { texto: '#2E3192', fundo: '#EBEBF7', marcador: '#2E3192' },
  },
  dados: {
    id: 'dados',
    nome: 'Dados',
    nomeCurto: 'Dados',
    Icone: ChartColumn,
    texto: 'text-area-dados',
    fundo: 'bg-area-dados-bg',
    marcador: 'border-l-area-dados-marker',
    hex: { texto: '#6B6516', fundo: '#F5F4DC', marcador: '#AFA625' },
  },
  seguranca: {
    id: 'seguranca',
    nome: 'Segurança da Informação',
    nomeCurto: 'Segurança',
    Icone: ShieldCheck,
    texto: 'text-area-seguranca',
    fundo: 'bg-area-seguranca-bg',
    marcador: 'border-l-area-seguranca',
    hex: { texto: '#7F406D', fundo: '#F6EAF2', marcador: '#7F406D' },
  },
}

export function infoArea(areaId) {
  return AREAS[areaId] ?? null
}

/** Compatibilidade com a vaga. `hex` é usado pelos pins do Leaflet. */
export const COMPATIBILIDADES = {
  alta: {
    id: 'alta',
    rotulo: 'Alta',
    Icone: BadgeCheck,
    texto: 'text-compat-alta',
    fundo: 'bg-compat-alta-bg',
    borda: 'border-compat-alta-border',
    hex: { texto: '#1B7A5F', fundo: '#E6F4EF', borda: '#229272' },
  },
  parcial: {
    id: 'parcial',
    rotulo: 'Parcial',
    Icone: CircleDashed,
    texto: 'text-compat-parcial',
    fundo: 'bg-compat-parcial-bg',
    borda: 'border-compat-parcial-border',
    hex: { texto: '#9A4A16', fundo: '#FBEEE5', borda: '#C26222' },
  },
  baixa: {
    id: 'baixa',
    rotulo: 'Baixa',
    Icone: CircleMinus,
    texto: 'text-compat-baixa',
    fundo: 'bg-compat-baixa-bg',
    borda: 'border-compat-baixa-border',
    hex: { texto: '#5A5B5D', fundo: '#EFEFEF', borda: '#95989A' },
  },
}

/** Hex da borda/pin de cada compatibilidade, para o Leaflet. */
export const COR_COMPATIBILIDADE = {
  alta: COMPATIBILIDADES.alta.hex.borda,
  parcial: COMPATIBILIDADES.parcial.hex.borda,
  baixa: COMPATIBILIDADES.baixa.hex.borda,
}

export function infoCompatibilidade(nivel) {
  return COMPATIBILIDADES[nivel] ?? COMPATIBILIDADES.baixa
}

/** Percentual (0–100) → 'alta' (≥ 80) | 'parcial' (50–79) | 'baixa' (< 50). */
export function nivelCompatibilidade(percentual) {
  const p = Number(percentual)
  if (!Number.isFinite(p)) return 'baixa'
  if (p >= 80) return 'alta'
  if (p >= 50) return 'parcial'
  return 'baixa'
}

/** Requisito de vaga: atendido (cor Aprovada) ou falta (warning, nunca vermelho). */
export const REQUISITOS = {
  atendido: { id: 'atendido', rotulo: 'Atendido', Icone: CircleCheck, texto: 'text-status-aprovada', fundo: 'bg-status-aprovada-bg' },
  falta: { id: 'falta', rotulo: 'Falta', Icone: CircleDashed, texto: 'text-warning', fundo: 'bg-warning-bg' },
}

export function infoRequisito(atendido) {
  return atendido ? REQUISITOS.atendido : REQUISITOS.falta
}
