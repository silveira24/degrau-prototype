import { describe, it, expect } from 'vitest'
import { areas, ORDEM_AREAS } from './areas.js'
import listaComponentes from './componentes.json'
import { avaliarExpressao } from '../lib/requisitos.js'

const componentes = Object.fromEntries(listaComponentes.map((c) => [c.codigo, c]))

describe('areas', () => {
  it('tem as três áreas, cada uma com 5 etapas', () => {
    expect(Object.keys(areas).sort()).toEqual(['dados', 'seguranca', 'web'])
    expect(ORDEM_AREAS).toEqual(['web', 'dados', 'seguranca'])
    for (const area of Object.values(areas)) {
      expect(area.nome).toBeTruthy()
      expect(area.descricao).toBeTruthy()
      expect(area.etapas).toHaveLength(5)
      expect(new Set(area.etapas.map((e) => e.id)).size).toBe(5)
      for (const etapa of area.etapas) {
        expect(etapa.disciplinas.length).toBeGreaterThan(0)
        if (etapa.recursoSugerido) expect(etapa.recursoSugerido.url).toMatch(/^https:\/\//)
      }
    }
  })

  it('todas as disciplinas existem no componentes.json', () => {
    for (const area of Object.values(areas)) {
      for (const codigo of area.etapas.flatMap((e) => e.disciplinas)) {
        expect(componentes[codigo], `${area.id}: ${codigo}`).toBeDefined()
      }
    }
  })

  it('a ordem respeita os pré-requisitos e co-requisitos (mesma etapa ou anteriores)', () => {
    for (const area of Object.values(areas)) {
      const ate = new Set()
      for (const etapa of area.etapas) {
        etapa.disciplinas.forEach((c) => ate.add(c))
        for (const codigo of etapa.disciplinas) {
          const { preRequisitos, coRequisitos } = componentes[codigo]
          expect(avaliarExpressao(preRequisitos, ate, componentes), `${etapa.id}: pré de ${codigo}`).toBe(true)
          expect(avaliarExpressao(coRequisitos, ate, componentes), `${etapa.id}: co de ${codigo}`).toBe(true)
        }
      }
    }
  })
})
