// Ícones dos pins do Leaflet (divIcon). O Leaflet não lê classes do Tailwind: as cores vêm do hex de lib/status.js
// e o resto do estilo de mapa.css.
import { createElement } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import L from 'leaflet'
import { MapPin } from 'lucide-react'
import { formatarDistancia, formatarNivel } from '@/lib/format'
import { AREAS, COMPATIBILIDADES, COR_COMPATIBILIDADE, infoArea, infoCompatibilidade } from '@/lib/status'

/** SVG de um ícone lucide como texto (sem trazer react-dom/server para o bundle). Chamado só ao carregar o módulo. */
function svg(Icone, tamanho) {
  const el = document.createElement('div')
  const root = createRoot(el)
  flushSync(() => root.render(createElement(Icone, { size: tamanho, strokeWidth: 2.25, 'aria-hidden': 'true', focusable: 'false' })))
  const html = el.innerHTML
  root.unmount()
  return html
}

// Gota de 32×40 com a ponta embaixo (a ponta marca o local).
const GOTA = 'M16 1C7.7 1 1 7.6 1 15.8 1 26.6 16 39 16 39s15-12.4 15-23.2C31 7.6 24.3 1 16 1Z'

function criarIconeVaga(areaId, nivel) {
  const area = infoArea(areaId)
  const compat = infoCompatibilidade(nivel)
  const cor = COR_COMPATIBILIDADE[compat.id]
  const html = `
    <span class="pin-vaga" data-compatibilidade="${compat.id}" style="--pin-cor:${cor};--pin-texto:${compat.hex.texto};--pin-fundo:${compat.hex.fundo}">
      <span class="pin-gota">
        <svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true" focusable="false"><path d="${GOTA}" fill="${cor}" stroke="#FFFFFF" stroke-width="2"/></svg>
        <span class="pin-icone">${svg(area?.Icone ?? MapPin, 16)}</span>
      </span>
      <span class="pin-rotulo">${svg(compat.Icone, 12)}${compat.rotulo}</span>
    </span>`
  return L.divIcon({
    html,
    className: 'pin-marcador',
    iconSize: [32, 40],
    iconAnchor: [16, 40],
    popupAnchor: [0, -38],
  })
}

// Os 9 ícones (área × compatibilidade) são criados uma vez, fora da renderização.
const ICONES_VAGA = new Map()
for (const areaId of [...Object.keys(AREAS), null]) {
  for (const nivel of Object.keys(COMPATIBILIDADES)) ICONES_VAGA.set(`${areaId}:${nivel}`, criarIconeVaga(areaId, nivel))
}

/** Pin de vaga: gota na cor da compatibilidade com o ícone da área em branco e o rótulo da compatibilidade embaixo. */
export function iconeVaga(areaId, nivel) {
  return ICONES_VAGA.get(`${AREAS[areaId] ? areaId : null}:${COMPATIBILIDADES[nivel] ? nivel : 'baixa'}`)
}

/** Pin do aluno: círculo azul com borda branca e anel pulsando (parado com prefers-reduced-motion). */
export const iconeAluno = L.divIcon({
  html: '<span class="pin-aluno"><span class="pin-aluno-anel"></span><span class="pin-aluno-ponto"></span><span class="pin-aluno-rotulo">Você</span></span>',
  className: 'pin-marcador',
  iconSize: [16, 16],
  iconAnchor: [8, 8],
})

/** Texto do pin para leitores de tela: "Estágio em Desenvolvimento Web, Empresa X, compatibilidade alta, 2,4 km". */
export function rotuloPin({ vaga, compat, distanciaKm }) {
  const area = infoArea(vaga.areaId)
  const titulo = vaga.titulo ?? `${formatarNivel(vaga.nivel)} em ${area?.nome ?? ''}`
  const total = compat.atendidos.length + compat.faltando.length
  return [
    titulo,
    vaga.empresa,
    `compatibilidade ${infoCompatibilidade(compat.nivel).rotulo.toLowerCase()} (${compat.atendidos.length} de ${total} requisitos)`,
    formatarDistancia(distanciaKm),
  ].join(', ')
}
