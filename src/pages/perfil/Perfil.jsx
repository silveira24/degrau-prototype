// E9 Perfil (UC 07): dados do aluno, bairro (posição no mapa) e disciplinas cursadas.
// Toda alteração vai para a store, e a trilha, o mapa e o detalhe da vaga leem dela.
import { useCallback, useMemo, useRef, useState } from 'react'
import { CircleCheck, TriangleAlert } from 'lucide-react'
import { PageHeader } from '@/components/common'
import { cn } from '@/lib/utils'
import { useAlunoAtual, useStore } from '@/store'
import { formatarPeriodo } from '@/lib/format'
import { bairros } from '@/data/locais'
import { DadosAluno } from './DadosAluno'
import { MarcarDisciplina } from './MarcarDisciplina'
import { TabelaHistorico } from './TabelaHistorico'
import { indiceTrilhas } from './perfil-util'

export default function Perfil() {
  const aluno = useAlunoAtual()
  if (!aluno) return null
  // key: trocar de perfil (o diálogo mantém /perfil) zera busca, avisos e confirmação do aluno anterior
  return <PerfilDoAluno key={aluno.id} aluno={aluno} />
}

function PerfilDoAluno({ aluno }) {
  const catalogo = useStore((s) => s.catalogo)
  const [aviso, setAviso] = useState(null)
  const contador = useRef(0)

  // cada aviso ganha um id para o leitor de tela repetir mensagens iguais
  const anunciar = useCallback((tipo, texto) => {
    contador.current += 1
    setAviso({ id: contador.current, tipo, texto })
  }, [])

  const trilhas = useMemo(() => indiceTrilhas(catalogo.areas, aluno.areaId), [catalogo.areas, aluno.areaId])

  return (
    <>
      <PageHeader
        titulo="Perfil"
        descricao={`${aluno.nome} · ${aluno.curso} · ${formatarPeriodo(aluno.periodo)} · ${bairros[aluno.bairro]?.nome ?? aluno.bairro}`}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
        <DadosAluno aluno={aluno} catalogo={catalogo} />
        <section aria-labelledby="t-cursadas" className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="t-cursadas" tabIndex={-1} className="text-h2 outline-none">
              Disciplinas cursadas
            </h2>
            <p className="text-muted-foreground">
              Marque o que você já cursou. A trilha, a compatibilidade com as vagas e o mapa se atualizam na hora.
            </p>
          </div>
          <MarcarDisciplina aluno={aluno} catalogo={catalogo} trilhas={trilhas} anunciar={anunciar} />
          <Aviso aviso={aviso} />
          <TabelaHistorico aluno={aluno} catalogo={catalogo} trilhas={trilhas} anunciar={anunciar} />
        </section>
      </div>
    </>
  )
}

/** Confirmação (success) ou aviso não bloqueante (warning) da última alteração, em região aria-live. */
function Aviso({ aviso }) {
  const Icone = aviso?.tipo === 'aviso' ? TriangleAlert : CircleCheck
  return (
    <div role="status" aria-live="polite" data-testid="aviso-perfil">
      {aviso && (
        <p
          key={aviso.id}
          data-tipo={aviso.tipo}
          className={cn(
            'flex items-start gap-2 rounded-md px-3 py-2 text-small font-medium',
            aviso.tipo === 'aviso' ? 'bg-warning-bg text-warning' : 'bg-success-bg text-success',
          )}
        >
          <Icone aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {aviso.texto}
        </p>
      )}
    </div>
  )
}
