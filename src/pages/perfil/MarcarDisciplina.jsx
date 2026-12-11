import { useEffect, useId, useMemo, useState } from 'react'
import { CircleCheck, Clock, Search, TriangleAlert } from 'lucide-react'
import { StatusBadge } from '@/components/common'
import { useStore } from '@/store'
import { cn } from '@/lib/utils'
import { formatarCH, plural, tituloCaixa } from '@/lib/format'
import { aprovadasDoAluno, ultimaEntrada } from '@/lib/trilha'
import { infoArea, infoSituacao } from '@/lib/status'
import { PERIODO_ATUAL } from '@/data/seed'
import {
  SITUACAO_EXIBICAO,
  aprovacaoEmOutroPeriodo,
  avisoPreRequisito,
  buscarComponentes,
  indiceBusca,
} from './perfil-util'

const ACOES = [
  { situacao: 'aprovado', rotulo: 'Aprovada', Icone: CircleCheck },
  { situacao: 'andamento', rotulo: 'Em andamento', Icone: Clock },
]

/**
 * Busca no catálogo (código ou nome) e marca a disciplina como aprovada ou em andamento no período atual.
 * Sem busca, sugere as disciplinas da trilha. Pré-requisito faltando gera aviso, mas não impede.
 */
export function MarcarDisciplina({ aluno, catalogo, trilhas, anunciar }) {
  const definirDisciplina = useStore((s) => s.definirDisciplina)
  const [termo, setTermo] = useState('')
  const idBusca = useId()
  const idAjuda = useId()
  const idResultados = useId()
  const { componentes } = catalogo

  const indice = useMemo(() => indiceBusca(componentes), [componentes])
  const aprovadas = useMemo(() => aprovadasDoAluno(aluno), [aluno])
  const { total, itens } = useMemo(
    () => buscarComponentes({ termo, componentes, indice, trilhas, areaDoAluno: aluno.areaId, aprovadas }),
    [termo, componentes, indice, trilhas, aluno.areaId, aprovadas],
  )
  const buscando = termo.trim().length > 0
  const area = infoArea(aluno.areaId)

  const contagem = buscando
    ? total === 0
      ? 'Nenhuma disciplina encontrada'
      : total > itens.length
        ? `${plural(total, 'resultado')}, mostrando os ${itens.length} primeiros (trilhas antes)`
        : plural(total, 'resultado')
    : area
      ? `Sugestões da trilha de ${area.nome}`
      : 'Sugestões das trilhas'

  // o leitor de tela só ouve a contagem quando a digitação para (debounce de 600ms)
  const [contagemAnunciada, setContagemAnunciada] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setContagemAnunciada(contagem), 600)
    return () => clearTimeout(t)
  }, [contagem])

  const marcar = (codigo, situacao, rotulo) => {
    const falta = avisoPreRequisito(codigo, aprovadas, componentes)
    if (!definirDisciplina(aluno.id, codigo, situacao, PERIODO_ATUAL)) return
    const base = `${codigo} marcada como ${rotulo.toLowerCase()} em ${PERIODO_ATUAL}.`
    if (falta) anunciar('aviso', `${base} Atenção: pré-requisito não cumprido. ${falta}.`)
    else anunciar('sucesso', base)
  }

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={idBusca} className="text-h3">
          Marcar disciplina
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id={idBusca}
            type="search"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            placeholder="Ex.: IMD0029 ou estrutura de dados"
            autoComplete="off"
            aria-describedby={idAjuda}
            aria-controls={idResultados}
            className="foco h-11 w-full rounded-md border border-input bg-surface pr-3 pl-9 text-[15px] placeholder:text-muted-foreground hover:border-imd-blue-dark sm:h-10"
          />
        </div>
        <p id={idAjuda} className="text-small text-muted-foreground">
          Busque por código ou nome no catálogo do BTI. Ao marcar, a disciplina entra no histórico em {PERIODO_ATUAL}.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-small font-medium text-muted-foreground" data-testid="contagem-busca">
          {contagem}
        </p>
        <p className="sr-only" aria-live="polite">
          {contagemAnunciada}
        </p>
        {/* sempre no DOM: é o alvo do aria-controls da busca */}
        <ul id={idResultados} aria-label="Disciplinas encontradas" className="flex flex-col gap-2 empty:hidden">
            {itens.map((codigo) => (
              <Resultado
                key={codigo}
                componente={componentes[codigo]}
                trilha={trilhas.get(codigo)?.[0]}
                areaDoAluno={aluno.areaId}
                ultima={ultimaEntrada(codigo, aluno)}
                aprovacao={aprovacaoEmOutroPeriodo(aluno.historico, codigo, PERIODO_ATUAL)}
                cumprida={aprovadas.has(codigo)}
                falta={avisoPreRequisito(codigo, aprovadas, componentes)}
                aoMarcar={marcar}
              />
            ))}
        </ul>
      </div>
    </div>
  )
}

function Resultado({ componente, trilha, areaDoAluno, ultima, aprovacao, cumprida, falta, aoMarcar }) {
  const { codigo, nome, ch } = componente
  const nomeExibido = tituloCaixa(nome)
  const atualAgora = ultima?.periodo === PERIODO_ATUAL ? ultima.situacao : null
  const area = infoArea(trilha?.areaId)
  const mostrarArea = !areaDoAluno || trilha?.areaId !== areaDoAluno
  // marcador lateral só para a trilha da área escolhida (DESIGN.md §5, CourseCard)
  const marcador = areaDoAluno && trilha?.areaId === areaDoAluno ? area : null

  return (
    <li
      data-resultado={codigo}
      className={cn(
        'flex flex-col gap-2 rounded-md border border-border p-3 sm:flex-row sm:items-center sm:justify-between',
        marcador && 'border-l-[3px]',
        marcador?.marcador,
      )}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <code className="font-mono text-small font-medium text-muted-foreground">{codigo}</code>
          <span className="font-semibold">{nomeExibido}</span>
        </div>
        <p className="text-small text-muted-foreground tabular-nums">
          {formatarCH(ch)}
          {trilha && (
            <>
              {' · '}
              {mostrarArea && area ? `Trilha ${area.nomeCurto}, ` : 'Sua trilha, '}etapa {trilha.etapa} · {trilha.titulo}
            </>
          )}
        </p>
        {aprovacao && (
          <p className="inline-flex items-center gap-1.5 text-small text-status-aprovada" data-testid="ja-aprovada">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0" />
            Já aprovada em {aprovacao.periodo}
          </p>
        )}
        {ultima && !aprovacao && (
          <div className="flex flex-wrap items-center gap-2 text-small text-muted-foreground">
            <span>No histórico ({ultima.periodo}):</span>
            <StatusBadge situacao={SITUACAO_EXIBICAO[ultima.situacao]} />
          </div>
        )}
        {falta && !cumprida && (
          <p className="inline-flex items-start gap-1.5 text-small text-warning" data-testid="aviso-prerequisito">
            <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>Pré-requisito não cumprido: {falta}. Você pode marcar mesmo assim.</span>
          </p>
        )}
      </div>
      <div className="flex shrink-0 gap-2" role="group" aria-label={`Marcar ${codigo}`}>
        {ACOES.map(({ situacao, rotulo, Icone }) => {
          const ativa = atualAgora === situacao
          const bloqueada = Boolean(aprovacao)
          const info = infoSituacao(SITUACAO_EXIBICAO[situacao])
          return (
            <button
              key={situacao}
              type="button"
              aria-pressed={ativa}
              disabled={bloqueada}
              aria-label={`Marcar ${codigo} ${nomeExibido} como ${rotulo.toLowerCase()}`}
              onClick={() => !ativa && aoMarcar(codigo, situacao, rotulo)}
              className={cn(
                'foco inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md border px-3 text-small font-medium whitespace-nowrap transition-colors sm:h-10 sm:flex-none',
                bloqueada
                  ? 'cursor-not-allowed border-border bg-subtle text-muted-foreground'
                  : ativa
                  ? cn(info.texto, info.fundo, info.borda, 'cursor-default')
                  : 'border-input bg-surface text-foreground hover:border-imd-blue-dark hover:bg-imd-blue-50 hover:text-imd-blue',
              )}
            >
              <Icone aria-hidden="true" className="size-4" />
              {rotulo}
            </button>
          )
        })}
      </div>
    </li>
  )
}

export default MarcarDisciplina
