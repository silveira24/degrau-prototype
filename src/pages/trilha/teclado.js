// Navegação por setas entre as disciplinas da trilha (grafo e lista).
// ↑/↓: disciplina anterior/seguinte; ←/→: primeira disciplina da etapa anterior/seguinte.
const SELETOR = 'button[data-codigo], button[data-disciplina]'

export function moverFocoComSetas(evento) {
  const { key, target, currentTarget } = evento
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) return
  if (!target.matches?.(SELETOR)) return
  const botoes = [...currentTarget.querySelectorAll(SELETOR)]
  const i = botoes.indexOf(target)
  if (i < 0) return

  let destino = null
  if (key === 'ArrowDown') destino = botoes[i + 1]
  if (key === 'ArrowUp') destino = botoes[i - 1]
  if (key === 'ArrowRight' || key === 'ArrowLeft') {
    const etapa = (b) => b.closest('[data-etapa]')?.dataset.etapa ?? b.dataset.etapaId
    const etapas = [...new Set(botoes.map(etapa))]
    const j = etapas.indexOf(etapa(target)) + (key === 'ArrowRight' ? 1 : -1)
    if (j >= 0 && j < etapas.length) destino = botoes.find((b) => etapa(b) === etapas[j])
  }
  if (destino) {
    evento.preventDefault()
    destino.focus()
  }
}
