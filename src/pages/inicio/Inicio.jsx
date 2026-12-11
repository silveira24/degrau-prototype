// E8 Início (UC 04, UC 05): área, progresso da trilha, próximo passo, vagas compatíveis perto,
// vagas salvas, candidaturas e atalhos. Os números vêm das mesmas funções da trilha (E5) e do mapa (E6).
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'
import { AreaChip, EmptyState, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { posicaoDoBairro } from '@/data/locais'
import { nomeCurto } from '@/lib/format'
import { useAlunoAtual, useStore } from '@/store'
import { candidaturasDoAluno, resumoTrilha, vagasPerto, vagasPorId } from './dadosInicio'
import { CartaoProgresso, CartaoProximoPasso } from './ProgressoTrilha'
import { Candidaturas, VagasPerto, VagasSalvas } from './VagasInicio'
import { Atalhos } from './Atalhos'

function descricao(trilha) {
  if (!trilha) return 'Escolha uma área de atuação para montar sua trilha e ver as vagas que combinam com você.'
  const { etapaAtual, progresso, area } = trilha
  if (!etapaAtual) return `Você concluiu a trilha de ${area.nome}. Veja as vagas que combinam com você em Natal.`
  return `Você está na etapa ${etapaAtual.numero} de ${progresso.totalEtapas} da trilha de ${area.nome}. Um degrau de cada vez: veja o próximo passo e as vagas perto de você.`
}

export default function Inicio() {
  const aluno = useAlunoAtual()
  const catalogo = useStore((s) => s.catalogo)

  const trilha = useMemo(() => resumoTrilha(aluno, catalogo), [aluno, catalogo])
  const perto = useMemo(() => vagasPerto(aluno, catalogo), [aluno, catalogo])
  const salvas = useMemo(() => vagasPorId(aluno?.vagasSalvas, aluno, catalogo), [aluno, catalogo])
  const candidaturas = useMemo(() => candidaturasDoAluno(aluno, catalogo), [aluno, catalogo])

  if (!aluno) return null
  const origem = posicaoDoBairro(aluno.bairro)

  return (
    <>
      <PageHeader titulo={`Olá, ${nomeCurto(aluno.nome)}`} descricao={descricao(trilha)}>
        {trilha && <AreaChip areaId={trilha.area.id} className="mt-1" />}
      </PageHeader>

      {trilha ? (
        <>
          <section aria-labelledby="trilha-inicio-titulo" data-trilha-inicio className="grid gap-4 lg:grid-cols-3">
            <h2 id="trilha-inicio-titulo" className="sr-only">
              Sua trilha
            </h2>
            <CartaoProgresso progresso={trilha.progresso} etapas={trilha.etapas} />
            <CartaoProximoPasso
              etapaAtual={trilha.etapaAtual}
              proximoPasso={trilha.proximoPasso}
              emAndamento={trilha.emAndamento}
              className="lg:col-span-2"
            />
          </section>
          <VagasPerto area={trilha.area} perto={perto} origem={origem} salvas={aluno.vagasSalvas} />
        </>
      ) : (
        // a rota redireciona quem não tem área para /area; isto só aparece se a área sumir com a página aberta
        <EmptyState
          Icone={Compass}
          titulo="Escolha uma área para ver sua trilha"
          descricao="A trilha, o próximo passo e as vagas mais compatíveis dependem da área escolhida."
          acao={
            <Button asChild>
              <Link to="/area">Escolher área</Link>
            </Button>
          }
        />
      )}

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <div className="flex flex-col gap-8 lg:col-span-2">
          <VagasSalvas itens={salvas} />
          <Candidaturas itens={candidaturas} />
        </div>
        <Atalhos semArea={!trilha} />
      </div>
    </>
  )
}
