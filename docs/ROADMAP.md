# Roadmap do protótipo Degrau

Dec 10, 2026 · @Silveira

## Contexto e premissas

O **Degrau** ajuda estudantes de TI de Natal a sair da faculdade com direção: o aluno escolhe a área em que quer trabalhar, vê quais disciplinas do BTI o preparam para ela, segue essas disciplinas como uma **trilha de conhecimento** e encontra num **mapa de Natal** as vagas de estágio e júnior perto dele, com o que já atende e o que ainda falta para cada uma.

O protótipo é um app React que roda só no navegador, com dados mockados e alterações salvas no localStorage. O roadmap diz **o que** precisa ser feito, não **quem** faz: as tarefas são pegas por quem estiver livre, respeitando as dependências.

### O problema (pesquisa do Grupo 4)

Desafio revisado depois das entrevistas:

> Como poderíamos ajudar estudantes de TI em Natal que já se preparam a saber o que falta para as vagas reais e chegar nas entrevistas, considerando a falta de retorno das empresas e o desgaste de uma busca longa?

O que a pesquisa mostrou e como o protótipo responde:

| Achado ou dado | Evidência | Como o protótipo responde |
| --- | --- | --- |
| Estudam por conta própria, mas cada um por um caminho diferente | 4 de 5 entrevistados (E1 a E4) | **Escolha de área** e **trilha** ordenada, com as disciplinas do BTI e sugestões de estudo de fora da faculdade |
| Mesmo estudando, se sentem despreparados: ninguém mostra o que é "estar pronto" | E1, E2, E3 | Cada vaga lista seus **requisitos como itens verificáveis** e mostra quantos o aluno já atende |
| Empresas apontam falta de conhecimento técnico (24%) e de experiência (18%) como principais dificuldades para contratar júnior | Brasscom, Prospecção de Vagas de Entrada, 2025 | O que falta em uma vaga aponta para a **etapa da trilha** que cobre aquele conhecimento |
| A barreira está no acesso à vaga; 54% dizem que a etapa mais difícil é conseguir entrevistas | E3, E4, E5; Brasscom e PROA, Escuta Jovem, 2025 | **Mapa de vagas** de entrada em Natal, com as vagas mais compatíveis em destaque |
| A busca longa desgasta e há quem abandone a área | E4, E5 | **Início** com o próximo passo e o progresso visível, para o esforço não parecer sem fim |
| 46% das empresas que vão crescer esperam que a maioria das novas vagas seja de entrada | Brasscom, 2025 | Justifica olhar só para vagas de estágio e júnior |

A falta de retorno das empresas (24%) e a triagem automática por IA são **restrições** do desafio: o protótipo não resolve o lado das empresas, mas ajuda o aluno a chegar mais preparado e a escolher vagas em que tem chance.

### Premissas

- **Prazo:** 4 dias de trabalho, com apresentação no dia seguinte (data em aberto).
- **Escopo:** acesso encenado, escolha de área, trilha de conhecimento, mapa de vagas em Natal, detalhe da vaga com compatibilidade, perfil com o que o aluno já cursou e uma tela inicial. Pelo menos **3 telas funcionais** (área, trilha e mapa de vagas) com dados mockados e navegáveis.
- **Perfis:** tela de entrada falsa com "Entrar como…" para alunos de exemplo, com troca rápida durante a apresentação. Sem perfil de empresa ou administrador.
- **Dados:** os dados não são o foco do protótipo. Usamos os arquivos que já estão em `docs/dados/` como estão (disciplinas do BTI, pré-requisitos e equivalências), sem tratamento extra. O que falta (trilhas, vagas e alunos) é mockado à mão, de forma simples: vagas e empresas **fictícias** em bairros reais de Natal e alunos fictícios inspirados nos perfis das entrevistas.
- **Mapa:** Leaflet com mapa do OpenStreetMap centralizado em Natal-RN. A localização do aluno vem do bairro cadastrado no perfil (padrão: IMD/UFRN, Lagoa Nova).
- **Stack (decidida):** Vite, React e **JavaScript** (sem TypeScript), Tailwind, shadcn/ui, **Zustand** com `persist` no localStorage, React Router, **React Flow** na trilha e **Leaflet** (`react-leaflet`) no mapa de vagas.
- **Telas:** desenhadas direto no código, a partir dos rascunhos em papel do grupo.
- **Publicação:** Vercel.
- **Sem backend:** sem autenticação real, sem integração com SIGAA ou portais de vagas; um botão restaura os dados de demonstração.
- **Visual:** identidade do IMD, conforme [DESIGN.md](DESIGN.md).

### De onde vieram as telas

Os rascunhos do grupo foram votados com adesivos. O protótipo junta as partes mais votadas:

| Rascunho | Entra no protótipo como |
| --- | --- |
| "Escolha de área" (Desenvolvimento Web, Dados, Segurança da Informação) | Tela de escolha de área (E4) |
| "Trilha de conhecimento" (blocos em sequência, com aulas) | Trilha com etapas de disciplinas do BTI (E5) |
| Mapa com pin, "Perfil da vaga" e "Mapa de vagas" | Mapa de vagas e detalhe da vaga (E6, E7) |
| "Primeiro trabalho": Home com Mapa de vagas, Swap e Missões | Tela inicial com atalhos e próximo passo (E8) |
| "Jobsta": cursos, em andamento, concluídos | Situação das disciplinas na trilha e no perfil (E5, E9) |
| "Prova de certificação", "Agendar entrevista", Swap de vagas, Missões | Fora do protótipo, guardadas como ideias (ver "Fora do escopo") |

### Dados do BTI usados

Já estão no projeto, em `docs/dados/` (formato em `docs/dados/README.md`), e são usados como estão:

- `componentes.json`: 366 componentes com nome, carga horária, pré-requisitos, co-requisitos e equivalências, em expressões `E`/`OU`. É o que define se uma disciplina da trilha está liberada ou bloqueada para o aluno.
- `matrizes.json`: as matrizes do BTI (2019.1). O protótipo usa a **formação geral** para mostrar o nível sugerido de cada disciplina obrigatória.
- `pes.json`: campos do saber do PES. Fica na pasta, mas o protótipo não precisa dele.

Regra importante: **uma disciplina vale como cursada quando o aluno foi aprovado nela ou em uma equivalente**, nos dois sentidos.

### Áreas e trilhas

Três áreas, como no rascunho. Cada trilha tem 5 etapas em ordem; cada etapa tem disciplinas do BTI e, opcionalmente, um recurso de fora da faculdade (documentação oficial, curso aberto, projeto de portfólio) só como sugestão em texto. As trilhas são fixas, escritas à mão em `src/data/areas.js`:

| Etapa | Desenvolvimento Web | Dados | Segurança da Informação |
| --- | --- | --- | --- |
| 1 | Fundamentos: IMD1004 Pensamento Computacional, IMD1012 Introdução às Técnicas de Programação, IMD0018 Práticas de Leitura em Inglês; Git | Fundamentos: IMD1004, IMD1012, IMD0018, IMD1001 Matemática Elementar; Python | Fundamentos: IMD1004, IMD1012, IMD0018; Linux básico |
| 2 | Programação: IMD0029 Estrutura de Dados Básicas I, IMD0030 Linguagem de Programação I, IMD0040 Linguagem de Programação II | Programação e matemática: IMD1002 Análise Combinatória, IMD0024 Cálculo I, IMD0030 Linguagem de Programação I, IMD0040 Linguagem de Programação II | Sistemas: IMD0121 Arquitetura de Computadores, IMD0036 Sistemas Operacionais |
| 3 | Front-end e projeto: IMD0404 Desenvolvimento de Sistemas Web I, IMD0423 Design de Software I; HTML, CSS e JavaScript | Estatística e bancos: IMD0033 Probabilidade, IMD1113 Probabilidade e Inferência, IMD0401 Banco de Dados, IMD1151 Ciência de Dados | Redes: IMD0043 Redes de Computadores, IMD0406 Protocolo e Serviços de Internet, IMD0701 Administração de SO para Redes |
| 4 | Back-end: IMD0401 Banco de Dados, IMD0403 Programação com Banco de Dados, IMD0409 Desenvolvimento de Sistemas Web II | Análise: IMD1152 Coleta e Raspagem de Dados, IMD1153 Análise Visual de Dados, IMD1154 Modelagem Estatística de Dados | Segurança: IMD0405 Fundamentos de Sistemas de Informação, IMD0416 Segurança da Informação, IMD0703 Segurança de Redes |
| 5 | Qualidade e produção: IMD0412 Introdução ao Teste de Software, IMD0425 Infraestrutura Web, IMD0419 Computação em Nuvem; projeto de portfólio | Aprendizado de máquina: IMD3002 Supervisionado, IMD3003 Não Supervisionado, IMD1112 Ética e Dados; projeto de portfólio | Desenvolvimento seguro: IMD0407 Design de Software II, IMD0424 Segurança no Desenvolvimento de Software, IMD0419 Computação em Nuvem |

A ordem das etapas já respeita os pré-requisitos do `componentes.json`: cada disciplina só depende de disciplinas da mesma etapa ou de etapas anteriores.

IMD0018 (Práticas de Leitura em Inglês) está em todas as trilhas porque inglês técnico é algo que a Brasscom (2025) aponta entre as mais difíceis de achar em júnior.

### Vagas

Cerca de 12 vagas **fictícias**, de empresas **fictícias**, escritas à mão em `src/data/vagas.js` e espalhadas por bairros de Natal (Lagoa Nova, Tirol, Petrópolis, Capim Macio, Ponta Negra, Candelária, Ribeira, Alecrim), com coordenadas aproximadas do bairro. Mistura de estágio e júnior, das três áreas. Cada vaga tem título, empresa, nível, modalidade, bolsa e de 3 a 5 requisitos. Cada requisito é um texto curto ("Conhecer SQL") com as disciplinas do BTI que o cumprem (IMD0401); assim a compatibilidade sai direto do histórico do aluno, sem outra camada de dados.

### Casos de uso do protótipo

| UC | Nome |
| --- | --- |
| UC 01 | Entrar com perfil de exemplo e trocar de perfil |
| UC 02 | Escolher ou trocar a área de atuação |
| UC 03 | Ver as disciplinas do BTI que preparam para a área |
| UC 04 | Seguir a trilha de conhecimento e ver o próximo passo |
| UC 05 | Ver as vagas de entrada próximas no mapa de Natal |
| UC 06 | Ver a compatibilidade com uma vaga e o que falta para ela |
| UC 07 | Informar o que já cursou |
| UC 08 | Salvar uma vaga e registrar candidatura (encenada) |

## Visão geral dos épicos

São 10 épicos, somando cerca de 16 dias-pessoa. Com 5 pessoas em 4 dias (20 dias-pessoa), sobra alguma folga: a ordem de corte abaixo diz o que sai primeiro se atrasar. Tamanhos: P = até 1 dia-pessoa, M = 1,5 a 2, G = 3.

| Épico | O que entrega | Casos de uso | Prioridade | Tamanho | Depende de |
| --- | --- | --- | --- | --- | --- |
| E1 Fundação do app | Projeto, layout, rotas, store Zustand com localStorage, tokens do DESIGN.md | — | Essencial | M | — |
| E2 Dados mockados | Carregar `docs/dados/` como está, escrever trilhas, vagas e alunos à mão e a lógica de `lib/` | Base de todos | Essencial | P | — |
| E3 Acesso e perfis | Entrada falsa com "Entrar como…" e troca de perfil | UC 01 | Essencial | P | E1, E2 |
| E4 Escolha de área | Tela das três áreas, com o que cada uma faz e as disciplinas do BTI de cada uma | UC 02, UC 03 | Essencial | P | E1, E2 |
| E5 Trilha de conhecimento | Trilha em etapas com React Flow, situação de cada disciplina e detalhe | UC 03, UC 04 | Essencial | G | E2, E4 |
| E6 Mapa de vagas | Mapa de Natal com Leaflet, pins das vagas, raio e filtros, lista ao lado | UC 05 | Essencial | G | E1, E2 |
| E7 Detalhe da vaga | Requisitos, compatibilidade, o que falta com ligação para a trilha, salvar e candidatar | UC 06, UC 08 | Essencial | M | E5, E6 |
| E8 Início | Resumo do aluno: área, progresso da trilha, próximo passo e vagas compatíveis perto | UC 04, UC 05 | Importante | P | E5, E7 |
| E9 Perfil | Disciplinas cursadas e bairro | UC 07 | Importante | P | E2, E3 |
| E10 Polimento e apresentação | Acessibilidade, estados vazios, roteiro de demonstração e publicação | — | Essencial | P | Todos |

**Ordem de corte se faltar tempo:** (1) candidatura encenada do E7, fica só "Salvar vaga"; (2) E8 reduzido a atalhos para as três telas; (3) edição no E9, os perfis de exemplo ficam fixos; (4) trilha do E5 como lista vertical de etapas, sem React Flow; (5) responsividade no celular.

As três telas obrigatórias (E4, E5 e E6) não entram na ordem de corte.

## Status da implementação

Atualizado em 11/12/2026. Todos os épicos implementados; falta só publicar na Vercel.

| Épico | Status | Commit | Como foi verificado |
| --- | --- | --- | --- |
| E1 Fundação do app | Concluído | `feat: E1 fundação do app` | build ok; Vitest 20/20; Playwright e1.spec.js 11/11 (rotas protegidas, persistência após reload, restaurar dados, troca de perfil, axe, gaveta no celular); capturas conferidas contra o DESIGN.md; revisão de código aplicada |
| E2 Dados mockados | Concluído | `feat: E2 dados mockados e lógica de lib` | Vitest 70/70 (expressões E/OU, equivalências nos dois sentidos, situações, próximo passo, compatibilidade, distância, coerência dos históricos); Playwright e2.spec.js 4/4 (Ana vai para a área, Bruno 55% web, Carla 91% dados com vagas de alta compatibilidade); revisão de código aplicada |
| E3 Acesso e perfis | Concluído | `feat: E3 acesso e perfis` | build ok; Vitest 70/70; Playwright 20/20 (e3.spec.js: entrar como cada aluno, entrada institucional encenada, troca de perfil pelo cabeçalho sem perder dados, sair, aluno sem área vai para a escolha de área, axe); capturas desktop e celular conferidas; revisão de código aplicada |
| E4 Escolha de área | Concluído | `feat: E4 escolha de área` | build ok; Vitest 70/70; Playwright 25/25 com E1–E4 (e4.spec.js: cartões com disciplinas, cursadas e vagas por área, primeira escolha, troca com aviso mudando trilha e Início, persistência, troca de perfil na página, celular sem rolagem horizontal, axe); revisão de código aplicada |
| E5 Trilha de conhecimento | Concluído | `feat: E5 trilha de conhecimento` | build ok; Vitest 93/93; Playwright e5.spec.js (Bruno na etapa web-3 com próximo passo IMD0423, IMD0412 bloqueada mostra o que falta, Carla com aprovação por equivalência, alternância grafo/lista, teclado, `?etapa=` e `?disciplina=`, Voltar fecha o painel, celular, axe); revisão de código aplicada |
| E6 Mapa de vagas | Concluído | `feat: E6 mapa de vagas` | build ok; Vitest 85/85 (filtros e ordenação); Playwright 35/35 com E1–E4 e E6 (e6.spec.js: pins e lista, filtros de raio, área, nível e modalidade, padrão pela área, pin ↔ cartão sincronizados, teclado e Esc no pin, contagem anunciada, detalhe pelo mapa e pela lista, alternância no celular, axe; tiles interceptados); revisão de código aplicada |
| E7 Detalhe da vaga | Concluído | `feat: E7 detalhe da vaga` | build ok; Vitest 100/100; Playwright 58/58 (e7.spec.js: da vaga parcial até a etapa da trilha que cobre o que falta, disciplina marcada no perfil muda a compatibilidade, salvar e remover, candidatura encenada com etapas e data persistida, troca de aluno na página, vaga inexistente, celular, axe); revisão de código aplicada |
| E8 Início | Concluído | `feat: E8 início` | build ok; Vitest 110/110; Playwright 65/65 (e8.spec.js: Inícios diferentes para Ana, Bruno e Carla; progresso, carga horária, etapa atual e próximo passo batem com a trilha; as 3 vagas batem com o topo da lista do mapa; vagas salvas e candidaturas; links para a trilha; celular sem vazamento e alvos de 44px; axe); revisão de código aplicada |
| E9 Perfil | Concluído | `feat: E9 perfil` | build ok; Vitest 85/85; Playwright 41/41 com E1–E4, E6 e E9; verificação cruzada em e9-cruzado.spec.js (feita no E7): disciplina aprovada e troca de bairro aparecem na trilha, no mapa e no detalhe da vaga (e9.spec.js: e9.spec.js: marcar e desmarcar disciplina muda progresso e compatibilidade no Início, aviso de pré-requisito, disciplina já aprovada protegida, mudar bairro muda distâncias, troca de perfil na página, foco ao remover, persistência, celular, axe); revisão de código aplicada |
| E10 Polimento e apresentação | Concluído (sem publicação na Vercel, que fica a cargo da equipe) | `feat: E10 polimento e roteiro de demonstração` | build ok; Vitest 110/110; Playwright 92/92 (e10-auditoria.spec.js: todas as telas no desktop e no celular, axe, Hind, selos com ícone e texto, alvos de 44px também em gaveta, diálogos e painéis, teclado, 404 e erro de rota); `npm run test:roteiro` 1/1 contra a build de produção, depois de restaurar os dados; [roteiro](Roteiro%20de%20demonstração.md) escrito; revisão de código aplicada |

Detalhes técnicos: [ARQUITETURA.md](ARQUITETURA.md) e [README](../README.md).

## Detalhamento dos épicos

Cada épico lista as telas, as funcionalidades e o critério de pronto usado na apresentação.

### E1 Fundação do app

Deixa a base pronta para que as outras tarefas andem em paralelo a partir da tarde do dia 1.

- **Telas:** layout com barra lateral (Início, Área, Trilha, Vagas, Perfil), cabeçalho com o perfil ativo e botão de trocar perfil; todas as páginas como placeholders.
- **Funcionalidades:** projeto Vite + React em JavaScript com Tailwind e shadcn/ui, React Router, rotas protegidas, tokens do DESIGN.md, componentes comuns (cartão de disciplina, selo de situação, selo de compatibilidade, chip de área, barra de progresso, estado vazio).
- **Dados:** store Zustand com `persist` no localStorage, ações de leitura e escrita por entidade e o botão "Restaurar dados de demonstração".
- **Pronto quando:** qualquer pessoa da equipe cria uma tela nova, lê e grava dados na store e vê a alteração sobreviver a um recarregamento da página.

### E2 Dados mockados

O mínimo de dados para as telas funcionarem. Não é o foco do protótipo: nada de extração, limpeza ou validação extra.

- **Catálogo:** copiar `docs/dados/componentes.json` e `matrizes.json` para `src/data/` e importar como estão; avaliar expressões `E`/`OU` de pré-requisitos considerando equivalências.
- **Trilhas:** as três áreas da tabela acima, escritas à mão em `src/data/areas.js`.
- **Vagas:** cerca de 12 vagas fictícias em `src/data/vagas.js`, com coordenadas do bairro e requisitos que apontam para disciplinas do BTI.
- **Alunos de exemplo:** três alunos fictícios (ver README), cada um com uma lista de disciplinas cursadas. Um sem área escolhida, um com trilha pela metade, um perto do fim.
- **Lógica:** situação de cada disciplina e etapa, progresso na trilha, compatibilidade com a vaga e distância até a vaga.
- **Pronto quando:** os três alunos aparecem com progresso e compatibilidades diferentes nas telas.

### E3 Acesso e perfis (UC 01)

Encena a entrada sem autenticação real.

- **Telas:** entrada com o botão "Entrar com conta institucional" e a lista "Entrar como…" com os três alunos.
- **Funcionalidades:** sessão salva no localStorage, troca de perfil a qualquer momento, aluno sem área vai direto para a escolha de área.
- **Pronto quando:** dá para entrar como qualquer aluno, sair e trocar de perfil sem perder os dados de cada um.

### E4 Escolha de área (UC 02, UC 03)

Primeira tela funcional obrigatória. Segue o rascunho "Escolha de área".

- **Telas:** três cartões (Desenvolvimento Web, Dados, Segurança da Informação), cada um com descrição curta, quantas disciplinas do BTI a trilha tem, quantas o aluno já cursou, quantas vagas abertas existem em Natal e o botão "Selecionar". Ao abrir um cartão, a lista das disciplinas da área por etapa.
- **Funcionalidades:** escolher a área; trocar de área com aviso de que a trilha e a compatibilidade mudam (o que já foi cursado continua valendo).
- **Pronto quando:** escolher ou trocar a área muda a trilha, o mapa de vagas e o Início.

### E5 Trilha de conhecimento (UC 03, UC 04)

Segunda tela funcional obrigatória. Segue o rascunho "Trilha de conhecimento".

- **Telas:** trilha da área escolhida com React Flow: etapas em sequência, da esquerda para a direita, cada uma com suas disciplinas (código, nome, carga horária, situação) e, se houver, o recurso extra sugerido. Painel lateral com o detalhe da disciplina: pré-requisitos, o que falta para cursá-la, nível sugerido na matriz e as vagas que pedem essa disciplina.
- **Funcionalidades:** situação de cada disciplina (concluída, em andamento, liberada, bloqueada, reprovada) e de cada etapa; destaque do **próximo passo** recomendado; equivalência conta como cursada; alternativa por teclado e botões para todo o grafo.
- **Pronto quando:** o aluno vê em que etapa está, qual é o próximo passo e, ao clicar em uma disciplina bloqueada, exatamente o que falta para cursá-la.

### E6 Mapa de vagas (UC 05)

Terceira tela funcional obrigatória. Segue os rascunhos "Mapa de vagas" e o mapa com pin.

- **Telas:** mapa de Natal (Leaflet + OpenStreetMap) com o pin do aluno e os pins das vagas; lista de vagas ao lado, ordenada por compatibilidade e distância; no celular, alternância entre mapa e lista.
- **Funcionalidades:** filtros por raio (2, 5, 10 km ou toda a região), área, nível (estágio ou júnior) e modalidade; por padrão, só vagas da área escolhida; pin com a compatibilidade (alta, parcial, baixa) em cor, ícone e texto; clicar no pin ou no cartão destaca o outro e abre o resumo; contagem de resultados anunciada para leitores de tela.
- **Pronto quando:** o aluno vê as vagas de entrada perto dele em Natal, filtra e chega ao detalhe de qualquer uma pelo mapa ou pela lista.

### E7 Detalhe da vaga (UC 06, UC 08)

Responde ao achado principal da pesquisa: saber o que falta para uma vaga real. Segue o rascunho "Perfil da vaga".

- **Telas:** detalhe com empresa, bairro, distância, nível, modalidade, bolsa, requisitos e compatibilidade ("Você atende 4 de 6 requisitos").
- **Funcionalidades:** cada requisito com situação (atendido, falta) e, quando falta, a disciplina ou etapa da trilha que o cobre, com ligação direta; salvar vaga; candidatura encenada (confirma e registra a data, sem envio real).
- **Pronto quando:** a partir de uma vaga, o aluno chega à etapa da trilha que cobre o que falta, e uma disciplina marcada como cursada no perfil muda a compatibilidade da vaga.

### E8 Início (UC 04, UC 05)

Tela de chegada, inspirada na Home do rascunho "Primeiro trabalho".

- **Telas:** área escolhida e progresso da trilha (etapas e carga horária); cartão "Próximo passo"; até 3 vagas mais compatíveis perto; vagas salvas; atalhos para Área, Trilha e Vagas.
- **Pronto quando:** os três alunos de exemplo mostram inícios diferentes e os números batem com a trilha e o mapa.

### E9 Perfil (UC 07)

Substitui, de forma simples, o envio de histórico.

- **Telas:** dados do aluno (nome, período, bairro), disciplinas cursadas com situação.
- **Funcionalidades:** marcar e desmarcar disciplinas como aprovadas ou em andamento; mudar o bairro, o que move o pin no mapa.
- **Pronto quando:** uma alteração no perfil aparece na trilha, no mapa e no detalhe da vaga.

### E10 Polimento e apresentação

Garante que a demonstração funcione do começo ao fim.

- **Funcionalidades:** publicação na Vercel (configurar no dia 1 e publicar a cada marco), acessibilidade básica (contraste, foco, rótulos, alternativa ao mapa), estados de carregamento e vazios, layout responsivo se der tempo.
- **Roteiro:** `docs/Roteiro de demonstração.md`, com 5 a 10 minutos, ensaiado, usando os alunos de exemplo: entrar como Ana e escolher a área; entrar como Bruno, ver a trilha e o mapa, abrir uma vaga parcial e seguir até a etapa que falta; entrar como Carla e mostrar vagas de alta compatibilidade.
- **Pronto quando:** o roteiro roda do começo ao fim na versão publicada, depois de restaurar os dados de demonstração.

## Sequência nos 4 dias

As tarefas de cada dia podem ser feitas em paralelo; o que importa é fechar o marco do fim do dia.

| Dia | O que precisa ser feito | Marco ao fim do dia |
| --- | --- | --- |
| 1 | E1 completo; E2 completo (dados mockados simples e lógica de `lib/`); projeto publicado na Vercel; começar E3, E4 e E6 | **Base pronta:** layout, rotas, store com localStorage e dados carregados |
| 2 | E3 e E4 completos; E5 com etapas e situações; E6 com mapa, pins e lista | **Três telas navegáveis:** área, trilha e mapa de vagas |
| 3 | E5 e E6 com detalhes e filtros; E7; E8 e E9 na versão possível (aplicar a ordem de corte) | **Escopo congelado:** nada novo entra depois daqui |
| 4 | Correções, polimento (E10), publicação final, escrita e ensaio do roteiro | **Pronto para apresentar** |

## Fora do escopo do protótipo

Ideias dos rascunhos e da pesquisa que ficam para depois:

- **Prova de certificação** ao fim de cada etapa e **Missões** (desafios práticos com checklist).
- **Swap de vagas** (aceitar ou descartar vagas arrastando para os lados).
- **Agendar entrevista** e formulário de candidatura real.
- Cursos próprios, caderno de anotações, agenda e mentoria (rascunho "Jobsta").
- Vagas reais: integração com LinkedIn, portais de vagas ou empresas; perfil de empresa ou recrutador.
- Retorno das empresas sobre candidaturas e qualquer ação sobre a triagem automática por IA.
- Autenticação real, leitura do histórico do SIGAA e geolocalização precisa do aluno.
- Outras cidades além de Natal.
- Competências e cursos de fora da faculdade contando para a compatibilidade com as vagas (no protótipo, só disciplinas do BTI contam).

## Decisões tomadas

- [x] **Nome:** Degrau. Cada etapa da trilha é um degrau até a primeira vaga.
- [x] **Público:** estudantes de TI em Natal que já se preparam e buscam estágio ou júnior (desafio revisado).
- [x] **Áreas:** Desenvolvimento Web, Dados e Segurança da Informação, como no rascunho.
- [x] **Dados:** não são o foco. Usamos o que já está em `docs/dados/` como está; trilhas, vagas e alunos são mockados à mão, de forma simples.
- [x] **Vagas e empresas:** fictícias, em bairros reais de Natal.
- [x] **Mapa:** Leaflet com OpenStreetMap, centralizado em Natal.
- [x] **Stack:** React com JavaScript, Zustand, React Flow e Leaflet (mais Vite, Tailwind e shadcn/ui).
- [x] **Design:** identidade do IMD, telas desenhadas direto no código a partir dos rascunhos.
- [x] **Publicação:** Vercel.

## Pontos em aberto

- Data da apresentação.
- Manter só estudantes ou incluir recém-formados como perfil de exemplo (dúvida levantada no fechamento da pesquisa).
