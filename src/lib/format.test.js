import { describe, it, expect } from 'vitest'
import {
  tituloCaixa,
  formatarCH,
  formatarDistancia,
  formatarMoeda,
  formatarPercentual,
  formatarData,
  iniciais,
  nomeCurto,
  formatarPeriodo,
  plural,
  formatarNivel,
  formatarModalidade,
} from './format.js'

describe('tituloCaixa', () => {
  it('converte caixa alta do SIGAA em caixa de título', () => {
    expect(tituloCaixa('ESTRUTURA DE DADOS BÁSICAS I')).toBe('Estrutura de Dados Básicas I')
    expect(tituloCaixa('INTRODUÇÃO ÀS TÉCNICAS DE PROGRAMAÇÃO')).toBe('Introdução às Técnicas de Programação')
    expect(tituloCaixa('PROTOCOLO E SERVIÇOS DE INTERNET')).toBe('Protocolo e Serviços de Internet')
  })

  it('mantém numerais romanos e siglas', () => {
    expect(tituloCaixa('LINGUAGEM DE PROGRAMAÇÃO II')).toBe('Linguagem de Programação II')
    expect(tituloCaixa('TÓPICOS ESPECIAIS EM TI XIV')).toBe('Tópicos Especiais em TI XIV')
    expect(tituloCaixa('ADMINISTRAÇÃO DE SO PARA REDES')).toBe('Administração de SO para Redes')
    expect(tituloCaixa('INTERNET DAS COISAS - IOT')).toBe('Internet das Coisas - IoT')
  })

  it('capitaliza a primeira palavra mesmo se for conectivo e trata hífens e aspas', () => {
    expect(tituloCaixa('A ARTE DE PROGRAMAR')).toBe('A Arte de Programar')
    expect(tituloCaixa('ANTROPOLOGIA AFRO-BRASILEIRA')).toBe('Antropologia Afro-Brasileira')
    expect(tituloCaixa('TÓPICOS ESPECIAIS “A”')).toBe('Tópicos Especiais “A”')
  })

  it('lida com vazio e espaços extras', () => {
    expect(tituloCaixa(null)).toBe('')
    expect(tituloCaixa('  BANCO   DE DADOS ')).toBe('Banco de Dados')
  })
})

describe('formatadores numéricos', () => {
  it('carga horária', () => {
    expect(formatarCH(60)).toBe('60h')
    expect(formatarCH(null)).toBe('—')
  })

  it('distância com uma casa decimal e vírgula', () => {
    expect(formatarDistancia(2.437)).toBe('2,4 km')
    expect(formatarDistancia(10)).toBe('10,0 km')
  })

  it('moeda sem centavos', () => {
    expect(formatarMoeda(1200)).toBe('R$ 1.200')
    expect(formatarMoeda(950.6)).toBe('R$ 951')
    expect(formatarMoeda(null)).toBe('A combinar')
    expect(formatarMoeda('Bolsa de R$ 1.000')).toBe('Bolsa de R$ 1.000')
  })

  it('percentual', () => {
    expect(formatarPercentual(53.4)).toBe('53%')
    expect(formatarPercentual(0.6, { fracao: true })).toBe('60%')
  })

  it('data no formato brasileiro', () => {
    expect(formatarData('2026-12-10T15:00:00.000Z')).toBe('10/12/2026')
    expect(formatarData(null)).toBe('')
  })
})

describe('textos de pessoa e vaga', () => {
  it('iniciais e nome curto', () => {
    expect(iniciais('Ana Beatriz Souza Lima')).toBe('AL')
    expect(iniciais('carla')).toBe('C')
    expect(iniciais('')).toBe('?')
    expect(nomeCurto('Bruno Henrique Carvalho')).toBe('Bruno Henrique')
  })

  it('período, plural, nível e modalidade', () => {
    expect(formatarPeriodo(6)).toBe('6º período')
    expect(plural(1, 'vaga')).toBe('1 vaga')
    expect(plural(8, 'vaga')).toBe('8 vagas')
    expect(plural(2, 'requisito atendido', 'requisitos atendidos')).toBe('2 requisitos atendidos')
    expect(formatarNivel('estagio')).toBe('Estágio')
    expect(formatarNivel('junior')).toBe('Júnior')
    expect(formatarModalidade('hibrido')).toBe('Híbrido')
  })
})
