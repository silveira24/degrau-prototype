import { CircleDot, Footprints, PartyPopper } from 'lucide-react'
import { ProgressBar } from '@/components/common'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Resumo no topo da trilha: progresso, etapa atual e próximo passo. */
export function ResumoProgresso({ progresso, etapas, componentes, aoAbrir, aoVerEtapa }) {
  const etapaAtual = etapas.find((e) => e.id === progresso.etapaAtual)
  const concluida = !etapaAtual

  return (
    <section
      aria-labelledby="resumo-trilha-titulo"
      data-resumo-trilha
      className="grid gap-6 rounded-lg border border-border bg-surface p-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]"
    >
      <h2 id="resumo-trilha-titulo" className="sr-only">
        Resumo do seu progresso
      </h2>

      <div className="flex flex-col gap-1">
        <h3 className="text-small font-medium text-muted-foreground">Progresso da trilha</h3>
        <p className="text-display tabular-nums">{progresso.percentual}%</p>
        <ProgressBar valor={progresso.percentual} rotulo="Carga horária cursada" mostrarValor={false} />
        <p className="text-small text-muted-foreground tabular-nums">
          {formatarCH(progresso.chCumprida)} de {formatarCH(progresso.chTotal)} ·{' '}
          {progresso.etapasConcluidas} de {progresso.totalEtapas} etapas concluídas
        </p>
      </div>

      <div className="flex flex-col gap-2" data-etapa-atual={progresso.etapaAtual ?? ''}>
        <h3 className="text-small font-medium text-muted-foreground">Etapa atual</h3>
        {concluida ? (
          <p className="flex items-center gap-2 text-h3 text-status-aprovada">
            <PartyPopper aria-hidden="true" className="size-5" />
            Trilha concluída
          </p>
        ) : (
          <>
            <p className="flex items-center gap-2 text-h3 text-imd-blue">
              <CircleDot aria-hidden="true" className="size-5 shrink-0" />
              {etapaAtual.numero} · {etapaAtual.titulo}
            </p>
            <p className="text-small text-muted-foreground tabular-nums">
              {etapaAtual.cursadas} de {etapaAtual.disciplinas.length} disciplinas cursadas
            </p>
            <button
              type="button"
              onClick={() => aoVerEtapa(etapaAtual.id)}
              className="foco inline-flex min-h-11 w-fit items-center rounded-sm text-small font-medium text-imd-blue-mid md:min-h-10 underline-offset-4 hover:underline"
            >
              Ver etapa {etapaAtual.numero} na trilha
            </button>
          </>
        )}
      </div>

      <div className="flex flex-col gap-2" data-proximo-passo>
        <h3 className="text-small font-medium text-muted-foreground">Próximo passo</h3>
        {progresso.proximoPasso.length === 0 ? (
          <p className="text-small text-muted-foreground">
            {concluida
              ? 'Você cursou todas as disciplinas da trilha. Veja as vagas da sua área.'
              : 'Conclua as disciplinas em andamento para liberar as próximas.'}
          </p>
        ) : (
          <ul className="flex flex-col gap-2">
            {progresso.proximoPasso.map((codigo) => (
              <li key={codigo}>
                <button
                  type="button"
                  onClick={() => aoAbrir(codigo)}
                  data-proximo={codigo}
                  className={cn(
                    'foco flex min-h-11 w-full items-center md:min-h-10 gap-2 rounded-md border border-dashed px-3 py-2 text-left',
                    'border-status-recomendada-border bg-status-recomendada-bg text-status-recomendada hover:border-solid',
                  )}
                >
                  <Footprints aria-hidden="true" className="size-4 shrink-0" />
                  <code className="font-mono text-small font-medium">{codigo}</code>
                  <span className="min-w-0 flex-1 truncate font-semibold">{tituloCaixa(componentes[codigo]?.nome)}</span>
                  <span className="text-small font-medium tabular-nums">{formatarCH(componentes[codigo]?.ch)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default ResumoProgresso
