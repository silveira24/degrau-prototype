// Placeholder do E1: o E7 substitui pelo detalhe com requisitos, compatibilidade, salvar e candidatar.
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Bookmark, SearchX } from 'lucide-react'
import { AreaChip, EmptyState, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'
import { useAlunoAtual, useStore } from '@/store'
import { formatarModalidade, formatarMoeda, formatarNivel } from '@/lib/format'

export default function VagaDetalhe() {
  const { id } = useParams()
  const vaga = useStore((s) => s.catalogo.vagas.find((v) => v.id === id))
  const aluno = useAlunoAtual()
  const alternarVagaSalva = useStore((s) => s.alternarVagaSalva)

  if (!vaga) {
    return (
      <EmptyState
        Icone={SearchX}
        titulo="Vaga não encontrada"
        acao={
          <Button asChild variant="outline">
            <Link to="/vagas">Voltar para as vagas</Link>
          </Button>
        }
      />
    )
  }

  const salva = aluno?.vagasSalvas.includes(vaga.id)

  return (
    <>
      <Button asChild variant="link" className="w-fit px-0">
        <Link to="/vagas">
          <ArrowLeft aria-hidden="true" />
          Voltar para as vagas
        </Link>
      </Button>
      <PageHeader
        titulo={vaga.titulo}
        descricao={`${vaga.empresa} · ${formatarNivel(vaga.nivel)} · ${formatarModalidade(vaga.modalidade)} · ${formatarMoeda(vaga.remuneracao)}`}
        acoes={
          <Button variant="outline" aria-pressed={salva} onClick={() => alternarVagaSalva(aluno.id, vaga.id)}>
            <Bookmark aria-hidden="true" className={salva ? 'fill-imd-blue text-imd-blue' : ''} />
            {salva ? 'Vaga salva' : 'Salvar vaga'}
          </Button>
        }
      >
        <AreaChip areaId={vaga.areaId} className="mt-1" />
      </PageHeader>
      <p className="text-muted-foreground">Requisitos e compatibilidade em construção (E7).</p>
    </>
  )
}
