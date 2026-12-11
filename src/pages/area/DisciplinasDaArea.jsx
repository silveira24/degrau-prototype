import { forwardRef } from 'react'
import { BookOpen } from 'lucide-react'
import { AreaChip, CourseCard } from '@/components/common'
import { Button } from '@/components/ui/button'
import { infoEtapa } from '@/lib/status'
import { cn } from '@/lib/utils'

/** Lista das disciplinas da área por etapa, com a situação de cada uma para o aluno (UC 03). */
export const DisciplinasDaArea = forwardRef(function DisciplinasDaArea(
  { id, area, etapas, atual, onSelecionar },
  ref,
) {
  const tituloId = `${id}-titulo`
  return (
    <section
      ref={ref}
      id={id}
      // recebe o foco por código ao abrir (não é parada de Tab): sem anel, a rolagem já mostra o painel
      tabIndex={-1}
      aria-labelledby={tituloId}
      data-disciplinas-area={area.id}
      className="flex flex-col gap-6 rounded-lg outline-none border border-border bg-surface p-4 sm:p-6"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <AreaChip areaId={area.id} />
          <h2 id={tituloId} className="text-h2">
            Disciplinas de {area.nome}
          </h2>
          <p className="text-small text-muted-foreground">
            A trilha tem {etapas.length} etapas em ordem; cada uma só depende das anteriores.
          </p>
        </div>
        {!atual && <Button onClick={onSelecionar}>Selecionar {area.nome}</Button>}
      </header>

      <ol className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {etapas.map((etapa) => {
          const estado = infoEtapa(etapa.estado)
          return (
            <li key={etapa.id} data-etapa={etapa.id} className="flex min-w-0 flex-col gap-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-h3">
                  {etapa.numero} · {etapa.titulo}
                </h3>
                <span className={cn('text-small tabular-nums', estado.texto)}>
                  {etapa.cursadas} de {etapa.disciplinas.length} cursadas
                </span>
              </div>
              <ul className="flex min-w-0 flex-col gap-2">
                {etapa.disciplinas.map((d) => (
                  <li key={d.codigo}>
                    <CourseCard
                      compacto
                      componente={d.componente}
                      situacao={d.situacao}
                      equivalencia={d.equivalencia}
                      nivel={d.nivel}
                      areaId={area.id}
                    />
                  </li>
                ))}
              </ul>
              {etapa.recursoSugerido && (
                <a
                  href={etapa.recursoSugerido.url}
                  target="_blank"
                  rel="noreferrer"
                  className="foco inline-flex items-start gap-1.5 rounded-sm text-small text-imd-blue-mid underline-offset-4 hover:underline"
                >
                  <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span>
                    {etapa.recursoSugerido.titulo}
                    <span className="sr-only"> (abre em nova aba)</span>
                  </span>
                </a>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
})

export default DisciplinasDaArea
