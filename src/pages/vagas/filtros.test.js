import { describe, expect, it } from 'vitest'
import { criarEstadoInicial } from '@/data/seed'
import { posicaoDoBairro, POSICAO_PADRAO } from '@/data/locais'
import { compararResultados, filtrarVagas, filtrosIguais, filtrosPadrao, raioKm, raioMaior } from './filtros'

const { catalogo, alunos } = criarEstadoInicial()
const bruno = alunos.bruno
const ana = alunos.ana
const origemBruno = posicaoDoBairro(bruno.bairro)

const filtrar = (aluno, filtros = {}) =>
  filtrarVagas(catalogo.vagas, { origem: posicaoDoBairro(aluno.bairro), aluno, catalogo, filtros })

describe('filtrosPadrao', () => {
  it('usa a área do aluno e toda a região', () => {
    expect(filtrosPadrao(bruno)).toEqual({ raio: 'todos', area: 'web', nivel: 'todos', modalidade: 'todas' })
  })
  it('aluno sem área vê todas as áreas', () => {
    expect(filtrosPadrao(ana).area).toBe('todas')
    expect(filtrosPadrao(null).area).toBe('todas')
  })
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

describe('filtrarVagas', () => {
  it('por padrão traz só as vagas da área do aluno', () => {
    const r = filtrar(bruno)
    expect(r.length).toBeGreaterThan(0)
    expect(r.every((i) => i.vaga.areaId === 'web')).toBe(true)
    expect(r).toHaveLength(catalogo.vagas.filter((v) => v.areaId === 'web').length)
  })

  it('aluno sem área vê todas as vagas', () => {
    expect(filtrar(ana)).toHaveLength(catalogo.vagas.length)
  })

  it('filtra por raio, nível, modalidade e área', () => {
    const doisKm = filtrar(bruno, { raio: '2' })
    expect(doisKm.every((i) => i.distanciaKm <= 2)).toBe(true)
    expect(doisKm.length).toBeLessThan(filtrar(bruno).length)

    expect(filtrar(bruno, { nivel: 'junior' }).every((i) => i.vaga.nivel === 'junior')).toBe(true)
    expect(filtrar(bruno, { modalidade: 'remoto' }).every((i) => i.vaga.modalidade === 'remoto')).toBe(true)
    expect(filtrar(bruno, { area: 'dados' }).every((i) => i.vaga.areaId === 'dados')).toBe(true)
    expect(filtrar(bruno, { area: 'todas' })).toHaveLength(catalogo.vagas.length)
  })

  it('pode não retornar nada', () => {
    expect(filtrar(bruno, { area: 'seguranca', raio: '2' })).toEqual([])
  })

  it('traz distância e compatibilidade de cada vaga', () => {
    const [primeira] = filtrar(bruno)
    expect(primeira.distanciaKm).toBeGreaterThanOrEqual(0)
    expect(['alta', 'parcial', 'baixa']).toContain(primeira.compat.nivel)
    expect(primeira.compat.atendidos.length + primeira.compat.faltando.length).toBe(primeira.vaga.requisitos.length)
  })

  it('ordena por compatibilidade e depois distância', () => {
    const r = filtrar(bruno, { area: 'todas' })
    const ordem = { alta: 0, parcial: 1, baixa: 2 }
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1]
      const b = r[i]
      expect(ordem[a.compat.nivel]).toBeLessThanOrEqual(ordem[b.compat.nivel])
      if (a.compat.nivel === b.compat.nivel) expect(a.distanciaKm).toBeLessThanOrEqual(b.distanciaKm)
    }
    expect(r[0].compat.nivel).toBe('alta')
  })

  it('usa a posição padrão (IMD/UFRN) quando o bairro não existe', () => {
    expect(posicaoDoBairro('nao-existe')).toBe(POSICAO_PADRAO)
    const r = filtrarVagas(catalogo.vagas, { origem: POSICAO_PADRAO, aluno: bruno, catalogo, filtros: { raio: '2' } })
    expect(r.every((i) => i.distanciaKm <= 2)).toBe(true)
  })
})

describe('compararResultados', () => {
  const item = (nivel, distanciaKm, titulo = 'A') => ({ compat: { nivel }, distanciaKm, vaga: { titulo } })
  it('compatibilidade vem antes da distância', () => {
    expect(compararResultados(item('alta', 9), item('parcial', 1))).toBeLessThan(0)
    expect(compararResultados(item('baixa', 1), item('parcial', 9))).toBeGreaterThan(0)
  })
  it('empate na compatibilidade: a mais perto primeiro, depois o título', () => {
    expect(compararResultados(item('alta', 1), item('alta', 2))).toBeLessThan(0)
    expect(compararResultados(item('alta', 1, 'B'), item('alta', 1, 'A'))).toBeGreaterThan(0)
  })
  it('origem de Bruno é Lagoa Nova', () => {
    expect(origemBruno.nome).toBe('Lagoa Nova')
  })
})
