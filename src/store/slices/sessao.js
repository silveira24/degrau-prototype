// Sessão encenada (E1 cria; E3 completa). Só guarda qual aluno está ativo.
// Trocar de perfil = entrar(outroId); sair() limpa só a sessão: os dados de cada aluno ficam em `alunos`.

export const sessaoInicial = () => ({ alunoId: null })

export const criarSliceSessao = (set, get) => ({
  sessao: sessaoInicial(),

  /** Entra como um dos alunos de exemplo. Ignora ids que não existem. */
  entrar: (alunoId) => {
    if (!get().alunos[alunoId]) return false
    set({ sessao: { ...get().sessao, alunoId } })
    return true
  },

  sair: () => set({ sessao: sessaoInicial() }),
})
