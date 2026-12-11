import { describe, it, expect } from 'vitest'
import { criarEstadoInicial, PERIODO_ATUAL } from './seed.js'
import { bairros, CENTRO_MAPA, POSICAO_PADRAO, posicaoDoBairro } from './locais.js'
import { avaliarExpressao, cumpreCodigo, codigosFaltantes, descreverFaltantes } from '../lib/requisitos.js'
import { aprovadasDoAluno, situacaoDisciplina, situacaoEtapa, progressoTrilha } from '../lib/trilha.js'
import { avaliarVaga } from '../lib/compatibilidade.js'
import { vagasProximas } from '../lib/geo.js'

const estado = criarEstadoInicial()
const { catalogo, alunos } = estado
const { componentes } = catalogo

describe('criarEstadoInicial', () => {
  it('segue o modelo da store (sem sessão)', () => {
    expect(Object.keys(estado).sort()).toEqual(['alunos', 'catalogo'])
    expect(Object.keys(catalogo).sort()).toEqual(['areas', 'componentes', 'matrizes', 'vagas'])
    expect(Object.keys(componentes)).toHaveLength(366)
    expect(componentes.IMD0029.nome).toBe('ESTRUTURA DE DADOS BÁSICAS I')
    expect(catalogo.matrizes.geral.id).toBe('geral')
    expect(catalogo.matrizes.geral.componentes.find((c) => c.codigo === 'IMD0029').nivel).toBe(3)
    expect(Object.keys(alunos).sort()).toEqual(['ana', 'bruno', 'carla'])
  })
  it('devolve uma cópia nova a cada chamada', () => {
    const outro = criarEstadoInicial()
    outro.alunos.ana.areaId = 'web'
    outro.catalogo.vagas.pop()
    expect(criarEstadoInicial().alunos.ana.areaId).toBe(null)
    expect(criarEstadoInicial().catalogo.vagas).toHaveLength(catalogo.vagas.length)
  })
})

describe('locais', () => {
  it('tem os bairros do roadmap e posições em Natal', () => {
    for (const b of ['lagoa-nova', 'tirol', 'petropolis', 'capim-macio', 'ponta-negra', 'candelaria', 'ribeira', 'alecrim']) {
      expect(bairros[b]).toBeDefined()
    }
    for (const p of [...Object.values(bairros), CENTRO_MAPA, POSICAO_PADRAO]) {
      expect(p.lat).toBeGreaterThan(-5.95)
      expect(p.lat).toBeLessThan(-5.7)
      expect(p.lng).toBeGreaterThan(-35.3)
      expect(p.lng).toBeLessThan(-35.15)
    }
    expect(CENTRO_MAPA.zoom).toBe(12)
    expect(posicaoDoBairro('inexistente')).toBe(POSICAO_PADRAO)
  })
})

describe('vagas', () => {
  it('cerca de 12 vagas válidas nas três áreas', () => {
    const { vagas } = catalogo
    expect(vagas.length).toBeGreaterThanOrEqual(12)
    expect(new Set(vagas.map((v) => v.id)).size).toBe(vagas.length)
    expect(new Set(vagas.map((v) => v.areaId))).toEqual(new Set(['web', 'dados', 'seguranca']))
    expect(new Set(vagas.map((v) => v.nivel))).toEqual(new Set(['estagio', 'junior']))
    expect(new Set(vagas.map((v) => v.modalidade))).toEqual(new Set(['presencial', 'hibrido', 'remoto']))
    for (const v of vagas) {
      expect(bairros[v.bairro], v.id).toBeDefined()
      expect(v.titulo && v.empresa && v.remuneracao).toBeTruthy()
      expect(v.requisitos.length).toBeGreaterThanOrEqual(3)
      expect(v.requisitos.length).toBeLessThanOrEqual(5)
      for (const r of v.requisitos) {
        expect(r.descricao).toBeTruthy()
        for (const c of r.disciplinas) expect(componentes[c], `${v.id}: ${c}`).toBeDefined()
      }
    }
  })
})

describe('alunos', () => {
  it('históricos coerentes com pré-requisitos e período atual 2026.2', () => {
    expect(PERIODO_ATUAL).toBe('2026.2')
    for (const aluno of Object.values(alunos)) {
      for (const item of aluno.historico) {
        expect(componentes[item.codigo], `${aluno.id}: ${item.codigo}`).toBeDefined()
        expect(item.periodo <= PERIODO_ATUAL).toBe(true)
        expect(item.situacao === 'andamento').toBe(item.periodo === PERIODO_ATUAL)
        // Pré-requisitos aprovados em períodos anteriores.
        const antes = aprovadasDoAluno({ historico: aluno.historico.filter((h) => h.periodo < item.periodo) })
        expect(avaliarExpressao(componentes[item.codigo].preRequisitos, antes, componentes), `${aluno.id}: ${item.codigo}`).toBe(true)
      }
      expect(bairros[aluno.bairro]).toBeDefined()
    }
  })

  it('tem disciplina reprovada, em andamento e cumprida por equivalência', () => {
    const todas = Object.values(alunos).flatMap((a) => a.historico.map((h) => h.situacao))
    expect(todas).toContain('reprovado')
    expect(todas).toContain('andamento')
    expect(situacaoDisciplina('IMD0043', alunos.bruno, catalogo)).toBe('reprovada')
    expect(situacaoDisciplina('IMD0409', alunos.bruno, catalogo)).toBe('andamento')
    // Carla cursou IMD0033, que cumpre IMD1113 por equivalência e libera os de aprendizado de máquina.
    expect(alunos.carla.historico.some((h) => h.codigo === 'IMD1113')).toBe(false)
    expect(cumpreCodigo('IMD1113', aprovadasDoAluno(alunos.carla), componentes)).toBe(true)
    expect(situacaoDisciplina('IMD1113', alunos.carla, catalogo)).toBe('aprovada')
  })
})

// Critério de pronto do E2: os três alunos têm progresso e compatibilidades diferentes.
describe('pronto quando: três alunos diferentes', () => {
  const compat = (alunoId) =>
    Object.fromEntries(catalogo.vagas.map((v) => [v.id, avaliarVaga(v, alunos[alunoId], catalogo)]))
  const progresso = (alunoId) => progressoTrilha(alunos[alunoId], alunos[alunoId].areaId, catalogo)

  it('Ana: sem área, sem trilha, compatibilidades baixas ou parciais', () => {
    expect(alunos.ana.areaId).toBe(null)
    expect(alunos.ana.periodo).toBe(2)
    expect(alunos.ana.bairro).toBe('alecrim')
    expect(progresso('ana')).toMatchObject({ totalEtapas: 0, percentual: 0, etapaAtual: null })
    const c = compat('ana')
    expect(Object.values(c).some((r) => r.nivel === 'alta')).toBe(false)
    expect(c.v06.nivel).toBe('parcial') // estágio para iniciantes no Alecrim
    // Mesmo sem área, Ana pode olhar uma trilha: começa pelos fundamentos.
    // Na etapa 1 só falta IMD1012 (em andamento): o próximo passo vem da etapa 2, contando IMD1012 como cumprida.
    expect(progressoTrilha(alunos.ana, 'web', catalogo)).toMatchObject({
      etapaAtual: 'web-1',
      proximoPasso: ['IMD0029', 'IMD0030'],
    })
    expect(situacaoDisciplina('IMD0029', alunos.ana, catalogo, 'web')).toBe('recomendada')
    expect(situacaoDisciplina('IMD0423', alunos.ana, catalogo, 'web')).toBe('liberada')
    // Ana reprovou IMD1001: IMD0024 não pode estar liberada (IMD1004/IMD1002 não cumprem o antigo IMD0019).
    expect(situacaoDisciplina('IMD0024', alunos.ana, catalogo)).toBe('bloqueada')
  })

  it('Bruno: web pela metade, alta em estágio e parcial em júnior', () => {
    const p = progresso('bruno')
    expect(p).toMatchObject({ etapasConcluidas: 2, totalEtapas: 5, etapaAtual: 'web-3', proximoPasso: ['IMD0423'] })
    expect(p.percentual).toBeGreaterThanOrEqual(40)
    expect(p.percentual).toBeLessThanOrEqual(60)
    expect(situacaoDisciplina('IMD0423', alunos.bruno, catalogo)).toBe('recomendada')
    // IMD0412 pede IMD0035 (fora do catálogo) ou (IMD0040 e IMD0423): falta IMD0423.
    expect(situacaoDisciplina('IMD0412', alunos.bruno, catalogo)).toBe('bloqueada')
    const falta0412 = codigosFaltantes(componentes.IMD0412.preRequisitos, aprovadasDoAluno(alunos.bruno), componentes)
    expect(falta0412).toContainEqual(['IMD0423'])
    // Protocolos (IMD0406) exige Redes (IMD0043), em que Bruno foi reprovado.
    expect(situacaoDisciplina('IMD0406', alunos.bruno, catalogo)).toBe('bloqueada')
    const falta = codigosFaltantes(catalogo.componentes.IMD0406.preRequisitos, aprovadasDoAluno(alunos.bruno), componentes)
    expect(descreverFaltantes(falta)).toBe('Falta cursar IMD0043 ou equivalente')
    const etapas = catalogo.areas.web.etapas.map((e) => situacaoEtapa(e, alunos.bruno, catalogo))
    expect(etapas).toEqual(['concluida', 'concluida', 'atual', 'futura', 'futura'])

    const c = compat('bruno')
    const vagas = catalogo.vagas
    expect(vagas.some((v) => v.nivel === 'estagio' && c[v.id].nivel === 'alta')).toBe(true)
    expect(vagas.some((v) => v.nivel === 'junior' && c[v.id].nivel === 'parcial')).toBe(true)
    expect(vagas.some((v) => v.nivel === 'junior' && c[v.id].nivel === 'alta')).toBe(false)
    // A vaga parcial aponta para as etapas da trilha web que cobrem o que falta.
    expect(c.v03.faltando.map((f) => f.etapaId)).toEqual(['web-4', 'web-5'])
  })

  it('Carla: dados quase concluída e alta em júnior de dados', () => {
    const p = progresso('carla')
    expect(p).toMatchObject({ etapasConcluidas: 4, totalEtapas: 5, etapaAtual: 'dados-5', proximoPasso: ['IMD1112'] })
    expect(p.percentual).toBeGreaterThanOrEqual(85)
    const c = compat('carla')
    const juniorDadosAlta = catalogo.vagas.filter((v) => v.areaId === 'dados' && v.nivel === 'junior' && c[v.id].nivel === 'alta')
    expect(juniorDadosAlta.length).toBeGreaterThanOrEqual(2)
  })

  it("'recomendada' corresponde exatamente ao próximo passo (3 alunos × 3 áreas)", () => {
    for (const aluno of Object.values(alunos)) {
      for (const area of Object.values(catalogo.areas)) {
        const { proximoPasso } = progressoTrilha(aluno, area.id, catalogo)
        const codigos = [...new Set(area.etapas.flatMap((e) => e.disciplinas))]
        const recomendadas = codigos.filter((c) => situacaoDisciplina(c, aluno, catalogo, area.id) === 'recomendada')
        expect(recomendadas.sort(), `${aluno.id}/${area.id}`).toEqual([...proximoPasso].sort())
        if (aluno.areaId === area.id) {
          const padrao = codigos.filter((c) => situacaoDisciplina(c, aluno, catalogo) === 'recomendada')
          expect(padrao.sort()).toEqual([...proximoPasso].sort())
        }
      }
    }
  })

  it('progresso e compatibilidades diferem entre os três', () => {
    const percentuais = ['ana', 'bruno', 'carla'].map((id) => progresso(id).percentual)
    expect(new Set(percentuais).size).toBe(3)
    const assinaturas = ['ana', 'bruno', 'carla'].map((id) =>
      Object.values(compat(id)).map((r) => r.percentual).join(','),
    )
    expect(new Set(assinaturas).size).toBe(3)
  })

  it('vagas perto de cada aluno mudam com o bairro', () => {
    const perto = (id) => vagasProximas(catalogo.vagas, bairros[alunos[id].bairro], 2).map((x) => x.vaga.id)
    expect(perto('carla')).toContain('v07')
    expect(perto('ana')).toContain('v06')
    expect(perto('bruno')).not.toEqual(perto('carla'))
  })
})
