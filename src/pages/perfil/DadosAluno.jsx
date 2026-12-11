import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, CircleCheck, MapPin } from 'lucide-react'
import { AreaChip, ProgressBar } from '@/components/common'
import { useStore } from '@/store'
import { formatarPeriodo, iniciais } from '@/lib/format'
import { progressoTrilha } from '@/lib/trilha'
import { bairros } from '@/data/locais'

const NOMES_CURSO = { BTI: 'Bacharelado em Tecnologia da Informação' }

const bairrosOrdenados = Object.entries(bairros).sort(([, a], [, b]) => a.nome.localeCompare(b.nome, 'pt-BR'))

/** Cartão "Dados do aluno": nome, curso, período, área, trilha e o Select de bairro. */
export function DadosAluno({ aluno, catalogo }) {
  const definirBairro = useStore((s) => s.definirBairro)
  const idBairro = useId()
  const idAjuda = useId()
  const [confirmacao, setConfirmacao] = useState('')
  const progresso = useMemo(() => progressoTrilha(aluno, aluno.areaId, catalogo), [aluno, catalogo])
  const area = aluno.areaId ? catalogo.areas[aluno.areaId] : null

  const mudarBairro = (e) => {
    const chave = e.target.value
    definirBairro(aluno.id, chave)
    setConfirmacao(`Bairro alterado para ${bairros[chave]?.nome ?? chave}. Seu pin no mapa de vagas foi movido.`)
  }

  return (
    <section
      aria-labelledby="t-dados"
      className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-5 lg:sticky lg:top-6"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-imd-blue-50 text-h3 text-imd-blue"
        >
          {aluno.avatar || iniciais(aluno.nome)}
        </span>
        <div className="min-w-0">
          <h2 id="t-dados" className="text-h2">
            Dados do aluno
          </h2>
          <p className="text-small text-muted-foreground">Fictícios, para a demonstração</p>
        </div>
      </div>

      <dl className="grid gap-3">
        <Campo rotulo="Nome">{aluno.nome}</Campo>
        <Campo rotulo="Curso">
          {aluno.curso}
          {NOMES_CURSO[aluno.curso] && (
            <span className="block text-small text-muted-foreground">{NOMES_CURSO[aluno.curso]}</span>
          )}
        </Campo>
        <Campo rotulo="Período">{formatarPeriodo(aluno.periodo)}</Campo>
        <Campo rotulo="Área">
          {area ? (
            <AreaChip areaId={area.id} className="mt-0.5" />
          ) : (
            <Link to="/area" className="foco rounded-sm text-imd-blue-mid underline underline-offset-4">
              Escolher área
            </Link>
          )}
        </Campo>
      </dl>

      {area && (
        <div className="flex flex-col gap-1" data-testid="perfil-progresso">
          <ProgressBar valor={progresso.percentual} rotulo="Progresso da trilha" />
          <p className="text-small text-muted-foreground tabular-nums">
            {progresso.etapasConcluidas} de {progresso.totalEtapas} etapas ·{' '}
            <Link to="/trilha" className="foco rounded-sm text-imd-blue-mid underline underline-offset-4">
              Ver trilha
            </Link>
          </p>
        </div>
      )}

      <div className="flex flex-col gap-1.5 border-t border-border pt-4">
        <label htmlFor={idBairro} className="text-small font-medium">
          Bairro
        </label>
        <div className="relative">
          <MapPin
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-imd-blue-mid"
          />
          <select
            id={idBairro}
            aria-describedby={idAjuda}
            value={aluno.bairro}
            onChange={mudarBairro}
            className="foco h-11 w-full cursor-pointer appearance-none rounded-md border border-input bg-surface pr-9 pl-9 text-[15px] hover:border-imd-blue-dark md:h-10"
            data-testid="seletor-bairro"
          >
            {!bairros[aluno.bairro] && <option value={aluno.bairro}>{aluno.bairro}</option>}
            {bairrosOrdenados.map(([chave, b]) => (
              <option key={chave} value={chave}>
                {b.nome}
              </option>
            ))}
          </select>
          <Chevron />
        </div>
        <p id={idAjuda} className="text-small text-muted-foreground">
          Bairros de Natal. Define sua posição no{' '}
          <Link to="/vagas" className="foco rounded-sm text-imd-blue-mid underline underline-offset-4">
            mapa de vagas
          </Link>{' '}
          e a distância até cada vaga.
        </p>
        <p role="status" aria-live="polite" className="text-small text-success">
          {confirmacao && (
            <span className="inline-flex items-start gap-1">
              <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
              {confirmacao}
            </span>
          )}
        </p>
      </div>
    </section>
  )
}

function Campo({ rotulo, children }) {
  return (
    <div className="flex flex-col">
      <dt className="text-small text-muted-foreground">{rotulo}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

/** Seta do Select nativo (o appearance-none esconde a do navegador). */
export function Chevron({ className = 'text-muted-foreground' }) {
  return (
    <ChevronDown
      aria-hidden="true"
      className={`pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 ${className}`}
    />
  )
}

export default DadosAluno
