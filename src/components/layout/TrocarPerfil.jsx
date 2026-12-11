// E3: troca rápida de perfil no cabeçalho. Abre um diálogo com os alunos de exemplo e o botão "Sair".
// Trocar ou sair só muda a sessão: os dados de cada aluno continuam na store (e no localStorage).
import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { LogOut, Repeat } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useStore } from '@/store'
import { ListaAlunos, destinoAoEntrar } from './ListaAlunos'

export function TrocarPerfil() {
  const [aberto, setAberto] = useState(false)
  const alunos = useStore((s) => s.alunos)
  const atualId = useStore((s) => s.sessao.alunoId)
  const entrar = useStore((s) => s.entrar)
  const sair = useStore((s) => s.sair)
  const navigate = useNavigate()
  const local = useLocation()

  const trocarPara = (alunoId) => {
    if (!entrar(alunoId)) return
    setAberto(false)
    // mesma regra do login: continua na tela atual; aluno sem área vai para /area (exceto /vagas e /perfil)
    navigate(destinoAoEntrar(alunos[alunoId], local.pathname), { replace: true })
  }

  const encerrar = () => {
    setAberto(false)
    navigate('/login', { replace: true })
    sair()
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Repeat aria-hidden="true" />
          Trocar perfil
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Trocar perfil</DialogTitle>
          <DialogDescription>
            Escolha outro aluno de exemplo. O que cada um fez fica guardado ao trocar ou sair.
          </DialogDescription>
        </DialogHeader>
        <ListaAlunos alunos={Object.values(alunos)} atualId={atualId} aoEscolher={trocarPara} rotulo="Alunos de exemplo" />
        <DialogFooter>
          <Button variant="outline" onClick={encerrar}>
            <LogOut aria-hidden="true" />
            Sair
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default TrocarPerfil
