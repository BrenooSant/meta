import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

type Props = {
  label: string
  value: string
  onChange: (value: string) => void
  autoComplete: 'current-password' | 'new-password'
  dica?: string
}

export function CampoSenha({ label, value, onChange, autoComplete, dica }: Props) {
  const id = useId()
  const [visivel, setVisivel] = useState(false)

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs text-zinc-500 font-medium">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={visivel ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-describedby={dica ? `${id}-dica` : undefined}
          className="w-full border border-zinc-300 rounded-xl px-4 py-3 pr-12 text-[#181918] text-sm bg-zinc-50 outline-none focus:border-[#204820]"
        />
        <button
          type="button"
          onClick={() => setVisivel(v => !v)}
          aria-label={visivel ? 'Esconder senha' : 'Mostrar senha'}
          className="absolute inset-y-0 right-0 px-4 text-zinc-400"
        >
          {visivel ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
      {dica && <p id={`${id}-dica`} className="text-xs text-zinc-400">{dica}</p>}
    </div>
  )
}
