import { Link, NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { itensNavegacao } from '@/navegacao'
import { Marca } from './Marca'
import { RestaurarDados } from './RestaurarDados'

/** Barra lateral (DESIGN.md §5): fundo panel, faixa de 4px com o gradiente, item ativo com barra de 3px. */
export function Sidebar({ className, aoNavegar }) {
  return (
    <div className={cn('flex h-full flex-col bg-panel', className)}>
      <div aria-hidden="true" className="h-1 shrink-0 bg-imd-gradient" />
      <div className="flex h-15 items-center px-6">
        <Link to="/" onClick={aoNavegar} className="foco flex min-h-11 items-center rounded-md" aria-label="Degrau, ir para o início">
          <Marca />
        </Link>
      </div>
      <nav aria-label="Principal" className="flex-1 px-3 py-2">
        <ul className="flex flex-col gap-1">
          {itensNavegacao.map(({ to, rotulo, Icone, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={aoNavegar}
                className={({ isActive }) =>
                  cn(
                    'foco relative flex h-11 items-center md:h-10 gap-3 rounded-md px-3 font-medium transition-colors',
                    isActive
                      ? 'bg-surface text-imd-blue before:absolute before:inset-y-1 before:left-0 before:w-[3px] before:rounded-full before:bg-imd-blue'
                      : 'text-foreground hover:bg-surface/70 hover:text-imd-blue-dark',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icone aria-hidden="true" className={cn('size-5', isActive ? 'text-imd-blue' : 'text-muted-foreground')} />
                    {rotulo}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="border-t border-border px-3 pt-3 pb-2">
        <RestaurarDados />
      </div>
    </div>
  )
}

export default Sidebar
