// E3: "Entrar com conta institucional" encenado (DESIGN.md §5, etapas encenadas).
// Não há autenticação real: os passos rodam com ~800ms entre si e terminam explicando
// que é uma demonstração, levando o foco para a lista "Entrar como…".
import { useEffect, useState } from 'react'
import { Circle, CircleCheck, Info, Landmark, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const PASSOS = [
  { id: 'conectar', rotulo: 'Conectando à conta institucional da UFRN' },
  { id: 'vinculo', rotulo: 'Procurando seu vínculo com o BTI' },
]
const INTERVALO = 800

const ICONES = {
  pendente: { Icone: Circle, classe: 'text-line', texto: 'pendente' },
  andamento: { Icone: LoaderCircle, classe: 'text-imd-blue motion-safe:animate-spin', texto: 'em curso' },
  concluido: { Icone: CircleCheck, classe: 'text-status-aprovada', texto: 'concluído' },
  demo: { Icone: Info, classe: 'text-info', texto: 'demonstração' },
}

export function EntradaInstitucional({ aoConcluir }) {
  // índice do passo em curso; -1 = parado; PASSOS.length = terminou
  const [passo, setPasso] = useState(-1)

  useEffect(() => {
    if (passo < 0 || passo >= PASSOS.length) return
    const timer = setTimeout(() => setPasso((p) => p + 1), INTERVALO)
    return () => clearTimeout(timer)
  }, [passo])

  const terminou = passo >= PASSOS.length
  useEffect(() => {
    if (terminou) aoConcluir?.()
  }, [terminou, aoConcluir])

  const estadoDo = (i) => {
    if (passo < 0 || i > passo) return 'pendente'
    if (i < passo) return 'concluido'
    if (terminou) return 'concluido'
    return 'andamento'
  }

  const rodando = passo >= 0 && !terminou

  return (
    <div className="flex flex-col gap-3">
      <Button size="lg" className="h-11 w-full aria-disabled:cursor-wait aria-disabled:opacity-80" onClick={() => !rodando && setPasso(0)} aria-disabled={rodando ? 'true' : undefined}>
        <Landmark aria-hidden="true" className="size-5" />
        Entrar com conta institucional
      </Button>

      <div role="status" aria-live="polite">
        {passo >= 0 && (
          <ol className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3" aria-label="Etapas da entrada institucional">
            {PASSOS.map((p, i) => {
              const estado = i === PASSOS.length - 1 && terminou ? 'demo' : estadoDo(i)
              const { Icone, classe, texto } = ICONES[estado]
              return (
                <li key={p.id} data-passo={p.id} data-estado={estado} className="flex items-center gap-2 text-small">
                  <Icone aria-hidden="true" className={cn('size-4 shrink-0', classe)} />
                  <span className={cn(estado === 'pendente' && 'text-muted-foreground')}>{p.rotulo}</span>
                  <span className="sr-only">({texto})</span>
                </li>
              )
            })}
          </ol>
        )}
        {terminou && (
          <div className="mt-3 flex gap-2 rounded-lg bg-info-bg p-3 text-small text-info" data-testid="aviso-demonstracao">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <p>
              <strong className="font-semibold">Isto é uma demonstração.</strong> O Degrau ainda não se conecta ao SIGAA.
              Escolha abaixo um aluno de exemplo para continuar.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default EntradaInstitucional
