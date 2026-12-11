// Barra de filtros acima do mapa: raio, área, nível e modalidade, com a contagem anunciada (aria-live).
import { useId } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { plural } from '@/lib/format'
import { AREAS } from '@/lib/status'
import { OPCOES_MODALIDADE, OPCOES_NIVEL, OPCOES_RAIO } from './filtros'

const OPCOES_AREA = [{ valor: 'todas', rotulo: 'Todas as áreas' }, ...Object.values(AREAS).map((a) => ({ valor: a.id, rotulo: a.nome }))]

function CampoSelect({ rotulo, nome, valor, opcoes, onChange }) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <label htmlFor={id} className="text-small font-medium text-muted-foreground">
        {rotulo}
      </label>
      <div className="relative">
        <select
          id={id}
          name={nome}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          className="foco h-11 w-full min-w-0 md:h-10 cursor-pointer appearance-none rounded-md border border-input bg-surface pr-9 pl-3 text-[15px] hover:border-imd-blue-dark"
        >
          {opcoes.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </div>
  )
}

/** Frase da contagem: "6 vagas de Desenvolvimento Web em toda a região". */
export function textoContagem(total, filtros) {
  const area = AREAS[filtros.area]
  const raio = OPCOES_RAIO.find((o) => o.valor === filtros.raio)
  const onde = raio?.km != null ? `em até ${raio.km} km de você` : 'em toda a região'
  return { numero: plural(total, 'vaga'), contexto: [area ? `de ${area.nome}` : null, onde].filter(Boolean).join(' ') }
}

export function FiltrosVagas({ filtros, onChange, total, alterados, onLimpar, anuncio = 0 }) {
  const mudar = (campo) => (valor) => onChange({ ...filtros, [campo]: valor })
  const { numero, contexto } = textoContagem(total, filtros)

  return (
    <section aria-label="Filtros de vagas" className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-[15rem_11rem_12rem_11rem]">
        <div className="col-span-2 sm:col-span-1">
          <CampoSelect rotulo="Área" nome="area" valor={filtros.area} opcoes={OPCOES_AREA} onChange={mudar('area')} />
        </div>
        <div>
          <CampoSelect rotulo="Distância" nome="raio" valor={filtros.raio} opcoes={OPCOES_RAIO} onChange={mudar('raio')} />
        </div>
        <div>
          <CampoSelect rotulo="Nível" nome="nivel" valor={filtros.nivel} opcoes={OPCOES_NIVEL} onChange={mudar('nivel')} />
        </div>
        <div>
          <CampoSelect rotulo="Modalidade" nome="modalidade" valor={filtros.modalidade} opcoes={OPCOES_MODALIDADE} onChange={mudar('modalidade')} />
        </div>
      </div>
      <div className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-1">
        <p role="status" aria-live="polite" aria-atomic="true" data-testid="contagem-vagas" className="tabular-nums">
          {/* nó novo a cada mudança de filtro: o leitor de tela anuncia mesmo quando o texto é o mesmo */}
          <span key={anuncio} data-anuncio={anuncio}>
            <span className="font-semibold">{numero}</span> <span className="text-small text-muted-foreground">{contexto}</span>
          </span>
        </p>
        {alterados && (
          <Button variant="ghost" onClick={onLimpar} className="-ml-2 text-imd-blue-dark">
            <RotateCcw aria-hidden="true" />
            Limpar filtros
          </Button>
        )}
      </div>
    </section>
  )
}

export default FiltrosVagas
