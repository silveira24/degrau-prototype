import { useMemo, useRef, useState } from 'react'
import { BookOpen, Trash2, TriangleAlert } from 'lucide-react'
import { EmptyState } from '@/components/common'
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
import { useStore } from '@/store'
import { cn } from '@/lib/utils'
import { formatarCH, plural, tituloCaixa } from '@/lib/format'
import { infoArea, infoSituacao } from '@/lib/status'
import { Chevron } from './DadosAluno'
import { aprovadasDoAluno } from '@/lib/trilha'
import { PERIODO_ATUAL } from '@/data/seed'
import { OPCOES_SITUACAO, SITUACAO_EXIBICAO, aprovacaoEmOutroPeriodo, avisoPreRequisito } from './perfil-util'

/**
 * Histórico em tabela (DESIGN.md §5, formulários): cabeçalho fixo, Select de situação por linha
 * e remoção com confirmação em Dialog.
 */
export function TabelaHistorico({ aluno, catalogo, trilhas, anunciar }) {
  const definirDisciplina = useStore((s) => s.definirDisciplina)
  const removerDisciplina = useStore((s) => s.removerDisciplina)
  const [removendo, setRemovendo] = useState(null)
  const { componentes } = catalogo
  const aprovadas = useMemo(() => aprovadasDoAluno(aluno), [aluno])
  // o foco só vai ao título se a remoção foi confirmada; ao cancelar, volta à lixeira (padrão do Dialog)
  const removido = useRef(false)
  const gatilho = useRef(null)
  const abrirRemocao = (h, botao) => {
    gatilho.current = botao
    setRemovendo(h)
  }

  const linhas = useMemo(
    () =>
      [...aluno.historico].sort(
        (a, b) => String(b.periodo).localeCompare(String(a.periodo)) || a.codigo.localeCompare(b.codigo),
      ),
    [aluno.historico],
  )
  const contagem = useMemo(() => {
    const c = { aprovado: 0, andamento: 0, reprovado: 0 }
    for (const h of aluno.historico) c[h.situacao] = (c[h.situacao] ?? 0) + 1
    return c
  }, [aluno.historico])

  const mudarSituacao = (h, situacao) => {
    if (!definirDisciplina(aluno.id, h.codigo, situacao, h.periodo)) return
    const rotulo = OPCOES_SITUACAO.find((o) => o.valor === situacao)?.rotulo.toLowerCase()
    const falta = situacao !== 'reprovado' ? avisoPreRequisito(h.codigo, aprovadas, componentes) : ''
    const base = `${h.codigo} (${h.periodo}) agora está ${rotulo}.`
    anunciar(falta ? 'aviso' : 'sucesso', falta ? `${base} Atenção: pré-requisito não cumprido. ${falta}.` : base)
  }

  const confirmarRemocao = () => {
    removido.current = true
    removerDisciplina(aluno.id, removendo.codigo, removendo.periodo)
    anunciar('sucesso', `${removendo.codigo} (${removendo.periodo}) removida do histórico.`)
    setRemovendo(null)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-h3">Histórico</h3>
        <p className="text-small text-muted-foreground tabular-nums" data-testid="resumo-historico">
          {plural(contagem.aprovado, 'aprovada')} · {contagem.andamento} em andamento · {plural(contagem.reprovado, 'reprovada')}
        </p>
      </div>

      {linhas.length === 0 ? (
        <EmptyState
          Icone={BookOpen}
          titulo="Nenhuma disciplina no histórico"
          descricao="Use a busca acima para marcar o que você já cursou ou está cursando."
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border bg-surface">
          <div className="relative sm:max-h-[70vh] sm:overflow-auto">
            {/* roles explícitos: no celular as linhas viram flex e o navegador poderia perder a semântica de tabela */}
            <table role="table" className="w-full border-collapse text-left" data-testid="historico">
              <caption className="sr-only">Disciplinas cursadas, do período mais recente para o mais antigo</caption>
              <thead role="rowgroup" className="bg-panel text-small text-muted-foreground sm:sticky sm:top-0 sm:z-10">
                <tr role="row" className="sr-only sm:not-sr-only">
                  <th role="columnheader" scope="col" className="px-4 py-2 font-medium">
                    Disciplina
                  </th>
                  <th role="columnheader" scope="col" className="hidden px-3 py-2 font-medium sm:table-cell">
                    Período
                  </th>
                  <th role="columnheader" scope="col" className="px-3 py-2 font-medium">
                    Situação
                  </th>
                  <th scope="col" className="px-3 py-2 font-medium">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody role="rowgroup">
                {linhas.map((h) => (
                  <Linha
                    key={`${h.codigo}-${h.periodo}`}
                    h={h}
                    componente={componentes[h.codigo]}
                    trilha={trilhas.get(h.codigo)?.[0]}
                    areaDoAluno={aluno.areaId}
                    falta={h.situacao !== 'reprovado' ? avisoPreRequisito(h.codigo, aprovadas, componentes) : ''}
                    aprovacao={aprovacaoEmOutroPeriodo(aluno.historico, h.codigo, h.periodo)}
                    aoMudar={mudarSituacao}
                    aoRemover={abrirRemocao}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={Boolean(removendo)} onOpenChange={(aberto) => !aberto && setRemovendo(null)}>
        <DialogContent
          onCloseAutoFocus={(e) => {
            // a linha removida some: o foco volta ao título da seção
            e.preventDefault()
            if (removido.current) document.getElementById('t-cursadas')?.focus()
            else gatilho.current?.focus()
            removido.current = false
          }}
        >
          <DialogHeader>
            <DialogTitle>Remover disciplina do histórico?</DialogTitle>
            <DialogDescription>
              {removendo &&
                `${removendo.codigo} ${tituloCaixa(componentes[removendo.codigo]?.nome ?? '')} (${removendo.periodo}) sai do seu histórico. A trilha e a compatibilidade com as vagas serão recalculadas.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancelar</Button>
            </DialogClose>
            <Button variant="destructive" onClick={confirmarRemocao}>
              <Trash2 aria-hidden="true" />
              Remover
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function Linha({ h, componente, trilha, areaDoAluno, falta, aprovacao, aoMudar, aoRemover }) {
  const nome = tituloCaixa(componente?.nome ?? h.codigo)
  const info = infoSituacao(SITUACAO_EXIBICAO[h.situacao])
  const { Icone } = info
  const area = areaDoAluno && trilha?.areaId === areaDoAluno ? infoArea(areaDoAluno) : null
  const idSelect = `situacao-${h.codigo}-${h.periodo}`
  // "Em andamento" só no período atual; nova aprovação não, se já foi aprovada em outro período
  const opcaoBloqueada = (valor) =>
    valor !== h.situacao &&
    ((valor === 'andamento' && h.periodo !== PERIODO_ATUAL) || (valor !== 'reprovado' && Boolean(aprovacao)))

  return (
    <tr
      role="row"
      data-codigo={h.codigo}
      data-periodo={h.periodo}
      className={cn(
        // no celular a linha quebra: disciplina em cima, situação e remover embaixo
        'flex flex-wrap items-center border-t border-border first:border-t-0 sm:table-row sm:align-top sm:first:border-t',
        area && 'border-l-[3px] sm:border-l-0',
        area?.marcador,
      )}
    >
      <td role="cell" className={cn('block basis-full px-4 pt-3 pb-1 sm:table-cell sm:py-3', area && 'sm:border-l-[3px]', area?.marcador)}>
        <div className="flex flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2">
            <code className="font-mono text-small font-medium text-muted-foreground">{h.codigo}</code>
            <span className="font-semibold">{nome}</span>
          </div>
          <span className="text-small text-muted-foreground tabular-nums">
            <span className="sm:hidden">{h.periodo} · </span>
            {formatarCH(componente?.ch)}
            {area && trilha && ` · Sua trilha, etapa ${trilha.etapa}`}
          </span>
          {falta && (
            <span className="inline-flex items-start gap-1.5 text-small text-warning">
              <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              Pré-requisito não cumprido: {falta}
            </span>
          )}
        </div>
      </td>
      <td role="cell" className="hidden px-3 py-3 font-mono text-small tabular-nums sm:table-cell">{h.periodo}</td>
      <td role="cell" className="block flex-1 px-4 pb-3 sm:table-cell sm:px-3 sm:py-3">
        <label htmlFor={idSelect} className="sr-only">
          Situação de {h.codigo} {nome} em {h.periodo}
        </label>
        <div className="relative w-fit">
          <Icone aria-hidden="true" className={cn('pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2', info.texto)} />
          <select
            id={idSelect}
            value={h.situacao}
            onChange={(e) => aoMudar(h, e.target.value)}
            className={cn(
              'foco h-11 cursor-pointer appearance-none rounded-full border pr-8 pl-8 text-small font-medium md:h-10',
              info.texto,
              info.fundo,
              info.borda,
            )}
          >
            {OPCOES_SITUACAO.map((o) => (
              <option
                key={o.valor}
                value={o.valor}
                disabled={opcaoBloqueada(o.valor)}
                className="bg-surface text-foreground"
              >
                {o.rotulo}
              </option>
            ))}
          </select>
          <Chevron className={info.texto} />
        </div>
      </td>
      <td role="cell" className="block px-3 pb-3 text-right sm:table-cell sm:py-3">
        <Button
          variant="ghost"
          size="icon"
          className="size-11 text-muted-foreground hover:bg-status-reprovada-bg hover:text-status-reprovada md:size-10"
          aria-label={`Remover ${h.codigo} ${nome} (${h.periodo}) do histórico`}
          onClick={(e) => aoRemover(h, e.currentTarget)}
        >
          <Trash2 aria-hidden="true" className="size-5" />
        </Button>
      </td>
    </tr>
  )
}

export default TabelaHistorico
