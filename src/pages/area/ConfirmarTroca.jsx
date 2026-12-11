import { TriangleAlert } from 'lucide-react'
import { AreaChip } from '@/components/common'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

/** Confirmação de troca de área (DESIGN.md §5): aviso `warning`, o que já foi cursado continua valendo. */
export function ConfirmarTroca({ de, para, resumoPara, aberto, onAbertoChange, onConfirmar }) {
  return (
    <Dialog open={aberto} onOpenChange={onAbertoChange}>
      <DialogContent data-testid="confirmar-troca">
        {para && (
          <>
            <DialogHeader>
              <DialogTitle>Trocar para {para.nome}?</DialogTitle>
              <DialogDescription className="text-body">
                Sua área atual é {de?.nome}. A nova trilha começa a valer assim que você confirmar.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-wrap items-center gap-2" aria-hidden="true">
              {de && <AreaChip areaId={de.id} />}
              <span className="text-muted-foreground">→</span>
              <AreaChip areaId={para.id} />
            </div>

            <div
              role="note"
              className="flex gap-3 rounded-md border border-compat-parcial-border bg-warning-bg p-4 text-warning"
            >
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
              <p>
                Sua trilha e a compatibilidade com as vagas vão mudar. O que você já cursou continua valendo.
              </p>
            </div>

            {resumoPara && (
              <p className="text-small text-muted-foreground tabular-nums">
                Em {para.nome}, você já cursou {resumoPara.cursadas} de {resumoPara.total} disciplinas e há{' '}
                {resumoPara.vagas === 1 ? '1 vaga aberta' : `${resumoPara.vagas} vagas abertas`} em Natal.
              </p>
            )}

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Cancelar</Button>
              </DialogClose>
              <Button onClick={onConfirmar}>Trocar para {para.nome}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ConfirmarTroca
