import { lazy } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useStore } from '@/store'
import { AppLayout } from '@/components/layout/AppLayout'
import Login from '@/pages/login/Login'
import Inicio from '@/pages/inicio/Inicio'
import Area from '@/pages/area/Area'
import Perfil from '@/pages/perfil/Perfil'
import Vagas from '@/pages/vagas/Vagas'
import NaoEncontrada from '@/pages/erro/NaoEncontrada'
import ErroRota from '@/pages/erro/ErroRota'

// Trilha (React Flow) e detalhe da vaga carregam sob demanda; o AppLayout mostra um Skeleton enquanto isso.
// O mapa de vagas fica no pacote principal: carregado sob demanda, a troca de perfil em /vagas expunha
// uma corrida do Leaflet (_leaflet_pos) ao desmontar o mapa durante a animação.
const Trilha = lazy(() => import('@/pages/trilha/Trilha'))
const VagaDetalhe = lazy(() => import('@/pages/vagas/VagaDetalhe'))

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
  { path: '/login', element: <Login />, handle: { titulo: 'Entrar' }, errorElement: <ErroRota telaCheia /> },
  {
    element: <RequerSessao />,
    // erro no próprio layout: tela cheia com "Recarregar"
    errorElement: <ErroRota telaCheia />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            // erro numa página (ex.: chunk da trilha que não carregou): o aviso aparece dentro do layout
            errorElement: <ErroRota />,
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
              // rota inexistente: aviso dentro do layout (sem sessão, RequerSessao leva antes para /login)
              { path: '*', element: <NaoEncontrada />, handle: { titulo: 'Página não encontrada' } },
            ],
          },
        ],
      },
    ],
  },
]
