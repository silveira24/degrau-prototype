// Mapa de Natal (Leaflet + OpenStreetMap) com o pin do aluno, o raio de busca e os pins das vagas.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Circle, MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { CompatBadge } from '@/components/common'
import { bairros, CENTRO_MAPA } from '@/data/locais'
import { formatarDistancia } from '@/lib/format'
import { COMPATIBILIDADES } from '@/lib/status'
import { cn } from '@/lib/utils'
import { iconeAluno, iconeVaga, rotuloPin } from './pins'
import './mapa.css'

const URL_TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATRIBUICAO = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
const COR_RAIO = '#45A3E2' // imd-blue-light: só preenchimento e decoração

const movimentoReduzido = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)

/**
 * Nomeia o mapa para leitores de tela, recalcula o tamanho quando o contêiner muda
 * (alternância mapa/lista no celular, redimensionamento) e controla as animações:
 * - o auto-pan do resumo (ao selecionar uma vaga) acontece de uma vez, sem animação: o mapa chega
 *   à posição final junto com a seleção, e um clique logo depois não acerta um pin ainda em movimento;
 * - `data-em-movimento` no contêiner marca pan/zoom em andamento (os testes esperam o mapa parar);
 * - ao desmontar (troca de perfil, saída da página) termina a animação de zoom antes do map.remove()
 *   do MapContainer: o Leaflet conclui o zoom num setTimeout e, com os panes já removidos, quebrava
 *   em `_leaflet_pos`.
 */
function ConfigurarMapa() {
  const map = useMap()
  useEffect(() => {
    const el = map.getContainer()
    el.setAttribute('role', 'region')
    el.setAttribute('aria-label', 'Mapa de vagas em Natal. Todas as vagas do mapa também estão na lista.')
    const obs = new ResizeObserver(() => map.invalidateSize())
    obs.observe(el)

    const inicio = () => el.setAttribute('data-em-movimento', '')
    const fim = () => el.removeAttribute('data-em-movimento')
    map.on('movestart zoomstart', inicio)
    map.on('moveend', fim)

    let autoPan = false
    const marcarAutoPan = () => {
      autoPan = true
    }
    map.on('autopanstart', marcarAutoPan)
    const panByOriginal = map.panBy
    map.panBy = function panBy(offset, opcoes) {
      const instantaneo = autoPan
      autoPan = false
      return panByOriginal.call(this, offset, instantaneo ? { ...opcoes, animate: false } : opcoes)
    }

    return () => {
      obs.disconnect()
      map.off('movestart zoomstart', inicio)
      map.off('moveend', fim)
      map.off('autopanstart', marcarAutoPan)
      map.panBy = panByOriginal
    }
  }, [map])
  // useLayoutEffect: a limpeza roda antes dos efeitos passivos, portanto antes do map.remove() do MapContainer
  useLayoutEffect(
    () => () => {
      map.stop()
      if (map._animatingZoom) map._onZoomTransitionEnd() // API interna do Leaflet 1.9
    },
    [map],
  )
  return null
}

/**
 * Enquadra o aluno, as vagas mostradas e o círculo do raio sempre que o resultado dos filtros muda.
 * Com o mapa escondido (aba Lista no celular), espera ele aparecer para calcular com o tamanho certo.
 * O primeiro enquadramento (e todos, com prefers-reduced-motion) é instantâneo: o mapa já abre na
 * posição final, sem um zoom animado em andamento quando o aluno (ou o teste) clica num pin.
 */
function Enquadrar({ origem, raioKm, itens, mapaVisivel }) {
  const map = useMap()
  const enquadrado = useRef(null)
  const chave = `${origem.lat},${origem.lng}|${raioKm}|${itens.map((i) => i.vaga.id).join(',')}`
  useEffect(() => {
    if (!mapaVisivel || enquadrado.current === chave) return
    const animar = enquadrado.current != null && !movimentoReduzido()
    enquadrado.current = chave
    map.invalidateSize()
    const pontos = [[origem.lat, origem.lng], ...itens.map(({ vaga }) => [vaga.lat, vaga.lng])]
    if (raioKm != null) {
      // limites do círculo calculados sem depender do tamanho atual do mapa
      const dLat = raioKm / 111.32
      const dLng = raioKm / (111.32 * Math.cos((origem.lat * Math.PI) / 180))
      pontos.push([origem.lat - dLat, origem.lng - dLng], [origem.lat + dLat, origem.lng + dLng])
    }
    if (pontos.length === 1) {
      map.setView(pontos[0], CENTRO_MAPA.zoom + 1, { animate: animar })
      return
    }
    // folga para o rótulo embaixo dos pins e para a legenda no canto superior direito
    map.fitBounds(pontos, { paddingTopLeft: [48, 56], paddingBottomRight: [128, 40], maxZoom: 15, animate: animar })
  }, [map, chave, mapaVisivel]) // pontos e raio já estão na chave
  return null
}

function PinAluno({ origem }) {
  const ref = useRef(null)
  const rotulo = `Sua posição: ${origem.nome}`
  useEffect(() => {
    const el = ref.current?.getElement()
    if (!el) return
    el.setAttribute('role', 'img')
    el.setAttribute('aria-label', rotulo)
    el.dataset.pinAluno = ''
  }, [rotulo])
  const posicao = useMemo(() => [origem.lat, origem.lng], [origem.lat, origem.lng])
  return <Marker ref={ref} position={posicao} icon={iconeAluno} interactive={false} keyboard={false} zIndexOffset={-500} />
}

function ResumoPopup({ item }) {
  const { vaga, compat, distanciaKm } = item
  const bairro = bairros[vaga.bairro]?.nome ?? vaga.bairro
  return (
    <div className="flex w-60 flex-col gap-2" data-resumo-mapa={vaga.id}>
      <div className="flex flex-col">
        <p className="text-h3">{vaga.titulo}</p>
        <p className="text-small text-muted-foreground tabular-nums">
          {[vaga.empresa, bairro, formatarDistancia(distanciaKm)].join(' · ')}
        </p>
      </div>
      <CompatBadge curto compat={compat} />
      <Link
        to={`/vagas/${vaga.id}`}
        className="foco inline-flex min-h-11 w-fit items-center gap-1 rounded-md font-medium text-imd-blue-dark md:min-h-10 underline-offset-4 hover:underline"
      >
        Ver detalhes
        <ArrowRight aria-hidden="true" className="size-4" />
        <span className="sr-only">: {vaga.titulo}</span>
      </Link>
    </div>
  )
}

function PinVaga({ item, selecionada, mapaVisivel, selecionadaRef, onSelecionar }) {
  const map = useMap()
  const ref = useRef(null)
  const { vaga, compat } = item
  const icone = iconeVaga(vaga.areaId, compat.nivel)
  const rotulo = rotuloPin(item)
  // identidade estável: o react-leaflet chama setLatLng a cada posição nova, e com o resumo aberto isso
  // reposiciona o popup e refaz o auto-pan (interrompendo o anterior) a cada render
  const posicao = useMemo(() => [vaga.lat, vaga.lng], [vaga.lat, vaga.lng])

  // aria-label, marcação para os testes e estado de seleção no elemento do pin
  useEffect(() => {
    const el = ref.current?.getElement()
    if (!el) return
    el.setAttribute('aria-label', rotulo)
    el.setAttribute('aria-pressed', String(selecionada))
    el.removeAttribute('title')
    el.dataset.vagaPin = vaga.id
    el.dataset.compatibilidade = compat.nivel
    el.classList.toggle('pin-selecionado', selecionada)
  }, [icone, rotulo, selecionada, vaga.id, compat.nivel])

  // seleção vinda da lista: abre o resumo (com o mapa visível, para o auto-pan calcular certo) ou fecha
  useEffect(() => {
    const marker = ref.current
    if (!marker) return
    if (!selecionada) {
      if (marker.isPopupOpen()) marker.closePopup()
      return
    }
    if (!mapaVisivel) return
    map.invalidateSize()
    if (!marker.isPopupOpen()) marker.openPopup()
  }, [map, selecionada, mapaVisivel])

  // Esc no pin ou dentro do resumo fecha o resumo e devolve o foco ao pin
  useEffect(() => {
    if (!selecionada) return
    const aoTeclar = (e) => {
      if (e.key !== 'Escape') return
      const marker = ref.current
      const pinEl = marker?.getElement()
      const popupEl = marker?.getPopup()?.getElement()
      const ativo = document.activeElement
      if (!pinEl || !(ativo === pinEl || popupEl?.contains(ativo))) return
      e.preventDefault()
      e.stopPropagation()
      marker.closePopup()
      pinEl.focus()
    }
    document.addEventListener('keydown', aoTeclar, true)
    return () => document.removeEventListener('keydown', aoTeclar, true)
  }, [selecionada])

  // O resumo aberto é a fonte da verdade da seleção feita no pin: o bindPopup do Leaflet abre e fecha o resumo
  // no clique (e no Enter) e a seleção acompanha, sem um handler de clique competindo com ele.
  const aoAbrir = () => {
    if (selecionadaRef.current !== vaga.id) onSelecionar(vaga.id)
    // aberto pelo próprio pin (clique ou Enter, com o foco nele): o foco vai para "Ver detalhes"
    const pinEl = ref.current?.getElement()
    if (!pinEl || document.activeElement !== pinEl) return
    let tentativas = 10 // o conteúdo do popup é renderizado pelo React logo depois do evento
    const focar = () => {
      const link = ref.current?.getPopup()?.getElement()?.querySelector('a[href]')
      if (link) link.focus()
      else if (tentativas-- > 0) requestAnimationFrame(focar)
    }
    requestAnimationFrame(focar)
  }
  const aoFechar = () => {
    // fechar o resumo (X, Esc ou clicar de novo no pin) tira a seleção, se ainda for esta vaga
    if (selecionadaRef.current === vaga.id) onSelecionar(null)
    // o foco estava no resumo (ex.: botão X): volta para o pin
    const popupEl = ref.current?.getPopup()?.getElement()
    if (popupEl?.contains(document.activeElement)) ref.current?.getElement()?.focus()
  }
  // handlers com identidade estável (lendo a versão atual por ref): o react-leaflet não tira e recoloca
  // os ouvintes do marcador a cada render
  const handlersRef = useRef(null)
  handlersRef.current = { aoAbrir, aoFechar }
  const eventHandlers = useMemo(
    () => ({
      popupopen: (e) => handlersRef.current.aoAbrir(e),
      popupclose: (e) => handlersRef.current.aoFechar(e),
    }),
    [],
  )

  return (
    <Marker
      ref={ref}
      position={posicao}
      icon={icone}
      zIndexOffset={selecionada ? 1000 : 0}
      eventHandlers={eventHandlers}
    >
      <Popup maxWidth={280} minWidth={240} autoPanPadding={[24, 24]}>
        <ResumoPopup item={item} />
      </Popup>
    </Marker>
  )
}

const ITENS_LEGENDA = [
  ...Object.values(COMPATIBILIDADES).map(({ id, rotulo, Icone, texto }) => ({ id, rotulo, texto, marca: <Icone aria-hidden="true" className="size-3.5" /> })),
  {
    id: 'voce',
    rotulo: 'Você',
    texto: 'text-imd-blue',
    marca: <span aria-hidden="true" className="mx-px size-3 rounded-full border-2 border-white bg-imd-blue ring-2 ring-imd-blue-light" />,
  },
]

/** Legenda dos pins: sobre o mapa no desktop; abaixo dele no celular, para não cobrir o resumo aberto. */
function Legenda({ className, horizontal = false }) {
  return (
    <div className={cn('flex gap-x-3 gap-y-0', horizontal ? 'flex-row flex-wrap items-center' : 'flex-col', className)}>
      <p className="text-small font-medium">{horizontal ? 'Compatibilidade:' : 'Compatibilidade'}</p>
      <ul className={cn('flex gap-x-3', horizontal ? 'flex-row flex-wrap' : 'flex-col')}>
        {ITENS_LEGENDA.map(({ id, rotulo, texto, marca }) => (
          <li key={id} className={`flex items-center gap-1.5 text-small ${texto}`}>
            {marca}
            {rotulo}
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * - `itens`: resultado de filtrarVagas()
 * - `origem`: { nome, lat, lng } do aluno; `raioKm`: número ou null (toda a região)
 * - `selecionadaId`, `onSelecionar(id | null)`, `mapaVisivel` (false enquanto a lista ocupa a tela no celular)
 */
export function MapaVagas({ itens, origem, raioKm, selecionadaId, onSelecionar, mapaVisivel = true }) {
  // seleção atual lida nos eventos do Leaflet: um popupclose disparado durante a troca de seleção
  // (o Leaflet fecha o resumo anterior ao abrir o novo) só limpa a seleção se ela ainda for daquela vaga
  const selecionadaRef = useRef(selecionadaId)
  selecionadaRef.current = selecionadaId
  const [reduzir] = useState(movimentoReduzido)

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="mapa-vagas relative min-h-0 flex-1 overflow-hidden rounded-lg border border-border">
        <MapContainer
          center={[CENTRO_MAPA.lat, CENTRO_MAPA.lng]}
          zoom={CENTRO_MAPA.zoom}
          zoomSnap={0.5}
          // com prefers-reduced-motion, zoom e fade sem animação (lido ao criar o mapa)
          zoomAnimation={!reduzir}
          markerZoomAnimation={!reduzir}
          fadeAnimation={!reduzir}
          className="h-full w-full"
        >
          <TileLayer url={URL_TILES} attribution={ATRIBUICAO} />
          <ConfigurarMapa />
          <Enquadrar origem={origem} raioKm={raioKm} itens={itens} mapaVisivel={mapaVisivel} />
          {raioKm != null && (
            <Circle
              center={[origem.lat, origem.lng]}
              radius={raioKm * 1000}
              interactive={false}
              pathOptions={{ color: COR_RAIO, weight: 2, fillColor: COR_RAIO, fillOpacity: 0.08 }}
            />
          )}
          <PinAluno origem={origem} />
          {itens.map((item) => (
            <PinVaga
              key={item.vaga.id}
              item={item}
              selecionada={item.vaga.id === selecionadaId}
              mapaVisivel={mapaVisivel}
              selecionadaRef={selecionadaRef}
              onSelecionar={onSelecionar}
            />
          ))}
        </MapContainer>
        <Legenda className="pointer-events-none absolute top-3 right-3 z-[1000] rounded-lg border border-border bg-surface/95 px-3 py-2 shadow-md max-md:hidden" />
      </div>
      <Legenda horizontal className="md:hidden" />
    </div>
  )
}

export default MapaVagas
