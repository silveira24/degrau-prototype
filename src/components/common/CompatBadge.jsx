import { cn } from '@/lib/utils'
import { infoCompatibilidade, nivelCompatibilidade } from '@/lib/status'

/** Normaliza o resultado de avaliarVaga() ({ atendidos: [], faltando: [], percentual, nivel }) ou números soltos. */
export function resumoCompat({ compat, nivel, atendidos, total } = {}) {
  if (compat) {
    const a = Array.isArray(compat.atendidos) ? compat.atendidos.length : Number(compat.atendidos)
    const f = Array.isArray(compat.faltando) ? compat.faltando.length : null
    const t = f != null ? a + f : Number(compat.total)
    return resumoCompat({ nivel: compat.nivel ?? nivel, atendidos: a, total: t, percentual: compat.percentual })
  }
  const temNumeros = Number.isFinite(atendidos) && Number.isFinite(total) && total > 0
  const percentual = temNumeros ? Math.round((atendidos / total) * 100) : null
  return {
    nivel: nivel ?? (percentual != null ? nivelCompatibilidade(percentual) : 'baixa'),
    atendidos: temNumeros ? atendidos : null,
    total: temNumeros ? total : null,
  }
}

/**
 * Selo de compatibilidade com a vaga, sempre com o número em texto: [◎ Parcial · 3 de 5].
 * Passe `compat` (resultado de avaliarVaga) ou `nivel`/`atendidos`/`total`.
 */
export function CompatBadge({ compat, nivel, atendidos, total, curto = false, className }) {
  const r = resumoCompat({ compat, nivel, atendidos, total })
  const info = infoCompatibilidade(r.nivel)
  const { Icone } = info
  const numeros = r.total != null ? (curto ? `${r.atendidos} de ${r.total}` : `${r.atendidos} de ${r.total} requisitos`) : null
  return (
    <span
      data-selo="compatibilidade"
      data-compatibilidade={info.id}
      className={cn(
        'inline-flex w-fit shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-small font-medium tabular-nums',
        info.texto,
        info.fundo,
        info.borda,
        className,
      )}
    >
      <Icone aria-hidden="true" className="size-3.5" strokeWidth={2} />
      <span>
        {curto ? info.rotulo : `Compatibilidade ${info.rotulo.toLowerCase()}`}
        {numeros && ` · ${numeros}`}
      </span>
    </span>
  )
}

export default CompatBadge
