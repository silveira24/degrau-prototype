// Placeholder do E1: o E4 substitui pelos três cartões de área, lista de disciplinas e confirmação de troca.
import { useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { AreaChip, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { useAlunoAtual, useStore } from '@/store'

export default function Area() {
  const aluno = useAlunoAtual()
  const areas = useStore((s) => s.catalogo.areas)
  const definirArea = useStore((s) => s.definirArea)
  const navigate = useNavigate()

  const selecionar = (areaId) => {
    definirArea(aluno.id, areaId)
    navigate('/trilha')
  }

  return (
    <>
      <PageHeader titulo="Escolha sua área" descricao="Em construção (E4). Por enquanto, dá para selecionar uma área para seguir." />
      <ul className="grid gap-4 md:grid-cols-3">
        {Object.values(areas).map((area) => {
          const atual = aluno?.areaId === area.id
          return (
            <li key={area.id} data-area-card={area.id} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-6">
              <AreaChip areaId={area.id} />
              <h2 className="flex items-center gap-2 text-h2">
                {area.nome}
                {atual && <Check aria-label="Área atual" role="img" className="size-5 text-imd-blue" />}
              </h2>
              <p className="text-muted-foreground">{area.descricao}</p>
              <Button className="mt-auto" disabled={atual} onClick={() => selecionar(area.id)}>
                {atual ? 'Área atual' : 'Selecionar'}
              </Button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
