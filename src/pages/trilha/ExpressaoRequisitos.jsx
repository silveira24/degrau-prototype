import { ArrowLeftRight, CircleCheck, CircleDashed, Clock } from 'lucide-react'
import { tituloCaixa } from '@/lib/format'
import { cn } from '@/lib/utils'
import { avaliarCodigo } from './dadosTrilha'

/**
 * Expressão E/OU legível: "Todas estas" / "Uma destas", cada código marcado como
 * cumprido (ícone + texto na cor Aprovada) ou que falta (warning, nunca vermelho).
 */
export function ExpressaoRequisitos({ expr, aprovadas, andamento, componentes, aoAbrir }) {
  if (!expr) return null
  return (
    <div className="text-small">
      <No expr={expr} aprovadas={aprovadas} andamento={andamento} componentes={componentes} aoAbrir={aoAbrir} />
    </div>
  )
}

function No({ expr, aprovadas, andamento, componentes, aoAbrir }) {
  if (typeof expr === 'string') {
    return <Codigo codigo={expr} aprovadas={aprovadas} andamento={andamento} componentes={componentes} aoAbrir={aoAbrir} />
  }
  const rotulo = expr.op === 'E' ? 'Todas estas:' : 'Uma destas:'
  return (
    <div className="flex flex-col gap-1">
      <span className="font-medium text-muted-foreground">{rotulo}</span>
      <ul className="flex flex-col gap-1 border-l-2 border-border pl-3">
        {expr.args.map((arg, i) => (
          <li key={typeof arg === 'string' ? arg : i}>
            <No expr={arg} aprovadas={aprovadas} andamento={andamento} componentes={componentes} aoAbrir={aoAbrir} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function Codigo({ codigo, aprovadas, andamento, componentes, aoAbrir }) {
  const { cumprido, equivalencia, emAndamento } = avaliarCodigo(codigo, aprovadas, componentes, andamento)
  const comp = componentes[codigo]
  const Icone = emAndamento ? Clock : !cumprido ? CircleDashed : equivalencia ? ArrowLeftRight : CircleCheck
  const estado = emAndamento ? 'em andamento' : !cumprido ? 'falta' : equivalencia ? `cumprido por equivalência (${equivalencia})` : 'cumprido'
  const nome = comp ? tituloCaixa(comp.nome) : 'código antigo, fora do catálogo atual'
  const conteudo = (
    <>
      <code className="font-mono font-medium">{codigo}</code>{' '}
      <span className={cn(!comp && 'italic')}>{nome}</span>
    </>
  )
  return (
    <span data-requisito={codigo} data-cumprido={cumprido} data-em-andamento={emAndamento} className="flex items-start gap-1.5">
      <Icone
        aria-hidden="true"
        className={cn('mt-0.5 size-4 shrink-0', cor(cumprido, emAndamento))}
      />
      <span className="min-w-0">
        {comp && aoAbrir ? (
          <button
            type="button"
            onClick={() => aoAbrir(codigo)}
            className="foco -my-3 min-h-11 rounded-sm py-3 text-left underline-offset-4 hover:underline md:-my-2.5 md:min-h-10 md:py-2.5"
          >
            {conteudo}
          </button>
        ) : (
          conteudo
        )}{' '}
        <span className={cn('font-medium', cor(cumprido, emAndamento))}>· {estado}</span>
      </span>
    </span>
  )
}

function cor(cumprido, emAndamento) {
  if (cumprido) return 'text-status-aprovada'
  return emAndamento ? 'text-imd-blue' : 'text-warning'
}

export default ExpressaoRequisitos
