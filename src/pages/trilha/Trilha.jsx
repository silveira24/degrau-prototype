// E5 Trilha de conhecimento (UC 03, UC 04): etapas em grafo ou lista, próximo passo e detalhe da disciplina.
// Links aceitos: /trilha?etapa=<etapaId> destaca e mostra a etapa; &disciplina=<codigo> abre o detalhe.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { List, Workflow } from 'lucide-react'
import { AreaChip, PageHeader } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'
import { cn } from '@/lib/utils'
import { detalheDisciplina, montarTrilha } from './dadosTrilha'
import { ResumoProgresso } from './ResumoProgresso'
import { GrafoTrilha } from './GrafoTrilha'
import { ListaEtapas } from './ListaEtapas'
import { DetalheDisciplina } from './DetalheDisciplina'
import { LegendaSituacoes } from './comum'

const CELULAR = '(max-width: 767px)'

// A troca de perfil (E3) acontece sem sair da página: `key` reinicia o estado ao mudar de aluno ou área.
// Ao trocar de aluno ou de área, ?etapa= e ?disciplina= da URL deixam de valer e são limpos.
export default function Trilha() {
  const aluno = useAlunoAtual()
  const chave = aluno?.areaId ? `${aluno.id}:${aluno.areaId}` : null
  const [chaveDosParams, setChaveDosParams] = useState(chave)
  const [, setParams] = useSearchParams()
  const paramsValem = chaveDosParams === chave

  useEffect(() => {
    if (paramsValem) return
    setChaveDosParams(chave)
    setParams(
      (atual) => {
        const p = new URLSearchParams(atual)
        p.delete('etapa')
        p.delete('disciplina')
        return p
      },
      { replace: true },
    )
  }, [paramsValem, chave, setParams])

  if (!chave || !paramsValem) return null
  return <TrilhaDoAluno key={chave} aluno={aluno} />
}

function TrilhaDoAluno({ aluno }) {
  const catalogo = useStore((s) => s.catalogo)
  const area = catalogo.areas[aluno.areaId]
  const [params, setParams] = useSearchParams()
  // Incrementado por "Ver etapa": rola de novo mesmo que a etapa já esteja na URL.
  const [pedidoRolagem, setPedidoRolagem] = useState(0)
  const [vista, setVista] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia?.(CELULAR).matches ? 'lista' : 'grafo',
  )
  const secaoRef = useRef(null)

  const { etapas, progresso, etapaDoCodigo } = useMemo(() => montarTrilha(area, aluno, catalogo), [area, aluno, catalogo])

  // Parâmetros da URL (valores inválidos são ignorados).
  const etapaParam = params.get('etapa')
  const etapaDestacada = etapas.some((e) => e.id === etapaParam) ? etapaParam : null
  const codigoParam = params.get('disciplina')?.trim().toUpperCase() || null
  const disciplinaAberta = codigoParam && catalogo.componentes[codigoParam] ? codigoParam : null
  const etapaFoco = etapaDestacada ?? etapaDoCodigo[disciplinaAberta] ?? progresso.etapaAtual

  const detalhe = useMemo(
    () => (disciplinaAberta ? detalheDisciplina(disciplinaAberta, aluno, catalogo, area) : null),
    [disciplinaAberta, aluno, catalogo, area],
  )

  // Elemento que abriu o painel, para devolver o foco ao fechar.
  const origemFoco = useRef(null)
  const abrir = useCallback(
    (codigo) => {
      const ativo = document.activeElement
      if (ativo && !ativo.closest('[role="dialog"]')) origemFoco.current = ativo
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          p.set('disciplina', codigo)
          return p
        },
        // push: Voltar fecha o painel
        { replace: false },
      )
    },
    [setParams],
  )
  const fechar = useCallback(
    () =>
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          p.delete('disciplina')
          return p
        },
        { replace: true },
      ),
    [setParams],
  )
  const verEtapa = useCallback(
    (etapaId) => {
      setPedidoRolagem((n) => n + 1)
      setParams(
        (atual) => {
          const p = new URLSearchParams(atual)
          p.set('etapa', etapaId)
          p.delete('disciplina')
          return p
        },
        { replace: true },
      )
    },
    [setParams],
  )

  // Disciplina pedida na URL ao chegar na página (sem ?etapa=, rola até ela).
  const disciplinaInicial = useRef(disciplinaAberta)

  // Ao chegar com ?etapa= (ou ao pedir "Ver etapa"), rola até ela; na lista, leva o foco à etapa.
  useEffect(() => {
    const codigoInicial = disciplinaInicial.current
    if (!etapaDestacada && !codigoInicial) return
    const quadro = requestAnimationFrame(() => {
      disciplinaInicial.current = null
      const suave = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
      if (vista === 'lista') {
        if (etapaDestacada) {
          const el = document.getElementById(`etapa-${etapaDestacada}`)
          el?.scrollIntoView({ behavior: suave, block: 'start' })
          if (!disciplinaAberta) el?.focus({ preventScroll: true })
        } else {
          document
            .querySelector(`[data-vista-lista] [data-codigo="${codigoInicial}"]`)
            ?.scrollIntoView({ behavior: suave, block: 'center' })
        }
      } else {
        secaoRef.current?.scrollIntoView({ behavior: suave, block: 'start' })
      }
    })
    return () => cancelAnimationFrame(quadro)
    // só quando a etapa, a vista ou o pedido mudam (não ao abrir ou fechar o detalhe)
  }, [etapaDestacada, vista, pedidoRolagem])

  return (
    <>
      <PageHeader
        titulo={area.nome}
        descricao="Sua trilha de conhecimento: etapas em sequência, com a situação de cada disciplina e o próximo passo."
        acoes={<AlternarVista vista={vista} aoMudar={setVista} />}
      >
        <AreaChip areaId={area.id} className="mt-1" />
      </PageHeader>

      <ResumoProgresso
        progresso={progresso}
        etapas={etapas}
        componentes={catalogo.componentes}
        aoAbrir={abrir}
        aoVerEtapa={verEtapa}
      />

      <section ref={secaoRef} aria-labelledby="etapas-titulo" className="flex scroll-mt-6 flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="etapas-titulo" className="text-h2">
            Etapas da trilha
          </h2>
          <p id="etapas-ajuda" className="text-small text-muted-foreground">
            Clique em uma disciplina para ver o detalhe. No teclado: Tab ou setas para navegar, Enter para abrir.
          </p>
        </div>
        {vista === 'grafo' ? (
          <GrafoTrilha
            etapas={etapas}
            componentes={catalogo.componentes}
            selecionada={disciplinaAberta}
            etapaDestacada={etapaDestacada}
            etapaFoco={etapaFoco}
            pedidoRolagem={pedidoRolagem}
            aoAbrir={abrir}
          />
        ) : (
          <>
            <LegendaSituacoes />
            <ListaEtapas areaId={area.id} etapas={etapas} etapaDestacada={etapaDestacada} aoAbrir={abrir} />
          </>
        )}
      </section>

      <DetalheDisciplina detalhe={detalhe} aberto={Boolean(detalhe)} aoFechar={fechar} aoAbrir={abrir} origemFoco={origemFoco} />
    </>
  )
}

/** Alterna entre o grafo e a lista de etapas (alternativa acessível). */
function AlternarVista({ vista, aoMudar }) {
  const opcoes = [
    { id: 'grafo', rotulo: 'Grafo', Icone: Workflow },
    { id: 'lista', rotulo: 'Lista', Icone: List },
  ]
  return (
    <div role="group" aria-label="Modo de exibição da trilha" className="inline-flex rounded-md border border-border bg-surface p-0.5">
      {opcoes.map(({ id, rotulo, Icone }) => (
        <button
          key={id}
          type="button"
          aria-pressed={vista === id}
          onClick={() => aoMudar(id)}
          className={cn(
            'foco inline-flex h-11 items-center md:h-10 gap-2 rounded-[5px] px-4 text-[15px] font-medium',
            vista === id ? 'bg-imd-blue text-white' : 'text-muted-foreground hover:bg-imd-blue-50 hover:text-imd-blue',
          )}
        >
          <Icone aria-hidden="true" className="size-5" />
          {rotulo}
        </button>
      ))}
    </div>
  )
}
