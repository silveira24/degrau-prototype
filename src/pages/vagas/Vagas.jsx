// E6 Mapa de vagas (UC 05): mapa de Natal com os pins, filtros e a lista ao lado (abas no celular).
import { useMemo, useState } from 'react'
import { MapPinOff } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { posicaoDoBairro } from '@/data/locais'
import { cn } from '@/lib/utils'
import { useAlunoAtual, useStore } from '@/store'
import { AlternarVisao, idAba, idPainel, useCelular } from './AlternarVisao'
import { filtrarVagas, filtrosIguais, filtrosPadrao, raioKm, raioMaior } from './filtros'
import { FiltrosVagas } from './FiltrosVagas'
import { ListaVagas } from './ListaVagas'
import { MapaVagas } from './MapaVagas'

function SemResultados({ filtros, padrao, onChange }) {
  const maior = raioMaior(filtros.raio)
  const soRaio = raioKm(filtros.raio) != null
  return (
    <EmptyState
      Icone={MapPinOff}
      titulo={soRaio ? 'Nenhuma vaga neste raio' : 'Nenhuma vaga com esses filtros'}
      descricao="Tente ampliar a distância ou mudar a área, o nível ou a modalidade."
      acao={
        <div className="flex flex-wrap justify-center gap-2">
          {maior && (
            <Button onClick={() => onChange({ ...filtros, raio: maior.valor })}>
              {maior.km != null ? `Ampliar para ${maior.km} km` : 'Ver toda a região'}
            </Button>
          )}
          {!filtrosIguais(filtros, padrao) && (
            <Button variant="outline" onClick={() => onChange(padrao)}>
              Limpar filtros
            </Button>
          )}
        </div>
      }
      className="h-full"
    />
  )
}

function MapaDeVagas({ aluno }) {
  const catalogo = useStore((s) => s.catalogo)
  const padrao = useMemo(() => filtrosPadrao(aluno), [aluno])
  const [filtros, setFiltrosEstado] = useState(padrao)
  const [selecionadaId, setSelecionadaId] = useState(null)
  // conta as mudanças de filtro: a contagem é anunciada de novo mesmo quando o texto se repete
  const [anuncio, setAnuncio] = useState(0)
  const setFiltros = (novos) => {
    setFiltrosEstado(novos)
    setSelecionadaId(null)
    setAnuncio((n) => n + 1)
  }
  const celular = useCelular()
  const [aba, setAba] = useState('lista')

  const origem = posicaoDoBairro(aluno?.bairro)
  const itens = useMemo(
    () => filtrarVagas(catalogo.vagas, { origem, aluno, catalogo, filtros }),
    [catalogo, origem, aluno, filtros],
  )
  // garantia extra: a seleção só vale enquanto a vaga passa nos filtros
  const selecionada = itens.some((i) => i.vaga.id === selecionadaId) ? selecionadaId : null

  const mapaVisivel = !celular || aba === 'mapa'
  const listaVisivel = !celular || aba === 'lista'
  const painel = (id) =>
    celular ? { id: idPainel(id), role: 'tabpanel', 'aria-labelledby': idAba(id), hidden: aba !== id } : {}

  return (
    <>
      <PageHeader
        titulo="Vagas perto de você"
        descricao={`Estágio e júnior em Natal, a partir de ${origem.nome}. Escolha um pin ou um cartão para ver o resumo.`}
      />
      <div className="-mt-4 flex flex-col gap-4">
        <FiltrosVagas
          filtros={filtros}
          onChange={setFiltros}
          total={itens.length}
          anuncio={anuncio}
          alterados={!filtrosIguais(filtros, padrao)}
          onLimpar={() => setFiltros(padrao)}
        />
        {celular && <AlternarVisao aba={aba} onChange={setAba} />}
        <div className="grid gap-4 md:h-[max(520px,calc(100svh-21rem))] md:grid-cols-[minmax(0,1fr)_360px]">
          {/* o mapa fica montado no celular (só escondido) para não recriar o Leaflet a cada troca de aba */}
          <div {...painel('mapa')} className={cn('h-[65svh] min-h-[360px] md:h-full', !mapaVisivel && 'hidden')}>
            <MapaVagas
              itens={itens}
              origem={origem}
              raioKm={raioKm(filtros.raio)}
              selecionadaId={selecionada}
              onSelecionar={setSelecionadaId}
              mapaVisivel={mapaVisivel}
            />
          </div>
          <div
            {...painel('lista')}
            {...(!celular && { role: 'region', 'aria-label': 'Vagas encontradas' })}
            className={cn('min-h-0 md:-mr-2 md:overflow-y-auto md:pr-2', !listaVisivel && 'hidden')}
          >
            {itens.length === 0 ? (
              <SemResultados filtros={filtros} padrao={padrao} onChange={setFiltros} />
            ) : (
              <ListaVagas
                itens={itens}
                salvas={aluno?.vagasSalvas}
                selecionadaId={selecionada}
                onSelecionar={setSelecionadaId}
                onVerNoMapa={celular ? () => setAba('mapa') : undefined}
                rolarAteSelecionada={listaVisivel}
              />
            )}
          </div>
        </div>
      </div>
    </>
  )
}

export default function Vagas() {
  const aluno = useAlunoAtual()
  // trocar de aluno ou de área recomeça com os filtros padrão
  return <MapaDeVagas key={`${aluno?.id}:${aluno?.areaId}`} aluno={aluno} />
}
