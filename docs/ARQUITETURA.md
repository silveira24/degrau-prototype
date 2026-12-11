# Arquitetura do protótipo Degrau

Contrato técnico compartilhado entre os épicos do [roadmap](ROADMAP.md). Regras visuais em [DESIGN.md](DESIGN.md). Cada épico só altera os arquivos que são dele (seção "Estrutura"); mudanças em arquivos de outro épico devem ser mínimas e justificadas.

## Stack

- Vite + React 19, **JavaScript** (`.jsx`/`.js`, sem TypeScript)
- Tailwind CSS v4 (`@tailwindcss/vite`) + shadcn/ui (componentes em `src/components/ui/`, alias `@/` → `src/`)
- React Router (`react-router-dom`), Zustand com `persist` (localStorage, chave `degrau-store`)
- React Flow (`@xyflow/react`) na trilha de conhecimento
- Leaflet + `react-leaflet` no mapa de vagas, com tiles do OpenStreetMap (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`) e atribuição visível
- `lucide-react` nos ícones
- Testes de navegador com Playwright (`@playwright/test`), em `e2e/`

## Estrutura

```
src/
  main.jsx, App.jsx, routes.jsx      # E1: roteamento e rotas protegidas
  index.css                          # E1: tokens do DESIGN.md (+ CSS do Leaflet)
  components/ui/                     # shadcn/ui (qualquer épico pode adicionar componentes com o CLI)
  components/layout/                 # E1: AppLayout, Sidebar, Header
  components/common/                 # E1: CourseCard, StatusBadge, CompatBadge, AreaChip, VagaCard, ProgressBar, StatCard, EmptyState, PageHeader
  data/                              # E2: componentes.json, matrizes.json (cópia de docs/dados, sem alterações), areas.js, vagas.js, locais.js, alunos.js, seed.js
  lib/status.js                      # E1: situação e compatibilidade → rótulo, ícone, classes (DESIGN.md §2)
  lib/requisitos.js                  # E2: avaliação de expressões E/OU com equivalências
  lib/trilha.js                      # E2: situação de cada disciplina e etapa, progresso na trilha
  lib/compatibilidade.js             # E2: requisitos atendidos e faltantes de uma vaga
  lib/geo.js                         # E2: distância entre pontos, vagas dentro de um raio
  lib/format.js                      # E1: tituloCaixa(nome), formatarCH(h), formatarDistancia(km), etc.
  store/index.js                     # E1: cria a store (combina os slices) com persist e resetDemo()
  store/slices/sessao.js             # E1 cria; E3 completa
  store/slices/catalogo.js           # E1 cria (só leitura: componentes, matrizes, áreas, vagas)
  store/slices/alunos.js             # E1 cria; E4 (área), E7 (vagas salvas e candidaturas), E9 (histórico e bairro) completam
  pages/login/                       # E3
  pages/inicio/                      # E8
  pages/area/                        # E4
  pages/trilha/                      # E5
  pages/vagas/                       # E6 (mapa e lista) e E7 (detalhe, VagaDetalhe.jsx)
  pages/perfil/                      # E9
e2e/                                 # testes Playwright: um arquivo por épico (e1.spec.js, e3.spec.js, ...)
```

E1 cria **todas** as rotas e páginas como placeholders, para que nenhum outro épico precise editar `routes.jsx` ou a barra lateral.

## Rotas

| Rota | Página | Acesso |
| --- | --- | --- |
| `/login` | Entrada com "Entrar como…" | público |
| `/` | Início | aluno |
| `/area` | Escolha de área | aluno |
| `/trilha` | Trilha de conhecimento | aluno com área |
| `/vagas` | Mapa de vagas | aluno |
| `/vagas/:id` | Detalhe da vaga | aluno |
| `/perfil` | Perfil | aluno |

Sem sessão → `/login`. Aluno sem área escolhida → `/area` (exceto `/perfil` e `/vagas`, que funcionam sem área, mostrando todas as áreas). `/login` fica fora do layout.

## Modelo de dados da store

```js
{
  sessao: { alunoId: null | '<alunoId>' },
  catalogo: {
    componentes: { [codigo]: { codigo, nome, ch, tipo, preRequisitos, coRequisitos, equivalencias, idSigaa } },
    matrizes: { geral: Matriz },                          // formato de docs/dados/matrizes.json; usada para o nível sugerido
    areas: {
      [areaId]: {                                         // 'web' | 'dados' | 'seguranca'
        id, nome, descricao,
        etapas: [{ id, titulo, disciplinas: [codigo], recursoSugerido?: { titulo, url } }],
      },
    },
    vagas: [{
      id, titulo, empresa,                                // empresa fictícia
      areaId, nivel: 'estagio' | 'junior', modalidade: 'presencial' | 'hibrido' | 'remoto',
      bairro, lat, lng,                                  // coordenadas aproximadas do bairro
      remuneracao,
      requisitos: [{ descricao, disciplinas: [codigo] }], // atendido se o aluno cursou qualquer uma (ou equivalente)
    }],
  },
  alunos: {
    [alunoId]: {
      id, nome, curso: 'BTI', periodo, avatar: 'iniciais',
      areaId: null | 'web' | 'dados' | 'seguranca',
      bairro,                                             // chave de data/locais.js; define a posição no mapa
      historico: [{ codigo, periodo: '2025.1', situacao: 'aprovado' | 'reprovado' | 'andamento' }],
      vagasSalvas: [vagaId],
      candidaturas: [{ vagaId, data: ISOString }],
    },
  },
}
```

- Expressões (`preRequisitos`, `coRequisitos`, `equivalencias`): `null`, `'CODIGO'` ou `{ op: 'E' | 'OU', args: [...] }`.
- `data/locais.js`: bairros de Natal com `{ nome, lat, lng }` e `CENTRO_MAPA` (Natal, zoom 12). Posição padrão do aluno: IMD/UFRN, Lagoa Nova.
- `resetDemo()` restaura tudo a partir de `src/data/seed.js` (exporta `criarEstadoInicial()`).
- Período atual do protótipo: **2026.2**.

## Situações e compatibilidade (chaves usadas em todo o app)

- **Disciplina na trilha:** `'aprovada' | 'andamento' | 'liberada' | 'bloqueada' | 'reprovada' | 'recomendada'`, conforme DESIGN.md §2. `recomendada` é o próximo passo sugerido (`proximoPasso` de `progressoTrilha`), pensando no próximo semestre: disciplinas ainda não cursadas da etapa atual cujos pré-requisitos e co-requisitos estão cumpridos contando as disciplinas em andamento como concluídas; se a etapa atual não tiver nenhuma, as da etapa seguinte (nunca além); se ainda assim não houver, as reprovadas dessas etapas que podem ser refeitas.
- **Etapa:** `'concluida' | 'atual' | 'futura'`.
- **Compatibilidade com a vaga:** `'alta' | 'parcial' | 'baixa'` (≥ 80%, 50 a 79%, < 50% dos requisitos atendidos).

`lib/status.js` mapeia cada uma para rótulo, ícone lucide e classes Tailwind. `lib/trilha.js` e `lib/compatibilidade.js` calculam qual se aplica.

## API de `lib/` (E2)

```js
// requisitos.js
cumpreCodigo(codigo, aprovadasSet, componentes) -> boolean        // considera equivalências nos dois sentidos
avaliarExpressao(expr, aprovadasSet, componentes) -> boolean
codigosFaltantes(expr, aprovadasSet, componentes) -> string[][]  // grupos alternativos do que falta, p/ mensagens
descreverFaltantes(grupos) -> string                              // "Falta cursar IMD0029 ou equivalente"
// trilha.js
aprovadasDoAluno(aluno) -> Set<codigo>
situacaoDisciplina(codigo, aluno, catalogo) -> situação
situacaoEtapa(etapa, aluno, catalogo) -> 'concluida' | 'atual' | 'futura'
progressoTrilha(aluno, areaId, catalogo) -> { etapasConcluidas, totalEtapas, chCumprida, chTotal, percentual, etapaAtual, proximoPasso: [codigo] }
// compatibilidade.js
avaliarVaga(vaga, aluno, catalogo) -> { atendidos: [requisito], faltando: [{ requisito, etapaId }], percentual, nivel }
// geo.js
distanciaKm(a, b) -> number                                       // haversine; a e b = { lat, lng }
vagasProximas(vagas, origem, raioKm | null) -> [{ vaga, distanciaKm }]
```

## Testes e verificação visual

- `npm run dev` sobe em `http://localhost:5173`. `npm run build` deve passar sem erros.
- `npx playwright test` roda `e2e/`. Cada épico adiciona `e2e/eN.spec.js` com o fluxo do seu "pronto quando" e salva capturas em `e2e/screenshots/eN-*.png` (desktop 1440×900 e, quando fizer sentido, celular 390×844).
- Quem implementa um épico **abre as capturas** e confere contra o DESIGN.md: cores dos tokens, Hind, selos com ícone + texto, contraste, espaçamentos. Corrige o que estiver fora.
- Helper `e2e/helpers.js` (E1): `entrarComo(page, alunoId)`, `resetarDados(page)`, `esperarStore(page)`, `capturar(page, nome, opcoes)`, `DESKTOP`, `CELULAR`.
- A store fica em `window.degrauStore` para os testes.
- O mapa depende dos tiles do OpenStreetMap: os testes não verificam a imagem do mapa, só os pins e a lista (os pins têm `aria-label` com título e compatibilidade). Para rodar sem internet, os testes podem interceptar as requisições de tiles.

## Convenções

- Ao mudar o formato dos dados ou do seed, incremente `VERSAO_DADOS` em `store/index.js`, para que o `persist` descarte dados antigos.
- `routes.jsx` exporta `itensNavegacao`; ninguém precisa editar a barra lateral.
- `CourseCard` aplica `tituloCaixa` sozinho: os nomes do SIGAA vêm em caixa alta e são convertidos só na exibição.
- Todo pin do mapa tem também um cartão na lista: a lista é a alternativa acessível ao mapa.
