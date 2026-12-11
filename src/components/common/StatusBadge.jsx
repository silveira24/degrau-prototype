import { cn } from '@/lib/utils'
import { EQUIVALENCIA, infoSituacao } from '@/lib/status'

/**
 * Selo de situação da disciplina: ícone de 14px + rótulo (DESIGN.md §5). Nunca só a cor.
 * `equivalencia` (código) mostra a variação "por equivalência" na cor de Aprovada.
 */
export function StatusBadge({ situacao, equivalencia, rotulo, className }) {
  const info = equivalencia ? EQUIVALENCIA : infoSituacao(situacao)
  const { Icone } = info
  const texto = rotulo ?? (equivalencia ? `Aprovada por equivalência (${equivalencia})` : info.rotulo)
  return (
    <span
      data-selo="situacao"
      data-situacao={equivalencia ? 'aprovada' : info.id}
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-small font-medium',
        info.texto,
        info.fundo,
        info.borda,
        className,
      )}
    >
      <Icone aria-hidden="true" className="size-3.5" strokeWidth={2} />
      {texto}
    </span>
  )
}

export default StatusBadge
