// Abas "Lista" e "Mapa" do celular (abaixo de 768px), com navegação por setas como no padrão de abas.
import { useSyncExternalStore } from 'react'
import { List, Map as IconeMapa } from 'lucide-react'
import { cn } from '@/lib/utils'

const CONSULTA_CELULAR = '(max-width: 767px)'

/** true abaixo de 768px (mesmo ponto de quebra do `md` do Tailwind). */
export function useCelular() {
  return useSyncExternalStore(
    (avisar) => {
      const mq = window.matchMedia(CONSULTA_CELULAR)
      mq.addEventListener('change', avisar)
      return () => mq.removeEventListener('change', avisar)
    },
    () => window.matchMedia(CONSULTA_CELULAR).matches,
    () => false,
  )
}

export const ABAS = [
  { id: 'lista', rotulo: 'Lista', Icone: List },
  { id: 'mapa', rotulo: 'Mapa', Icone: IconeMapa },
]

export const idAba = (id) => `aba-vagas-${id}`
export const idPainel = (id) => `painel-vagas-${id}`

export function AlternarVisao({ aba, onChange }) {
  const mover = (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const i = ABAS.findIndex((a) => a.id === aba)
    const proxima = ABAS[(i + (e.key === 'ArrowRight' ? 1 : ABAS.length - 1)) % ABAS.length]
    onChange(proxima.id)
    document.getElementById(idAba(proxima.id))?.focus()
  }
  return (
    <div role="tablist" aria-label="Ver vagas como" className="grid grid-cols-2 gap-1 rounded-lg bg-subtle p-1" onKeyDown={mover}>
      {ABAS.map(({ id, rotulo, Icone }) => {
        const ativa = id === aba
        return (
          <button
            key={id}
            id={idAba(id)}
            type="button"
            role="tab"
            aria-selected={ativa}
            aria-controls={idPainel(id)}
            tabIndex={ativa ? 0 : -1}
            onClick={() => onChange(id)}
            className={cn(
              'foco flex h-11 items-center justify-center gap-2 rounded-md font-medium transition-colors',
              ativa ? 'bg-surface text-imd-blue shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <Icone aria-hidden="true" className="size-5" />
            {rotulo}
          </button>
        )
      })}
    </div>
  )
}

export default AlternarVisao
