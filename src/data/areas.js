// Áreas de atuação e trilhas de conhecimento (ROADMAP, "Áreas e trilhas").
// Cada trilha tem 5 etapas em ordem; cada disciplina só depende de disciplinas
// da mesma etapa ou de etapas anteriores (verificado em areas.test.js).

export const areas = {
  web: {
    id: 'web',
    nome: 'Desenvolvimento Web',
    descricao:
      'Cria sites e sistemas que rodam no navegador: interfaces, APIs, bancos de dados e publicação na nuvem.',
    etapas: [
      {
        id: 'web-1',
        titulo: 'Fundamentos',
        disciplinas: ['IMD1004', 'IMD1012', 'IMD0018'],
        recursoSugerido: { titulo: 'Pro Git, livro oficial do Git (em português)', url: 'https://git-scm.com/book/pt-br/v2' },
      },
      {
        id: 'web-2',
        titulo: 'Programação',
        disciplinas: ['IMD0029', 'IMD0030', 'IMD0040'],
      },
      {
        id: 'web-3',
        titulo: 'Front-end e projeto',
        disciplinas: ['IMD0404', 'IMD0423'],
        recursoSugerido: {
          titulo: 'MDN: aprenda HTML, CSS e JavaScript',
          url: 'https://developer.mozilla.org/pt-BR/docs/Learn',
        },
      },
      {
        id: 'web-4',
        titulo: 'Back-end',
        disciplinas: ['IMD0401', 'IMD0403', 'IMD0409'],
        recursoSugerido: {
          titulo: 'Tutorial oficial do PostgreSQL',
          url: 'https://www.postgresql.org/docs/current/tutorial.html',
        },
      },
      {
        id: 'web-5',
        titulo: 'Qualidade e produção',
        disciplinas: ['IMD0412', 'IMD0425', 'IMD0419'],
        recursoSugerido: {
          titulo: 'Projeto de portfólio: publique um site com o GitHub Pages',
          url: 'https://pages.github.com/',
        },
      },
    ],
  },
  dados: {
    id: 'dados',
    nome: 'Dados',
    descricao:
      'Coleta, organiza e analisa dados para apoiar decisões: SQL, estatística, visualização e aprendizado de máquina.',
    etapas: [
      {
        id: 'dados-1',
        titulo: 'Fundamentos',
        disciplinas: ['IMD1004', 'IMD1012', 'IMD0018', 'IMD1001'],
        recursoSugerido: {
          titulo: 'Tutorial oficial do Python (em português)',
          url: 'https://docs.python.org/pt-br/3/tutorial/',
        },
      },
      {
        id: 'dados-2',
        titulo: 'Programação e matemática',
        disciplinas: ['IMD1002', 'IMD0024', 'IMD0030', 'IMD0040'],
      },
      {
        id: 'dados-3',
        titulo: 'Estatística e bancos',
        disciplinas: ['IMD0033', 'IMD1113', 'IMD0401', 'IMD1151'],
      },
      {
        id: 'dados-4',
        titulo: 'Análise',
        disciplinas: ['IMD1152', 'IMD1153', 'IMD1154'],
        recursoSugerido: {
          titulo: 'Guia do usuário do pandas',
          url: 'https://pandas.pydata.org/docs/user_guide/index.html',
        },
      },
      {
        id: 'dados-5',
        titulo: 'Aprendizado de máquina',
        disciplinas: ['IMD3002', 'IMD3003', 'IMD1112'],
        recursoSugerido: {
          titulo: 'Projeto de portfólio: tutoriais do scikit-learn com dados abertos',
          url: 'https://scikit-learn.org/stable/tutorial/index.html',
        },
      },
    ],
  },
  seguranca: {
    id: 'seguranca',
    nome: 'Segurança da Informação',
    descricao:
      'Protege sistemas, redes e dados: sistemas operacionais, redes, análise de riscos e desenvolvimento seguro.',
    etapas: [
      {
        id: 'seguranca-1',
        titulo: 'Fundamentos',
        disciplinas: ['IMD1004', 'IMD1012', 'IMD0018'],
        recursoSugerido: { titulo: 'Linux Journey: Linux básico', url: 'https://linuxjourney.com/' },
      },
      {
        id: 'seguranca-2',
        titulo: 'Sistemas',
        disciplinas: ['IMD0121', 'IMD0036'],
      },
      {
        id: 'seguranca-3',
        titulo: 'Redes',
        disciplinas: ['IMD0043', 'IMD0406', 'IMD0701'],
      },
      {
        id: 'seguranca-4',
        titulo: 'Segurança',
        disciplinas: ['IMD0405', 'IMD0416', 'IMD0703'],
        recursoSugerido: { titulo: 'Cartilha de Segurança para Internet (CERT.br)', url: 'https://cartilha.cert.br/' },
      },
      {
        id: 'seguranca-5',
        titulo: 'Desenvolvimento seguro',
        disciplinas: ['IMD0407', 'IMD0424', 'IMD0419'],
        recursoSugerido: { titulo: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' },
      },
    ],
  },
}

export const ORDEM_AREAS = ['web', 'dados', 'seguranca']
