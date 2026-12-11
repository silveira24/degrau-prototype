import { describe, it, expect } from 'vitest'
import { distanciaKm, vagasProximas } from './geo.js'

describe('distanciaKm', () => {
  it('é zero para o mesmo ponto e simétrica', () => {
    const a = { lat: -5.83, lng: -35.2 }
    const b = { lat: -5.88, lng: -35.18 }
    expect(distanciaKm(a, a)).toBe(0)
    expect(distanciaKm(a, b)).toBeCloseTo(distanciaKm(b, a), 10)
  })
  it('1 grau de latitude ≈ 111,2 km', () => {
    expect(distanciaKm({ lat: 0, lng: 0 }, { lat: 1, lng: 0 })).toBeCloseTo(111.19, 1)
  })
  it('Natal a Recife ≈ 253 km em linha reta', () => {
    const natal = { lat: -5.7945, lng: -35.211 }
    const recife = { lat: -8.0476, lng: -34.877 }
    expect(distanciaKm(natal, recife)).toBeGreaterThan(245)
    expect(distanciaKm(natal, recife)).toBeLessThan(260)
  })
})

describe('vagasProximas', () => {
  const origem = { lat: 0, lng: 0 }
  const vagas = [
    { id: 'longe', lat: 0.1, lng: 0 }, // ~11 km
    { id: 'perto', lat: 0.01, lng: 0 }, // ~1,1 km
    { id: 'meio', lat: 0, lng: 0.04 }, // ~4,4 km
  ]
  it('ordena pela distância e filtra pelo raio', () => {
    expect(vagasProximas(vagas, origem, 5).map((x) => x.vaga.id)).toEqual(['perto', 'meio'])
    expect(vagasProximas(vagas, origem, 2).map((x) => x.vaga.id)).toEqual(['perto'])
  })
  it('raio null traz todas', () => {
    const todas = vagasProximas(vagas, origem, null)
    expect(todas.map((x) => x.vaga.id)).toEqual(['perto', 'meio', 'longe'])
    expect(todas[0].distanciaKm).toBeCloseTo(1.11, 1)
  })
})
