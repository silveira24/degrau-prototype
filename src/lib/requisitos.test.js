import { describe, it, expect } from 'vitest'
import { cumpreCodigo, avaliarExpressao, codigosFaltantes, descreverFaltantes, folhas } from './requisitos.js'
import { criarEstadoInicial } from '../data/seed.js'

const comp = (codigo, extra = {}) => ({ codigo, nome: codigo, ch: 60, preRequisitos: null, coRequisitos: null, equivalencias: null, ...extra })
const componentes = {
  A: comp('A', { equivalencias: 'B' }),
  B: comp('B'),
  C: comp('C', { equivalencias: { op: 'OU', args: ['D', { op: 'E', args: ['E1', 'E2'] }] } }),
  D: comp('D'),
  E1: comp('E1'),
  E2: comp('E2'),
  X: comp('X'),
}
const set = (...c) => new Set(c)

describe('cumpreCodigo', () => {
  it('aceita o próprio código', () => {
    expect(cumpreCodigo('B', set('B'), componentes)).toBe(true)
    expect(cumpreCodigo('B', set(), componentes)).toBe(false)
  })
  it('considera equivalência no sentido direto (A lista B: B cumpre A)', () => {
    expect(cumpreCodigo('A', set('B'), componentes)).toBe(true)
  })
  it('considera equivalência no sentido inverso (A lista B: A cumpre B)', () => {
    expect(cumpreCodigo('B', set('A'), componentes)).toBe(true)
    expect(cumpreCodigo('D', set('C'), componentes)).toBe(true)
  })
  it('equivalência inversa ignora códigos fora do catálogo', () => {
    const comCodigoAntigo = { ...componentes, F: comp('F', { equivalencias: { op: 'OU', args: ['ANTIGO', 'B'] } }) }
    expect(cumpreCodigo('ANTIGO', set('F'), comCodigoAntigo)).toBe(false)
    expect(cumpreCodigo('B', set('F'), comCodigoAntigo)).toBe(true)
    // Sentido direto continua valendo: cursar o código antigo cumpre F.
    expect(cumpreCodigo('F', set('ANTIGO'), comCodigoAntigo)).toBe(true)
    const { componentes: reais } = criarEstadoInicial().catalogo
    expect(reais.IMD0019).toBeUndefined()
    expect(cumpreCodigo('IMD0019', set('IMD1004', 'IMD1002'), reais)).toBe(false)
    expect(avaliarExpressao(reais.IMD0024.preRequisitos, set('IMD1004', 'IMD1002'), reais)).toBe(false)
  })
  it('equivalência com E só vale com todos do grupo', () => {
    expect(cumpreCodigo('C', set('E1'), componentes)).toBe(false)
    expect(cumpreCodigo('C', set('E1', 'E2'), componentes)).toBe(true)
    // Cursar C não cumpre um membro isolado de um grupo E.
    expect(cumpreCodigo('E1', set('C'), componentes)).toBe(false)
  })
  it('funciona com o catálogo real (IMD0033 ⇄ IMD1113)', () => {
    const { componentes: reais } = criarEstadoInicial().catalogo
    expect(cumpreCodigo('IMD1113', set('IMD0033'), reais)).toBe(true)
    expect(cumpreCodigo('IMD0033', set('IMD1113'), reais)).toBe(true)
    // IMD0409 lista DIM0547: cursar DIM0547 cumpre IMD0409 e vice-versa.
    expect(cumpreCodigo('IMD0409', set('DIM0547'), reais)).toBe(true)
    expect(cumpreCodigo('DIM0547', set('IMD0409'), reais)).toBe(true)
  })
})

describe('avaliarExpressao', () => {
  const expr = { op: 'E', args: ['X', { op: 'OU', args: ['A', 'D'] }] }
  it('null é sempre cumprida', () => {
    expect(avaliarExpressao(null, set(), componentes)).toBe(true)
  })
  it('código simples', () => {
    expect(avaliarExpressao('X', set('X'), componentes)).toBe(true)
    expect(avaliarExpressao('X', set(), componentes)).toBe(false)
  })
  it('E exige todos; OU exige um', () => {
    expect(avaliarExpressao(expr, set('X', 'D'), componentes)).toBe(true)
    expect(avaliarExpressao(expr, set('X'), componentes)).toBe(false)
    expect(avaliarExpressao(expr, set('D'), componentes)).toBe(false)
  })
  it('usa equivalências dentro da expressão', () => {
    expect(avaliarExpressao(expr, set('X', 'B'), componentes)).toBe(true) // B cumpre A
  })
})

describe('codigosFaltantes e descreverFaltantes', () => {
  it('nada falta quando a expressão é cumprida', () => {
    expect(codigosFaltantes('X', set('X'), componentes)).toEqual([])
    expect(descreverFaltantes([])).toBe('')
  })
  it('um código', () => {
    const grupos = codigosFaltantes('X', set(), componentes)
    expect(grupos).toEqual([['X']])
    expect(descreverFaltantes(grupos)).toBe('Falta cursar X ou equivalente')
  })
  it('E com OU gera grupos alternativos só com o que falta', () => {
    const expr = { op: 'E', args: ['X', { op: 'OU', args: ['A', 'D'] }] }
    expect(codigosFaltantes(expr, set('X'), componentes)).toEqual([['A'], ['D']])
    expect(codigosFaltantes(expr, set(), componentes)).toEqual([
      ['A', 'X'],
      ['D', 'X'],
    ])
    expect(descreverFaltantes([['A'], ['D']])).toBe('Falta cursar A ou D')
    expect(descreverFaltantes([['A', 'X']])).toBe('Falta cursar A e X')
  })
  it('ignora códigos antigos fora do catálogo quando resta alternativa', () => {
    const { componentes: reais } = criarEstadoInicial().catalogo
    // IMD0033: E(IMD0024, OU(IMD1002, IMD0019)); IMD0019 não está no catálogo.
    const pre = reais.IMD0033.preRequisitos
    expect(codigosFaltantes(pre, set(), reais)).toEqual([['IMD0024', 'IMD1002']])
    expect(codigosFaltantes(pre, set('IMD1002'), reais)).toEqual([['IMD0024']])
    expect(descreverFaltantes(codigosFaltantes(pre, set('IMD1002'), reais))).toBe(
      'Falta cursar IMD0024 ou equivalente',
    )
  })
})

describe('folhas', () => {
  it('lista os códigos de uma expressão sem repetir', () => {
    expect(folhas(null)).toEqual([])
    expect(folhas('A')).toEqual(['A'])
    expect(folhas({ op: 'OU', args: ['A', { op: 'E', args: ['B', 'A'] }] })).toEqual(['A', 'B'])
  })
})
