// Placeholder do E1: o E8 substitui por resumo do aluno, próximo passo e vagas compatíveis.
// Por enquanto mostra os componentes comuns do sistema, para conferência visual contra o DESIGN.md.
import { Footprints, Route as IconeRota } from 'lucide-react'
import {
  AreaChip,
  CompatBadge,
  CourseCard,
  EmptyState,
  PageHeader,
  ProgressBar,
  StatCard,
  StatusBadge,
  VagaCard,
} from '@/components/common'
import { Button } from '@/components/ui/button'
import { useAlunoAtual, useStore } from '@/store'
import { nomeCurto } from '@/lib/format'

const SITUACOES = ['aprovada', 'andamento', 'liberada', 'bloqueada', 'reprovada', 'recomendada']

export default function Inicio() {
  const aluno = useAlunoAtual()
  const vagas = useStore((s) => s.catalogo.vagas)
  const componentes = useStore((s) => s.catalogo.componentes)
  const exemplo = Object.values(componentes)[0] ?? { codigo: 'IMD0029', nome: 'ESTRUTURA DE DADOS BÁSICAS I', ch: 60 }

  return (
    <>
      <PageHeader
        titulo={`Olá, ${nomeCurto(aluno?.nome)}`}
        descricao="Tela inicial em construção (E8). Abaixo, os componentes comuns do sistema."
      />

      <section aria-labelledby="t-indicadores" className="flex flex-col gap-4">
        <h2 id="t-indicadores" className="text-h2">Indicadores</h2>
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard rotulo="Progresso da trilha" valor="53%" contexto="3 de 5 etapas" Icone={IconeRota}>
            <ProgressBar
              rotulo="Carga horária"
              segmentos={[
                { valor: 45, rotulo: 'Concluídas' },
                { valor: 8, rotulo: 'Em andamento' },
              ]}
            />
          </StatCard>
          <StatCard rotulo="Disciplinas cursadas" valor={aluno?.historico.length ?? 0} contexto="no histórico" />
          <StatCard rotulo="Vagas salvas" valor={aluno?.vagasSalvas.length ?? 0} contexto="de todas as áreas" />
          <StatCard rotulo="Candidaturas" valor={aluno?.candidaturas.length ?? 0} contexto="registradas" />
        </div>
      </section>

      <section aria-labelledby="t-selos" className="flex flex-col gap-4">
        <h2 id="t-selos" className="text-h2">Selos</h2>
        <div className="flex flex-wrap gap-2">
          {SITUACOES.map((s) => (
            <StatusBadge key={s} situacao={s} />
          ))}
          <StatusBadge situacao="aprovada" equivalencia="IMD0030" />
        </div>
        <div className="flex flex-wrap gap-2">
          <CompatBadge atendidos={5} total={5} />
          <CompatBadge atendidos={3} total={5} />
          <CompatBadge atendidos={1} total={5} />
          <AreaChip areaId="web" />
          <AreaChip areaId="dados" />
          <AreaChip areaId="seguranca" />
        </div>
      </section>

      <section aria-labelledby="t-cartoes" className="flex flex-col gap-4">
        <h2 id="t-cartoes" className="text-h2">Cartões</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <CourseCard componente={exemplo} situacao="aprovada" areaId="web" nivel={1} natureza="obrigatoria" onClick={() => {}} />
          <CourseCard codigo="IMD0029" nome="ESTRUTURA DE DADOS BÁSICAS I" ch={60} nivel={2} natureza="obrigatoria" situacao="recomendada" areaId="web" />
          <CourseCard codigo="IMD0401" nome="BANCO DE DADOS" ch={60} situacao="bloqueada" compacto />
          {vagas.slice(0, 1).map((v) => (
            <VagaCard
              key={v.id}
              vaga={v}
              compat={{ atendidos: [1, 2, 3], faltando: [{}, {}], percentual: 60, nivel: 'parcial' }}
              distanciaKm={2.4}
              bairroNome="Lagoa Nova"
              salva
              to={`/vagas/${v.id}`}
            />
          ))}
          <VagaCard
            vaga={{ id: 'exemplo', titulo: 'Júnior em Dados', empresa: 'Analítica Potiguar', areaId: 'dados', nivel: 'junior', modalidade: 'remoto', bairro: 'Tirol', remuneracao: 3500 }}
            compat={{ atendidos: [1, 2, 3, 4], faltando: [], percentual: 100 }}
            distanciaKm={5.1}
          />
        </div>
      </section>

      <EmptyState
        Icone={Footprints}
        titulo="Escolha uma área para ver sua trilha"
        descricao="Exemplo de estado vazio, com uma frase curta e uma ação."
        acao={<Button>Escolher área</Button>}
      />
    </>
  )
}
