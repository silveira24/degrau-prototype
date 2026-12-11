import { describe, expect, it } from 'vitest'
import { criarEstadoInicial } from '@/data/seed'
import { filtrosIguais, filtrosPadrao, raioKm, raioMaior } from './filtros'

// filtrosPadrao, filtrarVagas e compararResultados: testados em src/lib/vagas.test.js
const bruno = criarEstadoInicial().alunos.bruno

describe('filtrosIguais', () => {
  it('compara filtros', () => {
    expect(filtrosIguais(filtrosPadrao(bruno), { ...filtrosPadrao(bruno) })).toBe(true)
    expect(filtrosIguais(filtrosPadrao(bruno), { ...filtrosPadrao(bruno), nivel: 'junior' })).toBe(false)
  })
})

describe('raio', () => {
  it('converte o valor do filtro em km', () => {
    expect(raioKm('2')).toBe(2)
    expect(raioKm('10')).toBe(10)
    expect(raioKm('todos')).toBeNull()
  })
  it('sugere um raio maior no estado vazio', () => {
    expect(raioMaior('2').valor).toBe('10')
    expect(raioMaior('5').valor).toBe('10')
    expect(raioMaior('10').valor).toBe('todos')
    expect(raioMaior('todos')).toBeNull()
  })
})
