// Erro ao abrir uma página (E10): falha ao carregar um pedaço do app (chunk) ou erro na rota.
// Dentro do layout, a barra lateral continua; fora dele, ocupa a tela. Sempre com "Recarregar".
import { Link, useRouteError } from 'react-router-dom'
import { House, RotateCw, TriangleAlert } from 'lucide-react'
import { EmptyState } from '@/components/common'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/** true se o erro veio de um import dinâmico que não carregou (ex.: nova versão publicada, sem rede). */
function falhaDeCarregamento(erro) {
  const texto = String(erro?.message ?? erro ?? '')
  return /dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError|Loading chunk/i.test(texto)
}

export default function ErroRota({ telaCheia = false }) {
  const erro = useRouteError()
  const carregamento = falhaDeCarregamento(erro)
  if (erro && !carregamento) console.warn('Erro na rota:', erro)

  return (
    <div role="alert" className={cn(telaCheia && 'flex min-h-svh items-center justify-center bg-background p-4')}>
      <EmptyState
        Icone={TriangleAlert}
        titulo={carregamento ? 'Não foi possível carregar esta página' : 'Algo deu errado ao abrir esta página'}
        descricao={
          carregamento
            ? 'Verifique a conexão e recarregue. Seus dados continuam salvos neste navegador.'
            : 'Recarregue a página. Se continuar, volte ao Início ou restaure os dados de demonstração.'
        }
        acao={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>
              <RotateCw aria-hidden="true" />
              Recarregar
            </Button>
            <Button asChild variant="outline">
              <Link to="/" reloadDocument>
                <House aria-hidden="true" />
                Voltar ao Início
              </Link>
            </Button>
          </div>
        }
        className={cn(telaCheia && 'w-full max-w-lg')}
      />
    </div>
  )
}
