import { describe, it, expect } from 'vitest'
import {
  aprovadasDoAluno,
  emAndamentoDoAluno,
  equivalenciaUsada,
  etapasComSituacao,
  situacaoDisciplina,
  situacaoEtapa,
  progressoTrilha,
} from './trilha.js'
import { criarEstadoInicial } from '../data/seed.js'

// Catálogo pequeno: trilha "t" com 3 etapas.
const comp = (codigo, extra = {}) => ({ codigo, nome: codigo, ch: 60, preRequisitos: null, coRequisitos: null, equivalencias: null, ...extra })
const catalogo = {
  componentes: {
    P1: comp('P1'),
    P2: comp('P2', { ch: 30, equivalencias: 'OLD2' }),
    OLD2: comp('OLD2'),
    Q1: comp('Q1', { preRequisitos: 'P1' }),
    Q2: comp('Q2', { preRequisitos: { op: 'E', args: ['P1', 'P2'] } }),
    Q3: comp('Q3', { coRequisitos: 'Q1' }),
    R1: comp('R1', { preRequisitos: 'Q1' }),
    R2: comp('R2'),
  },
  areas: {
    t: {
      id: 't',
      nome: 'Teste',
      etapas: [
        { id: 't-1', titulo: 'Um', disciplinas: ['P1', 'P2'] },
        { id: 't-2', titulo: 'Dois', disciplinas: ['Q1', 'Q2', 'Q3'] },
        { id: 't-3', titulo: 'Três', disciplinas: ['R1', 'R2'] },
      ],
    },
  },
}
const aluno = (historico, areaId = 't') => ({ id: 'x', areaId, historico })
const ap = (codigo, periodo = '2026.1') => ({ codigo, periodo, situacao: 'aprovado' })

describe('aprovadasDoAluno', () => {
  it('só conta aprovações', () => {
    const a = aluno([ap('P1'), { codigo: 'P2', periodo: '2026.1', situacao: 'reprovado' }, { codigo: 'Q1', periodo: '2026.2', situacao: 'andamento' }])
    expect([...aprovadasDoAluno(a)]).toEqual(['P1'])
  })
})

describe('situacaoDisciplina', () => {
  it('aprovada, inclusive por equivalência', () => {
    const a = aluno([ap('P1'), ap('OLD2')])
    expect(situacaoDisciplina('P1', a, catalogo)).toBe('aprovada')
    expect(situacaoDisciplina('P2', a, catalogo)).toBe('aprovada')
  })
  it('andamento e reprovada pela última tentativa', () => {
    const a = aluno([
      ap('P1'),
      { codigo: 'P2', periodo: '2026.1', situacao: 'reprovado' },
      { codigo: 'Q1', periodo: '2026.2', situacao: 'andamento' },
    ])
    expect(situacaoDisciplina('P2', a, catalogo)).toBe('reprovada')
    expect(situacaoDisciplina('Q1', a, catalogo)).toBe('andamento')
    const refazendo = aluno([...a.historico, { codigo: 'P2', periodo: '2026.2', situacao: 'andamento' }])
    expect(situacaoDisciplina('P2', refazendo, catalogo)).toBe('andamento')
  })
  it('bloqueada sem pré-requisito, liberada com ele', () => {
    const a = aluno([ap('P1')])
    expect(situacaoDisciplina('Q2', a, catalogo)).toBe('bloqueada')
    expect(situacaoDisciplina('R1', a, catalogo)).toBe('bloqueada')
    // Q1 está liberada, mas a etapa atual ainda é t-1 (falta P2).
    expect(situacaoDisciplina('Q1', a, catalogo)).toBe('liberada')
  })
  it('recomendada = liberada na etapa atual', () => {
    const a = aluno([ap('P1')])
    expect(situacaoDisciplina('P2', a, catalogo)).toBe('recomendada')
    const semArea = aluno([ap('P1')], null)
    expect(situacaoDisciplina('P2', semArea, catalogo)).toBe('liberada')
  })
  it('recomendada considera as disciplinas em andamento como cumpridas', () => {
    // P2 em andamento: etapa t-1 sem pendências livres; próximo passo vem de t-2.
    const a = aluno([ap('P1'), { codigo: 'P2', periodo: '2026.2', situacao: 'andamento' }])
    expect(progressoTrilha(a, 't', catalogo).proximoPasso).toEqual(['Q1', 'Q2', 'Q3'])
    expect(situacaoDisciplina('Q2', a, catalogo)).toBe('recomendada') // só P2 (em andamento) faltava
    expect(situacaoDisciplina('R2', a, catalogo)).toBe('liberada') // etapa t-3 não entra
  })
  it('nunca pula além da etapa seguinte; cai para as reprovadas', () => {
    const a = aluno([
      { codigo: 'P1', periodo: '2026.1', situacao: 'reprovado' },
      { codigo: 'P2', periodo: '2026.2', situacao: 'andamento' },
    ])
    expect(progressoTrilha(a, 't', catalogo).proximoPasso).toEqual(['P1'])
    expect(situacaoDisciplina('P1', a, catalogo)).toBe('recomendada')
    expect(situacaoDisciplina('R2', a, catalogo)).toBe('liberada')
  })
  it('co-requisito pode ser cursado junto', () => {
    expect(situacaoDisciplina('Q3', aluno([]), catalogo)).toBe('bloqueada') // Q1 exige P1
    expect(situacaoDisciplina('Q3', aluno([ap('P1')]), catalogo)).toBe('liberada')
  })
})

describe('situacaoEtapa e progressoTrilha', () => {
  const etapas = catalogo.areas.t.etapas
  it('concluida, atual e futura', () => {
    const a = aluno([ap('P1'), ap('P2')])
    expect(etapas.map((e) => situacaoEtapa(e, a, catalogo))).toEqual(['concluida', 'atual', 'futura'])
    const zero = aluno([])
    expect(etapas.map((e) => situacaoEtapa(e, zero, catalogo))).toEqual(['atual', 'futura', 'futura'])
  })
  it('progresso por carga horária e próximo passo', () => {
    const a = aluno([ap('P1'), ap('P2'), ap('Q1')])
    expect(progressoTrilha(a, 't', catalogo)).toEqual({
      etapasConcluidas: 1,
      totalEtapas: 3,
      chCumprida: 150,
      chTotal: 390,
      percentual: 38,
      etapaAtual: 't-2',
      proximoPasso: ['Q2', 'Q3'],
    })
  })
  it('próximo passo cai para a etapa seguinte se a atual só tem disciplinas em andamento', () => {
    const a = aluno([
      ap('P1'),
      ap('P2'),
      ap('Q1'),
      { codigo: 'Q2', periodo: '2026.2', situacao: 'andamento' },
      { codigo: 'Q3', periodo: '2026.2', situacao: 'andamento' },
    ])
    const p = progressoTrilha(a, 't', catalogo)
    expect(p.etapaAtual).toBe('t-2')
    expect(p.proximoPasso).toEqual(['R1', 'R2'])
  })
  it('trilha concluída e aluno sem área', () => {
    const tudo = aluno(['P1', 'P2', 'Q1', 'Q2', 'Q3', 'R1', 'R2'].map((c) => ap(c)))
    const p = progressoTrilha(tudo, 't', catalogo)
    expect(p).toMatchObject({ etapasConcluidas: 3, percentual: 100, etapaAtual: null, proximoPasso: [] })
    expect(progressoTrilha(aluno([], null), null, catalogo)).toMatchObject({ totalEtapas: 0, percentual: 0, etapaAtual: null })
  })
})

describe('emAndamentoDoAluno', () => {
  it('só códigos cuja última entrada é andamento', () => {
    const a = aluno([
      { codigo: 'P1', periodo: '2026.1', situacao: 'reprovado' },
      { codigo: 'P1', periodo: '2026.2', situacao: 'andamento' },
      { codigo: 'P2', periodo: '2026.1', situacao: 'andamento' },
      { codigo: 'P2', periodo: '2026.2', situacao: 'aprovado' },
    ])
    expect([...emAndamentoDoAluno(a)]).toEqual(['P1'])
  })
})

describe('equivalenciaUsada', () => {
  const componentes = {
    ...catalogo.componentes,
    E1: comp('E1', { equivalencias: { op: 'OU', args: ['X1', { op: 'E', args: ['Y1', 'Y2'] }] } }),
    X1: comp('X1'),
    Y1: comp('Y1'),
    Y2: comp('Y2'),
  }
  it('null quando aprovado na própria ou ainda não cumprida', () => {
    expect(equivalenciaUsada('P2', new Set(['P2']), componentes)).toBeNull()
    expect(equivalenciaUsada('P2', new Set(), componentes)).toBeNull()
  })
  it('código equivalente, nos dois sentidos', () => {
    expect(equivalenciaUsada('P2', new Set(['OLD2']), componentes)).toBe('OLD2')
    expect(equivalenciaUsada('OLD2', new Set(['P2']), componentes)).toBe('P2')
  })
  it('combinação E vira "A e B"', () => {
    expect(equivalenciaUsada('E1', new Set(['Y1', 'Y2']), componentes)).toBe('Y1 e Y2')
  })
  it('seed: Carla cumpre IMD1113 por IMD0033', () => {
    const { catalogo: c, alunos } = criarEstadoInicial()
    expect(equivalenciaUsada('IMD1113', aprovadasDoAluno(alunos.carla), c.componentes)).toBe('IMD0033')
  })
})

describe('etapasComSituacao', () => {
  it('bate com situacaoDisciplina e situacaoEtapa (catálogo de teste e seed)', () => {
    const casos = [
      [catalogo, aluno([ap('P1'), { codigo: 'P2', periodo: '2026.2', situacao: 'andamento' }]), 't'],
      ...['bruno', 'carla'].map((id) => {
        const { catalogo: c, alunos } = criarEstadoInicial()
        return [c, alunos[id], alunos[id].areaId]
      }),
    ]
    for (const [cat, a, areaId] of casos) {
      const area = cat.areas[areaId]
      const etapas = etapasComSituacao(area, a, cat)
      expect(etapas).toHaveLength(area.etapas.length)
      etapas.forEach((e, i) => {
        expect(e.numero).toBe(i + 1)
        expect(e.estado).toBe(situacaoEtapa(area.etapas[i], a, cat))
        for (const d of e.disciplinas) expect(d.situacao).toBe(situacaoDisciplina(d.codigo, a, cat, areaId))
        expect(e.cursadas).toBe(e.disciplinas.filter((d) => d.situacao === 'aprovada').length)
      })
    }
  })
  it('seed: nível sugerido e equivalência da Carla', () => {
    const { catalogo: c, alunos } = criarEstadoInicial()
    const etapas = etapasComSituacao(c.areas.dados, alunos.carla, c)
    const d = etapas.flatMap((e) => e.disciplinas)
    expect(d.find((x) => x.codigo === 'IMD1113').equivalencia).toBe('IMD0033')
    expect(d.find((x) => x.codigo === 'IMD1004').nivel).toBe(1)
  })
})
