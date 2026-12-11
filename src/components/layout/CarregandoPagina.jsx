import { Skeleton } from '@/components/ui/skeleton'

/** Carregamento de uma página sob demanda (DESIGN.md §5): Skeleton no formato do conteúdo, nunca spinner de tela cheia. */
export function CarregandoPagina() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-8" data-carregando>
      <span className="sr-only">Carregando a página…</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-5 w-[32rem] max-w-full" />
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_360px]">
        <Skeleton className="h-80" />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </div>
    </div>
  )
}

export default CarregandoPagina
