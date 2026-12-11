import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { criarEstadoInicial } from '@/data/seed'
import { criarSliceSessao, sessaoInicial } from './slices/sessao'
import { criarSliceCatalogo } from './slices/catalogo'
import { criarSliceAlunos } from './slices/alunos'

/** Incremente ao mudar o formato dos dados ou do seed: o persist descarta o que estiver salvo. */
export const VERSAO_DADOS = 2
export const CHAVE_STORAGE = 'degrau-store'

/** Parte salva no localStorage: sessão e alunos. O catálogo vem sempre do seed. */
const estadoPersistivel = () => ({ sessao: sessaoInicial(), alunos: criarEstadoInicial().alunos })

export const useStore = create(
  persist(
    (set, get, api) => {
      const inicial = criarEstadoInicial()
      return {
        ...criarSliceCatalogo(set, get, api),
        ...criarSliceAlunos(set, get, api),
        ...criarSliceSessao(set, get, api),
        catalogo: inicial.catalogo,
        alunos: inicial.alunos,

        /** Restaura os dados de demonstração. Mantém a sessão se o aluno ativo ainda existir. */
        resetDemo: () => {
          const novo = criarEstadoInicial()
          const { alunoId } = get().sessao
          set({
            catalogo: novo.catalogo,
            alunos: novo.alunos,
            sessao: { ...sessaoInicial(), alunoId: novo.alunos[alunoId] ? alunoId : null },
          })
        },
      }
    },
    {
      name: CHAVE_STORAGE,
      version: VERSAO_DADOS,
      storage: createJSONStorage(() => localStorage),
      partialize: (estado) => ({ sessao: estado.sessao, alunos: estado.alunos }),
      // versão antiga ou desconhecida: volta aos dados de demonstração
      migrate: () => estadoPersistivel(),
      merge: (salvo, atual) => {
        if (!salvo || typeof salvo !== 'object') return atual
        const alunos = salvo.alunos && typeof salvo.alunos === 'object' ? salvo.alunos : atual.alunos
        const alunoId = salvo.sessao?.alunoId
        return {
          ...atual,
          alunos,
          sessao: { ...atual.sessao, ...salvo.sessao, alunoId: alunos[alunoId] ? alunoId : null },
        }
      },
    },
  ),
)

/** Aluno da sessão ativa (ou null). */
export const useAlunoAtual = () => useStore((s) => s.alunos[s.sessao.alunoId] ?? null)

// Acesso para os testes Playwright e para depuração no console.
if (typeof window !== 'undefined') {
  window.degrauStore = useStore
}
