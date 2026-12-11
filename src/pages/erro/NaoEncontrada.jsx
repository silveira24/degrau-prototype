// Rota inexistente (E10): aviso amigável dentro do layout, com caminho de volta.
import { Link, useLocation } from 'react-router-dom'
import { House, MapPin, SearchX } from 'lucide-react'
import { EmptyState, PageHeader } from '@/components/common'
import { Button } from '@/components/ui/button'

export default function NaoEncontrada() {
  const { pathname } = useLocation()
  return (
    <>
      <PageHeader titulo="Página não encontrada" descricao="O endereço pode ter mudado ou ter sido digitado errado." />
      <EmptyState
        Icone={SearchX}
        titulo={`Não há nada em ${pathname}`}
        descricao="Volte ao Início para ver sua trilha e as vagas perto de você."
        acao={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link to="/">
                <House aria-hidden="true" />
                Voltar ao Início
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/vagas">
                <MapPin aria-hidden="true" />
                Ver o mapa de vagas
              </Link>
            </Button>
          </div>
        }
      />
    </>
  )
}
