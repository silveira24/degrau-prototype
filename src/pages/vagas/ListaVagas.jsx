// Lista de vagas ao lado do mapa: a alternativa acessível ao mapa (todo pin tem um cartão aqui).
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, CircleDashed, Map as IconeMapa } from 'lucide-react'
import { VagaCard } from '@/components/common'
import { Button } from '@/components/ui/button'
import { bairros } from '@/data/locais'
import { REQUISITOS } from '@/lib/status'

/** Resumo da vaga selecionada, logo abaixo do cartão: requisitos atendidos e o que falta. */
function ResumoVaga({ id, item, onVerNoMapa }) {
  const { vaga, compat } = item
  const total = compat.atendidos.length + compat.faltando.length
  const { atendido, falta } = REQUISITOS
  return (
    <div id={id} data-resumo-lista={vaga.id} className="flex flex-col gap-2 rounded-b-lg border border-t-0 border-border bg-surface px-4 pt-3 pb-2">
      <p className="text-small">
        Você atende <span className="font-semibold tabular-nums">{compat.atendidos.length} de {total}</span> requisitos.
      </p>
      <ul className="flex flex-col gap-0.5 text-small">
        {compat.atendidos.map((r) => (
          <li key={r.descricao} className="flex items-start gap-1.5">
            <CircleCheck aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${atendido.texto}`} />
            <span>
              <span className="sr-only">Atendido: </span>
              {r.descricao}
            </span>
          </li>
        ))}
        {compat.faltando.map(({ requisito }) => (
          <li key={requisito.descricao} className="flex items-start gap-1.5">
            <CircleDashed aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${falta.texto}`} />
            <span>
              <span className="sr-only">Falta: </span>
              {requisito.descricao}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-x-2">
        <Button asChild variant="link" className="px-0 text-imd-blue-dark">
          <Link to={`/vagas/${vaga.id}`}>
            Ver detalhes
            <ArrowRight aria-hidden="true" />
            <span className="sr-only">: {vaga.titulo}</span>
          </Link>
        </Button>
        {onVerNoMapa && (
          <Button variant="ghost" onClick={onVerNoMapa} className="text-imd-blue-dark">
            <IconeMapa aria-hidden="true" />
            Ver no mapa
          </Button>
        )}
      </div>
    </div>
  )
}

/**
 * - `itens`: resultado de filtrarVagas(); `salvas`: ids das vagas salvas do aluno
 * - `selecionadaId`, `onSelecionar(id | null)`
 * - `onVerNoMapa`: no celular, troca para a aba do mapa
 */
export function ListaVagas({ itens, salvas = [], selecionadaId, onSelecionar, onVerNoMapa, rolarAteSelecionada = true }) {
  const refs = useRef(new Map())

  // selecionada pelo pin: rola o cartão até a vista
  useEffect(() => {
    if (!selecionadaId || !rolarAteSelecionada) return
    refs.current.get(selecionadaId)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [selecionadaId, rolarAteSelecionada])

  return (
    <ul aria-label="Lista de vagas" className="flex flex-col gap-2">
      {itens.map((item) => {
        const { vaga } = item
        const selecionada = vaga.id === selecionadaId
        const idResumo = `resumo-${vaga.id}`
        return (
          <li
            key={vaga.id}
            ref={(el) => {
              if (el) refs.current.set(vaga.id, el)
              else refs.current.delete(vaga.id)
            }}
            className="scroll-my-2"
          >
            <VagaCard
              vaga={vaga}
              compat={item.compat}
              distanciaKm={item.distanciaKm}
              bairroNome={bairros[vaga.bairro]?.nome}
              salva={salvas.includes(vaga.id)}
              selecionada={selecionada}
              aria-expanded={selecionada}
              aria-controls={selecionada ? idResumo : undefined}
              data-selecionada={selecionada || undefined}
              className={selecionada ? 'rounded-b-none' : undefined}
              onClick={() => onSelecionar(selecionada ? null : vaga.id)}
            />
            {selecionada && <ResumoVaga id={idResumo} item={item} onVerNoMapa={onVerNoMapa} />}
          </li>
        )
      })}
    </ul>
  )
}

export default ListaVagas
