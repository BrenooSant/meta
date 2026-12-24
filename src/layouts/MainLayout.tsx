import type { PropsWithChildren } from 'react'
import { Navbar } from '../components/Navbar'
import { AvisoCriarSenha } from '../features/auth/AvisoCriarSenha'

export function MainLayout({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main
        className="mx-auto max-w-6xl p-6"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 5rem)' }}
      >
        {children}
      </main>
      <AvisoCriarSenha />
    </div>
  )
}
