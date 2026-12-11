// Alunos de exemplo (E1 cria; E4 área, E7 vagas salvas e candidaturas, E9 histórico e bairro completam).
// Toda escrita é imutável e vai para o localStorage pelo persist.

import { PERIODO_ATUAL } from '@/data/seed'

export const criarSliceAlunos = (set, get) => {
  /** Aplica `alterar(aluno)` ao aluno `alunoId` e grava o resultado. */
  const atualizar = (alunoId, alterar) => {
    const aluno = get().alunos[alunoId]
    if (!aluno) return
    set({ alunos: { ...get().alunos, [alunoId]: { ...aluno, ...alterar(aluno) } } })
  }

  return {
    alunos: {},

    // leitura
    aluno: (alunoId) => get().alunos[alunoId] ?? null,
    alunoAtual: () => get().alunos[get().sessao.alunoId] ?? null,
    listarAlunos: () => Object.values(get().alunos),

    // escrita genérica
    atualizarAluno: (alunoId, dados) => atualizar(alunoId, () => dados),

    // área (E4): null volta ao estado "sem área"; ids que não existem no catálogo são ignorados.
    // Trocar de área não mexe no histórico: o que já foi cursado continua valendo.
    definirArea: (alunoId, areaId) => {
      if (areaId != null && !get().catalogo?.areas?.[areaId]) return false
      atualizar(alunoId, () => ({ areaId: areaId ?? null }))
      return true
    },

    // bairro (E9)
    definirBairro: (alunoId, bairro) => atualizar(alunoId, () => ({ bairro })),

    // histórico (E9): uma entrada por código e período; situacao 'aprovado' | 'reprovado' | 'andamento'.
    // Marcar de novo no mesmo período substitui a entrada; outros períodos (ex.: reprovação anterior) ficam.
    // Já aprovada em outro período: não aceita nova aprovação nem "em andamento" (retorna false).
    definirDisciplina: (alunoId, codigo, situacao, periodo = PERIODO_ATUAL) => {
      const aluno = get().alunos[alunoId]
      if (!aluno) return false
      const aprovadaEmOutro = aluno.historico.some(
        (h) => h.codigo === codigo && h.periodo !== periodo && h.situacao === 'aprovado',
      )
      if (aprovadaEmOutro && situacao !== 'reprovado') return false
      atualizar(alunoId, (a) => {
        const resto = a.historico.filter((h) => !(h.codigo === codigo && h.periodo === periodo))
        return { historico: [...resto, { codigo, periodo, situacao }] }
      })
      return true
    },
    // Sem `periodo`, remove todas as entradas do código.
    removerDisciplina: (alunoId, codigo, periodo) =>
      atualizar(alunoId, (a) => ({
        historico: a.historico.filter((h) => !(h.codigo === codigo && (periodo == null || h.periodo === periodo))),
      })),

    // vagas salvas e candidaturas (E7)
    alternarVagaSalva: (alunoId, vagaId) =>
      atualizar(alunoId, (a) => ({
        vagasSalvas: a.vagasSalvas.includes(vagaId)
          ? a.vagasSalvas.filter((id) => id !== vagaId)
          : [...a.vagasSalvas, vagaId],
      })),
    registrarCandidatura: (alunoId, vagaId, data = new Date().toISOString()) =>
      atualizar(alunoId, (a) =>
        a.candidaturas.some((c) => c.vagaId === vagaId)
          ? {}
          : { candidaturas: [...a.candidaturas, { vagaId, data }] },
      ),
  }
}
