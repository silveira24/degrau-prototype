import { describe, it, expect } from 'vitest'
import { avaliarVaga, nivelCompatibilidade } from './compatibilidade.js'

const comp = (codigo, extra = {}) => ({ codigo, nome: codigo, ch: 60, preRequisitos: null, coRequisitos: null, equivalencias: null, ...extra })
const catalogo = {
  componentes: { A: comp('A'), B: comp('B', { equivalencias: 'OLDB' }), OLDB: comp('OLDB'), C: comp('C'), D: comp('D'), E: comp('E') },
  areas: {
    um: { id: 'um', etapas: [{ id: 'um-1', disciplinas: ['A', 'B'] }, { id: 'um-2', disciplinas: ['C'] }] },
    dois: { id: 'dois', etapas: [{ id: 'dois-1', disciplinas: ['D'] }, { id: 'dois-2', disciplinas: ['C', 'E'] }] },
  },
}
const req = (descricao, ...disciplinas) => ({ descricao, disciplinas })
const vaga = {
  id: 'v',
  areaId: 'dois',
  requisitos: [req('a', 'A'), req('b', 'B'), req('c', 'C'), req('d ou e', 'D', 'E'), req('x', 'X')],
}
const aluno = (aprovadas, areaId = 'um') => ({
  areaId,
  historico: aprovadas.map((codigo) => ({ codigo, periodo: '2026.1', situacao: 'aprovado' })),
})

describe('nivelCompatibilidade', () => {
  it('usa os limites de 80% e 50%', () => {
    expect(nivelCompatibilidade(100)).toBe('alta')
    expect(nivelCompatibilidade(80)).toBe('alta')
    expect(nivelCompatibilidade(79)).toBe('parcial')
    expect(nivelCompatibilidade(50)).toBe('parcial')
    expect(nivelCompatibilidade(49)).toBe('baixa')
    expect(nivelCompatibilidade(79.9)).toBe('parcial')
    expect(nivelCompatibilidade(0)).toBe('baixa')
    expect(nivelCompatibilidade(undefined)).toBe('baixa')
    expect(nivelCompatibilidade(NaN)).toBe('baixa')
  })
})

describe('avaliarVaga', () => {
  it('conta requisitos atendidos (qualquer disciplina ou equivalente)', () => {
    const r = avaliarVaga(vaga, aluno(['A', 'OLDB', 'E', 'C']), catalogo)
    expect(r.atendidos.map((x) => x.descricao)).toEqual(['a', 'b', 'c', 'd ou e'])
    expect(r.percentual).toBe(80)
    expect(r.nivel).toBe('alta')
  })
  it('faltando aponta para a etapa da trilha do aluno, senão da área da vaga', () => {
    const r = avaliarVaga(vaga, aluno(['A']), catalogo)
    expect(r.percentual).toBe(20)
    expect(r.nivel).toBe('baixa')
    expect(r.faltando.map((f) => [f.requisito.descricao, f.etapaId])).toEqual([
      ['b', 'um-1'],
      ['c', 'um-2'], // C está nas duas áreas: vale a do aluno
      ['d ou e', 'dois-1'], // só na área da vaga
      ['x', null],
    ])
  })
  it('etapa encontrada por equivalência e aluno sem área', () => {
    const v = { id: 'w', areaId: 'um', requisitos: [req('old', 'OLDB'), req('a', 'A')] }
    const r = avaliarVaga(v, aluno(['A'], null), catalogo)
    expect(r.percentual).toBe(50)
    expect(r.nivel).toBe('parcial')
    expect(r.faltando[0].etapaId).toBe('um-1')
  })
})
