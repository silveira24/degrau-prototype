// E7 Detalhe da vaga (UC 06, UC 08): a partir de uma vaga, o aluno chega à etapa da trilha que cobre o que falta,
// e uma disciplina marcada como cursada no perfil muda a compatibilidade da vaga.
// Seed (src/data/alunos.js e vagas.js): Bruno (web, Lagoa Nova) atende 3 de 5 requisitos da v03 (júnior);
// faltam IMD0409 (em andamento, etapa web-4) e IMD0412 (etapa web-5). Se o seed mudar, ajuste aqui.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, esperarStore, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const axe = async (page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target).join(', ')})`)).toEqual([])
}

const compat = (page) => page.getByTestId('compatibilidade')
const requisito = (page, descricao) => page.locator(`[data-requisito="${descricao}"]`)
const alunoSalvo = (page, id) => page.evaluate((i) => JSON.parse(localStorage.getItem('degrau-store')).state.alunos[i], id)

test('Bruno segue o que falta até a trilha; marcar a disciplina no perfil muda a compatibilidade', async ({ page }) => {
  await entrarComo(page, 'bruno', '/vagas/v03')
  await expect(page.getByTestId('titulo-pagina')).toHaveText('Detalhe da vaga')
  await expect(page.getByRole('heading', { level: 1, name: 'Pessoa Desenvolvedora Júnior Full Stack' })).toBeVisible()
  const cabecalho = page.locator('section[aria-labelledby="vaga-titulo"]')
  await expect(cabecalho).toContainText('Farol Code')
  await expect(cabecalho).toContainText('Petrópolis')
  await expect(page.getByTestId('distancia')).toHaveText(/Petrópolis · \d+,\d km de você/)
  await expect(cabecalho).toContainText('Júnior · Híbrido')
  await expect(cabecalho).toContainText('R$ 3.200')
  await expect(cabecalho.locator('[data-area="web"]')).toBeVisible()

  // compatibilidade: número em texto e selo com ícone + texto
  await expect(compat(page)).toHaveAttribute('data-nivel', 'parcial')
  await expect(compat(page)).toContainText('60%')
  await expect(page.getByTestId('atende')).toHaveText('Você atende 3 de 5 requisitos')
  await expect(compat(page).locator('[data-compatibilidade="parcial"] svg')).toHaveCount(1)
  await expect(compat(page).locator('[data-compatibilidade="parcial"]')).toContainText('Parcial · 3 de 5')

  // situação de cada requisito
  await expect(page.locator('[data-situacao="atendido"]')).toHaveCount(3)
  await expect(page.locator('[data-situacao="falta"]')).toHaveCount(2)
  await expect(requisito(page, 'Conhecer SQL')).toContainText('Cumprido com IMD0401 Banco de Dados')
  const back = requisito(page, 'Back-end e APIs web')
  await expect(back).toContainText('Coberto por IMD0409')
  await expect(back).toContainText('Você está cursando IMD0409 em 2026.2')
  await expect(back.getByRole('link', { name: 'Ver na trilha: etapa 4 · Back-end' })).toHaveAttribute(
    'href',
    '/trilha?etapa=web-4&disciplina=IMD0409',
  )
  const testes = requisito(page, 'Testes automatizados')
  await expect(testes).toHaveAttribute('data-situacao', 'falta')
  await expect(testes).toContainText('Introdução ao Teste de Software')

  await capturar(page, 'e7-detalhe-desktop', { viewport: DESKTOP })
  await axe(page)
  await capturar(page, 'e7-detalhe-celular', { viewport: CELULAR })
  await axe(page)
  await page.setViewportSize(DESKTOP)

  // segue o link do que falta até a trilha: etapa destacada e painel da disciplina aberto
  await testes.getByRole('link', { name: /Ver na trilha: etapa 5/ }).click()
  await expect(page).toHaveURL(/\/trilha\?etapa=web-5&disciplina=IMD0412$/)
  await expect(page.locator('[data-vista-grafo] [data-etapa="web-5"]')).toHaveAttribute('data-destacada', 'true')
  await expect(page.getByRole('dialog').getByRole('heading', { name: 'Introdução ao Teste de Software' })).toBeVisible()
  await page.keyboard.press('Escape')

  // marca IMD0412 como aprovada no perfil (UI do E9)
  await page.getByRole('link', { name: 'Perfil' }).first().click()
  await expect(page).toHaveURL(/\/perfil$/)
  await page.getByLabel('Marcar disciplina', { exact: true }).fill('IMD0412')
  const resultado = page.locator('[data-resultado="IMD0412"]')
  await resultado.getByRole('button', { name: /como aprovada/ }).click()
  await expect(page.getByTestId('aviso-perfil')).toContainText('IMD0412 marcada como aprovada')

  // volta à vaga: 4 de 5, compatibilidade alta, o requisito virou atendido
  await page.goto('/vagas/v03')
  await esperarStore(page)
  await expect(compat(page)).toHaveAttribute('data-nivel', 'alta')
  await expect(compat(page)).toContainText('80%')
  await expect(page.getByTestId('atende')).toHaveText('Você atende 4 de 5 requisitos')
  await expect(testes).toHaveAttribute('data-situacao', 'atendido')
  await expect(testes).toContainText('Cumprido com IMD0412')
})

test('salvar e remover a vaga salva, com persistência', async ({ page }) => {
  await entrarComo(page, 'bruno', '/vagas/v02')
  const salvar = page.getByTestId('salvar-vaga')
  await expect(salvar).toHaveText('Salvar vaga')
  await expect(salvar).toHaveAttribute('aria-pressed', 'false')
  await salvar.click()
  await expect(salvar).toHaveText('Vaga salva')
  await expect(salvar).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('status').filter({ hasText: 'Vaga salva' })).toHaveCount(1)
  expect((await alunoSalvo(page, 'bruno')).vagasSalvas).toContain('v02')

  await page.reload()
  await esperarStore(page)
  await expect(salvar).toHaveAttribute('aria-pressed', 'true')

  // a vaga salva aparece marcada na lista do mapa
  await page.getByRole('link', { name: 'Voltar para o mapa' }).click()
  await expect(page).toHaveURL(/\/vagas$/)
  await expect(page.getByRole('list', { name: 'Lista de vagas' }).locator('[data-vaga="v02"]').getByRole('img', { name: 'Vaga salva' })).toBeVisible()

  // remover
  await page.goto('/vagas/v02')
  await salvar.click()
  await expect(salvar).toHaveText('Salvar vaga')
  await expect(page.getByRole('status').filter({ hasText: 'Vaga removida das salvas' })).toHaveCount(1)
  expect((await alunoSalvo(page, 'bruno')).vagasSalvas).not.toContain('v02')
})

test('candidatura encenada: confirma, registra a data, persiste após reload e não envia nada', async ({ page }) => {
  const requisicoes = []
  page.on('request', (r) => {
    if (['POST', 'PUT', 'PATCH'].includes(r.method())) requisicoes.push(r.url())
  })
  // relógio fixo: a data mostrada não depende do dia em que o teste roda
  await page.clock.setFixedTime(new Date('2026-03-15T12:00:00-03:00'))
  await entrarComo(page, 'bruno', '/vagas/v01')
  const botao = page.getByRole('button', { name: 'Registrar candidatura' })

  // cancelar não registra
  await botao.click()
  const dialogo = page.getByRole('dialog', { name: 'Registrar candidatura?' })
  await expect(dialogo).toContainText('demonstração')
  await expect(dialogo).toContainText('Nada é enviado')
  await capturar(page, 'e7-candidatura-dialogo', { viewport: DESKTOP, fullPage: false })
  await axe(page)
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialogo).toBeHidden()
  await expect(botao).toBeFocused()
  expect((await alunoSalvo(page, 'bruno')).candidaturas).toEqual([])

  await botao.click()
  await dialogo.getByRole('button', { name: 'Confirmar candidatura' }).click()
  // etapas encenadas: uma em curso, as outras pendentes; nada gravado ainda
  const etapas = dialogo.getByRole('list', { name: 'Etapas da candidatura' })
  await expect(etapas.locator('li')).toHaveCount(3)
  await expect(etapas.locator('[data-passo="perfil"]')).toHaveAttribute('data-estado', 'andamento')
  await expect(etapas.locator('[data-passo="registrar"]')).toHaveAttribute('data-estado', 'pendente')
  await expect(dialogo.getByRole('status')).toContainText('Conferindo seu perfil')
  expect((await alunoSalvo(page, 'bruno')).candidaturas).toEqual([])
  await capturar(page, 'e7-candidatura-etapas', { viewport: DESKTOP, fullPage: false })
  await expect(etapas.locator('[data-passo="registrar"]')).toHaveAttribute('data-estado', 'andamento')
  await expect(dialogo).toBeHidden()
  const hoje = '15/03/2026'
  const confirmacao = page.getByTestId('candidatura-registrada')
  await expect(confirmacao).toContainText(`Candidatura registrada em ${hoje}`)
  await expect(confirmacao).toBeFocused()
  await expect(botao).toHaveCount(0)
  const salvas = (await alunoSalvo(page, 'bruno')).candidaturas
  expect(salvas).toHaveLength(1)
  expect(salvas[0].vagaId).toBe('v01')
  expect(salvas[0].data).toBe(new Date('2026-03-15T12:00:00-03:00').toISOString())

  await page.reload()
  await esperarStore(page)
  await expect(confirmacao).toContainText(`Candidatura registrada em ${hoje}`)
  await capturar(page, 'e7-candidatura-registrada', { viewport: DESKTOP })
  await capturar(page, 'e7-candidatura-celular', { viewport: CELULAR })
  await page.setViewportSize(DESKTOP)
  expect(requisicoes, 'nenhum envio de dados').toEqual([])
})

test('fechar o diálogo durante as etapas cancela a candidatura', async ({ page }) => {
  await entrarComo(page, 'bruno', '/vagas/v02')
  await page.getByRole('button', { name: 'Registrar candidatura' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Registrar candidatura?' })
  await dialogo.getByRole('button', { name: 'Confirmar candidatura' }).click()
  await expect(dialogo.locator('[data-passo="perfil"]')).toHaveAttribute('data-estado', 'andamento')
  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
  await page.waitForTimeout(3000)
  expect((await alunoSalvo(page, 'bruno')).candidaturas).toEqual([])
  await expect(page.getByRole('button', { name: 'Registrar candidatura' })).toBeVisible()
})

test('trocar de aluno pelo cabeçalho atualiza compatibilidade, vaga salva e candidatura', async ({ page }) => {
  // seed: na v07 (Dados), Bruno atende 2 de 5 e não salvou; Carla atende 5 de 5 e salvou
  await entrarComo(page, 'bruno', '/vagas/v07')
  await expect(page.getByTestId('atende')).toHaveText('Você atende 2 de 5 requisitos')
  await expect(page.getByTestId('salvar-vaga')).toHaveAttribute('aria-pressed', 'false')
  await page.getByTestId('salvar-vaga').click()
  await expect(page.getByRole('status').filter({ hasText: 'Vaga salva' })).toHaveCount(1)
  await page.getByTestId('salvar-vaga').click()
  await page.getByRole('button', { name: 'Registrar candidatura' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Confirmar candidatura' }).click()
  await expect(page.getByTestId('candidatura-registrada')).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Candidatura registrada' })).toHaveCount(1)

  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await page.getByRole('dialog', { name: 'Trocar perfil' }).locator('[data-aluno="carla"]').click()
  await expect(page).toHaveURL(/\/vagas\/v07$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Carla')
  await expect(page.getByTestId('atende')).toHaveText('Você atende 5 de 5 requisitos')
  await expect(page.getByTestId('compatibilidade')).toHaveAttribute('data-nivel', 'alta')
  await expect(page.getByTestId('salvar-vaga')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('candidatura-registrada')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Registrar candidatura' })).toBeVisible()
  await expect(page.getByTestId('distancia').locator('..')).toContainText('a partir de Ponta Negra')
  // o aviso do aluno anterior não continua no anúncio
  await expect(page.getByRole('status').filter({ hasText: /Vaga|Candidatura/ })).toHaveCount(0)
})

test('requisito de outra área e aluno sem área apontam para a escolha de área', async ({ page }) => {
  // Bruno (web) numa vaga de Dados
  await entrarComo(page, 'bruno', '/vagas/v07')
  const fora = page.locator('[data-situacao="falta"]').first()
  await expect(fora).toContainText('da trilha de Dados')
  await expect(fora).toContainText('Fica fora da sua trilha de Desenvolvimento Web')
  await expect(fora.getByRole('link', { name: 'Comparar áreas' })).toHaveAttribute('href', '/area')

  // Ana, sem área
  await page.evaluate(() => window.degrauStore.getState().entrar('ana'))
  await page.goto('/vagas/v03')
  await esperarStore(page)
  await expect(page.getByRole('link', { name: 'Escolha uma área para ver isso na sua trilha' }).first()).toHaveAttribute('href', '/area')
  await expect(page.locator('[data-link-trilha]')).toHaveCount(0)
  await capturar(page, 'e7-sem-area', { viewport: DESKTOP })
  await axe(page)
})

test('vaga inexistente mostra estado vazio com volta para o mapa', async ({ page }) => {
  await entrarComo(page, 'bruno', '/vagas/nao-existe')
  await expect(page.getByText('Vaga não encontrada')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Ver vagas no mapa' })).toHaveAttribute('href', '/vagas')
  await capturar(page, 'e7-inexistente', { viewport: DESKTOP })
  await axe(page)
  await page.getByRole('link', { name: 'Voltar para o mapa' }).click()
  await expect(page).toHaveURL(/\/vagas$/)
})

test('celular: sem rolagem horizontal e ações com alvo de pelo menos 40px', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'bruno', '/vagas/v04')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  const caixa = await page.getByTestId('salvar-vaga').boundingBox()
  expect(caixa.height).toBeGreaterThanOrEqual(40)
  await page.setViewportSize(DESKTOP)
})
