// Lista de requisitos da vaga (E7): atendido com a disciplina que o cumpriu; falta com a etapa da trilha que o cobre.
import { Link } from 'react-router-dom'
import { ArrowLeftRight, ArrowRight, Clock, Compass } from 'lucide-react'
import { tituloCaixa } from '@/lib/format'
import { REQUISITOS } from '@/lib/status'
import { cn } from '@/lib/utils'
import { linkTrilha } from './detalheVaga'

const classeLink =
  'foco inline-flex min-h-10 w-fit items-center gap-1.5 rounded-sm font-medium text-imd-blue-dark underline-offset-4 hover:underline'

function Disciplina({ codigo, componentes }) {
  const nome = componentes[codigo]?.nome
  return (
    <>
      <code className="font-mono text-small font-medium">{codigo}</code> {nome ? tituloCaixa(nome) : ''}
    </>
  )
}

function Atendido({ item, componentes }) {
  return (
    <p className="text-small text-muted-foreground">
      Cumprido com <Disciplina codigo={item.codigo} componentes={componentes} />
      {item.equivalencia && (
        <span className="ml-1 inline-flex items-center gap-1 text-status-aprovada">
          <ArrowLeftRight aria-hidden="true" className="size-3.5" />
          por equivalência ({item.equivalencia})
        </span>
      )}
    </p>
  )
}

function Falta({ item, componentes, areaAluno }) {
  const { etapa, andamento } = item
  // sem área e sem etapa em nenhuma trilha: mesmo texto do caso 'fora', sem prometer o link
  const tipo = item.tipo === 'sem-area' && !etapa ? 'fora' : item.tipo
  return (
    <div className="flex flex-col gap-0.5 text-small">
      <p className="text-muted-foreground">
        {tipo === 'fora' ? 'Pede ' : 'Coberto por '}
        <Disciplina codigo={item.codigo} componentes={componentes} />
        {tipo === 'outra-area' && (
          <>
            , da trilha de {etapa.areaNome} (etapa {etapa.numero} · {etapa.titulo}). Fica fora da sua trilha de {areaAluno?.nome}.
          </>
        )}
        {tipo === 'sem-area' && (
          <>
            , na trilha de {etapa.areaNome} (etapa {etapa.numero} · {etapa.titulo}).
          </>
        )}
        {tipo === 'fora' && <>. Não faz parte de nenhuma trilha: pode entrar como optativa.</>}
      </p>
      {andamento && (
        <p className="flex items-center gap-1.5 text-muted-foreground" data-andamento>
          <Clock aria-hidden="true" className="size-3.5 shrink-0" />
          Você está cursando {andamento.codigo} em {andamento.periodo}.
        </p>
      )}
      {tipo === 'trilha' && (
        <Link to={linkTrilha(etapa.etapaId, etapa.codigo)} className={classeLink} data-link-trilha={etapa.etapaId}>
          Ver na trilha: etapa {etapa.numero} · {etapa.titulo}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      )}
      {tipo === 'outra-area' && (
        <Link to="/area" className={classeLink}>
          <Compass aria-hidden="true" className="size-4" />
          Comparar áreas
        </Link>
      )}
      {tipo === 'sem-area' && (
        <Link to="/area" className={classeLink}>
          <Compass aria-hidden="true" className="size-4" />
          Escolha uma área para ver isso na sua trilha
        </Link>
      )}
    </div>
  )
}

/** `itens`: resultado de detalharRequisitos().itens; `areaAluno`: área do aluno (catalogo.areas[...]) ou null. */
export function RequisitosVaga({ itens, componentes, areaAluno }) {
  return (
    <ul className="flex flex-col gap-2" aria-label="Requisitos da vaga">
      {itens.map((item, indice) => {
        const info = item.atendido ? REQUISITOS.atendido : REQUISITOS.falta
        const { Icone } = info
        return (
          <li
            key={indice}
            data-requisito={item.requisito.descricao}
            data-situacao={info.id}
            className="flex gap-3 rounded-lg border border-border bg-surface p-4"
          >
            <Icone aria-hidden="true" className={cn('mt-0.5 size-5 shrink-0', info.texto)} />
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-h3">{item.requisito.descricao}</h3>
                <span
                  className={cn('inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-small font-medium', info.texto, info.fundo)}
                >
                  {item.atendido ? 'Atendido' : 'Falta'}
                </span>
              </div>
              {item.atendido ? (
                <Atendido item={item} componentes={componentes} />
              ) : (
                <Falta item={item} componentes={componentes} areaAluno={areaAluno} />
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}

export default RequisitosVaga
