import { useRef } from 'react'
import { ArrowLeftRight, Briefcase, CircleDashed, Clock, Footprints, Info, X } from 'lucide-react'
import { StatusBadge, VagaCard } from '@/components/common'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { formatarCH, tituloCaixa } from '@/lib/format'
import { PERIODO_ATUAL } from '@/data/seed'
import { cn } from '@/lib/utils'
import { ExpressaoRequisitos } from './ExpressaoRequisitos'

/** Painel lateral com o detalhe da disciplina (Sheet). `detalhe` vem de detalheDisciplina(). */
export function DetalheDisciplina({ detalhe, aberto, aoFechar, aoAbrir, origemFoco }) {
  // Mantém o último conteúdo enquanto o painel fecha, para não sumir durante a animação.
  const ultimo = useRef(detalhe)
  if (detalhe) ultimo.current = detalhe
  const d = detalhe ?? ultimo.current

  return (
    <Sheet open={aberto} onOpenChange={(v) => !v && aoFechar()}>
      <SheetContent
        side="right"
        showCloseButton={false}
        className="w-full gap-0 overflow-y-auto p-0 sm:max-w-md"
        data-detalhe-disciplina={d?.codigo}
        onCloseAutoFocus={(e) => {
          // devolve o foco à disciplina que abriu o painel (o grafo pode ter sido redesenhado)
          const origem = origemFoco?.current
          if (origem && document.contains(origem)) {
            e.preventDefault()
            origem.focus()
          }
        }}
      >
        {d && <Conteudo d={d} aoFechar={aoFechar} aoAbrir={aoAbrir} />}
      </SheetContent>
    </Sheet>
  )
}

function Conteudo({ d, aoFechar, aoAbrir }) {
  const { componente: comp } = d
  const nome = tituloCaixa(comp.nome)
  const temEquivalencias = Boolean(comp.equivalencias) || d.equivalentesInversos.length > 0

  return (
    <>
      <header className="sticky top-0 z-10 flex flex-col gap-2 border-b border-border bg-surface p-6 pr-16">
        <Button
          variant="ghost"
          size="icon"
          onClick={aoFechar}
          aria-label="Fechar detalhe"
          className="absolute top-4 right-4"
        >
          <X className="size-5" aria-hidden="true" />
        </Button>
        <code className="font-mono text-small font-medium text-muted-foreground">{d.codigo}</code>
        <SheetTitle className="text-h2">{nome}</SheetTitle>
        <SheetDescription className="text-small text-muted-foreground tabular-nums">
          {[formatarCH(comp.ch), d.etapa ? `Etapa ${d.etapa.numero} · ${d.etapa.titulo}` : 'Fora da sua trilha']
            .join(' · ')}
        </SheetDescription>
        <StatusBadge situacao={d.situacao} equivalencia={d.equivalencia} />
      </header>

      <div className="flex flex-col gap-6 p-6">
        <Situacao d={d} aoAbrir={aoAbrir} />

        <Secao titulo="Pré-requisitos">
          {comp.preRequisitos ? (
            <ExpressaoRequisitos
              expr={comp.preRequisitos}
              aprovadas={d.aprovadas}
              andamento={d.andamento}
              componentes={d.componentesCatalogo}
              aoAbrir={aoAbrir}
            />
          ) : (
            <p className="text-small text-muted-foreground">Sem pré-requisitos.</p>
          )}
          {comp.coRequisitos && (
            <div className="mt-3 flex flex-col gap-1">
              <p className="text-small font-medium">Co-requisito (antes ou no mesmo semestre):</p>
              <ExpressaoRequisitos
                expr={comp.coRequisitos}
                aprovadas={d.aprovadas}
              andamento={d.andamento}
                componentes={d.componentesCatalogo}
                aoAbrir={aoAbrir}
              />
            </div>
          )}
        </Secao>

        <Secao titulo="Equivalências">
          {d.equivalencia && (
            <p
              data-por-equivalencia
              className="mb-3 flex items-start gap-2 rounded-md bg-status-aprovada-bg p-3 text-small text-status-aprovada"
            >
              <ArrowLeftRight aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong className="font-semibold">Cursada por equivalência.</strong> Você foi aprovado(a) em{' '}
                <code className="font-mono font-medium">{d.equivalencia}</code>, que vale como esta disciplina.
              </span>
            </p>
          )}
          {temEquivalencias ? (
            <div className="flex flex-col gap-3">
              <p className="text-small text-muted-foreground">
                Ser aprovado(a) em uma equivalente conta como ter cursado esta disciplina.
              </p>
              {comp.equivalencias && (
                <ExpressaoRequisitos
                  expr={comp.equivalencias}
                  aprovadas={d.aprovadas}
              andamento={d.andamento}
                  componentes={d.componentesCatalogo}
                  aoAbrir={aoAbrir}
                />
              )}
              {d.equivalentesInversos.length > 0 && (
                <ul className="flex flex-col gap-1">
                  {d.equivalentesInversos
                    .filter((c) => !folhaDireta(comp.equivalencias, c))
                    .map((c) => (
                      <li key={c}>
                        <ExpressaoRequisitos
                          expr={c}
                          aprovadas={d.aprovadas}
              andamento={d.andamento}
                          componentes={d.componentesCatalogo}
                          aoAbrir={aoAbrir}
                        />
                      </li>
                    ))}
                </ul>
              )}
            </div>
          ) : (
            <p className="text-small text-muted-foreground">Nenhuma equivalência cadastrada.</p>
          )}
        </Secao>

        <Secao titulo="Nível sugerido na matriz">
          <p className="text-small" data-nivel-sugerido>
            {d.nivel.texto}
          </p>
        </Secao>

        <Secao titulo="Vagas que pedem esta disciplina">
          {d.vagas.length === 0 ? (
            <p className="flex items-center gap-2 text-small text-muted-foreground">
              <Briefcase aria-hidden="true" className="size-4" />
              Nenhuma vaga aberta pede esta disciplina agora.
            </p>
          ) : (
            <ul className="flex flex-col gap-2" data-vagas-disciplina>
              {d.vagas.map(({ vaga, requisitos, compat, distanciaKm, bairroNome }) => (
                <li key={vaga.id} className="flex flex-col gap-1">
                  <VagaCard
                    vaga={vaga}
                    compat={compat}
                    distanciaKm={distanciaKm}
                    bairroNome={bairroNome}
                    to={`/vagas/${vaga.id}`}
                  />
                  <p className="px-1 text-small text-muted-foreground">
                    Pede: {requisitos.map((r) => r.descricao).join('; ')}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Secao>
      </div>
    </>
  )
}

function folhaDireta(expr, codigo) {
  if (!expr) return false
  if (typeof expr === 'string') return expr === codigo
  return expr.args.some((a) => folhaDireta(a, codigo))
}

function Secao({ titulo, children }) {
  return (
    <section className="flex flex-col gap-2">
      <h3 className="text-h3">{titulo}</h3>
      {children}
    </section>
  )
}

/** Explicação da situação: o que falta (bloqueada), próximo passo, em andamento etc. */
function Situacao({ d, aoAbrir }) {
  if (d.situacao === 'bloqueada') {
    const comp = d.componentesCatalogo
    return (
      <section data-o-que-falta className="flex flex-col gap-2 rounded-lg border border-compat-parcial-border bg-warning-bg p-4 text-warning">
        <h3 className="flex items-center gap-2 text-h3">
          <CircleDashed aria-hidden="true" className="size-4" />O que falta para cursar
        </h3>
        {d.textoFalta && <p className="font-medium">{d.textoFalta}.</p>}
        {d.textoCo && <p className="font-medium">{d.textoCo}.</p>}
        {d.codigosQueFaltam.length > 0 && (
          <ul className="flex flex-wrap gap-2">
            {d.codigosQueFaltam.map((c) => (
              <li key={c}>
                <Button variant="outline" size="sm" className="h-auto min-h-11 justify-start bg-surface py-2 md:min-h-10 text-left whitespace-normal" onClick={() => aoAbrir(c)}>
                  <span>
                    Ver <code className="font-mono">{c}</code> {tituloCaixa(comp[c]?.nome)}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    )
  }
  const mensagens = {
    recomendada: {
      Icone: Footprints,
      classes: 'bg-status-recomendada-bg text-status-recomendada border-status-recomendada-border border-dashed',
      texto: d.dependeDeAndamento.length
        ? `Próximo passo sugerido para o próximo semestre, depois de concluir ${juntarE(d.dependeDeAndamento)} (em andamento).`
        : 'Próximo passo sugerido: os pré-requisitos estão cumpridos e você pode cursá-la no próximo semestre.',
    },
    liberada: {
      Icone: Info,
      classes: 'bg-status-liberada-bg text-status-liberada border-status-liberada-border',
      texto: 'Liberada: você já cumpriu os pré-requisitos e pode se matricular.',
    },
    andamento: {
      Icone: Clock,
      classes: 'bg-imd-blue-50 text-imd-blue border-imd-blue',
      texto: `Você está cursando esta disciplina em ${PERIODO_ATUAL}.`,
    },
    reprovada: {
      Icone: Info,
      classes: 'bg-status-reprovada-bg text-status-reprovada border-status-reprovada-border',
      texto: 'Sua última tentativa foi reprovada. Você pode cursá-la de novo.',
    },
  }
  const m = mensagens[d.situacao]
  if (!m) return null
  const { Icone } = m
  return (
    <p className={cn('flex items-start gap-2 rounded-lg border p-4 text-small font-medium', m.classes)}>
      <Icone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {m.texto}
    </p>
  )
}

function juntarE(lista) {
  return lista.length <= 1 ? lista.join('') : `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`
}

export default DetalheDisciplina
