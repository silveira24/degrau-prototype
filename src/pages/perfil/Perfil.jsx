// Placeholder do E1: o E9 substitui pela edição de disciplinas cursadas e bairro.
import { BookOpen } from 'lucide-react'
import { AreaChip, CourseCard, EmptyState, PageHeader } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'
import { formatarPeriodo } from '@/lib/format'
import { bairros } from '@/data/locais'

const SITUACAO_HISTORICO = { aprovado: 'aprovada', reprovado: 'reprovada', andamento: 'andamento' }

export default function Perfil() {
  const aluno = useAlunoAtual()
  const componentes = useStore((s) => s.catalogo.componentes)
  if (!aluno) return null

  return (
    <>
      <PageHeader titulo={aluno.nome} descricao={`${aluno.curso} · ${formatarPeriodo(aluno.periodo)} · ${bairros[aluno.bairro]?.nome ?? aluno.bairro}`}>
        {aluno.areaId && <AreaChip areaId={aluno.areaId} className="mt-1" />}
      </PageHeader>
      <section aria-labelledby="t-cursadas" className="flex flex-col gap-4">
        <h2 id="t-cursadas" className="text-h2">Disciplinas cursadas</h2>
        {aluno.historico.length === 0 ? (
          <EmptyState Icone={BookOpen} titulo="Nenhuma disciplina no histórico" descricao="A edição do histórico chega no E9." />
        ) : (
          <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {aluno.historico.map((h) => (
              <li key={`${h.codigo}-${h.periodo}`}>
                <CourseCard
                  codigo={h.codigo}
                  nome={componentes[h.codigo]?.nome ?? h.codigo}
                  ch={componentes[h.codigo]?.ch}
                  situacao={SITUACAO_HISTORICO[h.situacao]}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
