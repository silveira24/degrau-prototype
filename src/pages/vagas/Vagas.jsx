// Placeholder do E1: o E6 substitui pelo mapa de Natal (Leaflet), filtros e lista.
import { MapPin } from 'lucide-react'
import { EmptyState, PageHeader, VagaCard } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'

export default function Vagas() {
  const aluno = useAlunoAtual()
  const vagas = useStore((s) => s.catalogo.vagas)

  return (
    <>
      <PageHeader titulo="Vagas em Natal" descricao="Mapa em construção (E6). Por enquanto, a lista de vagas." />
      {vagas.length === 0 ? (
        <EmptyState Icone={MapPin} titulo="Nenhuma vaga cadastrada" />
      ) : (
        <ul className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {vagas.map((vaga) => (
            <li key={vaga.id}>
              <VagaCard vaga={vaga} to={`/vagas/${vaga.id}`} salva={aluno?.vagasSalvas.includes(vaga.id)} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
