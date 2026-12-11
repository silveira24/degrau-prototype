import { cn } from '@/lib/utils'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { infoArea } from '@/lib/status'
import { StatusBadge } from './StatusBadge'

const NATUREZAS = { obrigatoria: 'Obrigatória', optativa: 'Optativa' }

/**
 * Cartão de disciplina (DESIGN.md §5). Aplica `tituloCaixa` ao nome.
 * - `componente`: { codigo, nome, ch } do catálogo (ou passe codigo/nome/ch soltos)
 * - `natureza`: 'obrigatoria' | 'optativa' | undefined (quem usa decide; não vem de `tipo`)
 * - `situacao`, `equivalencia` (código que cumpriu), `areaId` (marcador lateral), `nivel` (nível sugerido)
 * - `compacto`: só código, nome em uma linha e carga horária
 * - `onClick`: vira botão (abre o detalhe no Sheet)
 */
export function CourseCard({
  componente,
  codigo = componente?.codigo,
  nome = componente?.nome,
  ch = componente?.ch,
  natureza,
  nivel,
  situacao,
  equivalencia,
  areaId,
  compacto = false,
  onClick,
  className,
  children,
}) {
  const area = infoArea(areaId)
  const nomeExibido = tituloCaixa(nome)
  const Elemento = onClick ? 'button' : 'div'
  const meta = [formatarCH(ch), nivel ? `${nivel}º nível` : null, compacto ? null : NATUREZAS[natureza] ?? null]
    .filter(Boolean)
    .join(' · ')

  return (
    <Elemento
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      data-codigo={codigo}
      className={cn(
        'group relative flex w-full flex-col rounded-lg border border-border bg-surface text-left',
        compacto ? 'gap-0.5 px-3 py-2' : 'gap-1 p-4',
        area && 'border-l-[3px]',
        area?.marcador,
        // hover só em cima, direita e baixo: o marcador lateral da área não muda de cor
        onClick && 'foco cursor-pointer transition-colors hover:border-y-imd-blue-dark hover:border-r-imd-blue-dark',
        onClick && !area && 'hover:border-l-imd-blue-dark',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <code className="font-mono text-small font-medium text-muted-foreground">{codigo}</code>
        {situacao && !compacto && <StatusBadge situacao={situacao} equivalencia={equivalencia} />}
      </div>
      <span className={cn('text-h3', compacto && 'truncate')} title={compacto ? nomeExibido : undefined}>
        {nomeExibido}
      </span>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-small text-muted-foreground tabular-nums">{meta}</span>
        {situacao && compacto && <StatusBadge situacao={situacao} equivalencia={equivalencia} />}
      </div>
      {children}
    </Elemento>
  )
}

export default CourseCard
