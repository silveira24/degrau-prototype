// Bairros de Natal-RN com coordenadas aproximadas (centro do bairro).
// A chave é usada em aluno.bairro e vaga.bairro.

export const bairros = {
  'lagoa-nova': { nome: 'Lagoa Nova', lat: -5.8268, lng: -35.2135 },
  tirol: { nome: 'Tirol', lat: -5.7958, lng: -35.2035 },
  petropolis: { nome: 'Petrópolis', lat: -5.7865, lng: -35.1985 },
  'capim-macio': { nome: 'Capim Macio', lat: -5.8575, lng: -35.2000 },
  'ponta-negra': { nome: 'Ponta Negra', lat: -5.8780, lng: -35.1790 },
  candelaria: { nome: 'Candelária', lat: -5.8395, lng: -35.2235 },
  ribeira: { nome: 'Ribeira', lat: -5.7765, lng: -35.2045 },
  alecrim: { nome: 'Alecrim', lat: -5.8005, lng: -35.2215 },
}

// Centro do mapa (Natal) e zoom inicial do Leaflet.
export const CENTRO_MAPA = { lat: -5.8150, lng: -35.2050, zoom: 12 }

// Posição padrão do aluno: IMD/UFRN, em Lagoa Nova.
export const POSICAO_PADRAO = { nome: 'IMD/UFRN (Lagoa Nova)', lat: -5.8323, lng: -35.2054 }

export function posicaoDoBairro(chave) {
  return bairros[chave] || POSICAO_PADRAO
}
