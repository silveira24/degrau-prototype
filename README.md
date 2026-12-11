# Degrau (protótipo)

Protótipo navegável do **Degrau**, um app para estudantes de TI de Natal que buscam o primeiro estágio ou emprego júnior. O aluno escolhe a área em que quer atuar (Desenvolvimento Web, Dados ou Segurança da Informação), vê as disciplinas do BTI que o preparam para ela, segue essas disciplinas como uma trilha de conhecimento e encontra, num mapa de Natal, as vagas de entrada perto dele, com o que já atende e o que ainda falta para cada uma.

Nasceu da pesquisa do Grupo 4 de Processo Criativo (IMD/UFRN) sobre a preparação para o primeiro emprego em TI: os estudantes já estudam por conta própria, mas sem direção, não sabem quando estão prontos para uma vaga e esbarram no acesso às entrevistas.

É um protótipo acadêmico: roda só no navegador, com as disciplinas reais do BTI (matriz 2019.1), vagas e empresas fictícias em bairros de Natal e alunos fictícios. Os dados não são o foco: o protótipo usa os arquivos de `docs/dados/` como estão e mocka o resto à mão. Não há backend, autenticação real nem integração com SIGAA ou portais de vagas; a entrada e a candidatura são encenadas, e os dados ficam no `localStorage`.

**Status:** protótipo implementado (épicos E1 a E10). A publicação na Vercel está pendente e fica a cargo da equipe (ver [Publicar na Vercel](#publicar-na-vercel)); até lá, a demonstração roda na build de produção local (`npm run build` e `npm run preview`). O andamento de cada épico está no [roadmap](docs/ROADMAP.md).

## Documentação

- [Roadmap do protótipo](docs/ROADMAP.md): problema, escopo, épicos E1 a E10 e critérios de pronto
- [Arquitetura](docs/ARQUITETURA.md): estrutura, rotas, modelo de dados da store e API de `lib/`
- [DESIGN.md](docs/DESIGN.md): cores (identidade do IMD), tipografia, componentes e acessibilidade
- [Dados](docs/dados/README.md): origem e formato das matrizes, disciplinas e certificados do PES
- [Roteiro de demonstração](docs/Roteiro%20de%20demonstra%C3%A7%C3%A3o.md): cerca de 8 minutos com Ana, Bruno e Carla, com falas e cliques passo a passo

## Telas

| Tela | Rota | O que faz |
| --- | --- | --- |
| Entrada | `/login` | "Entrar como…" um dos alunos de exemplo |
| Início | `/` | Área escolhida, progresso da trilha, próximo passo e vagas compatíveis perto |
| Escolha de área | `/area` | As três áreas, com as disciplinas do BTI de cada uma |
| Trilha de conhecimento | `/trilha` | Etapas em sequência, com a situação de cada disciplina |
| Mapa de vagas | `/vagas` | Mapa de Natal com as vagas de estágio e júnior, filtros e lista |
| Detalhe da vaga | `/vagas/:id` | Requisitos, compatibilidade e o que falta, com ligação para a trilha |
| Perfil | `/perfil` | Disciplinas cursadas e bairro |

## Stack

Vite, React 19 e JavaScript (sem TypeScript), Tailwind CSS v4, shadcn/ui (Radix), Zustand com `persist`, React Router, React Flow (`@xyflow/react`) na trilha, Leaflet (`react-leaflet`) com OpenStreetMap no mapa de vagas e `lucide-react` nos ícones. Testes de navegador com Playwright e `@axe-core/playwright`.

## Como rodar

Requer Node.js 20 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:5173
```

Na tela de entrada, use **Entrar como…** para escolher um perfil:

| Perfil | Situação |
| --- | --- |
| Ana Beatriz Souza Lima | 2º período, mora no Alecrim, ainda não escolheu a área: começa pela escolha de área |
| Bruno Henrique Carvalho | 6º período, mora em Lagoa Nova, área Desenvolvimento Web, trilha pela metade. Alta compatibilidade com alguns estágios e parcial com vagas júnior |
| Carla Menezes Duarte | Perto do fim do curso, mora em Ponta Negra, área Dados, trilha quase concluída e alta compatibilidade com vagas júnior |

Os alunos são fictícios, inspirados nos perfis das entrevistas, sem dados de nenhuma pessoa real. O botão **Restaurar dados de demonstração** (na tela de entrada e na barra lateral) volta tudo ao estado inicial.

## Scripts

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento (porta 5173) |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve a build de `dist/` (porta 4173) |
| `npm test` | Testes unitários de `src/lib/` com Vitest (`src/lib/*.test.js`) |
| `npm run test:e2e` | Suíte Playwright inteira contra o servidor de desenvolvimento (porta em `PORT`, padrão 5199), incluindo a auditoria e o roteiro |
| `npm run test:roteiro` | Só o roteiro de demonstração, contra a build de produção: faz `npm run build` e serve `dist/` com `vite preview` (porta em `ROTEIRO_PORT`, padrão 4183; configuração em `playwright.roteiro.config.js`) |

## Testes

Os testes ficam em `e2e/`, um arquivo por épico (`e1.spec.js` … `e9.spec.js`). O E10 adiciona:

- `e10-auditoria.spec.js`: capturas de todas as telas (`/login`, `/`, `/area`, `/trilha`, `/vagas`, `/vagas/:id`, `/perfil` e a página 404) no desktop 1440×900 e no celular 390×844; axe sem violações sérias ou críticas; fonte Hind (pulada sem rede); selos com ícone e texto; alvos de 40px no desktop e 44px no celular; teclado (link "Pular para o conteúdo", foco visível, ordem lógica); sem rolagem horizontal no celular; estados vazios.
- `roteiro.spec.js`: o [roteiro de demonstração](docs/Roteiro%20de%20demonstra%C3%A7%C3%A3o.md) de ponta a ponta, só pela interface. Roda uma vez na suíte normal (servidor de desenvolvimento) e, com `npm run test:roteiro`, na build de produção.

```bash
npx playwright install chromium   # na primeira vez
npm test                          # unitários (Vitest)
npm run test:e2e                  # ou PORT=5181 npx playwright test, para rodar em outra porta
npm run test:roteiro              # ou ROTEIRO_PORT=4190 npm run test:roteiro
```

As capturas de tela ficam em `e2e/screenshots/`.

## Estrutura

```
src/
  main.jsx, App.jsx, routes.jsx   rotas e proteção por sessão
  index.css                       tokens do DESIGN.md (Tailwind v4)
  components/ui/                  shadcn/ui
  components/layout/              AppLayout, Sidebar, Header, restaurar dados
  components/common/              CourseCard, StatusBadge, CompatBadge, AreaChip, VagaCard, ProgressBar, ...
  data/                           disciplinas do BTI (cópia de docs/dados), trilhas, vagas e alunos mockados
  lib/                            requisitos (E/OU com equivalências), trilha, compatibilidade, distância, formatação
  store/                          Zustand + persist (chave degrau-store), um slice por entidade
  pages/                          login, inicio, area, trilha, vagas, perfil, erro (404)
e2e/                              testes Playwright, auditoria, roteiro e capturas
docs/                             roadmap, arquitetura, design e dados
```

## Publicar na Vercel

Pendente: a equipe publica quando quiser. O projeto já tem o `vercel.json`: framework Vite, `npm run build`, saída em `dist/` e reescrita de todas as rotas para `index.html`, para que recarregar `/vagas` ou `/trilha` funcione.

**Opção 1: pelo painel da Vercel (recomendada).** Em [vercel.com/new](https://vercel.com/new), importe o repositório do projeto no GitHub e clique em **Deploy** sem mudar nada. Cada push na branch `main` publica de novo; cada pull request ganha uma prévia.

**Opção 2: pela linha de comando.**

```bash
npx vercel login     # uma vez por máquina
npx vercel --prod    # publica a pasta atual em produção
```

## Créditos

Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright). Dados das disciplinas: SIGAA/UFRN. Dados de mercado citados: Brasscom, Prospecção de Vagas de Entrada no Macrossetor TIC (2025), e Brasscom e Instituto PROA, Escuta Jovem (2025).
