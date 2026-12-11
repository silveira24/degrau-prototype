import { cn } from '@/lib/utils'

/** Título da página em h1, descrição curta e ações à direita. */
export function PageHeader({ titulo, descricao, acoes, children, className }) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="text-h1">{titulo}</h1>
        {descricao && <p className="max-w-2xl text-muted-foreground">{descricao}</p>}
        {children}
      </div>
      {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
    </header>
  )
}

export default PageHeader
