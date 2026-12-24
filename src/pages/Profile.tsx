import { Pencil } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Identificacao } from '../features/auth/Identificacao'
import { supabase } from '../lib/supabaseClient'

type Profile = {
  fullname: string
  phone: string | null
}

function AuthModal({ onSuccess }: { onSuccess: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Entrar ou cadastrar" className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
      <div className="bg-white w-full max-w-md rounded-t-3xl px-6 py-8">
        <Identificacao onSuccess={onSuccess} />
      </div>
    </div>
  )
}

export function Profile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null)
  const [showModal, setShowModal] = useState(false)

  function loadProfile() {
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) {
        setLoggedIn(false)
        return
      }

      const { data: profileData, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error || !profileData) {
        await supabase.auth.signOut()
        setLoggedIn(false)
        return
      }

      setLoggedIn(true)
      setProfile(profileData)
    })
  }

  useEffect(() => {
    loadProfile()
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    setProfile(null)
    setLoggedIn(false)
  }

  if (loggedIn === null) {
    return <p className="p-4 text-zinc-400 text-sm">Carregando...</p>
  }

  if (!loggedIn) {
    return (
      <>
        <section className="px-4 py-6 flex flex-col items-center justify-center gap-6 mt-20 text-center">
          <div className="space-y-2">
            <p className="text-2xl font-bold font-montserrat text-[#181918]">
              Vish, jogador! 👋
            </p>
            <p className="text-zinc-500 text-sm">
              Parece que você ainda não está conectado.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="gradient-background text-white font-semibold px-8 py-3 rounded-2xl w-full max-w-xs"
          >
            Entrar / Cadastrar
          </button>
        </section>

        {showModal && (
          <AuthModal onSuccess={() => {
            setShowModal(false)
            loadProfile()
          }} />
        )}
      </>
    )
  }

  return (
    <section className="px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold font-montserrat text-[#181918]">Perfil</h1>
        <div className="rounded-full bg-[#204820] p-2">
          <Pencil size={20} className="text-white cursor-pointer hover:opacity-80 transition-opacity" />
        </div>
      </div>

      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs text-zinc-500 font-medium">Nome</label>
          <div className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-[#181918] text-sm bg-zinc-50">
            {profile?.fullname ?? '—'}
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs text-zinc-500 font-medium">Celular</label>
          <div className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-[#181918] text-sm bg-zinc-50">
            {profile?.phone ?? '—'}
          </div>
        </div>
      </div>

      <button
        onClick={handleSignOut}
        className="w-full py-3 rounded-2xl border border-zinc-300 text-zinc-500 text-sm font-semibold hover:bg-zinc-50 transition-colors"
      >
        Sair
      </button>
    </section>
  )
}