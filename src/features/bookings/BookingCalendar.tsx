import { X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { Identificacao } from '../auth/Identificacao'

type Props = {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => Promise<void>
  court: { name: string; image_url: string }
  sport: { name: string }
  date: Date
  time: string
  price: number
  slotDuration: number 
}

type Perfil = {
  fullname: string
  phone: string | null
}

export function BookingModal({ isOpen, onClose, onConfirm, court, sport, date, time, price, slotDuration }: Props) {
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [carregandoPerfil, setCarregandoPerfil] = useState(true)
  const [loading, setLoading] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const isDouble = slotDuration >= 120

  function getEndTime(startTime: string, durationMinutes: number) {
  const [h, m] = startTime.split(':').map(Number)
  const totalMinutes = h * 60 + m + durationMinutes
  const endH = Math.floor(totalMinutes / 60) % 24
  const endM = totalMinutes % 60
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
}

  async function carregarPerfil() {
    setCarregandoPerfil(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setPerfil(null)
      setCarregandoPerfil(false)
      return
    }

    const { data } = await supabase
      .from('users')
      .select('fullname, phone')
      .eq('id', user.id)
      .maybeSingle()

    setPerfil(data)
    setCarregandoPerfil(false)
  }

  useEffect(() => {
    if (!isOpen) return
    setErro(null)
    carregarPerfil()
  }, [isOpen])

if (!isOpen) return null


  const formattedDate = date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  async function handleConfirm() {
    setLoading(true)
    setErro(null)
    try {
      await onConfirm()
    } catch (err) {
      console.error('Erro ao confirmar:', err)
      setErro('Não deu para confirmar a reserva. Confira se o horário ainda está livre e tente de novo.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative w-full max-w-sm max-h-[90dvh] overflow-y-auto bg-white rounded-2xl shadow-xl">

        {/* Header */}
        <div className="gradient-background px-6 py-4 flex items-center justify-between">
          <h2 className="text-white font-semibold text-base">Confirmar Agendamento</h2>
          <button onClick={onClose} aria-label="Fechar">
            <X size={18} className="text-white/80" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">

          {/* Data e Hora */}
          <div className="flex items-center gap-3 text-sm text-zinc-700">
            <div className="flex items-center gap-1.5">
              <span>📅</span>
              <span>{formattedDate}</span>
            </div>
            <span className="text-zinc-300">|</span>
            <div className="flex items-center gap-1.5">
              <span>🕐</span>
              <span className="font-semibold">{time}</span>
            </div>
          </div>

          {perfil && (
            <p className="text-sm text-zinc-700">
              Reserva no nome de <strong>{perfil.fullname}</strong>
              {perfil.phone && <span className="text-zinc-500"> · {perfil.phone}</span>}
            </p>
          )}

          {/* Quadra + Esporte */}
          <div className="flex items-center gap-3 text-sm text-zinc-700">
            <div className="flex items-center gap-2">
              <img
                src={court.image_url}
                alt={court.name}
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="font-medium">{court.name}</span>
            </div>
            <span className="text-zinc-300">|</span>
            <div className="flex items-center gap-1.5">
              <span>🏐</span>
              <span className="font-medium">{sport.name}</span>
            </div>
          </div>

          {/* Preço */}
           <div className="flex flex-col gap-1 text-sm font-semibold text-zinc-700">
    <div className="flex items-center gap-2">
      <span>💵</span>
      <span>R$ {price.toFixed(2).replace('.', ',')}</span>
    </div>
    {isDouble && (
      <div className="flex items-center gap-2 text-orange-500 text-xs font-medium">
        <span>🎉</span>
        <span>Horário 2x1 — você joga até as {getEndTime(time, slotDuration)}!</span>
      </div>
    )}
  </div>

          {erro && <p role="alert" className="text-red-500 text-xs">{erro}</p>}

          {!carregandoPerfil && !perfil && (
            <div className="border-t border-zinc-200 pt-5">
              <Identificacao onSuccess={carregarPerfil} />
            </div>
          )}

          {/* Botões — durante o login, quem fecha é o X do topo */}
          {perfil && (
            <div className="flex gap-3 pt-1">
              <button
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl border border-red-400 text-red-500 text-sm font-semibold hover:bg-red-50 transition-colors"
              >
                Voltar
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className="flex-1 py-2.5 rounded-xl gradient-background text-white text-sm font-semibold disabled:opacity-50 transition-opacity"
              >
                {loading ? 'Confirmando...' : 'Confirmar'}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}