import { cn } from '@/lib/utils'

/** Marca textual "degrau." (DESIGN.md §5): Hind 700, caixa baixa, imd-blue com ponto em imd-blue-mid. */
export function Marca({ className, claro = false }) {
  return (
    <span className={cn('text-[26px] leading-none font-bold tracking-tight', claro ? 'text-white' : 'text-imd-blue', className)}>
      degrau<span className={claro ? 'text-white/80' : 'text-imd-blue-mid'}>.</span>
    </span>
  )
}

export default Marca
