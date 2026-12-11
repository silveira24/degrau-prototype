// Início (E8): progresso da trilha e cartão "Próximo passo", com os mesmos números de /trilha.
import { Link } from 'react-router-dom'
import { ArrowRight, CircleDot, Footprints, MapPin, PartyPopper, Route as IconeRota } from 'lucide-react'
import { ProgressBar, StatCard, StatusBadge } from '@/components/common'
import { Button } from '@/components/ui/button'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { infoEtapa } from '@/lib/status'
import { cn } from '@/lib/utils'
import { linkTrilha } from './dadosInicio'

const ROTULO_ESTADO = { concluida: 'concluída', atual: 'etapa atual', futura: 'a fazer' }
const COR_DEGRAU = { concluida: 'bg-status-aprovada-border', atual: 'bg-imd-blue', futura: 'bg-subtle' }

/** As 5 etapas como degraus de altura crescente: concluídas em verde, a atual em azul. */
function Degraus({ etapas }) {
  return (
    <ol aria-label="Etapas da trilha" className="mt-3 grid grid-cols-5 items-end gap-1.5">
      {etapas.map((etapa, i) => {
        const info = infoEtapa(etapa.estado)
        return (
          <li key={etapa.id} data-degrau={etapa.id} data-estado={etapa.estado} className="flex flex-col gap-1">
            <span
              aria-hidden="true"
              className={cn('w-full rounded-sm', COR_DEGRAU[etapa.estado])}
              style={{ height: `${8 + i * 6}px` }}
            />
            <span className={cn('inline-flex items-center gap-0.5 text-small font-medium tabular-nums', info.texto)}>
              <info.Icone aria-hidden="true" className="size-3.5 shrink-0" />
              <span aria-hidden="true">{etapa.numero}</span>
              <span className="sr-only">
                Etapa {etapa.numero} · {etapa.titulo}: {ROTULO_ESTADO[etapa.estado]}
              </span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Indicador do progresso: percentual da carga horária, etapas concluídas e degraus. */
export function CartaoProgresso({ progresso, etapas }) {
  return (
    <StatCard
      rotulo="Progresso da trilha"
      valor={`${progresso.percentual}%`}
      contexto={`${progresso.etapasConcluidas} de ${progresso.totalEtapas} etapas concluídas · ${formatarCH(progresso.chCumprida)} de ${formatarCH(progresso.chTotal)}`}
      Icone={IconeRota}
      className="h-full min-w-0"
    >
      <ProgressBar valor={progresso.percentual} rotulo="Carga horária cumprida" mostrarValor={false} />
      <Degraus etapas={etapas} />
    </StatCard>
  )
}

/**
 * Cartão "Próximo passo": etapa atual, disciplinas recomendadas (com link para cada uma na trilha)
 * e as disciplinas da trilha em andamento.
 */
export function CartaoProximoPasso({ etapaAtual, proximoPasso, emAndamento = [], className }) {
  return (
    <section
      aria-labelledby="proximo-passo-titulo"
      data-proximo-passo-inicio
      className={cn('flex min-w-0 flex-col gap-4 rounded-lg border border-border bg-surface p-5', className)}
    >
      <h3 id="proximo-passo-titulo" className="flex items-center gap-1.5 text-small font-medium text-muted-foreground">
        <Footprints aria-hidden="true" className="size-4" />
        Próximo passo
      </h3>

      {!etapaAtual ? (
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-2 text-h2 text-status-aprovada" data-etapa-atual="">
            <PartyPopper aria-hidden="true" className="size-5" />
            Trilha concluída
          </p>
          <p className="text-muted-foreground">
            Você cursou todas as disciplinas da trilha. Agora é focar nas vagas da sua área.
          </p>
          <Button asChild className="w-fit">
            <Link to="/vagas">
              <MapPin aria-hidden="true" />
              Ver vagas no mapa
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1" data-etapa-atual={etapaAtual.id}>
            <p className="flex items-center gap-2 text-h2 text-imd-blue">
              <CircleDot aria-hidden="true" className="size-5 shrink-0" />
              <span>
                <span className="sr-only">Etapa atual: </span>
                Etapa {etapaAtual.numero} · {etapaAtual.titulo}
              </span>
            </p>
            <p className="text-small text-muted-foreground tabular-nums">
              {etapaAtual.cursadas} de {etapaAtual.disciplinas.length} disciplinas cursadas
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-2">
              <h4 className="text-small text-muted-foreground">Para o próximo semestre</h4>
              {proximoPasso.length === 0 ? (
                <p className="text-small text-muted-foreground">Conclua as disciplinas em andamento para liberar as próximas.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {proximoPasso.map(({ codigo, componente, etapa }) => (
                    <li key={codigo}>
                      <Link
                        to={linkTrilha(etapa?.id, codigo)}
                        data-proximo={codigo}
                        className={cn(
                          'foco flex min-h-11 w-full flex-col gap-0.5 rounded-md border border-dashed px-3 py-2',
                          'border-status-recomendada-border bg-status-recomendada-bg text-status-recomendada hover:border-solid',
                        )}
                      >
                        <span className="flex items-center gap-2">
                          <Footprints aria-hidden="true" className="size-4 shrink-0" />
                          <span className="sr-only">Recomendada: </span>
                          <code className="font-mono text-small font-medium">{codigo}</code>
                          <span className="ml-auto text-small font-medium tabular-nums">
                            {formatarCH(componente.ch)}
                            {etapa && etapa.id !== etapaAtual.id && <span> · etapa {etapa.numero}</span>}
                          </span>
                        </span>
                        <span className="font-semibold">{tituloCaixa(componente.nome)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <h4 className="text-small text-muted-foreground">Cursando agora</h4>
              {emAndamento.length === 0 ? (
                <p className="text-small text-muted-foreground">Nenhuma disciplina da trilha em andamento.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {emAndamento.map(({ codigo, componente, etapa }) => (
                    <li key={codigo}>
                      <Link
                        to={linkTrilha(etapa.id, codigo)}
                        data-andamento={codigo}
                        className="foco flex min-h-11 flex-col gap-0.5 rounded-md border border-border px-3 py-2 transition-colors hover:border-imd-blue-dark"
                      >
                        <span className="flex items-center gap-2">
                          <code className="font-mono text-small font-medium text-muted-foreground">{codigo}</code>
                          <span className="sr-only">etapa {etapa.numero}</span>
                          <StatusBadge situacao="andamento" className="ml-auto" />
                        </span>
                        <span>{tituloCaixa(componente.nome)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <Link
            to={linkTrilha(etapaAtual.id)}
            className="foco mt-auto inline-flex min-h-11 w-fit md:min-h-10 items-center gap-1.5 rounded-sm font-medium text-imd-blue-dark underline-offset-4 hover:underline"
          >
            Ver etapa {etapaAtual.numero} na trilha
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </>
      )}
    </section>
  )
}
