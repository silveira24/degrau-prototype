import { cn } from '@/lib/utils'

/** Indicador do Início (DESIGN.md §5): rótulo em small muted, número em display, contexto abaixo. */
export function StatCard({ rotulo, valor, contexto, Icone, className, children }) {
  return (
    <section className={cn('flex flex-col gap-1 rounded-lg border border-border bg-surface p-5', className)}>
      <h3 className="flex items-center gap-1.5 text-small font-medium text-muted-foreground">
        {Icone && <Icone aria-hidden="true" className="size-4" />}
        {rotulo}
      </h3>
      <p className="text-display text-foreground tabular-nums">{valor}</p>
      {contexto && <p className="text-small text-muted-foreground tabular-nums">{contexto}</p>}
      {children && <div className="mt-2">{children}</div>}
    </section>
  )
}

export default StatCard
