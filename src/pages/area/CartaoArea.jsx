import { BookOpen, Briefcase, Check, ChevronDown } from 'lucide-react'
import { AreaChip } from '@/components/common'
import { Button } from '@/components/ui/button'
import { infoArea } from '@/lib/status'
import { plural } from '@/lib/format'
import { cn } from '@/lib/utils'

// Borda de 2px na cor do marcador da área quando selecionada (DESIGN.md §5, "Escolha de área").
const BORDA_SELECIONADA = {
  web: 'border-area-web',
  dados: 'border-area-dados-marker',
  seguranca: 'border-area-seguranca',
}

/** Cartão de uma área: chip, nome, descrição, números e ações "Selecionar" e "Ver disciplinas". */
export function CartaoArea({ area, resumo, atual, aberta, idPainel, className, onSelecionar, onAlternarDisciplinas }) {
  const { Icone } = infoArea(area.id) ?? {}
  const tituloId = `area-${area.id}-titulo`

  return (
    <li
      data-area-card={area.id}
      data-selecionada={atual || undefined}
      aria-labelledby={tituloId}
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-lg bg-surface p-6',
        atual ? cn('border-2', BORDA_SELECIONADA[area.id]) : 'border border-border',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <AreaChip areaId={area.id} />
        {Icone && <Icone aria-hidden="true" className="size-5 text-line" />}
      </div>

      <div className="flex flex-col gap-2">
        <h2 id={tituloId} className="flex items-center gap-2 text-h2">
          {area.nome}
          {atual && <Check aria-label="Área atual" role="img" className="size-5 shrink-0 text-imd-blue" />}
        </h2>
        <p className="text-muted-foreground">{area.descricao}</p>
      </div>

      <ul className="flex flex-col gap-2 text-small tabular-nums">
        <li className="flex items-center gap-2" data-resumo="disciplinas">
          <BookOpen aria-hidden="true" className="size-4 text-muted-foreground" />
          <span>
            {plural(resumo.total, 'disciplina')} do BTI ·{' '}
            <span className="font-medium text-status-aprovada">
              você já cursou {resumo.cursadas}
            </span>
          </span>
        </li>
        <li className="flex items-center gap-2" data-resumo="vagas">
          <Briefcase aria-hidden="true" className="size-4 text-muted-foreground" />
          {resumo.vagas === 1 ? '1 vaga aberta' : `${resumo.vagas} vagas abertas`} em Natal
        </li>
      </ul>

      <div className="mt-auto flex flex-wrap gap-2 pt-2">
        {/* Área atual: botão desabilitado, mas legível (fundo imd-blue-50, texto imd-blue) */}
        <Button
          className="min-w-32 flex-1 disabled:opacity-100"
          variant={atual ? 'secondary' : 'default'}
          disabled={atual}
          onClick={onSelecionar}
        >
          {atual && <Check aria-hidden="true" />}
          {atual ? 'Área atual' : 'Selecionar'}
        </Button>
        <Button
          variant="outline"
          className="flex-1"
          aria-expanded={aberta}
          aria-controls={aberta ? idPainel : undefined}
          onClick={onAlternarDisciplinas}
        >
          {aberta ? 'Ocultar disciplinas' : 'Ver disciplinas'}
          <ChevronDown aria-hidden="true" className={cn('transition-transform', aberta && 'rotate-180')} />
        </Button>
      </div>
    </li>
  )
}

export default CartaoArea
