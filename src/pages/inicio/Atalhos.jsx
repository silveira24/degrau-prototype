// Início (E8): atalhos para as três telas principais.
import { Link } from 'react-router-dom'
import { ChevronRight, Compass, MapPin, Route as IconeRota } from 'lucide-react'

const ATALHOS = [
  { to: '/area', titulo: 'Área', descricao: 'Reveja ou troque sua área de atuação', Icone: Compass },
  { to: '/trilha', titulo: 'Trilha', descricao: 'Etapas, disciplinas e o que falta cursar', Icone: IconeRota },
  { to: '/vagas', titulo: 'Vagas', descricao: 'Estágio e júnior no mapa de Natal', Icone: MapPin },
]

export function Atalhos({ semArea = false }) {
  // sem área, a trilha redireciona para a escolha: o atalho não aparece
  const itens = semArea ? ATALHOS.filter((a) => a.to !== '/trilha') : ATALHOS
  return (
    <section aria-labelledby="atalhos-titulo" data-atalhos className="flex flex-col gap-4">
      <h2 id="atalhos-titulo" className="text-h2">
        Atalhos
      </h2>
      <ul className="flex flex-col gap-2">
        {itens.map(({ to, titulo, descricao, Icone }) => (
          <li key={to}>
            <Link
              to={to}
              data-atalho={to}
              className="foco flex min-h-11 items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-imd-blue-dark"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-imd-blue-50 text-imd-blue">
                <Icone aria-hidden="true" className="size-5" />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-h3">{titulo}</span>
                <span className="text-small text-muted-foreground">{descricao}</span>
              </span>
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-line" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
