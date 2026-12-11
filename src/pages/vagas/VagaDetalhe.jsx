// E7 Detalhe da vaga (UC 06, UC 08): requisitos, compatibilidade, o que falta com ligação para a trilha,
// salvar e candidatura encenada.
import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, BriefcaseBusiness, Building2, MapPin, SearchX, Wallet } from 'lucide-react'
import { AreaChip, CompatBadge, EmptyState } from '@/components/common'
import { Button } from '@/components/ui/button'
import { bairros, posicaoDoBairro } from '@/data/locais'
import { formatarDistancia, formatarModalidade, formatarMoeda, formatarNivel } from '@/lib/format'
import { distanciaKm } from '@/lib/geo'
import { infoArea, infoCompatibilidade } from '@/lib/status'
import { cn } from '@/lib/utils'
import { useAlunoAtual, useStore } from '@/store'
import { BotaoCandidatura, CandidaturaRegistrada } from './CandidaturaVaga'
import { detalharRequisitos } from './detalheVaga'
import { RequisitosVaga } from './RequisitosVaga'

function Voltar() {
  return (
    <Button asChild variant="link" className="w-fit px-0 text-imd-blue-dark">
      <Link to="/vagas">
        <ArrowLeft aria-hidden="true" />
        Voltar para o mapa
      </Link>
    </Button>
  )
}

function Dado({ Icone, rotulo, children }) {
  return (
    <div className="relative pl-6">
      <dt className="text-small text-muted-foreground">
        <Icone aria-hidden="true" className="absolute top-0.5 left-0 size-4 text-line" />
        {rotulo}
      </dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  )
}

function Compatibilidade({ compat, total }) {
  const info = infoCompatibilidade(compat.nivel)
  return (
    <section
      aria-labelledby="compat-titulo"
      data-testid="compatibilidade"
      data-nivel={compat.nivel}
      className={cn('flex flex-col gap-2 rounded-lg border bg-surface p-5 lg:self-start', info.borda)}
    >
      <h2 id="compat-titulo" className="text-small font-medium text-muted-foreground">
        Sua compatibilidade
      </h2>
      <p className={cn('text-display tabular-nums', info.texto)}>{compat.percentual}%</p>
      <CompatBadge compat={compat} curto />
      <p className="tabular-nums" data-testid="atende">
        Você atende <span className="font-semibold">{compat.atendidos.length} de {total}</span> requisitos
      </p>
    </section>
  )
}

function DetalheDaVaga({ id }) {
  const vaga = useStore((s) => s.catalogo.vagas.find((v) => v.id === id))
  const catalogo = useStore((s) => s.catalogo)
  const aluno = useAlunoAtual()
  const alternarVagaSalva = useStore((s) => s.alternarVagaSalva)
  const registrarCandidatura = useStore((s) => s.registrarCandidatura)
  const [aviso, setAviso] = useState('')
  const confirmacaoRef = useRef(null)

  const detalhe = useMemo(() => (vaga ? detalharRequisitos(vaga, aluno, catalogo) : null), [vaga, aluno, catalogo])

  if (!vaga) {
    return (
      <div className="flex flex-col gap-4">
        <Voltar />
        <EmptyState
          Icone={SearchX}
          titulo="Vaga não encontrada"
          descricao="Ela pode ter sido encerrada ou o endereço está incompleto. Veja as vagas abertas perto de você."
          acao={
            <Button asChild>
              <Link to="/vagas">Ver vagas no mapa</Link>
            </Button>
          }
        />
      </div>
    )
  }

  const area = infoArea(vaga.areaId)
  const origem = posicaoDoBairro(aluno?.bairro)
  const distancia = distanciaKm(origem, vaga)
  const salva = aluno?.vagasSalvas.includes(vaga.id) ?? false
  const candidatura = aluno?.candidaturas.find((c) => c.vagaId === vaga.id)
  const { compat, itens, total } = detalhe
  const faltam = itens.filter((i) => !i.atendido).length

  const alternarSalva = () => {
    alternarVagaSalva(aluno.id, vaga.id)
    setAviso(salva ? 'Vaga removida das salvas' : 'Vaga salva')
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <div className="-mb-4">
        <Voltar />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_280px]">
        <section
          aria-labelledby="vaga-titulo"
          className={cn('flex flex-col gap-4 rounded-lg border border-border bg-surface p-5 md:p-6', area && 'border-l-[3px]', area?.marcador)}
        >
          <div className="flex flex-col gap-2">
            <AreaChip areaId={vaga.areaId} />
            <h1 id="vaga-titulo" className="text-h1">
              {vaga.titulo}
            </h1>
            <p className="flex items-center gap-2 text-muted-foreground">
              <Building2 aria-hidden="true" className="size-4 shrink-0 text-line" />
              {vaga.empresa} <span className="text-small">(empresa fictícia)</span>
            </p>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2">
            <Dado Icone={MapPin} rotulo="Local">
              <span data-testid="distancia">
                {bairros[vaga.bairro]?.nome ?? vaga.bairro} · {formatarDistancia(distancia)} de você
              </span>
              <span className="block text-small text-muted-foreground">a partir de {origem.nome}</span>
            </Dado>
            <Dado Icone={BriefcaseBusiness} rotulo="Nível e modalidade">
              {formatarNivel(vaga.nivel)} · {formatarModalidade(vaga.modalidade)}
            </Dado>
            <Dado Icone={Wallet} rotulo="Bolsa ou salário">
              {formatarMoeda(vaga.remuneracao)}
            </Dado>
          </dl>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" aria-pressed={salva} onClick={alternarSalva} className="max-sm:w-full" data-testid="salvar-vaga">
                <Bookmark aria-hidden="true" className={salva ? 'fill-imd-blue text-imd-blue' : ''} />
                {salva ? 'Vaga salva' : 'Salvar vaga'}
              </Button>
              {!candidatura && (
                <BotaoCandidatura
                  vaga={vaga}
                  onConfirmar={() => {
                    registrarCandidatura(aluno.id, vaga.id)
                    setAviso('Candidatura registrada')
                  }}
                  aoRegistrar={() => confirmacaoRef.current?.focus()}
                />
              )}
            </div>
            {candidatura && <CandidaturaRegistrada ref={confirmacaoRef} candidatura={candidatura} />}
            <p role="status" aria-live="polite" className="sr-only">
              {aviso}
            </p>
          </div>
        </section>

        <Compatibilidade compat={compat} total={total} />
      </div>

      <section aria-labelledby="requisitos-titulo" className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h2 id="requisitos-titulo" className="text-h2">
            Requisitos
          </h2>
          <p className="text-muted-foreground">
            {faltam === 0
              ? 'Você já atende todos os requisitos desta vaga.'
              : `Falta${faltam === 1 ? '' : 'm'} ${faltam} ${faltam === 1 ? 'requisito' : 'requisitos'}. ${aluno?.areaId ? 'Veja onde cada um entra na sua trilha.' : 'Veja em qual trilha cada um entra.'}`}
          </p>
        </div>
        <RequisitosVaga itens={itens} componentes={catalogo.componentes} areaAluno={catalogo.areas[aluno?.areaId] ?? null} />
      </section>
    </div>
  )
}

export default function VagaDetalhe() {
  const { id } = useParams()
  const alunoId = useStore((s) => s.sessao.alunoId)
  // trocar de aluno (ou de vaga) recomeça o estado local: aviso, diálogo e etapas da candidatura
  return <DetalheDaVaga key={`${alunoId}:${id}`} id={id} />
}
