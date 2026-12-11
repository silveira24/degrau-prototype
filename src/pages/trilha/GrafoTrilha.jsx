// Trilha em React Flow: etapas da esquerda para a direita, disciplinas como botões focáveis.
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { folhas } from '@/lib/requisitos'
import { LegendaSituacoes } from './comum'
import { NoDisciplina, NoEtapa, NoRecurso } from './nos'
import { moverFocoComSetas } from './teclado'
import { DIMENSOES as D } from './dimensoes'

const tiposDeNo = { etapa: NoEtapa, disciplina: NoDisciplina, recurso: NoRecurso }

const ROTULOS_ARIA = {
  'controls.ariaLabel': 'Controles do grafo',
  'controls.zoomIn.ariaLabel': 'Aproximar',
  'controls.zoomOut.ariaLabel': 'Afastar',
  'controls.fitView.ariaLabel': 'Mostrar a trilha inteira',
  'controls.interactive.ariaLabel': 'Travar ou destravar o grafo',
  'node.a11yDescription.default': 'Use Tab ou as setas para percorrer as disciplinas e Enter para abrir o detalhe.',
  'node.a11yDescription.keyboardDisabled':
    'Use Tab ou as setas para percorrer as disciplinas e Enter para abrir o detalhe.',
  'node.a11yDescription.ariaLiveMessage': () => '',
  'edge.a11yDescription.default': 'Ligação entre etapas da trilha.',
  'minimap.ariaLabel': 'Minimapa',
  'handle.ariaLabel': 'Conector',
}

const COR_ARESTA = '#70706F'
const COR_DESTAQUE = '#034EA2'

const reduzMovimento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Monta nós e arestas. `selecionada` destaca a disciplina e os pré-requisitos dela. */
function montarGrafo(etapas, componentes, { selecionada, etapaDestacada, aoAbrir }) {
  const maxDisciplinas = Math.max(0, ...etapas.map((e) => e.disciplinas.length))
  const temRecurso = etapas.some((e) => e.recursoSugerido)
  const altura =
    D.cabecalho + maxDisciplinas * (D.noAltura + D.noGap) + (temRecurso ? D.recursoAltura + D.noGap : 0) + D.pad

  // Uma disciplina pode aparecer em mais de uma etapa: o id do nó é etapa + código.
  const idNo = (i, codigo) => `${etapas[i].id}:${codigo}`
  const etapasDe = {}
  etapas.forEach((e, i) => e.disciplinas.forEach((d) => (etapasDe[d.codigo] ??= []).push(i)))

  // pré-requisitos e co-requisitos entre disciplinas de etapas diferentes (da ocorrência anterior mais próxima)
  const ligacoes = []
  etapas.forEach((e, i) =>
    e.disciplinas.forEach((d) => {
      const comp = componentes[d.codigo]
      const requisitos = new Set([...folhas(comp?.preRequisitos), ...folhas(comp?.coRequisitos)])
      for (const r of requisitos) {
        const anteriores = (etapasDe[r] ?? []).filter((k) => k < i)
        if (anteriores.length) ligacoes.push({ de: r, para: d.codigo, origem: idNo(anteriores.at(-1), r), destino: idNo(i, d.codigo) })
      }
    }),
  )

  const relacionados = new Set()
  if (selecionada) {
    relacionados.add(selecionada)
    ligacoes.filter((l) => l.para === selecionada).forEach((l) => relacionados.add(l.de))
  }

  const nos = []
  etapas.forEach((etapa, i) => {
    const idEtapa = `etapa:${etapa.id}`
    nos.push({
      id: idEtapa,
      type: 'etapa',
      position: { x: D.margem + i * (D.etapaLargura + D.etapaGap), y: D.topo },
      width: D.etapaLargura,
      height: altura,
      style: { width: D.etapaLargura, height: altura },
      data: { etapa, destacada: etapa.id === etapaDestacada },
      draggable: false,
      selectable: false,
      focusable: false,
    })
    etapa.disciplinas.forEach((d, j) => {
      let destaque = 'normal'
      if (selecionada) destaque = d.codigo === selecionada ? 'selecionada' : relacionados.has(d.codigo) ? 'relacionada' : 'apagada'
      nos.push({
        id: idNo(i, d.codigo),
        type: 'disciplina',
        parentId: idEtapa,
        extent: 'parent',
        position: { x: D.pad, y: D.cabecalho + j * (D.noAltura + D.noGap) },
        width: D.noLargura,
        height: D.noAltura,
        data: { disciplina: d, etapaId: etapa.id, destaque, aoAbrir },
        draggable: false,
        selectable: false,
        focusable: false,
      })
    })
    if (etapa.recursoSugerido) {
      nos.push({
        id: `recurso:${etapa.id}`,
        type: 'recurso',
        parentId: idEtapa,
        extent: 'parent',
        position: { x: D.pad, y: altura - D.pad - D.recursoAltura },
        width: D.noLargura,
        height: D.recursoAltura,
        data: { recurso: etapa.recursoSugerido, apagado: Boolean(selecionada) },
        draggable: false,
        selectable: false,
        focusable: false,
      })
    }
  })

  const arestas = etapas.slice(1).map((etapa, i) => ({
    id: `seq:${etapas[i].id}->${etapa.id}`,
    source: `etapa:${etapas[i].id}`,
    target: `etapa:${etapa.id}`,
    type: 'straight',
    focusable: false,
    selectable: false,
    style: { stroke: COR_ARESTA, strokeWidth: 1.5, opacity: selecionada ? 0.3 : 1 },
    markerEnd: { type: MarkerType.ArrowClosed, color: COR_ARESTA, width: 16, height: 16 },
  }))

  // Pré-requisitos só aparecem quando uma das duas disciplinas está selecionada.
  if (selecionada) {
    for (const l of ligacoes) {
      if (l.para !== selecionada && l.de !== selecionada) continue
      const doSelecionado = l.para === selecionada
      arestas.push({
        id: `req:${l.origem}->${l.destino}`,
        source: l.origem,
        target: l.destino,
        focusable: false,
        selectable: false,
        zIndex: 10,
        style: {
          stroke: doSelecionado ? COR_DESTAQUE : COR_ARESTA,
          strokeWidth: doSelecionado ? 2 : 1,
          strokeDasharray: '5 4',
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: doSelecionado ? COR_DESTAQUE : COR_ARESTA },
      })
    }
  }

  const largura = D.margem * 2 + etapas.length * D.etapaLargura + Math.max(0, etapas.length - 1) * D.etapaGap
  return { nos, arestas, largura, altura: D.topo + altura + D.rodape }
}

function Grafo({ etapas, componentes, selecionada, etapaDestacada, etapaFoco, pedidoRolagem = 0, aoAbrir }) {
  const containerRef = useRef(null)
  const { setViewport } = useReactFlow()
  const { nos, arestas, largura, altura } = useMemo(
    () => montarGrafo(etapas, componentes, { selecionada, etapaDestacada, aoAbrir }),
    [etapas, componentes, selecionada, etapaDestacada, aoAbrir],
  )

  // Mostra a etapa indicada (e a anterior, para dar contexto) em zoom 1.
  const centralizar = useCallback(
    (indice, animar = true) => {
      const w = containerRef.current?.clientWidth ?? 0
      let x = -Math.max(0, indice - 1) * (D.etapaLargura + D.etapaGap)
      const minimo = Math.min(0, w - largura)
      // se faltar pouco para caber o fim da trilha, mostra até a última etapa inteira
      if (x - minimo < D.etapaLargura / 2) x = minimo
      x = Math.max(x, minimo)
      setViewport({ x, y: 0, zoom: 1 }, { duration: animar && !reduzMovimento() ? 300 : 0 })
    },
    [largura, setViewport],
  )

  const indiceFoco = Math.max(0, etapas.findIndex((e) => e.id === etapaFoco))
  const indiceFocoRef = useRef(indiceFoco)
  indiceFocoRef.current = indiceFoco
  useEffect(() => {
    centralizar(indiceFoco, false)
  }, [centralizar, indiceFoco, pedidoRolagem])

  // A largura muda depois da primeira pintura (barra de rolagem, gaveta): reposiciona sem animar.
  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    let largura = el.clientWidth
    const observador = new ResizeObserver(() => {
      if (el.clientWidth === largura) return
      largura = el.clientWidth
      centralizar(indiceFocoRef.current, false)
    })
    observador.observe(el)
    return () => observador.disconnect()
  }, [centralizar])

  // Foco por teclado em disciplina fora da vista: desfaz a rolagem nativa e move o grafo até ela.
  const aoFocar = (evento) => {
    const alvo = evento.target
    const etapaId = alvo.dataset?.etapaId
    if (!etapaId || !containerRef.current) return
    for (let el = alvo.parentElement; el && el !== containerRef.current; el = el.parentElement) {
      if (el.scrollLeft) el.scrollLeft = 0
      if (el.scrollTop) el.scrollTop = 0
    }
    const caixa = containerRef.current.getBoundingClientRect()
    const r = alvo.getBoundingClientRect()
    if (r.left < caixa.left || r.right > caixa.right) {
      centralizar(etapas.findIndex((e) => e.id === etapaId))
    }
  }

  return (
    <div
      ref={containerRef}
      onKeyDown={moverFocoComSetas}
      onFocus={aoFocar}
      data-vista-grafo
      className="relative overflow-hidden rounded-lg border border-border bg-background"
      style={{ height: altura }}
    >
      <ReactFlow
        nodes={nos}
        edges={arestas}
        nodeTypes={tiposDeNo}
        defaultViewport={{ x: 0, y: 0, zoom: 1 }}
        minZoom={0.4}
        maxZoom={1.5}
        nodesDraggable={false}
        nodesConnectable={false}
        nodesFocusable={false}
        edgesFocusable={false}
        elementsSelectable={false}
        disableKeyboardA11y
        zoomOnScroll={false}
        zoomOnDoubleClick={false}
        preventScrolling={false}
        panActivationKeyCode={null}
        selectionKeyCode={null}
        multiSelectionKeyCode={null}
        deleteKeyCode={null}
        zoomActivationKeyCode={null}
        ariaLabelConfig={ROTULOS_ARIA}
        onInit={() => centralizar(indiceFocoRef.current, false)}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1.5} color="#C9CACB" />
        <Panel position="top-right" className="!m-3 max-w-[calc(100%-24px)]">
          <LegendaSituacoes className="justify-end" />
        </Panel>
        <Controls
          position="bottom-left"
          showInteractive={false}
          fitViewOptions={{ padding: 0.05, maxZoom: 1 }}
          className="trilha-controles"
        />
      </ReactFlow>
    </div>
  )
}

export function GrafoTrilha(props) {
  return (
    <ReactFlowProvider>
      <Grafo {...props} />
    </ReactFlowProvider>
  )
}

export default GrafoTrilha
