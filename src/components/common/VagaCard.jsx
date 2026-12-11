import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatarDistancia, formatarModalidade, formatarMoeda, formatarNivel } from '@/lib/format'
import { infoArea } from '@/lib/status'
import { CompatBadge } from './CompatBadge'

/**
 * Cartão de vaga (DESIGN.md §5).
 * - `vaga`: item de catalogo.vagas
 * - `compat`: resultado de avaliarVaga() ({ atendidos: [], faltando: [], percentual, nivel }) de lib/compatibilidade.js
 * - `distanciaKm`, `bairroNome` (nome do bairro, de data/locais.js), `salva`, `selecionada`
 * - `to` (link para o detalhe) ou `onClick`
 */
export function VagaCard({ vaga, compat, distanciaKm, bairroNome, salva = false, selecionada = false, to, onClick, className, ...props }) {
  const area = infoArea(vaga.areaId)
  const titulo = vaga.titulo ?? `${formatarNivel(vaga.nivel)} em ${area?.nome ?? ''}`
  const local = [vaga.empresa, bairroNome ?? vaga.bairroNome ?? vaga.bairro, distanciaKm != null ? formatarDistancia(distanciaKm) : null]
    .filter(Boolean)
    .join(' · ')
  // no fundo imd-blue-50 da selecionada, o cinza muted fica abaixo de 4,5:1: usa o texto principal
  const corMeta = selecionada ? 'text-foreground' : 'text-muted-foreground'

  const conteudo = (
    <>
      <div className="flex items-start justify-between gap-2 pr-6">
        <span className="text-h3">{titulo}</span>
      </div>
      {salva && (
        <Bookmark role="img" aria-label="Vaga salva" className="absolute top-4 right-4 size-5 fill-imd-blue text-imd-blue" />
      )}
      <span className={cn('text-small tabular-nums', corMeta)}>{local}</span>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
        {compat && <CompatBadge curto compat={compat} />}
        <span className={cn('text-small tabular-nums', corMeta)}>
          {[formatarNivel(vaga.nivel), formatarModalidade(vaga.modalidade), formatarMoeda(vaga.remuneracao)].join(' · ')}
        </span>
      </div>
    </>
  )

  const classes = cn(
    'relative flex w-full flex-col gap-1 rounded-lg border border-border bg-surface p-4 text-left',
    area && 'border-l-[3px]',
    area?.marcador,
    selecionada && 'bg-imd-blue-50',
    // hover só em cima, direita e baixo: o marcador lateral da área não muda de cor
    (to || onClick) && 'foco cursor-pointer transition-colors hover:border-y-imd-blue-dark hover:border-r-imd-blue-dark',
    (to || onClick) && !area && 'hover:border-l-imd-blue-dark',
    className,
  )

  if (to) {
    return (
      <Link to={to} onClick={onClick} data-vaga={vaga.id} className={classes} {...props}>
        {conteudo}
      </Link>
    )
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} data-vaga={vaga.id} className={classes} {...props}>
        {conteudo}
      </button>
    )
  }
  return (
    <div data-vaga={vaga.id} className={classes} {...props}>
      {conteudo}
    </div>
  )
}

export default VagaCard
