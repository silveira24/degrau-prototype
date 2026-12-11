import { describe, expect, it } from 'vitest'
import { criarEstadoInicial } from '@/data/seed'
import { detalharRequisitos, linkTrilha, localizarRequisito } from './detalheVaga'

const { catalogo, alunos } = criarEstadoInicial()
const vaga = (id) => catalogo.vagas.find((v) => v.id === id)

describe('linkTrilha', () => {
  it('monta ?etapa= e &disciplina=', () => {
    expect(linkTrilha('web-5', 'IMD0412')).toBe('/trilha?etapa=web-5&disciplina=IMD0412')
    expect(linkTrilha('web-4')).toBe('/trilha?etapa=web-4')
  })
})

describe('detalharRequisitos', () => {
  it('Bruno na v03: 3 de 5, o que falta aponta para a etapa da trilha web', () => {
    const r = detalharRequisitos(vaga('v03'), alunos.bruno, catalogo)
    expect(r.total).toBe(5)
    expect(r.compat.atendidos).toHaveLength(3)
    const faltam = r.itens.filter((i) => !i.atendido)
    expect(faltam.map((f) => [f.codigo, f.tipo, f.etapa.etapaId])).toEqual([
      ['IMD0409', 'trilha', 'web-4'],
      ['IMD0412', 'trilha', 'web-5'],
    ])
    expect(faltam[0].andamento).toEqual({ codigo: 'IMD0409', periodo: '2026.2' })
    expect(faltam[1].andamento).toBeNull()
    expect(r.itens.find((i) => i.atendido).codigo).toBe('IMD0040')
  })

  it('marcar a disciplina como aprovada muda a compatibilidade', () => {
    const bruno = { ...alunos.bruno, historico: [...alunos.bruno.historico, { codigo: 'IMD0412', periodo: '2026.2', situacao: 'aprovado' }] }
    const r = detalharRequisitos(vaga('v03'), bruno, catalogo)
    expect(r.compat.atendidos).toHaveLength(4)
    expect(r.compat.nivel).toBe('alta')
  })

  it('requisito de outra área fica marcado como fora da trilha do aluno', () => {
    const r = detalharRequisitos(vaga('v07'), alunos.bruno, catalogo)
    const falta = r.itens.find((i) => !i.atendido)
    expect(falta.tipo).toBe('outra-area')
    expect(falta.etapa.areaId).toBe('dados')
  })

  it('aluno sem área: tipo sem-area, ainda com a etapa da área da vaga', () => {
    const r = detalharRequisitos(vaga('v03'), alunos.ana, catalogo)
    expect(r.itens.every((i) => !i.atendido && i.tipo === 'sem-area')).toBe(true)
    expect(r.itens[0].etapa.areaId).toBe('web')
  })

  it('cumprido por equivalência mostra o código usado', () => {
    // Carla cumpre IMD1113 por IMD0033 (equivalência)
    const r = detalharRequisitos(vaga('v07'), alunos.carla, catalogo)
    const req = r.itens.find((i) => i.requisito.disciplinas.includes('IMD1113'))
    expect(req.atendido).toBe(true)
    expect(req.equivalencia).toBe('IMD0033')
  })

  it('localizarRequisito procura na trilha do aluno antes da área da vaga', () => {
    const req = { descricao: 'x', disciplinas: ['IMD0419'] }
    expect(localizarRequisito(req, alunos.carla, vaga('v09'), catalogo).areaId).toBe('web')
    expect(localizarRequisito(req, alunos.bruno, vaga('v09'), catalogo).etapaId).toBe('web-5')
    expect(localizarRequisito({ descricao: 'y', disciplinas: ['XYZ0000'] }, alunos.bruno, vaga('v09'), catalogo)).toBeNull()
  })
})
