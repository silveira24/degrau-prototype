// E3: tela de entrada (DESIGN.md §5). Entrada institucional encenada + "Entrar como…" com os alunos de exemplo.
import { useCallback, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Marca } from '@/components/layout/Marca'
import { RestaurarDados } from '@/components/layout/RestaurarDados'
import { useStore } from '@/store'
import { EntradaInstitucional } from './EntradaInstitucional'
import { ListaAlunos, destinoAoEntrar } from '@/components/layout/ListaAlunos'

export default function Login() {
  const alunos = useStore((s) => s.alunos)
  const entrar = useStore((s) => s.entrar)
  const navigate = useNavigate()
  const local = useLocation()
  const lista = useRef(null)

  const entrarComo = (alunoId) => {
    if (!entrar(alunoId)) return
    navigate(destinoAoEntrar(alunos[alunoId], local.state?.de), { replace: true })
  }

  // fim da entrada encenada: leva o foco para o primeiro aluno da lista
  const focarLista = useCallback(() => {
    lista.current?.querySelector('button:not([aria-disabled="true"])')?.focus()
  }, [])

  return (
    <div className="flex min-h-svh items-center justify-center bg-imd-gradient px-4 py-10">
      <main className="flex w-full max-w-[400px] flex-col gap-6 rounded-lg bg-surface p-6 shadow-md sm:p-8">
        <div className="flex flex-col gap-2">
          <Marca />
          <h1 className="text-h1">Entrar no Degrau</h1>
          <p className="text-muted-foreground">
            Sua trilha do BTI até o primeiro estágio ou emprego júnior em TI, com as vagas de Natal.
          </p>
        </div>

        <EntradaInstitucional aoConcluir={focarLista} />

        <div className="flex items-center gap-3 text-small text-muted-foreground" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          ou
          <span className="h-px flex-1 bg-border" />
        </div>

        <section aria-labelledby="titulo-entrar-como" className="flex flex-col gap-2">
          <div className="flex flex-col">
            <h2 id="titulo-entrar-como" className="text-h3">
              Entrar como…
            </h2>
            <p className="text-small text-muted-foreground">Alunos fictícios de exemplo. Sem login real: cada um guarda os próprios dados neste navegador.</p>
          </div>
          <ListaAlunos ref={lista} alunos={Object.values(alunos)} aoEscolher={entrarComo} rotulo="Alunos de exemplo" />
        </section>

        <RestaurarDados className="-mx-3 -mb-4" />
      </main>
    </div>
  )
}
