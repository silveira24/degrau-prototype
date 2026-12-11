// Peças compartilhadas pelo grafo e pela lista da trilha.
import { BookOpen } from 'lucide-react'
import { EQUIVALENCIA, SITUACOES, infoEtapa } from '@/lib/status'
import { formatarCH } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Rótulo do estado da etapa ('futura' vira "A seguir": uma etapa futura pode ter disciplinas cursadas). */
export function rotuloEtapa(estado) {
  return estado === 'futura' ? 'A seguir' : infoEtapa(estado).rotulo
}

/** Estado da etapa com ícone e texto. */
export function EstadoEtapa({ estado, className }) {
  const info = infoEtapa(estado)
  const { Icone } = info
  return (
    <span className={cn('inline-flex items-center gap-1 text-small font-medium', info.texto, className)}>
      <Icone aria-hidden="true" className="size-4" />
      {rotuloEtapa(estado)}
    </span>
  )
}

/** "180h · 1 de 3 cursadas" */
export function MetaEtapa({ etapa, className }) {
  return (
    <span className={cn('text-small text-muted-foreground tabular-nums', className)}>
      {formatarCH(etapa.ch)} · {etapa.cursadas} de {etapa.disciplinas.length} cursadas
    </span>
  )
}

/** Recurso extra sugerido (link externo). Não tem situação nem conta para o progresso. */
export function RecursoSugerido({ recurso, className }) {
  if (!recurso) return null
  return (
    <a
      href={recurso.url}
      target="_blank"
      rel="noreferrer"
      data-recurso
      className={cn(
        'foco inline-flex items-start gap-1.5 rounded-sm text-small text-imd-blue-mid underline-offset-4 hover:underline',
        className,
      )}
    >
      <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        <span className="font-medium">Sugestão extra:</span> {recurso.titulo}
        <span className="sr-only"> (abre em nova aba)</span>
      </span>
    </a>
  )
}

const ORDEM_LEGENDA = ['aprovada', 'andamento', 'recomendada', 'liberada', 'bloqueada', 'reprovada']

/** Legenda das situações (ícone + texto, nunca só a cor). */
export function LegendaSituacoes({ className }) {
  const itens = [...ORDEM_LEGENDA.map((id) => SITUACOES[id]), EQUIVALENCIA]
  return (
    <ul aria-label="Legenda das situações" className={cn('flex flex-wrap gap-1.5', className)}>
      {itens.map((s) => (
        <li
          key={s.id}
          data-selo="legenda"
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-small font-medium',
            s.texto,
            s.fundo,
            s.borda,
          )}
        >
          <s.Icone aria-hidden="true" className="size-3.5" />
          {s.id === 'recomendada' ? 'Recomendada (próximo passo)' : s.rotulo}
        </li>
      ))}
    </ul>
  )
}
