// Catálogo (só leitura): componentes, matrizes, áreas e vagas. Vem sempre de src/data/seed.js
// (store/index.js) e não é salvo no localStorage, para que mudanças nos dados apareçam sem limpar o navegador.

export const criarSliceCatalogo = (set, get) => ({
  catalogo: { componentes: {}, matrizes: {}, areas: {}, vagas: [] }, // preenchido pela store a partir do seed

  componente: (codigo) => get().catalogo.componentes[codigo] ?? null,
  area: (areaId) => (areaId ? get().catalogo.areas[areaId] ?? null : null),
  listarAreas: () => Object.values(get().catalogo.areas),
  vaga: (vagaId) => get().catalogo.vagas.find((v) => v.id === vagaId) ?? null,
  listarVagas: (filtro = {}) =>
    get().catalogo.vagas.filter((v) =>
      Object.entries(filtro).every(([chave, valor]) => valor == null || v[chave] === valor),
    ),
})
