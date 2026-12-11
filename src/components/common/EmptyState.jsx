import { Inbox } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Estado vazio (DESIGN.md §5): ícone de 40px em `line`, frase curta e uma ação. */
export function EmptyState({ Icone = Inbox, titulo, descricao, acao, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-surface px-6 py-10 text-center',
        className,
      )}
    >
      <Icone aria-hidden="true" className="size-10 text-line" strokeWidth={1.75} />
      <div className="flex max-w-md flex-col gap-1">
        <p className="text-h3">{titulo}</p>
        {descricao && <p className="text-muted-foreground">{descricao}</p>}
      </div>
      {acao && <div className="mt-1">{acao}</div>}
    </div>
  )
}

export default EmptyState
