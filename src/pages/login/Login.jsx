// Placeholder do E1: o E3 completa (botão "Entrar com conta institucional", etapas encenadas).
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AreaChip } from '@/components/common/AreaChip'
import { Marca } from '@/components/layout/Marca'
import { RestaurarDados } from '@/components/layout/RestaurarDados'
import { useStore } from '@/store'
import { formatarPeriodo, iniciais } from '@/lib/format'

export default function Login() {
  const alunos = useStore((s) => s.alunos)
  const entrar = useStore((s) => s.entrar)
  const navigate = useNavigate()
  const local = useLocation()

  const entrarComo = (alunoId) => {
    if (!entrar(alunoId)) return
    const destino = local.state?.de && local.state.de !== '/login' ? local.state.de : '/'
    navigate(destino, { replace: true })
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-imd-gradient px-4 py-10">
      <main className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-surface p-8 shadow-md">
        <div className="flex flex-col gap-2">
          <Marca />
          <h1 className="text-h2">Entrar no Degrau</h1>
          <p className="text-muted-foreground">Escolha um aluno de exemplo para explorar o protótipo.</p>
        </div>

        <section aria-labelledby="titulo-entrar-como" className="flex flex-col gap-2">
          <h2 id="titulo-entrar-como" className="text-small font-medium text-muted-foreground">
            Entrar como…
          </h2>
          <ul className="flex flex-col gap-2">
            {Object.values(alunos).map((aluno) => (
              <li key={aluno.id}>
                <button
                  type="button"
                  data-aluno={aluno.id}
                  onClick={() => entrarComo(aluno.id)}
                  className="foco flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors hover:border-imd-blue-dark hover:bg-imd-blue-50"
                >
                  <Avatar className="size-10">
                    <AvatarFallback className="bg-imd-blue-50 font-semibold text-imd-blue">{iniciais(aluno.nome)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-semibold">{aluno.nome}</span>
                    <span className="flex flex-wrap items-center gap-2 text-small text-muted-foreground">
                      {formatarPeriodo(aluno.periodo)}
                      {aluno.areaId ? <AreaChip areaId={aluno.areaId} curto /> : <span>sem área escolhida</span>}
                    </span>
                  </span>
                  <ChevronRight aria-hidden="true" className="size-5 text-line" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <RestaurarDados className="-mx-3 -mb-4" />
      </main>
    </div>
  )
}
