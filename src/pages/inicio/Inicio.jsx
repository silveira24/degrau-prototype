// Página provisória (E1 + E2): o E8 substitui pelo Início completo (próximo passo, vagas compatíveis perto, atalhos).
// Por enquanto mostra, com os dados reais do E2, a área, o progresso na trilha e as vagas da área com a compatibilidade.
import { useMemo } from 'react'
import { BadgeCheck, Briefcase, Footprints, Route as IconeRota } from 'lucide-react'
import { AreaChip, EmptyState, PageHeader, ProgressBar, StatCard, VagaCard } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'
import { formatarCH, nomeCurto, plural } from '@/lib/format'
import { progressoTrilha } from '@/lib/trilha'
import { avaliarVaga } from '@/lib/compatibilidade'
import { distanciaKm } from '@/lib/geo'
import { bairros, posicaoDoBairro } from '@/data/locais'

export default function Inicio() {
  const aluno = useAlunoAtual()
  const catalogo = useStore((s) => s.catalogo)
  const area = aluno?.areaId ? catalogo.areas[aluno.areaId] : null

  const progresso = useMemo(() => progressoTrilha(aluno, aluno?.areaId, catalogo), [aluno, catalogo])

  const vagasDaArea = useMemo(() => {
    if (!aluno || !area) return []
    const origem = posicaoDoBairro(aluno.bairro)
    return catalogo.vagas
      .filter((v) => v.areaId === area.id)
      .map((vaga) => ({ vaga, compat: avaliarVaga(vaga, aluno, catalogo), km: distanciaKm(origem, vaga) }))
      .sort((a, b) => b.compat.percentual - a.compat.percentual || a.km - b.km)
  }, [aluno, area, catalogo])

  if (!aluno) return null

  const etapaAtual = area?.etapas.find((e) => e.id === progresso.etapaAtual)
  const altas = vagasDaArea.filter((v) => v.compat.nivel === 'alta').length
  const proximo = progresso.proximoPasso

  return (
    <>
      <PageHeader
        titulo={`Olá, ${nomeCurto(aluno.nome)}`}
        descricao="Resumo provisório da sua trilha e das vagas da sua área. A tela inicial completa chega no E8."
      >
        {area && <AreaChip areaId={area.id} className="mt-1" />}
      </PageHeader>

      {!area ? (
        <EmptyState Icone={Footprints} titulo="Escolha uma área para ver sua trilha" />
      ) : (
        <>
          <section aria-labelledby="t-indicadores" className="flex flex-col gap-4">
            <h2 id="t-indicadores" className="sr-only">Indicadores</h2>
            <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <StatCard
                rotulo="Progresso da trilha"
                valor={`${progresso.percentual}%`}
                contexto={`${progresso.etapasConcluidas} de ${progresso.totalEtapas} etapas · ${formatarCH(progresso.chCumprida)} de ${formatarCH(progresso.chTotal)}`}
                Icone={IconeRota}
              >
                <ProgressBar valor={progresso.percentual} rotulo="Carga horária cumprida" />
              </StatCard>
              <StatCard
                rotulo="Etapa atual"
                valor={etapaAtual ? area.etapas.indexOf(etapaAtual) + 1 : '—'}
                contexto={
                  etapaAtual
                    ? `${etapaAtual.titulo}${proximo.length ? ` · próximo passo: ${proximo.join(', ')}` : ''}`
                    : 'Trilha concluída'
                }
                Icone={Footprints}
              />
              <StatCard
                rotulo="Vagas com alta compatibilidade"
                valor={altas}
                contexto={`de ${plural(vagasDaArea.length, 'vaga')} em ${area.nome}`}
                Icone={BadgeCheck}
              />
            </div>
          </section>

          <section aria-labelledby="t-vagas" className="flex flex-col gap-4">
            <h2 id="t-vagas" className="text-h2">Vagas de {area.nome}</h2>
            {vagasDaArea.length === 0 ? (
              <EmptyState Icone={Briefcase} titulo="Nenhuma vaga nesta área" />
            ) : (
              <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {vagasDaArea.map(({ vaga, compat, km }) => (
                  <li key={vaga.id}>
                    <VagaCard
                      vaga={vaga}
                      compat={compat}
                      distanciaKm={km}
                      bairroNome={bairros[vaga.bairro]?.nome}
                      salva={aluno.vagasSalvas.includes(vaga.id)}
                      to={`/vagas/${vaga.id}`}
                      className="h-full"
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  )
}
