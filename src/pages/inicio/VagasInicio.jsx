// Início (E8): vagas mais compatíveis perto, vagas salvas e candidaturas registradas.
import { Link } from 'react-router-dom'
import { Bookmark, Briefcase, Info, MapPin, Send } from 'lucide-react'
import { CompatBadge, EmptyState, VagaCard } from '@/components/common'
import { Button } from '@/components/ui/button'
import { bairros } from '@/data/locais'
import { formatarData, formatarDistancia, plural } from '@/lib/format'
import { infoArea } from '@/lib/status'
import { cn } from '@/lib/utils'

function BotaoMapa({ children = 'Ver todas no mapa' }) {
  return (
    <Button asChild variant="outline">
      <Link to="/vagas">
        <MapPin aria-hidden="true" />
        {children}
      </Link>
    </Button>
  )
}

/** Até 3 vagas da área, na ordem do mapa (compatibilidade, depois distância). */
export function VagasPerto({ area, perto, origem, salvas }) {
  const { itens, total, altas } = perto
  const nenhumaAlta = itens.length > 0 && !itens.some((i) => i.compat.nivel === 'alta')
  return (
    <section aria-labelledby="vagas-perto-titulo" data-vagas-perto className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="vagas-perto-titulo" className="text-h2">
            Vagas de {area.nome} perto de você
          </h2>
          <p className="text-small text-muted-foreground tabular-nums" data-resumo-vagas>
            {itens.length > 0
              ? `${itens.length === 1 ? 'A mais compatível' : `As ${itens.length} mais compatíveis`}, a partir de ${origem.nome} · ${altas} ${total === 1 ? 'da vaga' : `das ${total} vagas`} da área com alta compatibilidade`
              : `A partir de ${origem.nome}`}
          </p>
        </div>
        <BotaoMapa />
      </div>

      {itens.length === 0 ? (
        <EmptyState
          Icone={Briefcase}
          titulo={`Nenhuma vaga de ${area.nome} em Natal agora`}
          descricao="Veja as vagas das outras áreas no mapa."
          acao={<BotaoMapa>Abrir o mapa de vagas</BotaoMapa>}
        />
      ) : (
        <>
          <ul className="grid gap-4 md:grid-cols-3">
            {itens.map(({ vaga, compat, distanciaKm }) => (
              <li key={vaga.id}>
                <VagaCard
                  vaga={vaga}
                  compat={compat}
                  distanciaKm={distanciaKm}
                  bairroNome={bairros[vaga.bairro]?.nome}
                  salva={salvas.includes(vaga.id)}
                  to={`/vagas/${vaga.id}`}
                  className="h-full"
                />
              </li>
            ))}
          </ul>
          {nenhumaAlta && (
            <p className="flex items-start gap-2 rounded-md bg-imd-blue-50 px-4 py-3 text-small text-imd-blue">
              <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              Nenhuma destas vagas tem alta compatibilidade ainda. Cada disciplina do próximo passo conta como
              requisito atendido.
            </p>
          )}
        </>
      )}
    </section>
  )
}

/** Linha compacta de uma vaga (salva ou com candidatura), com link para o detalhe. */
function LinhaVaga({ item, Icone, detalhe, ...props }) {
  const { vaga, compat, distanciaKm } = item
  const area = infoArea(vaga.areaId)
  return (
    <li>
      <Link
        to={`/vagas/${vaga.id}`}
        {...props}
        className={cn(
          'foco flex flex-col gap-1 rounded-lg border border-border bg-surface p-4 transition-colors sm:flex-row sm:items-center sm:gap-4',
          'hover:border-y-imd-blue-dark hover:border-r-imd-blue-dark',
          area && cn('border-l-[3px]', area.marcador),
        )}
      >
        <Icone aria-hidden="true" className="hidden size-5 shrink-0 fill-imd-blue-50 text-imd-blue sm:block" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-h3">{vaga.titulo}</span>
          <span className="text-small text-muted-foreground tabular-nums">
            {[vaga.empresa, bairros[vaga.bairro]?.nome, formatarDistancia(distanciaKm), detalhe].filter(Boolean).join(' · ')}
          </span>
        </span>
        <CompatBadge curto compat={compat} />
      </Link>
    </li>
  )
}

export function VagasSalvas({ itens }) {
  return (
    <section aria-labelledby="vagas-salvas-titulo" data-vagas-salvas className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="vagas-salvas-titulo" className="text-h2">
          Vagas salvas
        </h2>
        {itens.length > 0 && <span className="text-small text-muted-foreground tabular-nums">{plural(itens.length, 'vaga')}</span>}
      </div>
      {itens.length === 0 ? (
        <EmptyState
          Icone={Bookmark}
          titulo="Nenhuma vaga salva ainda"
          descricao="Salve as vagas que interessam a você para acompanhar aqui o que falta para cada uma."
          acao={
            <Button asChild>
              <Link to="/vagas">
                <MapPin aria-hidden="true" />
                Explorar o mapa de vagas
              </Link>
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {itens.map((item) => (
            <LinhaVaga key={item.vaga.id} item={item} Icone={Bookmark} data-vaga-salva={item.vaga.id} />
          ))}
        </ul>
      )}
    </section>
  )
}

/** Só aparece quando o aluno registrou alguma candidatura (encenada, E7). */
export function Candidaturas({ itens }) {
  if (itens.length === 0) return null
  return (
    <section aria-labelledby="candidaturas-titulo" data-candidaturas className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="candidaturas-titulo" className="text-h2">
          Candidaturas registradas
        </h2>
        <span className="text-small text-muted-foreground tabular-nums">{plural(itens.length, 'candidatura')}</span>
      </div>
      <ul className="flex flex-col gap-2">
        {itens.map((item) => (
          <LinhaVaga
            key={item.vaga.id}
            item={item}
            Icone={Send}
            detalhe={item.data ? `registrada em ${formatarData(item.data)}` : null}
            data-candidatura={item.vaga.id}
          />
        ))}
      </ul>
    </section>
  )
}
