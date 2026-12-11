# Roteiro de demonstração do Degrau

Duração: **cerca de 8 minutos** (cabe entre 5 e 10). Três alunos fictícios contam a história: **Ana** está começando e ainda não escolheu a área, **Bruno** está no meio do caminho e **Carla** está quase pronta para o mercado.

Este roteiro é executado de ponta a ponta, clique por clique, pelo teste `e2e/roteiro.spec.js`. Para conferir antes de apresentar:

```bash
npm run test:roteiro   # gera a build de produção, serve com vite preview e roda o roteiro
```

## Antes de começar

- Abra a build de produção num navegador em tela cheia, a 1440×900 ou maior (`npm run build` e `npm run preview`, em `http://localhost:4173`). A publicação na Vercel fica a cargo da equipe; depois dela, use a URL publicada.
- Use uma janela anônima ou limpe os dados do site, para não sobrar nada de um ensaio anterior.
- Com internet, o mapa mostra os tiles do OpenStreetMap e a fonte é a Hind. Sem internet tudo funciona, só o fundo do mapa fica vazio.
- Quem apresenta fala; quem pilota clica. As falas abaixo são sugestões, não precisam ser lidas.

## 0. Preparação (antes de o público olhar, 15 s)

1. Na tela **Entrar no Degrau**, clique em **Restaurar dados de demonstração** (embaixo, à esquerda) e confirme em **Restaurar dados**.
2. Confira a mensagem "Dados restaurados".

## 1. Abertura: o problema (1 min)

> "Nas nossas entrevistas, quatro de cinco estudantes de TI já estudavam por conta própria, mas cada um por um caminho diferente. E mesmo estudando, se sentiam despreparados: ninguém mostrava o que é estar pronto para uma vaga. Fora da nossa pesquisa, a Escuta Jovem, da Brasscom com o Instituto PROA (2025), mostra que 54% dos jovens consideram conseguir entrevistas a etapa mais difícil. O Degrau é uma escada até a primeira vaga: escolher a área, seguir uma trilha com as disciplinas do BTI e ver, num mapa de Natal, as vagas de entrada e o que falta para cada uma."

1. Clique em **Entrar com conta institucional**.
2. Mostre os passos encenados ("Conectando à conta institucional da UFRN", "Procurando seu vínculo com o BTI").

> "Aqui seria o login da UFRN, puxando o histórico do SIGAA. No protótipo isso é encenado e entramos com alunos de exemplo."

## 2. Ana escolhe a área (1 min 30 s)

> "A Ana está no segundo período e ainda não sabe para onde ir."

1. Em **Entrar como…**, clique em **Ana Beatriz Souza Lima**. Ela cai direto na **Escolha de área**, porque ainda não escolheu.
2. Mostre os três cartões: Desenvolvimento Web, Dados e Segurança da Informação, com quantas disciplinas do BTI cada trilha tem, quantas ela já cursou e quantas vagas existem em Natal.
3. No cartão **Desenvolvimento Web**, clique em **Ver disciplinas**: aparecem as disciplinas da área por etapa, com a situação de cada uma.

> "As áreas não são abstratas: cada uma é um conjunto de disciplinas reais do BTI, e a Ana já vê o que já cursou."

4. Clique em **Selecionar** no cartão Desenvolvimento Web. O app abre a **Trilha de conhecimento** da Ana, com o próximo passo destacado.

## 3. Bruno: Início, trilha e próximo passo (1 min 30 s)

> "O Bruno está no sexto período, já escolheu Desenvolvimento Web e está no meio da trilha."

1. Clique em **Trocar perfil** (canto superior direito) e escolha **Bruno Henrique Carvalho**.
2. Na barra lateral, clique em **Início**. Mostre: **55%** da trilha, etapa 3 de 5, e o **próximo passo**, IMD0423 Design de Software I. Mostre também as três vagas mais compatíveis perto de Lagoa Nova.

> "Busca longa desgasta. O Início mostra que o esforço está andando e qual é o próximo degrau."

3. Clique em **Ver etapa 3 na trilha**. A trilha abre na etapa 3 (Front-end e projeto), destacada.
4. Clique na disciplina **IMD0423 Design de Software I** (tracejada, "Recomendada"). O painel lateral mostra os pré-requisitos e as vagas que pedem essa disciplina.
5. Feche o painel com **Esc**.

> "Tudo isso funciona pelo teclado e também em lista, para quem não usa o grafo."

## 4. Bruno: mapa de vagas e uma vaga parcial (1 min 30 s)

1. Na barra lateral, clique em **Vagas**. O mapa de Natal mostra o pin do Bruno em Lagoa Nova e as **6 vagas** de Desenvolvimento Web, cada pin com a compatibilidade em cor, ícone e texto (Alta, Parcial, Baixa). A lista ao lado tem as mesmas vagas.

> "As vagas são fictícias, mas em bairros reais de Natal. O mapa nunca é o único caminho: toda vaga também está na lista."

2. Clique no pin laranja da **Pessoa Desenvolvedora Júnior Full Stack** (Farol Code, Petrópolis). O resumo mostra o selo **Parcial · 3 de 5**.
3. Clique em **Ver detalhes**. A vaga mostra **60%** e "Você atende 3 de 5 requisitos", cada requisito com o que já foi cumprido e por qual disciplina.

> "Ninguém mostrava aos alunos o que é 'estar pronto'. Aqui cada requisito é um item verificável."

## 5. Bruno: do que falta até a trilha (1 min)

1. No requisito **Testes automatizados** (marcado como "falta"), clique em **Ver na trilha: etapa 5 · Qualidade e produção**.
2. A trilha abre na etapa 5 com o painel de **IMD0412 Introdução ao Teste de Software**: a disciplina está bloqueada, e o quadro **O que falta para cursar** diz exatamente o que fazer antes (IMD0423 ou IMD0503).

> "Segundo a Brasscom (Prospecção de Vagas de Entrada, 2025), a falta de conhecimento técnico é a principal dificuldade das empresas para contratar júnior, citada por 24% delas. O Degrau liga a lacuna da vaga à etapa da trilha que a cobre, e a etapa ao que o aluno precisa cursar antes."

3. Feche o painel com **Esc**.

## 6. Carla: vagas de alta compatibilidade (1 min)

> "A Carla está perto do fim do curso, na área de Dados."

1. Clique em **Trocar perfil** e escolha **Carla Menezes Duarte**.
2. Na barra lateral, clique em **Início**: **91%** da trilha, 4 de 5 etapas.
3. Clique em **Vagas**. A lista já começa pelas vagas de **Alta** compatibilidade: são três vagas de Dados com selo Alta.
4. Clique no primeiro cartão da lista e depois em **Ver detalhes**: a compatibilidade é **Alta**.

> "Para a Carla, a pergunta não é mais 'o que estudar', e sim 'onde me candidatar'. Ela chega às entrevistas escolhendo as vagas em que tem chance."

## 7. Fechamento: ligação com a pesquisa (30 s)

> "Voltando aos achados: os estudantes estudam sozinhos sem direção; o Degrau dá a escolha de área e a trilha com as disciplinas do BTI. Não sabem quando estão prontos; cada vaga mostra os requisitos que já atendem e o que falta. As empresas apontam falta de conhecimento técnico, segundo a Brasscom; o que falta leva direto à etapa da trilha. E conseguir entrevista é a parte mais difícil, para os entrevistados e para a Escuta Jovem; o mapa mostra as vagas de entrada perto, das mais compatíveis para as menos. O que fica fora do protótipo, como o retorno das empresas e a triagem por IA, segue como restrição do desafio."

## Se algo der errado

- **Dados estranhos de um ensaio anterior:** **Restaurar dados de demonstração** na barra lateral (ou na tela de entrada) e recomece do passo 0.
- **Mapa sem fundo:** sem internet os tiles não carregam; os pins, a lista e o detalhe continuam funcionando.
- **Entrou no aluno errado:** **Trocar perfil**, no cabeçalho, troca sem perder os dados de ninguém.
