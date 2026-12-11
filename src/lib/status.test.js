import { describe, it, expect } from 'vitest'
import {
  SITUACOES,
  EQUIVALENCIA,
  infoSituacao,
  classesSituacao,
  infoEtapa,
  AREAS,
  infoArea,
  COMPATIBILIDADES,
  COR_COMPATIBILIDADE,
  infoCompatibilidade,
  nivelCompatibilidade,
  infoRequisito,
} from './status.js'

describe('situações de disciplina', () => {
  it('cobre todas as situações do contrato com rótulo, ícone e classes', () => {
    const chaves = ['aprovada', 'andamento', 'liberada', 'bloqueada', 'reprovada', 'recomendada']
    expect(Object.keys(SITUACOES).sort()).toEqual([...chaves].sort())
    for (const chave of chaves) {
      const s = infoSituacao(chave)
      expect(s.rotulo).toBeTruthy()
      expect(s.Icone).toBeTruthy()
      expect(s.texto).toMatch(/^text-status-/)
      expect(s.fundo).toMatch(/^bg-status-/)
      expect(s.borda).toMatch(/border-status-/)
    }
  })

  it('usa as cores do DESIGN.md', () => {
    expect(SITUACOES.aprovada.hex).toEqual({ texto: '#1B7A5F', fundo: '#E6F4EF', borda: '#229272' })
    expect(SITUACOES.andamento.hex.fundo).toBe('#034EA2')
    expect(SITUACOES.recomendada.borda).toContain('border-dashed')
  })

  it('cai em bloqueada para situação desconhecida', () => {
    expect(infoSituacao('xyz').id).toBe('bloqueada')
    expect(classesSituacao('liberada')).toBe('text-status-liberada bg-status-liberada-bg border-status-liberada-border')
  })

  it('equivalência usa a cor de aprovada', () => {
    expect(EQUIVALENCIA.texto).toBe(SITUACOES.aprovada.texto)
    expect(EQUIVALENCIA.Icone).not.toBe(SITUACOES.aprovada.Icone)
  })
})

describe('etapas e áreas', () => {
  it('estado da etapa', () => {
    expect(infoEtapa('concluida').rotulo).toBe('Concluída')
    expect(infoEtapa('atual').borda).toContain('border-imd-blue')
    expect(infoEtapa('outra').id).toBe('futura')
  })

  it('áreas com nome, ícone e classes', () => {
    expect(Object.keys(AREAS)).toEqual(['web', 'dados', 'seguranca'])
    expect(infoArea('dados').nome).toBe('Dados')
    expect(infoArea('dados').marcador).toBe('border-l-area-dados-marker')
    expect(infoArea('seguranca').nome).toBe('Segurança da Informação')
    expect(infoArea(null)).toBeNull()
  })
})

describe('compatibilidade', () => {
  it('limiares de 80% e 50%', () => {
    expect(nivelCompatibilidade(100)).toBe('alta')
    expect(nivelCompatibilidade(80)).toBe('alta')
    expect(nivelCompatibilidade(79.9)).toBe('parcial')
    expect(nivelCompatibilidade(50)).toBe('parcial')
    expect(nivelCompatibilidade(49)).toBe('baixa')
    expect(nivelCompatibilidade(0)).toBe('baixa')
    expect(nivelCompatibilidade(undefined)).toBe('baixa')
  })

  it('hex dos pins e rótulos', () => {
    expect(COR_COMPATIBILIDADE).toEqual({ alta: '#229272', parcial: '#C26222', baixa: '#95989A' })
    expect(infoCompatibilidade('parcial').rotulo).toBe('Parcial')
    expect(infoCompatibilidade('nada')).toBe(COMPATIBILIDADES.baixa)
  })

  it('requisito que falta usa warning, nunca vermelho', () => {
    expect(infoRequisito(true).texto).toBe('text-status-aprovada')
    expect(infoRequisito(false).texto).toBe('text-warning')
  })
})
