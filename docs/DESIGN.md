# DESIGN.md: regras visuais do sistema

Este documento define cores, tipografia e componentes do protótipo **Degrau**. Toda tela nova segue estas regras; se algo não estiver aqui, siga o padrão do shadcn/ui com os tokens abaixo.

## 1. De onde vem a identidade

O BTI é um curso do **Instituto Metrópole Digital (IMD)**. Não existe um manual de identidade visual próprio do BTI, então o sistema usa a identidade do **IMD**, extraída do portal do instituto (portal.imd.ufrn.br):

- **Nova marca do IMD:** um gradiente vertical que vai do ciano `#00A1E4` ao azul profundo `#034EA2`, passando por `#018CD4`, `#0276C1`, `#0264B3` e `#0357A9`.
- **Interface do portal:** azul escuro `#255897` para abas ativas e hovers, azuis claros `#3C8CDB` e `#45A3E2` em botões e navegação, texto `#343536`, cinzas `#6D6E70`, `#70706F` e `#95989A`, fundos `#FCFCFC`, `#F2F2F2` e `#EFEFEF`, e rodapé `#091620`.
- **Cores por seção do portal:** cada área tem sua cor, como Ensino `#CF2E29`, Pesquisa `#229272`, Documentos `#E0A300`, Projetos `#4D83C6`, Institucional `#2E3192` e Estudante `#C26222`. O sistema reaproveita essas cores para dar significado às situações das disciplinas, às áreas de atuação e à compatibilidade com as vagas.
- **Tipografia:** o portal usa a fonte **Hind**.

O sistema é um protótipo acadêmico, não um produto oficial. **Não usamos o logotipo do IMD como marca do app.** Usamos a paleta e a tipografia do IMD para que o app pareça "da casa", com marca própria.

### Princípios

1. **O estado do aluno em primeiro lugar.** A tela fala do progresso do aluno e do que falta para as vagas; a marca fica em segundo plano: azul do IMD só na navegação, nas ações principais e em destaques.
2. **Uma cor, um significado.** Cada situação de disciplina tem uma cor fixa, usada igual na escolha de área, na trilha, no perfil e no detalhe da vaga. A compatibilidade com a vaga tem seu próprio conjunto de cores.
3. **A cor nunca fala sozinha.** Toda situação tem também ícone e rótulo em texto.
4. **Denso, mas respirável.** O aluno lida com muitas disciplinas e vagas: preferir listas e grades compactas, com espaço generoso entre seções.
5. **Sempre um próximo passo.** Toda tela mostra o que o aluno pode fazer agora (a próxima disciplina, o que falta para uma vaga), para a busca não parecer sem fim.

## 2. Cores

Todas as combinações de texto abaixo foram verificadas e passam no WCAG AA (contraste ≥ 4,5:1). Onde a cor original do IMD não tem contraste suficiente para texto, a tabela traz uma variação mais escura da mesma cor e indica a original.

### Marca (azuis do IMD)

| Token | Hex | Origem no IMD | Uso |
| --- | --- | --- | --- |
| `imd-blue` | `#034EA2` | Fim do gradiente da nova marca | Cor primária: botões principais, item ativo da navegação, títulos de destaque. Texto branco: 8,0:1 |
| `imd-blue-dark` | `#255897` | "dark-blue" do portal (abas ativas, hover) | Hover e pressionado dos botões primários, anel de foco, links. Sobre branco: 7,2:1 |
| `imd-blue-mid` | `#1A6EA7` | Hover dos botões da navegação | Links secundários e ícones ativos. Sobre branco: 5,5:1 |
| `imd-blue-light` | `#45A3E2` | Botões da navegação do portal | **Só preenchimento e decoração** (gráficos, marcadores, raio de busca no mapa). Não usar em texto (2,8:1) |
| `imd-cyan` | `#00A1E4` | Início do gradiente da nova marca | **Só decorativo**: gradiente |
| `imd-blue-50` | `#E3EEFA` | Derivado de `imd-blue` | Fundo de item selecionado e de destaques suaves |
| `imd-gradient` | `linear-gradient(180deg, #034EA2 0%, #0350A4 42%, #0357A9 59%, #0264B3 73%, #0276C1 84%, #018CD4 93%, #00A1E4 100%)` | Gradiente da nova marca, com as paradas originais | Só na tela de login e na faixa do topo da barra lateral. Nunca atrás de texto pequeno |

### Neutros (cinzas do portal do IMD)

| Token | Hex | Origem no IMD | Uso |
| --- | --- | --- | --- |
| `ink` | `#343536` | Texto do `body` do portal | Texto principal. Sobre o fundo: 12:1 |
| `muted` | `#6D6E70` | Títulos secundários do portal | Texto secundário, legendas, carga horária. Sobre branco: 5,1:1 |
| `line` | `#95989A` | Cabeçalhos de cartão do portal | Ícones inativos e linhas decorativas. Não usar em texto pequeno |
| `border` | `#DFDFDF` | Bordas de painéis do portal | Bordas de cartões, tabelas e campos |
| `subtle` | `#EFEFEF` | Blocos de informação do portal | Fundo de áreas desabilitadas e de linhas alternadas |
| `panel` | `#F2F2F2` | Barras laterais do portal | Fundo da barra lateral e de painéis secundários |
| `background` | `#FCFCFC` | Fundo do `body` do portal | Fundo da aplicação |
| `surface` | `#FFFFFF` | — | Cartões, diálogos, popovers |
| `night` | `#091620` | Rodapé do portal | Fundo de elementos escuros pontuais (tooltip, rodapé da tela de login) |

### Situação da disciplina

As mesmas cores valem para o selo de situação, os nós da trilha, as listas da escolha de área e do perfil e os requisitos da vaga ligados a disciplinas. Cada situação usa a cor de uma seção do portal do IMD.

| Situação | Texto | Fundo | Borda / ícone | Origem no IMD | Ícone (lucide) | Quando |
| --- | --- | --- | --- | --- | --- | --- |
| Aprovada (cumprida) | `#1B7A5F` | `#E6F4EF` | `#229272` | Pesquisa | `CircleCheck` | Aprovado ou cumprido por equivalência |
| Em andamento | `#FFFFFF` | `#034EA2` | `#034EA2` | Marca | `Clock` | Matriculado no semestre atual. **Única situação com fundo cheio** |
| Liberada | `#00699A` | `#E5F6FD` | `#00A1E4` | Ciano da marca | `Unlock` | Pré-requisitos cumpridos, ainda não cursada |
| Bloqueada | `#5A5B5D` | `#EFEFEF` | `#95989A` | Cinzas do portal | `Lock` | Falta pré-requisito |
| Reprovada | `#A8231F` | `#FBE9E8` | `#CF2E29` | Ensino | `CircleX` | Última tentativa reprovada; pode ser cursada de novo |
| Recomendada | `#7A5600` | `#FFF5D6` | `#7A5600`, **tracejada** | Documentos (`#E0A300`, escurecido) | `Footprints` | Próximo passo sugerido: liberada e na etapa atual da trilha |

Disciplinas cumpridas por equivalência usam a cor "Aprovada" com o ícone `ArrowLeftRight` e a legenda "por equivalência (CÓDIGO)".

### Áreas de atuação

| Área | Texto | Fundo do chip | Marcador | Ícone (lucide) | Origem no IMD |
| --- | --- | --- | --- | --- | --- |
| Desenvolvimento Web | `#2E3192` | `#EBEBF7` | `#2E3192` | `Code` | Índigo da seção Institucional |
| Dados | `#6B6516` | `#F5F4DC` | `#AFA625` | `ChartColumn` | Oliva do menu de Projetos (escurecido para texto) |
| Segurança da Informação | `#7F406D` | `#F6EAF2` | `#7F406D` | `ShieldCheck` | Ameixa das páginas de ensino do portal |

As áreas aparecem como **marcador lateral de 3px** e chip com ícone e nome, nunca como fundo inteiro, para não competir com a cor da situação.

### Compatibilidade com a vaga

Quantos requisitos da vaga o aluno já atende. Aparece no pin do mapa, no cartão da vaga e no detalhe, sempre com o número em texto ("4 de 6 requisitos").

| Nível | Texto | Fundo | Borda / pin | Ícone (lucide) | Quando |
| --- | --- | --- | --- | --- | --- |
| Alta | `#1B7A5F` | `#E6F4EF` | `#229272` | `BadgeCheck` | 80% ou mais dos requisitos |
| Parcial | `#9A4A16` | `#FBEEE5` | `#C26222` | `CircleDashed` | De 50% a 79% |
| Baixa | `#5A5B5D` | `#EFEFEF` | `#95989A` | `CircleMinus` | Menos de 50% |

Requisito atendido usa `CircleCheck` em "Aprovada"; requisito que falta usa `CircleDashed` em `warning`, nunca vermelho: faltar algo não é erro, é o próximo passo.

### Feedback

| Token | Texto | Fundo | Origem no IMD | Uso |
| --- | --- | --- | --- | --- |
| `success` | `#1B7A5F` | `#E6F4EF` | Pesquisa | Confirmações ("Vaga salva", "Candidatura registrada") |
| `warning` | `#9A4A16` | `#FBEEE5` | Estudante (`#C26222`, escurecido) | Avisos não bloqueantes: troca de área, requisito que falta, vaga com prazo perto do fim |
| `destructive` | `#FFFFFF` | `#CF2E29` | Ensino | Erros e ações destrutivas: restaurar dados de demonstração, remover disciplina do histórico. Texto branco: 5,2:1 |
| `info` | `#034EA2` | `#E3EEFA` | Marca | Dicas e explicações |

## 3. Tipografia

| Papel | Fonte | Por quê |
| --- | --- | --- |
| Interface (títulos e texto) | **Hind** (Google Fonts), pesos 400, 500, 600 e 700 | É a fonte do portal do IMD |
| Códigos de disciplina | Monoespaçada do sistema: `ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace` | Alinha os códigos (`IMD0029`) e facilita a leitura, sem baixar outra fonte |

Carregar no `index.html`:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Hind:wght@400;500;600;700&display=swap" rel="stylesheet" />
```

### Escala

| Nome | Tamanho / altura de linha | Peso | Uso |
| --- | --- | --- | --- |
| `display` | 36 / 40 px | 700 | Progresso da trilha no Início e compatibilidade no detalhe da vaga |
| `h1` | 28 / 34 px | 700 | Título da página |
| `h2` | 20 / 28 px | 600 | Título de seção e de cartão grande |
| `h3` | 16 / 24 px | 600 | Título de cartão, nome da disciplina |
| `body` | 15 / 24 px | 400 | Texto corrido |
| `small` | 13 / 20 px | 400–500 | Legendas, carga horária, metadados |
| `code` | 13 / 20 px, mono | 500 | Códigos de disciplina |

Regras:

- Nome de disciplina em **caixa de título**, não em caixa alta como no SIGAA: "Estrutura de Dados Básicas I". Converter na exibição, mantendo o dado original.
- Código sempre antes do nome e em fonte mono: `IMD0029` Estrutura de Dados Básicas I.
- Números que se comparam (carga horária, percentuais, distâncias) usam `tabular-nums`.
- Distância em km com uma casa decimal: "2,4 km". Remuneração em reais sem centavos: "R$ 1.200".
- No máximo dois pesos por cartão.

## 4. Espaço, forma e profundidade

- **Espaçamento:** múltiplos de 4px (escala padrão do Tailwind). Entre seções da página: 32px (`gap-8`); dentro de cartões: 16–24px (`p-4` a `p-6`); entre itens de lista: 8px.
- **Raios:** `--radius: 0.625rem` (10px) para cartões e diálogos; 6px para botões e campos; selos e chips são `rounded-full`.
- **Sombras:** só duas. Cartões em repouso usam borda `border` e nenhuma sombra; elementos flutuantes (diálogo, menu, popup do mapa, nó selecionado na trilha) usam `shadow-md`.
- **Ícones:** `lucide-react` (o padrão do shadcn/ui), traço de 2px, 16px no texto e 20px em botões e navegação.
- **Largura:** conteúdo com no máximo 1280px; barra lateral fixa de 248px no desktop, que vira menu em gaveta abaixo de 768px.

## 5. Componentes

Use os componentes do shadcn/ui (`Button`, `Card`, `Badge`, `Progress`, `Dialog`, `Sheet`, `Table`, `Tabs`, `Alert`, `Tooltip`, `Select`). Os componentes do sistema abaixo são composições deles.

### Layout

- **Barra lateral:** fundo `panel`, borda direita `border`. No topo, a marca sobre faixa de 4px com o `imd-gradient`. Item ativo: fundo `surface`, texto `imd-blue`, barra de 3px `imd-blue` à esquerda (como as abas ativas do portal). Itens: Início (`House`), Área (`Compass`), Trilha (`Route`), Vagas (`MapPin`), Perfil (`User`).
- **Cabeçalho:** 64px, fundo `surface`, borda inferior `border`. Mostra o título da página à esquerda e, à direita, o perfil ativo (avatar com iniciais, nome, chip da área) e o botão "Trocar perfil".
- **Marca:** texto "degrau" em Hind 700, caixa baixa, cor `imd-blue`, com um ponto final em `imd-blue-mid` ("degrau."). Sem logotipo desenhado.

### Selo de situação (`StatusBadge`)

`Badge` arredondado com ícone de 14px + rótulo em `small` 500, com as cores da tabela de situação. Exemplo: [✓ Aprovada]. Sempre com texto; nunca só a bolinha colorida.

### Cartão de disciplina (`CourseCard`)

```
┌──────────────────────────────────────────┐
│▌ IMD0029                   [✓ Aprovada]   │  ← marcador lateral = área (se houver)
│▌ Estrutura de Dados Básicas I             │
│▌ 60h · 3º nível · Obrigatória             │
└──────────────────────────────────────────┘
```

- Fundo `surface`, borda `border`, raio 10px, `p-4`.
- Linha 1: código em mono `muted` e selo de situação à direita. Linha 2: nome em `h3`. Linha 3: metadados em `small muted`.
- Marcador lateral de 3px na cor da área quando a disciplina faz parte da trilha da área escolhida.
- Clicável: abre o detalhe no `Sheet` lateral. Hover: borda `imd-blue-dark`. Foco: anel de 2px `imd-blue-dark`.
- Versão compacta (nós da trilha, listas da escolha de área): só código, nome em uma linha com reticências e carga horária.

### Indicadores do Início (`StatCard`)

- Número grande em `display`, rótulo em `small muted` acima e contexto abaixo ("3 de 5 etapas").
- O progresso da trilha é o primeiro indicador, com barra de progresso.
- Máximo de 4 indicadores por linha.

### Barra de progresso (`Progress`)

- Trilho `subtle`, preenchimento `imd-blue`, altura 8px, totalmente arredondada.
- Com várias partes (concluídas, em andamento): segmentos lado a lado em `imd-blue` e `imd-blue-light`, com legenda abaixo. São os tons do gradiente da marca.
- Sempre acompanhada do número em texto ("53%").

### Escolha de área

- Três `Card` lado a lado no desktop (empilhados abaixo de 768px), como no rascunho: ícone e chip da área, nome em `h2`, descrição curta, "12 disciplinas do BTI · você já cursou 5", "8 vagas abertas em Natal" e o botão "Selecionar" (`Button` primário) no rodapé.
- Selecionada: borda de 2px na cor do marcador da área e ícone `Check` ao lado do nome; o botão vira "Área atual" (desabilitado).
- "Ver disciplinas" abre a lista por etapa com `CourseCard` compacto e selo de situação.
- Trocar de área pede confirmação em `Dialog` com aviso `warning`: "Sua trilha e a compatibilidade com as vagas vão mudar. O que você já cursou continua valendo."

### Trilha de conhecimento (React Flow)

- **Etapa:** grupo de 240px de largura, da esquerda para a direita, como no rascunho. Cabeçalho com número e título ("3 · Front-end"), estado da etapa (concluída `CircleCheck` em "Aprovada", atual com borda de 2px `imd-blue`, futura em `muted`) e carga horária.
- **Nó de disciplina:** cartão compacto (código + nome), 208×56px, fundo, texto e borda da cor da situação. O próximo passo usa "Recomendada", com borda tracejada.
- **Recurso sugerido:** quando a etapa tem um, aparece no rodapé da etapa como link em `imd-blue-mid` com ícone `BookOpen`. Não tem situação nem conta para o progresso.
- **Arestas:** entre etapas, linha contínua de 1,5px em `#70706F` com seta; pré-requisito entre disciplinas de etapas diferentes, linha tracejada fina, só visível quando uma das duas está selecionada.
- **Seleção:** o nó selecionado ganha borda de 2px `imd-blue-dark` e `shadow-md`; os pré-requisitos dele ficam em destaque com arestas em `imd-blue` de 2px, e o resto cai para 30% de opacidade. O detalhe abre no `Sheet` lateral, com "Falta cursar IMD0029 ou equivalente" quando bloqueada e as vagas que pedem a disciplina.
- **Layout:** fundo `background` com pontos (`<Background variant="dots" />`), `<Controls />` no canto inferior esquerdo e legenda das situações no canto superior direito. Abaixo de 768px, a trilha vira lista vertical de etapas.

### Mapa de vagas (Leaflet)

- **Mapa:** tiles do OpenStreetMap, centralizado em Natal (zoom 12), ocupando a área de conteúdo menos a lista. Atribuição do OpenStreetMap sempre visível no canto inferior direito.
- **Pin do aluno:** círculo de 16px `imd-blue` com borda branca de 3px e anel `imd-blue-light` pulsando suavemente (sem animação com `prefers-reduced-motion`). Raio de busca como círculo com borda `imd-blue-light` e preenchimento a 8%.
- **Pin de vaga:** gota de 32px na cor de borda da compatibilidade, com o ícone da área em branco dentro. `aria-label`: "Estágio em Desenvolvimento Web, Empresa X, compatibilidade alta, 2,4 km".
- **Selecionado:** pin cresce para 40px com `shadow-md`; o cartão correspondente na lista fica com fundo `imd-blue-50` e rola até a vista. O popup mostra título, empresa, selo de compatibilidade e o link "Ver vaga".
- **Filtros:** barra acima do mapa com `Select` de raio (2, 5, 10 km, toda a região), área, nível e modalidade, e a contagem "8 vagas" com `aria-live="polite"`.
- **Lista:** coluna de 360px à direita com `VagaCard`, ordenada por compatibilidade e depois distância. Abaixo de 768px, `Tabs` "Mapa" e "Lista", com a lista aberta por padrão.

### Cartão de vaga (`VagaCard`)

```
┌──────────────────────────────────────────┐
│▌ Estágio em Desenvolvimento Web           │  ← marcador lateral = área
│▌ Empresa fictícia · Tirol · 2,4 km        │
│▌ [◎ Parcial · 3 de 5]  Híbrido · R$ 1.200 │
└──────────────────────────────────────────┘
```

- Fundo `surface`, borda `border`, raio 10px, `p-4`. Título em `h3`; empresa, bairro e distância em `small muted`; selo de compatibilidade, modalidade e remuneração na última linha.
- Vaga salva: ícone `Bookmark` preenchido em `imd-blue` no canto superior direito.

### Detalhe da vaga

- Cabeçalho com título em `h1`, empresa, chip da área, nível, modalidade, bairro e distância. À direita, compatibilidade em `display` ("60%") com o selo e "3 de 5 requisitos".
- **Requisitos** em lista: atendido com `CircleCheck` em "Aprovada" e a disciplina que o cumpriu ("IMD0401 Banco de Dados"); falta com `CircleDashed` em `warning` e o link "Ver na trilha: etapa 4 · Back-end".
- Ações: "Salvar vaga" (`Button` secundário) e "Registrar candidatura" (`Button` primário). A candidatura encenada confirma em `Dialog` e mostra `Alert` `success` com a data.

### Formulários (perfil)

- Campos do shadcn/ui com rótulo sempre visível acima (nunca só placeholder).
- Disciplinas cursadas em tabela com cabeçalho fixo, busca acima e `Select` de situação por linha (aprovada, em andamento, reprovada).
- Bairro em `Select` com os bairros de Natal.
- Ações destrutivas (remover disciplina, restaurar dados de demonstração) pedem confirmação em `Dialog`.

### Tela de entrada e etapas encenadas

- Fundo com `imd-gradient` em tela cheia e cartão branco central de 400px.
- Botão principal "Entrar com conta institucional" em `imd-blue`; abaixo, separador "ou" e a lista "Entrar como…" com avatares.
- Etapas encenadas (entrada, candidatura): lista vertical de passos com ícones de estado (pendente `Circle`, em curso `Loader2` girando, concluído `CircleCheck` na cor "Aprovada", erro `CircleX` na cor "Reprovada"), com ~800ms entre passos.

### Estados vazios e de carregamento

- Vazio: ícone de 40px em `line`, frase curta e uma ação ("Escolha uma área para ver sua trilha" + botão; "Nenhuma vaga neste raio" + "Ampliar para 10 km").
- Carregamento: `Skeleton` do shadcn/ui no formato do conteúdo; nunca spinner de tela cheia.

## 6. Acessibilidade

- Texto com contraste mínimo de 4,5:1 (já garantido pelos tokens). Não usar `imd-cyan`, `imd-blue-light` nem `line` em texto.
- Anel de foco visível em todo elemento interativo: `ring-2 ring-[#255897] ring-offset-2`.
- Situação sempre com ícone e texto, além da cor.
- Alvos de clique de no mínimo 40×40px; no celular, 44px.
- Na trilha, toda ação no grafo tem alternativa por teclado e botão; abaixo de 768px a trilha vira lista.
- O mapa de vagas nunca é o único caminho: toda vaga do mapa está também na lista, e os pins têm `aria-label` completo.
- `aria-label` em botões só com ícone; `aria-live="polite"` na contagem de vagas dos filtros e nas confirmações.

## 7. Implementação (Tailwind v4 + shadcn/ui)

Colar em `src/index.css`, junto com `@import "leaflet/dist/leaflet.css";` para o mapa. Os nomes seguem as variáveis do shadcn/ui, então os componentes gerados já saem com as cores do IMD.

```css
@import "tailwindcss";

:root {
  --radius: 0.625rem;

  --background: #FCFCFC;
  --foreground: #343536;
  --card: #FFFFFF;
  --card-foreground: #343536;
  --popover: #FFFFFF;
  --popover-foreground: #343536;
  --primary: #034EA2;
  --primary-foreground: #FFFFFF;
  --secondary: #E3EEFA;
  --secondary-foreground: #034EA2;
  --muted: #EFEFEF;
  --muted-foreground: #6D6E70;
  --accent: #E3EEFA;
  --accent-foreground: #034EA2;
  --destructive: #CF2E29;
  --border: #DFDFDF;
  --input: #DFDFDF;
  --ring: #255897;

  --imd-blue: #034EA2;
  --imd-blue-dark: #255897;
  --imd-blue-mid: #1A6EA7;
  --imd-blue-light: #45A3E2;
  --imd-cyan: #00A1E4;
  --imd-blue-50: #E3EEFA;
  --line: #95989A;
  --panel: #F2F2F2;
  --night: #091620;

  --status-aprovada: #1B7A5F;   --status-aprovada-bg: #E6F4EF;   --status-aprovada-border: #229272;
  --status-andamento: #FFFFFF;  --status-andamento-bg: #034EA2;  --status-andamento-border: #034EA2;
  --status-liberada: #00699A;   --status-liberada-bg: #E5F6FD;   --status-liberada-border: #00A1E4;
  --status-bloqueada: #5A5B5D;  --status-bloqueada-bg: #EFEFEF;  --status-bloqueada-border: #95989A;
  --status-reprovada: #A8231F;  --status-reprovada-bg: #FBE9E8;  --status-reprovada-border: #CF2E29;
  --status-recomendada: #7A5600; --status-recomendada-bg: #FFF5D6; --status-recomendada-border: #7A5600;

  --area-web: #2E3192;       --area-web-bg: #EBEBF7;
  --area-dados: #6B6516;     --area-dados-bg: #F5F4DC;  --area-dados-marker: #AFA625;
  --area-seguranca: #7F406D; --area-seguranca-bg: #F6EAF2;

  --compat-alta: #1B7A5F;    --compat-alta-bg: #E6F4EF;    --compat-alta-border: #229272;
  --compat-parcial: #9A4A16; --compat-parcial-bg: #FBEEE5; --compat-parcial-border: #C26222;
  --compat-baixa: #5A5B5D;   --compat-baixa-bg: #EFEFEF;   --compat-baixa-border: #95989A;

  --warning: #9A4A16; --warning-bg: #FBEEE5;
}

@theme inline {
  --font-sans: "Hind", ui-sans-serif, system-ui, sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;

  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);

  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);

  --color-imd-blue: var(--imd-blue);
  --color-imd-blue-dark: var(--imd-blue-dark);
  --color-imd-blue-mid: var(--imd-blue-mid);
  --color-imd-blue-light: var(--imd-blue-light);
  --color-imd-cyan: var(--imd-cyan);
  --color-imd-blue-50: var(--imd-blue-50);
  --color-line: var(--line);
  --color-panel: var(--panel);
  --color-night: var(--night);

  --color-status-aprovada: var(--status-aprovada);
  --color-status-aprovada-bg: var(--status-aprovada-bg);
  --color-status-aprovada-border: var(--status-aprovada-border);
  --color-status-andamento: var(--status-andamento);
  --color-status-andamento-bg: var(--status-andamento-bg);
  --color-status-andamento-border: var(--status-andamento-border);
  --color-status-liberada: var(--status-liberada);
  --color-status-liberada-bg: var(--status-liberada-bg);
  --color-status-liberada-border: var(--status-liberada-border);
  --color-status-bloqueada: var(--status-bloqueada);
  --color-status-bloqueada-bg: var(--status-bloqueada-bg);
  --color-status-bloqueada-border: var(--status-bloqueada-border);
  --color-status-reprovada: var(--status-reprovada);
  --color-status-reprovada-bg: var(--status-reprovada-bg);
  --color-status-reprovada-border: var(--status-reprovada-border);
  --color-status-recomendada: var(--status-recomendada);
  --color-status-recomendada-bg: var(--status-recomendada-bg);
  --color-status-recomendada-border: var(--status-recomendada-border);

  --color-area-web: var(--area-web);
  --color-area-web-bg: var(--area-web-bg);
  --color-area-dados: var(--area-dados);
  --color-area-dados-bg: var(--area-dados-bg);
  --color-area-dados-marker: var(--area-dados-marker);
  --color-area-seguranca: var(--area-seguranca);
  --color-area-seguranca-bg: var(--area-seguranca-bg);

  --color-compat-alta: var(--compat-alta);
  --color-compat-alta-bg: var(--compat-alta-bg);
  --color-compat-alta-border: var(--compat-alta-border);
  --color-compat-parcial: var(--compat-parcial);
  --color-compat-parcial-bg: var(--compat-parcial-bg);
  --color-compat-parcial-border: var(--compat-parcial-border);
  --color-compat-baixa: var(--compat-baixa);
  --color-compat-baixa-bg: var(--compat-baixa-bg);
  --color-compat-baixa-border: var(--compat-baixa-border);

  --color-warning: var(--warning);
  --color-warning-bg: var(--warning-bg);
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground font-sans antialiased; }
}
```

Uso: `bg-status-aprovada-bg text-status-aprovada border-status-aprovada-border`, `border-l-[3px] border-area-web`, `bg-compat-parcial-bg text-compat-parcial`, `font-mono text-muted-foreground`.

Para não repetir classes, centralize o mapeamento num só arquivo (`src/lib/status.js`), com situação, área e compatibilidade → classes, ícone e rótulo, e use-o na escolha de área, na trilha, no mapa de vagas e no perfil. O Leaflet não lê classes do Tailwind nos pins: `lib/status.js` também exporta o hex de cada compatibilidade.

**Modo escuro:** fora do escopo do protótipo. Os tokens já estão em variáveis, então ele pode ser adicionado depois com uma classe `.dark` (o `night` do rodapé do IMD é um bom ponto de partida para o fundo).

## 8. Referências

- Portal do IMD, página do BTI (folha de estilos `/portal/assets/custom/css/style.css` e nova marca `/portal/assets/images/nova-marca/1A-Primaria-Gradiente.svg`): https://portal.imd.ufrn.br/portal/ensino/graduacao/bti
- shadcn/ui, temas: https://ui.shadcn.com/docs/theming
- React Leaflet: https://react-leaflet.js.org e política de uso dos tiles do OpenStreetMap: https://operations.osmfoundation.org/policies/tiles/