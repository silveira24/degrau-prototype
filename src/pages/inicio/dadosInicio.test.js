import { describe, expect, it } from 'vitest'
import { criarEstadoInicial } from '@/data/seed'
import { posicaoDoBairro } from '@/data/locais'
import { progressoTrilha } from '@/lib/trilha'
import { filtrarVagas } from '@/lib/vagas'
import { candidaturasDoAluno, linkTrilha, resumoTrilha, vagasPerto, vagasPorId } from './dadosInicio'

const { catalogo, alunos } = criarEstadoInicial()

describe('linkTrilha', () => {
  it('monta a URL com etapa e disciplina', () => {
    expect(linkTrilha('web-3', 'IMD0423')).toBe('/trilha?etapa=web-3&disciplina=IMD0423')
    expect(linkTrilha('web-3')).toBe('/trilha?etapa=web-3')
    expect(linkTrilha()).toBe('/trilha')
  })
})

describe('resumoTrilha', () => {
  it('sem área: null', () => {
    expect(resumoTrilha(alunos.ana, catalogo)).toBeNull()
    expect(resumoTrilha(null, catalogo)).toBeNull()
  })

  it('usa o mesmo progresso da trilha e liga o próximo passo à etapa', () => {
    for (const aluno of [alunos.bruno, alunos.carla]) {
      const r = resumoTrilha(aluno, catalogo)
      const p = progressoTrilha(aluno, aluno.areaId, catalogo)
      expect(r.progresso).toEqual(p)
      expect(r.etapas).toHaveLength(5)
      expect(r.etapaAtual.id).toBe(p.etapaAtual)
      expect(r.etapaAtual.estado).toBe('atual')
      expect(r.proximoPasso.map((d) => d.codigo)).toEqual(p.proximoPasso)
      for (const d of r.proximoPasso) {
        const etapa = r.etapas.find((e) => e.id === d.etapa.id)
        expect(etapa.disciplinas.some((x) => x.codigo === d.codigo)).toBe(true)
        expect(etapa.numero).toBeGreaterThanOrEqual(r.etapaAtual.numero)
      }
    }
  })

  it('Bruno e Carla têm progressos diferentes', () => {
    const b = resumoTrilha(alunos.bruno, catalogo)
    const c = resumoTrilha(alunos.carla, catalogo)
    expect(b.progresso.percentual).not.toBe(c.progresso.percentual)
    expect(b.etapaAtual.id).not.toBe(c.etapaAtual.id)
  })

  it('trilha concluída: sem etapa atual e sem próximo passo', () => {
    const codigos = [...new Set(catalogo.areas.web.etapas.flatMap((e) => e.disciplinas))]
    const aluno = { ...alunos.bruno, historico: codigos.map((codigo) => ({ codigo, periodo: '2025.1', situacao: 'aprovado' })) }
    const r = resumoTrilha(aluno, catalogo)
    expect(r.etapaAtual).toBeNull()
    expect(r.proximoPasso).toEqual([])
    expect(r.progresso.percentual).toBe(100)
    expect(r.etapas.every((e) => e.estado === 'concluida')).toBe(true)
  })
})

describe('vagasPerto', () => {
  it('são as 3 primeiras da lista do mapa com os filtros padrão', () => {
    for (const aluno of [alunos.bruno, alunos.carla]) {
      const lista = filtrarVagas(catalogo.vagas, { origem: posicaoDoBairro(aluno.bairro), aluno, catalogo, filtros: {} })
      const { itens, total, altas } = vagasPerto(aluno, catalogo)
      expect(itens.map((i) => i.vaga.id)).toEqual(lista.slice(0, 3).map((i) => i.vaga.id))
      expect(itens.every((i) => i.vaga.areaId === aluno.areaId)).toBe(true)
      expect(total).toBe(catalogo.vagas.filter((v) => v.areaId === aluno.areaId).length)
      expect(altas).toBe(lista.filter((i) => i.compat.nivel === 'alta').length)
    }
  })

  it('sem aluno: vazio', () => {
    expect(vagasPerto(null, catalogo)).toEqual({ itens: [], total: 0, altas: 0 })
  })
})

describe('vagasPorId e candidaturasDoAluno', () => {
  it('ignora ids que não existem e calcula compatibilidade e distância', () => {
    const itens = vagasPorId(['v03', 'nao-existe'], alunos.bruno, catalogo)
    expect(itens.map((i) => i.vaga.id)).toEqual(['v03'])
    expect(itens[0].compat.nivel).toBeDefined()
    expect(itens[0].distanciaKm).toBeGreaterThan(0)
    expect(vagasPorId(undefined, alunos.bruno, catalogo)).toEqual([])
  })

  it('candidaturas da mais recente para a mais antiga', () => {
    const aluno = {
      ...alunos.carla,
      candidaturas: [
        { vagaId: 'v07', data: '2026-11-01T12:00:00.000Z' },
        { vagaId: 'v09', data: '2026-12-01T12:00:00.000Z' },
      ],
    }
    expect(candidaturasDoAluno(aluno, catalogo).map((c) => [c.vaga.id, c.data])).toEqual([
      ['v09', '2026-12-01T12:00:00.000Z'],
      ['v07', '2026-11-01T12:00:00.000Z'],
    ])
    expect(candidaturasDoAluno(alunos.carla, catalogo)).toEqual([])
  })

  it('vaga repetida aparece uma vez só, com a data mais recente', () => {
    const aluno = {
      ...alunos.carla,
      candidaturas: [
        { vagaId: 'v07', data: '2026-11-01T12:00:00.000Z' },
        { vagaId: 'v07', data: '2026-12-05T12:00:00.000Z' },
        { vagaId: 'v09', data: '2026-12-01T12:00:00.000Z' },
      ],
    }
    expect(candidaturasDoAluno(aluno, catalogo).map((c) => [c.vaga.id, c.data])).toEqual([
      ['v07', '2026-12-05T12:00:00.000Z'],
      ['v09', '2026-12-01T12:00:00.000Z'],
    ])
    expect(vagasPorId(['v07', 'v07'], alunos.carla, catalogo)).toHaveLength(1)
  })
})
