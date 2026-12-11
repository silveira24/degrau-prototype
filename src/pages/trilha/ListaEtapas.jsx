import { CourseCard } from '@/components/common'
import { infoEtapa } from '@/lib/status'
import { cn } from '@/lib/utils'
import { EstadoEtapa, MetaEtapa, RecursoSugerido } from './comum'
import { moverFocoComSetas } from './teclado'

/** Alternativa acessível ao grafo: lista vertical de etapas, navegável por Tab e pelas setas. */
export function ListaEtapas({ areaId, etapas, etapaDestacada, aoAbrir }) {
  return (
    <ol className="flex flex-col gap-4" onKeyDown={moverFocoComSetas} data-vista-lista>
      {etapas.map((etapa) => {
        const destacada = etapa.id === etapaDestacada
        return (
          <li key={etapa.id}>
            <section
              id={`etapa-${etapa.id}`}
              tabIndex={-1}
              aria-labelledby={`etapa-${etapa.id}-titulo`}
              data-etapa={etapa.id}
              data-estado={etapa.estado}
              data-destacada={destacada}
              className={cn(
                'flex scroll-mt-6 flex-col gap-3 rounded-lg border bg-surface p-4 outline-none sm:p-5',
                infoEtapa(etapa.estado).borda,
                destacada && 'bg-imd-blue-50 shadow-md ring-2 ring-imd-blue-mid ring-offset-2',
              )}
            >
              <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 id={`etapa-${etapa.id}-titulo`} className="text-h3">
                  {etapa.numero} · {etapa.titulo}
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <EstadoEtapa estado={etapa.estado} />
                  <MetaEtapa etapa={etapa} />
                </div>
              </header>
              <ul className="grid gap-2 lg:grid-cols-2">
                {etapa.disciplinas.map((d) => (
                  <li key={d.codigo}>
                    <CourseCard
                      componente={d.componente}
                      situacao={d.situacao}
                      equivalencia={d.equivalencia}
                      nivel={d.nivel}
                      areaId={areaId}
                      onClick={() => aoAbrir(d.codigo)}
                      className="h-full"
                    />
                  </li>
                ))}
              </ul>
              <RecursoSugerido recurso={etapa.recursoSugerido} className="min-h-11 w-fit items-center md:min-h-10" />
            </section>
          </li>
        )
      })}
    </ol>
  )
}

export default ListaEtapas
