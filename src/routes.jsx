import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '@/store'
import { AppLayout } from '@/components/layout/AppLayout'
import Login from '@/pages/login/Login'
import Inicio from '@/pages/inicio/Inicio'
import Area from '@/pages/area/Area'
import Trilha from '@/pages/trilha/Trilha'
import Vagas from '@/pages/vagas/Vagas'
import VagaDetalhe from '@/pages/vagas/VagaDetalhe'
import Perfil from '@/pages/perfil/Perfil'

export { itensNavegacao } from '@/navegacao'

/** Sem sessão → /login (guardando a rota pedida em state.de). */
export function RequerSessao() {
  const alunoId = useStore((s) => s.sessao.alunoId)
  const existe = useStore((s) => Boolean(s.alunos[s.sessao.alunoId]))
  const local = useLocation()
  if (!alunoId || !existe) return <Navigate to="/login" replace state={{ de: local.pathname }} />
  return <Outlet />
}

/** Aluno sem área escolhida → /area. */
export function RequerArea() {
  const areaId = useStore((s) => s.alunos[s.sessao.alunoId]?.areaId)
  if (!areaId) return <Navigate to="/area" replace />
  return <Outlet />
}

/** Rotas do app (ARQUITETURA.md). `handle.titulo` aparece no cabeçalho. */
export const rotas = [
  { path: '/login', element: <Login />, handle: { titulo: 'Entrar' } },
  {
    element: <RequerSessao />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/area', element: <Area />, handle: { titulo: 'Escolha de área' } },
          { path: '/vagas', element: <Vagas />, handle: { titulo: 'Mapa de vagas' } },
          { path: '/vagas/:id', element: <VagaDetalhe />, handle: { titulo: 'Detalhe da vaga' } },
          { path: '/perfil', element: <Perfil />, handle: { titulo: 'Perfil' } },
          {
            element: <RequerArea />,
            children: [
              { path: '/', element: <Inicio />, handle: { titulo: 'Início' } },
              { path: '/trilha', element: <Trilha />, handle: { titulo: 'Trilha de conhecimento' } },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]
