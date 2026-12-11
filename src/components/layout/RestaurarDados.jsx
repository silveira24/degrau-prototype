import { useEffect, useState } from 'react'
import { CircleCheck, RotateCcw } from 'lucide-react'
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
import { useStore } from '@/store'
import { cn } from '@/lib/utils'

/** Botão "Restaurar dados de demonstração", com confirmação (ação destrutiva, DESIGN.md §5). */
export function RestaurarDados({ className, aoRestaurar }) {
  const resetDemo = useStore((s) => s.resetDemo)
  const [aberto, setAberto] = useState(false)
  const [feito, setFeito] = useState(false)

  useEffect(() => {
    if (!feito) return
    const t = setTimeout(() => setFeito(false), 4000)
    return () => clearTimeout(t)
  }, [feito])

  const confirmar = () => {
    resetDemo()
    setAberto(false)
    setFeito(true)
    aoRestaurar?.()
  }

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <Dialog open={aberto} onOpenChange={setAberto}>
        <DialogTrigger asChild>
          <Button variant="ghost" className="h-auto min-h-11 w-full md:min-h-10 justify-start gap-3 px-3 py-2 text-left whitespace-normal text-muted-foreground hover:bg-surface hover:text-foreground">
            <RotateCcw aria-hidden="true" className="size-5" />
            Restaurar dados de demonstração
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Restaurar dados de demonstração?</DialogTitle>
            <DialogDescription>
              Áreas escolhidas, disciplinas marcadas, bairros, vagas salvas e candidaturas de todos os alunos de exemplo
              voltam ao estado inicial. Não dá para desfazer.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmar}>
              <RotateCcw aria-hidden="true" />
              Restaurar dados
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <p role="status" aria-live="polite" className="min-h-5 px-3 text-small text-success">
        {feito && (
          <span className="inline-flex items-center gap-1">
            <CircleCheck aria-hidden="true" className="size-4" />
            Dados restaurados
          </span>
        )}
      </p>
    </div>
  )
}

export default RestaurarDados
