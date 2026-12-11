// STUB do E1: substituído pelo E2
// Dados mínimos para a store funcionar antes do E2. A store depende só desta interface:
//   criarEstadoInicial() -> { catalogo: { componentes, matrizes, areas, vagas }, alunos }
// Sempre devolve objetos novos (nada compartilhado entre chamadas).

export function criarEstadoInicial() {
  return {
    catalogo: {
      componentes: {
        IMD1012: {
          codigo: 'IMD1012',
          nome: 'INTRODUÇÃO ÀS TÉCNICAS DE PROGRAMAÇÃO',
          ch: 60,
          tipo: 'disciplina',
          preRequisitos: null,
          coRequisitos: null,
          equivalencias: null,
          idSigaa: null,
        },
      },
      matrizes: { geral: null },
      areas: {
        web: {
          id: 'web',
          nome: 'Desenvolvimento Web',
          descricao: 'Sites e sistemas que rodam no navegador, do front-end ao back-end.',
          etapas: [{ id: 'web-1', titulo: 'Fundamentos', disciplinas: ['IMD1012'] }],
        },
      },
      vagas: [
        {
          id: 'vaga-stub',
          titulo: 'Estágio em Desenvolvimento Web',
          empresa: 'Empresa Fictícia',
          areaId: 'web',
          nivel: 'estagio',
          modalidade: 'hibrido',
          bairro: 'lagoa-nova',
          lat: -5.8402,
          lng: -35.1993,
          remuneracao: 1200,
          requisitos: [{ descricao: 'Lógica de programação', disciplinas: ['IMD1012'] }],
        },
      ],
    },
    alunos: {
      ana: {
        id: 'ana',
        nome: 'Ana Beatriz Souza Lima',
        curso: 'BTI',
        periodo: 2,
        avatar: 'iniciais',
        areaId: null,
        bairro: 'alecrim',
        historico: [],
        vagasSalvas: [],
        candidaturas: [],
      },
      bruno: {
        id: 'bruno',
        nome: 'Bruno Henrique Carvalho',
        curso: 'BTI',
        periodo: 6,
        avatar: 'iniciais',
        areaId: 'web',
        bairro: 'lagoa-nova',
        historico: [{ codigo: 'IMD1012', periodo: '2024.1', situacao: 'aprovado' }],
        vagasSalvas: [],
        candidaturas: [],
      },
      carla: {
        id: 'carla',
        nome: 'Carla Menezes Duarte',
        curso: 'BTI',
        periodo: 8,
        avatar: 'iniciais',
        areaId: 'dados',
        bairro: 'ponta-negra',
        historico: [{ codigo: 'IMD1012', periodo: '2023.1', situacao: 'aprovado' }],
        vagasSalvas: [],
        candidaturas: [],
      },
    },
  }
}
