import { useMatches, useNavigate } from 'react-router-dom'
import { Menu, Repeat } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { AreaChip } from '@/components/common/AreaChip'
import { useAlunoAtual, useStore } from '@/store'
import { formatarPeriodo, iniciais } from '@/lib/format'

/** Cabeçalho de 64px (DESIGN.md §5): título da página à esquerda; perfil ativo e "Trocar perfil" à direita. */
export function Header({ aoAbrirMenu }) {
  const matches = useMatches()
  const titulo = [...matches].reverse().find((m) => m.handle?.titulo)?.handle.titulo ?? ''
  const aluno = useAlunoAtual()
  const sair = useStore((s) => s.sair)
  const navigate = useNavigate()

  const trocarPerfil = () => {
    sair()
    navigate('/login', { replace: true })
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b border-border bg-surface px-4 md:px-8">
      <Button variant="ghost" size="icon" className="md:hidden" onClick={aoAbrirMenu} aria-label="Abrir menu">
        <Menu className="size-5" />
      </Button>
      <p className="truncate text-h2 text-foreground" data-testid="titulo-pagina">
        {titulo}
      </p>
      {aluno && (
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden items-center gap-3 sm:flex" data-testid="perfil-ativo">
            <Avatar className="size-10">
              <AvatarFallback className="bg-imd-blue-50 font-semibold text-imd-blue">{iniciais(aluno.nome)}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col leading-tight">
              <span className="font-semibold">{aluno.nome}</span>
              <span className="text-small text-muted-foreground">
                {aluno.curso} · {formatarPeriodo(aluno.periodo)}
              </span>
            </div>
            {aluno.areaId && <AreaChip areaId={aluno.areaId} curto className="hidden lg:inline-flex" />}
          </div>
          <Button variant="outline" onClick={trocarPerfil}>
            <Repeat aria-hidden="true" />
            Trocar perfil
          </Button>
        </div>
      )}
    </header>
  )
}

export default Header
