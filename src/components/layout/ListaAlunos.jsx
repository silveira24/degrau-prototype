// E3 (em layout/ porque o cabeçalho também usa): lista "Entrar como…" com os alunos de exemplo. Usada na tela de entrada e no diálogo "Trocar perfil".
import { forwardRef } from 'react'
import { Check, ChevronRight, MapPin } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AreaChip } from '@/components/common/AreaChip'
import { bairros } from '@/data/locais'
import { formatarPeriodo, iniciais } from '@/lib/format'
import { cn } from '@/lib/utils'

/** Rota inicial depois de entrar: aluno sem área vai direto para a escolha de área. */
export function destinoAoEntrar(aluno, pedido) {
  if (!aluno?.areaId) return pedido === '/perfil' || pedido?.startsWith('/vagas') ? pedido : '/area'
  return pedido && pedido !== '/login' ? pedido : '/'
}

export const ListaAlunos = forwardRef(function ListaAlunos({ alunos, atualId, aoEscolher, rotulo }, ref) {
  return (
    <ul ref={ref} aria-label={rotulo} className="flex flex-col gap-2">
      {alunos.map((aluno) => {
        const atual = aluno.id === atualId
        const bairro = bairros[aluno.bairro]?.nome
        return (
          <li key={aluno.id}>
            <button
              type="button"
              data-aluno={aluno.id}
              aria-current={atual ? 'true' : undefined}
              aria-disabled={atual ? 'true' : undefined}
              onClick={() => !atual && aoEscolher(aluno.id)}
              className={cn(
                'foco flex min-h-16 w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors',
                atual ? 'cursor-default border-imd-blue bg-imd-blue-50' : 'hover:border-imd-blue-dark hover:bg-imd-blue-50',
              )}
            >
              <Avatar className="size-10">
                <AvatarFallback className="bg-imd-blue-50 font-semibold text-imd-blue">{iniciais(aluno.nome)}</AvatarFallback>
              </Avatar>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-semibold">{aluno.nome}</span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-muted-foreground">
                  <span>
                    {aluno.curso} · {formatarPeriodo(aluno.periodo)}
                  </span>
                  {bairro && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin aria-hidden="true" className="size-3.5" />
                      {bairro}
                    </span>
                  )}
                </span>
                <span className="flex flex-wrap items-center gap-2 pt-0.5 text-small">
                  {aluno.areaId ? (
                    <AreaChip areaId={aluno.areaId} />
                  ) : (
                    <span className="inline-flex w-fit items-center rounded-full border border-dashed border-line px-2.5 py-0.5 text-small font-medium text-muted-foreground">
                      Sem área
                    </span>
                  )}
                  {atual && <span className="text-small font-medium text-imd-blue">Perfil atual</span>}
                </span>
              </span>
              {atual ? (
                <Check aria-hidden="true" className="size-5 shrink-0 text-imd-blue" />
              ) : (
                <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-line" />
              )}
            </button>
          </li>
        )
      })}
    </ul>
  )
})

export default ListaAlunos
