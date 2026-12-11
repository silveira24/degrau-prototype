// Candidatura encenada (E7): confirma em Dialog, roda as etapas encenadas (DESIGN.md §5, mesmo padrão da
// entrada institucional do E3), registra a data na store e não envia nada.
import { useEffect, useRef, useState } from 'react'
import { Circle, CircleCheck, Info, LoaderCircle, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { formatarData } from '@/lib/format'
import { cn } from '@/lib/utils'

const PASSOS = [
  { id: 'perfil', rotulo: 'Conferindo seu perfil e os requisitos da vaga' },
  { id: 'montar', rotulo: 'Montando a candidatura' },
  { id: 'registrar', rotulo: 'Registrando a candidatura (sem envio)' },
]
export const INTERVALO_PASSOS = 800

const ICONES = {
  pendente: { Icone: Circle, classe: 'text-line', texto: 'pendente' },
  andamento: { Icone: LoaderCircle, classe: 'text-imd-blue motion-safe:animate-spin', texto: 'em curso' },
  concluido: { Icone: CircleCheck, classe: 'text-status-aprovada', texto: 'concluído' },
}

function Passos({ passo }) {
  return (
    <ol className="flex flex-col gap-2 rounded-lg border border-border bg-background p-3" aria-label="Etapas da candidatura">
      {PASSOS.map((p, i) => {
        const estado = i < passo ? 'concluido' : i === passo ? 'andamento' : 'pendente'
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
  )
}

/** Botão "Registrar candidatura" com confirmação e etapas encenadas. `onConfirmar()` grava a candidatura. */
export function BotaoCandidatura({ vaga, onConfirmar, aoRegistrar }) {
  const [aberto, setAberto] = useState(false)
  // índice do passo em curso; -1 = aguardando confirmação; PASSOS.length = terminou
  const [passo, setPasso] = useState(-1)
  const confirmou = useRef(false)
  const onConfirmarRef = useRef(onConfirmar)
  onConfirmarRef.current = onConfirmar

  useEffect(() => {
    if (passo < 0) return
    if (passo >= PASSOS.length) {
      confirmou.current = true
      setAberto(false)
      onConfirmarRef.current()
      return
    }
    const timer = setTimeout(() => setPasso((p) => p + 1), INTERVALO_PASSOS)
    return () => clearTimeout(timer)
  }, [passo])

  const rodando = passo >= 0

  return (
    <Dialog
      open={aberto}
      onOpenChange={(v) => {
        // fechar no meio (Esc, X) cancela: o timer é limpo e nada é gravado
        if (v) confirmou.current = false
        setPasso(-1)
        setAberto(v)
      }}
    >
      <DialogTrigger asChild>
        <Button className="max-sm:w-full">
          <Send aria-hidden="true" />
          Registrar candidatura
        </Button>
      </DialogTrigger>
      <DialogContent
        data-testid="confirmar-candidatura"
        onCloseAutoFocus={(e) => {
          // o botão some depois de confirmar: o foco vai para a confirmação
          if (confirmou.current) {
            e.preventDefault()
            aoRegistrar?.()
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Registrar candidatura?</DialogTitle>
          <DialogDescription className="text-body">
            {vaga.titulo} · {vaga.empresa}
          </DialogDescription>
        </DialogHeader>
        <div role="note" className="flex gap-3 rounded-md bg-info-bg p-4 text-imd-blue">
          <Info aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>
            Isto é uma demonstração: a candidatura fica registrada só neste protótipo, com a data de hoje. Nada é
            enviado para a empresa, que é fictícia.
          </p>
        </div>
        <div role="status" aria-live="polite">
          {rodando && <Passos passo={passo} />}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">Cancelar</Button>
          </DialogClose>
          <Button
            aria-disabled={rodando ? 'true' : undefined}
            className="aria-disabled:cursor-wait aria-disabled:opacity-80"
            onClick={() => !rodando && setPasso(0)}
          >
            {rodando && <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" />}
            Confirmar candidatura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Confirmação `success` com a data da candidatura. */
export function CandidaturaRegistrada({ candidatura, ref }) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      data-testid="candidatura-registrada"
      className="foco flex gap-3 rounded-lg border border-status-aprovada-border bg-status-aprovada-bg p-4 text-status-aprovada"
    >
      <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="flex flex-col">
        <p className="font-semibold">Candidatura registrada em {formatarData(candidatura.data)}</p>
        <p className="text-small">Demonstração: nada foi enviado à empresa.</p>
      </div>
    </div>
  )
}
