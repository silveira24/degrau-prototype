import { Suspense, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { CarregandoPagina } from './CarregandoPagina'

/** Layout do app: barra lateral fixa de 248px no desktop, gaveta abaixo de 768px, cabeçalho e conteúdo até 1280px. */
export function AppLayout() {
  const [menuAberto, setMenuAberto] = useState(false)

  return (
    <div className="flex min-h-svh bg-background">
      <a
        href="#conteudo"
        className="foco sr-only z-50 rounded-md bg-surface px-3 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Pular para o conteúdo
      </a>
      <aside className="hidden w-[248px] shrink-0 border-r border-border bg-panel md:block">
        <div className="sticky top-0 h-svh">
          <Sidebar />
        </div>
      </aside>
      <Sheet open={menuAberto} onOpenChange={setMenuAberto}>
        <SheetContent side="left" className="w-[248px] gap-0 p-0 sm:max-w-[248px]">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Navegação principal do Degrau</SheetDescription>
          <Sidebar aoNavegar={() => setMenuAberto(false)} />
        </SheetContent>
      </Sheet>
      <div className="flex min-w-0 flex-1 flex-col">
        <Header aoAbrirMenu={() => setMenuAberto(true)} />
        <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">
          <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-8 px-4 py-8 md:px-8">
            <Suspense fallback={<CarregandoPagina />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  )
}

export default AppLayout
