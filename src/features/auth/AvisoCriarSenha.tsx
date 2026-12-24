import { useEffect, useState } from 'react'
import { precisaCriarSenha } from '../../lib/services/auth'
import { Identificacao } from './Identificacao'

// Quem já estava conectado quando a senha passou a existir vê este aviso ao
// abrir o app. Só confere na abertura: o login já cuida do resto.
export function AvisoCriarSenha() {
  const [aberto, setAberto] = useState(false)

  useEffect(() => {
    precisaCriarSenha().then(setAberto).catch(() => {})
  }, [])

  if (!aberto) return null

  return (
    <div role="dialog" aria-modal="true" aria-label="Crie sua senha" className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-t-3xl px-6 py-8 space-y-3">
        <Identificacao passoInicial="criar-senha" onSuccess={() => setAberto(false)} />
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="w-full py-2 text-sm text-zinc-500 font-medium"
        >
          Agora não
        </button>
      </div>
    </div>
  )
}
