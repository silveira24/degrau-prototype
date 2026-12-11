# Degrau (protótipo)

Protótipo navegável do **Degrau**, um app para estudantes de TI de Natal que buscam o primeiro estágio ou emprego júnior. O aluno escolhe a área em que quer atuar (Desenvolvimento Web, Dados ou Segurança da Informação), vê as disciplinas do BTI que o preparam para ela, segue essas disciplinas como uma trilha de conhecimento e encontra, num mapa de Natal, as vagas de entrada perto dele, com o que já atende e o que ainda falta para cada uma.

Nasceu da pesquisa do Grupo 4 de Processo Criativo (IMD/UFRN) sobre a preparação para o primeiro emprego em TI: os estudantes já estudam por conta própria, mas sem direção, não sabem quando estão prontos para uma vaga e esbarram no acesso às entrevistas.

É um protótipo acadêmico: roda só no navegador, com as disciplinas reais do BTI (matriz 2019.1), vagas e empresas fictícias em bairros de Natal e alunos fictícios. Os dados não são o foco: o protótipo usa os arquivos de `docs/dados/` como estão e mocka o resto à mão. Não há backend, autenticação real nem integração com SIGAA ou portais de vagas; a entrada e a candidatura são encenadas, e os dados ficam no `localStorage`.

**Status:** em planejamento. O andamento de cada épico está no [roadmap](docs/ROADMAP.md).

## Documentação

- [Roadmap do protótipo](docs/ROADMAP.md): problema, escopo, épicos E1 a E10 e critérios de pronto
- [Arquitetura](docs/ARQUITETURA.md): estrutura, rotas, modelo de dados da store e API de `lib/`
- [DESIGN.md](docs/DESIGN.md): cores (identidade do IMD), tipografia, componentes e acessibilidade
- [Dados](docs/dados/README.md): origem e formato das matrizes, disciplinas e certificados do PES
- Roteiro de demonstração: `docs/Roteiro de demonstração.md`, escrito no E10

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

Disponível a partir do E1. Requer Node.js 20 ou mais novo.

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
| `npm run test:e2e` | Suíte Playwright inteira contra o servidor de desenvolvimento (porta em `PORT`, padrão 5199) |
| `npm run test:roteiro` | Roteiro de demonstração contra a build de produção |

## Testes

Os testes ficam em `e2e/`, um arquivo por épico (`e1.spec.js` … `e10.spec.js`). O E10 adiciona a auditoria (capturas de todas as telas no desktop 1440×900 e no celular 390×844, axe, fonte Hind, selos com ícone e texto, alvos de toque de 44px, teclado) e o roteiro de demonstração de ponta a ponta.

```bash
npx playwright install chromium   # na primeira vez
npm test                          # unitários (Vitest)
npm run test:e2e                  # ou PORT=5181 npx playwright test, para rodar em outra porta
npm run test:roteiro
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
  pages/                          login, inicio, area, trilha, vagas, perfil
e2e/                              testes Playwright e capturas
docs/                             roadmap, arquitetura, design e dados
```

## Publicar na Vercel

O projeto terá um `vercel.json` (E1): framework Vite, `npm run build`, saída em `dist/` e reescrita de todas as rotas para `index.html`, para que recarregar `/vagas` ou `/trilha` funcione.

**Opção 1: pelo painel da Vercel (recomendada).** Em [vercel.com/new](https://vercel.com/new), importe o repositório do projeto no GitHub e clique em **Deploy** sem mudar nada. Cada push na branch `main` publica de novo; cada pull request ganha uma prévia.

**Opção 2: pela linha de comando.**

```bash
npx vercel login     # uma vez por máquina
npx vercel --prod    # publica a pasta atual em produção
```

## Créditos

Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright). Dados das disciplinas: SIGAA/UFRN. Dados de mercado citados: Brasscom, Prospecção de Vagas de Entrada no Macrossetor TIC (2025), e Brasscom e Instituto PROA, Escuta Jovem (2025).
