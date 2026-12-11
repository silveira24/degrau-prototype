// Distâncias no mapa de Natal.
const RAIO_TERRA_KM = 6371

const rad = (graus) => (graus * Math.PI) / 180

// Distância em linha reta (haversine), em km. a e b = { lat, lng }.
export function distanciaKm(a, b) {
  const dLat = rad(b.lat - a.lat)
  const dLng = rad(b.lng - a.lng)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * RAIO_TERRA_KM * Math.asin(Math.min(1, Math.sqrt(h)))
}

// Vagas dentro do raio (null = toda a região), da mais próxima para a mais distante.
export function vagasProximas(vagas, origem, raioKm = null) {
  return vagas
    .map((vaga) => ({ vaga, distanciaKm: distanciaKm(origem, vaga) }))
    .filter((item) => raioKm == null || item.distanciaKm <= raioKm)
    .sort((a, b) => a.distanciaKm - b.distanciaKm)
}
