// E4 Escolha de área (UC 02, UC 03): três cartões, disciplinas por etapa e troca com confirmação.
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/common'
import { useAlunoAtual, useStore } from '@/store'
import { ORDEM_AREAS } from '@/data/areas'
import { CartaoArea } from './CartaoArea'
import { DisciplinasDaArea } from './DisciplinasDaArea'
import { ConfirmarTroca } from './ConfirmarTroca'
import { etapasComSituacao, resumoArea } from './resumoArea'

const ID_PAINEL = 'disciplinas-da-area'
const ORDEM_DESKTOP = ['md:order-1', 'md:order-2', 'md:order-3']

// A troca de perfil (E3) acontece sem sair da página: `key` reinicia o estado ao mudar de aluno.
export default function Area() {
  const aluno = useAlunoAtual()
  if (!aluno) return null
  return <EscolhaDeArea key={aluno.id} aluno={aluno} />
}

function EscolhaDeArea({ aluno }) {
  const catalogo = useStore((s) => s.catalogo)
  const definirArea = useStore((s) => s.definirArea)
  const navigate = useNavigate()

  // Abre a lista da área atual por padrão; quem ainda não escolheu vê só os cartões.
  const [areaAberta, setAreaAberta] = useState(aluno.areaId ?? null)
  // Destino da troca; fica guardado enquanto o diálogo fecha, para o conteúdo não sumir na animação.
  const [trocarPara, setTrocarPara] = useState(null)
  const [confirmando, setConfirmando] = useState(false)
  const painelRef = useRef(null)
  const focarPainel = useRef(false)

  const areas = useMemo(
    () => ORDEM_AREAS.map((id) => catalogo.areas[id]).filter(Boolean),
    [catalogo.areas],
  )
  const resumos = useMemo(
    () => Object.fromEntries(areas.map((a) => [a.id, resumoArea(a, aluno, catalogo)])),
    [areas, aluno, catalogo],
  )
  const etapas = useMemo(
    () => (areaAberta && catalogo.areas[areaAberta] ? etapasComSituacao(catalogo.areas[areaAberta], aluno, catalogo) : []),
    [areaAberta, aluno, catalogo],
  )

  // Ao abrir pelo botão "Ver disciplinas", leva o foco (e a rolagem) até a lista.
  useEffect(() => {
    if (focarPainel.current && painelRef.current) {
      focarPainel.current = false
      painelRef.current.focus({ preventScroll: true })
      painelRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [areaAberta])

  const areaAtual = aluno.areaId ? catalogo.areas[aluno.areaId] : null

  const confirmarArea = (areaId) => {
    definirArea(aluno.id, areaId)
    setConfirmando(false)
    navigate('/trilha')
  }

  // Primeira escolha: direto. Troca: pede confirmação.
  const selecionar = (areaId) => {
    if (areaId === aluno.areaId) return
    if (!areaAtual) return confirmarArea(areaId)
    setTrocarPara(areaId)
    setConfirmando(true)
  }

  const alternarDisciplinas = (areaId) => {
    const abrir = areaAberta !== areaId
    focarPainel.current = abrir
    setAreaAberta(abrir ? areaId : null)
  }

  return (
    <>
      <PageHeader
        titulo={areaAtual ? 'Sua área de atuação' : 'Escolha sua área'}
        descricao={
          areaAtual
            ? `Você segue a trilha de ${areaAtual.nome}. Pode trocar quando quiser: o que você já cursou continua valendo.`
            : 'Escolha a área em que quer trabalhar. Ela define sua trilha de disciplinas do BTI e as vagas mais compatíveis com você.'
        }
      />

      {/* O painel de disciplinas vem logo depois do cartão aberto (no celular fica abaixo dele);
          no desktop, a ordem do CSS o leva para baixo dos três cartões, ocupando a linha inteira. */}
      <ul className="grid gap-4 md:grid-cols-3" aria-label="Áreas de atuação">
        {areas.map((area, indice) => (
          <Fragment key={area.id}>
            <CartaoArea
              area={area}
              resumo={resumos[area.id]}
              atual={aluno.areaId === area.id}
              aberta={areaAberta === area.id}
              idPainel={ID_PAINEL}
              className={ORDEM_DESKTOP[indice]}
              onSelecionar={() => selecionar(area.id)}
              onAlternarDisciplinas={() => alternarDisciplinas(area.id)}
            />
            {areaAberta === area.id && (
              <li className="md:order-last md:col-span-3">
                <DisciplinasDaArea
                  ref={painelRef}
                  id={ID_PAINEL}
                  area={area}
                  etapas={etapas}
                  atual={aluno.areaId === area.id}
                  onSelecionar={() => selecionar(area.id)}
                />
              </li>
            )}
          </Fragment>
        ))}
      </ul>

      <ConfirmarTroca
        de={areaAtual}
        para={trocarPara ? catalogo.areas[trocarPara] : null}
        resumoPara={trocarPara ? resumos[trocarPara] : null}
        aberto={confirmando}
        onAbertoChange={setConfirmando}
        onConfirmar={() => confirmarArea(trocarPara)}
      />
    </>
  )
}
