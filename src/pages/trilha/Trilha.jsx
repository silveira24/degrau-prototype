// Placeholder do E1: o E5 substitui pela trilha com React Flow.
import { Route as IconeRota } from 'lucide-react'
import { AreaChip, EmptyState, PageHeader } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'

export default function Trilha() {
  const aluno = useAlunoAtual()
  const area = useStore((s) => s.catalogo.areas[aluno?.areaId])

  return (
    <>
      <PageHeader titulo={area?.nome ?? 'Sua trilha'} descricao="Etapas em sequência, com a situação de cada disciplina.">
        {aluno?.areaId && <AreaChip areaId={aluno.areaId} className="mt-1" />}
      </PageHeader>
      <EmptyState Icone={IconeRota} titulo="Trilha em construção" descricao="A trilha de conhecimento chega no E5." />
    </>
  )
}
