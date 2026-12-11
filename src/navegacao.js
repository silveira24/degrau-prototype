import { Compass, House, MapPin, Route as IconeRota, User } from 'lucide-react'

/** Itens da barra lateral, na ordem. Nenhum épico precisa editar a Sidebar. (routes.jsx reexporta.) */
export const itensNavegacao = [
  { to: '/', rotulo: 'Início', titulo: 'Início', Icone: House, end: true },
  { to: '/area', rotulo: 'Área', titulo: 'Escolha de área', Icone: Compass },
  { to: '/trilha', rotulo: 'Trilha', titulo: 'Trilha de conhecimento', Icone: IconeRota },
  { to: '/vagas', rotulo: 'Vagas', titulo: 'Mapa de vagas', Icone: MapPin },
  { to: '/perfil', rotulo: 'Perfil', titulo: 'Perfil', Icone: User },
]
