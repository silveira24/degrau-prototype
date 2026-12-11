// Nós personalizados do React Flow: etapa (grupo), disciplina (botão) e recurso sugerido (link).
import { memo } from 'react'
import { Handle, Position } from '@xyflow/react'
import { EQUIVALENCIA, infoEtapa, infoSituacao } from '@/lib/status'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { cn } from '@/lib/utils'
import { EstadoEtapa, MetaEtapa, RecursoSugerido } from './comum'

const classeConector = '!pointer-events-none !size-1 !min-h-0 !min-w-0 !border-0 !bg-transparent'

function Conectores() {
  return (
    <>
      <Handle type="target" position={Position.Left} isConnectable={false} className={classeConector} />
      <Handle type="source" position={Position.Right} isConnectable={false} className={classeConector} />
    </>
  )
}

export const NoEtapa = memo(function NoEtapa({ data }) {
  const { etapa, destacada } = data
  return (
    <div
      id={`etapa-${etapa.id}`}
      data-etapa={etapa.id}
      data-estado={etapa.estado}
      data-destacada={destacada}
      className={cn(
        'h-full w-full rounded-lg border bg-surface/90',
        infoEtapa(etapa.estado).borda,
        destacada && 'bg-imd-blue-50 shadow-md ring-2 ring-imd-blue-mid ring-offset-2',
      )}
    >
      <Conectores />
      <div className="flex flex-col gap-0.5 px-4 pt-3">
        <h3 className="truncate text-h3" title={`${etapa.numero} · ${etapa.titulo}`}>
          {etapa.numero} · {etapa.titulo}
        </h3>
        <EstadoEtapa estado={etapa.estado} />
        <MetaEtapa etapa={etapa} />
      </div>
    </div>
  )
})

export const NoDisciplina = memo(function NoDisciplina({ data }) {
  const { disciplina: d, etapaId, destaque, aoAbrir } = data
  const info = d.equivalencia ? { ...EQUIVALENCIA, borda: infoSituacao('aprovada').borda } : infoSituacao(d.situacao)
  const rotulo = d.equivalencia ? `Por equivalência (${d.equivalencia})` : info.rotulo
  const nome = tituloCaixa(d.componente.nome)
  const { Icone } = info
  return (
    <>
      <Conectores />
      <button
        type="button"
        data-disciplina={d.codigo}
        data-etapa-id={etapaId}
        data-situacao={d.situacao}
        data-destaque={destaque}
        onClick={() => aoAbrir(d.codigo)}
        title={nome}
        className={cn(
          'nodrag nopan foco pointer-events-auto flex h-full w-full cursor-pointer flex-col justify-between rounded-lg border px-3 py-2 text-left transition-[opacity,box-shadow]',
          info.texto,
          info.fundo,
          info.borda,
          d.situacao === 'recomendada' && 'border-2',
          destaque === 'selecionada' && 'border-2 border-solid border-imd-blue-dark shadow-md',
          destaque === 'relacionada' && 'shadow-md ring-2 ring-imd-blue',
          destaque === 'apagada' && 'opacity-30',
          'hover:shadow-md',
        )}
      >
        <span className="flex items-center justify-between gap-2 text-small font-medium tabular-nums">
          <code className="font-mono">{d.codigo}</code>
          <span>{formatarCH(d.componente.ch)}</span>
        </span>
        <span className="truncate text-[14px] leading-5 font-semibold">{nome}</span>
        <span data-selo="situacao" className="inline-flex items-center gap-1 truncate text-small font-medium">
          <Icone aria-hidden="true" className="size-3.5 shrink-0" />
          {rotulo}
        </span>
      </button>
    </>
  )
})

export const NoRecurso = memo(function NoRecurso({ data }) {
  return (
    <div className={cn('flex h-full items-start border-t border-border pt-2', data.apagado && 'opacity-30')}>
      <RecursoSugerido recurso={data.recurso} className="nodrag nopan pointer-events-auto line-clamp-2" />
    </div>
  )
})
