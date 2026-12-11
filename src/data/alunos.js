// Alunos de exemplo FICTÍCIOS (README, "Como rodar"). Período atual: 2026.2.
// Os históricos respeitam os pré-requisitos do componentes.json.

const h = (periodo, situacao, ...codigos) => codigos.map((codigo) => ({ codigo, periodo, situacao }))

export const alunos = {
  // 2º período, ainda sem área. Reprovou Matemática Elementar e está refazendo.
  ana: {
    id: 'ana',
    nome: 'Ana Beatriz Souza Lima',
    curso: 'BTI',
    periodo: 2,
    avatar: 'AS',
    areaId: null,
    bairro: 'alecrim',
    historico: [
      ...h('2026.1', 'aprovado', 'IMD1004', 'IMD0018', 'IMD1002'),
      ...h('2026.1', 'reprovado', 'IMD1001'),
      ...h('2026.2', 'andamento', 'IMD1012', 'IMD1001'),
    ],
    vagasSalvas: [],
    candidaturas: [],
  },

  // 6º período, Desenvolvimento Web, trilha pela metade.
  // Reprovou Redes de Computadores; refaz Cálculo I e cursa Web II.
  bruno: {
    id: 'bruno',
    nome: 'Bruno Henrique Carvalho',
    curso: 'BTI',
    periodo: 6,
    avatar: 'BC',
    areaId: 'web',
    bairro: 'lagoa-nova',
    historico: [
      ...h('2024.1', 'aprovado', 'IMD1004', 'IMD0018', 'IMD1001', 'IMD1002'),
      ...h('2024.2', 'aprovado', 'IMD1012'),
      ...h('2024.2', 'reprovado', 'IMD0024'),
      ...h('2025.1', 'aprovado', 'IMD0029', 'IMD0030', 'IMD0121'),
      ...h('2025.2', 'aprovado', 'IMD0040', 'IMD0036', 'IMD0405'),
      ...h('2026.1', 'aprovado', 'IMD0404', 'IMD0401'),
      ...h('2026.1', 'reprovado', 'IMD0043'),
      ...h('2026.2', 'andamento', 'IMD0409', 'IMD0024'),
    ],
    vagasSalvas: ['v03'],
    candidaturas: [],
  },

  // 8º período, Dados, trilha quase concluída.
  // Probabilidade (IMD0033) cumpre Probabilidade e Inferência (IMD1113) por equivalência.
  carla: {
    id: 'carla',
    nome: 'Carla Menezes Duarte',
    curso: 'BTI',
    periodo: 8,
    avatar: 'CD',
    areaId: 'dados',
    bairro: 'ponta-negra',
    historico: [
      ...h('2023.1', 'aprovado', 'IMD1004', 'IMD0018', 'IMD1001', 'IMD1002'),
      ...h('2023.2', 'aprovado', 'IMD1012', 'IMD0024'),
      ...h('2024.1', 'aprovado', 'IMD0029', 'IMD0030', 'IMD0033'),
      ...h('2024.2', 'aprovado', 'IMD0040', 'IMD1151'),
      ...h('2024.2', 'reprovado', 'IMD0121'),
      ...h('2025.1', 'aprovado', 'IMD0401', 'IMD1152', 'IMD1153'),
      ...h('2025.2', 'aprovado', 'IMD1154', 'IMD0404', 'IMD0121'),
      ...h('2026.1', 'aprovado', 'IMD3002', 'IMD0403'),
      ...h('2026.2', 'andamento', 'IMD3003', 'IMD0419'),
    ],
    vagasSalvas: ['v07'],
    candidaturas: [],
  },
}
