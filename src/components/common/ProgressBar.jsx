import { cn } from '@/lib/utils'
import { formatarPercentual } from '@/lib/format'

const CORES_SEGMENTO = ['bg-imd-blue', 'bg-imd-blue-light']

/**
 * Barra de progresso (DESIGN.md §5): trilho `subtle`, preenchimento `imd-blue`, 8px, sempre com o número.
 * - simples: `valor` de 0 a 100
 * - em partes: `segmentos=[{ valor, rotulo }]` (concluídas em imd-blue, em andamento em imd-blue-light), com legenda
 */
export function ProgressBar({ valor = 0, segmentos, rotulo, mostrarValor = true, className }) {
  const partes = segmentos?.length
    ? segmentos.map((s, i) => ({ ...s, valor: limitar(s.valor), cor: s.cor ?? CORES_SEGMENTO[i % 2] }))
    : [{ valor: limitar(valor), cor: CORES_SEGMENTO[0], rotulo }]
  const total = limitar(partes.reduce((soma, p) => soma + p.valor, 0))

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(rotulo || mostrarValor) && (
        <div className="flex items-baseline justify-between gap-2 text-small">
          {rotulo && <span className="text-muted-foreground">{rotulo}</span>}
          {mostrarValor && <span className="ml-auto font-semibold tabular-nums">{formatarPercentual(total)}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={rotulo ?? 'Progresso'}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(total)}
        className="flex h-2 w-full overflow-hidden rounded-full bg-subtle"
      >
        {partes.map((p, i) => (
          <div key={i} className={cn('h-full transition-[width]', p.cor)} style={{ width: `${p.valor}%` }} />
        ))}
      </div>
      {segmentos?.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-small text-muted-foreground">
          {partes.map((p, i) => (
            <li key={i} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={cn('size-2.5 rounded-full', p.cor)} />
              {p.rotulo} <span className="tabular-nums">{formatarPercentual(p.valor)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function limitar(v) {
  const n = Number(v)
  if (!Number.isFinite(n)) return 0
  return Math.min(100, Math.max(0, n))
}

export default ProgressBar
