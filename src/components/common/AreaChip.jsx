import { cn } from '@/lib/utils'
import { infoArea } from '@/lib/status'

/** Chip da área de atuação: ícone + nome, nunca como fundo inteiro (DESIGN.md §2). */
export function AreaChip({ areaId, curto = false, className }) {
  const area = infoArea(areaId)
  if (!area) return null
  const { Icone } = area
  return (
    <span
      data-area={area.id}
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-small font-medium',
        area.texto,
        area.fundo,
        className,
      )}
    >
      <Icone aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {curto ? area.nomeCurto : area.nome}
    </span>
  )
}

export default AreaChip
