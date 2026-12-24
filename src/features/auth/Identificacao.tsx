import { useId, useState, type FormEvent } from 'react'
import {
  SENHA_MINIMA,
  cadastrar,
  criarSenha,
  entrar,
  entrarComSenhaAntiga,
  precisaCriarSenha,
  telefoneValido,
  validarSenha,
} from '../../lib/services/auth'
import { CampoSenha } from './CampoSenha'

type Passo = 'telefone' | 'senha' | 'cadastro' | 'criar-senha'

const WHATSAPP = 'https://wa.me/5564992014270?text=' +
  encodeURIComponent('Oi! Esqueci minha senha do app de reservas.')

const TEXTOS: Record<Passo, { titulo: string; descricao: string; acao: string }> = {
  telefone: {
    titulo: 'Identificação',
    descricao: 'Digite seu telefone para entrar ou se cadastrar.',
    acao: 'Continuar',
  },
  senha: {
    titulo: 'Digite sua senha',
    descricao: 'Primeira vez aqui? Crie seu cadastro no botão abaixo.',
    acao: 'Entrar',
  },
  cadastro: {
    titulo: 'Crie seu cadastro',
    descricao: 'Só precisamos do seu nome e de uma senha.',
    acao: 'Cadastrar',
  },
  'criar-senha': {
    titulo: 'Crie sua senha',
    descricao: 'Agora o app tem senha. Crie a sua para proteger suas reservas.',
    acao: 'Salvar senha',
  },
}

type Props = {
  onSuccess: () => void
  // Para quem já está conectado e só falta criar a senha
  passoInicial?: Extract<Passo, 'telefone' | 'criar-senha'>
}

export function Identificacao({ onSuccess, passoInicial = 'telefone' }: Props) {
  const id = useId()
  const [passo, setPasso] = useState<Passo>(passoInicial)
  const [phone, setPhone] = useState('')
  const [fullname, setFullname] = useState('')
  const [senha, setSenha] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function irPara(proximo: Passo) {
    setPasso(proximo)
    setSenha('')
    setError(null)
  }

  function exigirSenhaValida() {
    const problema = validarSenha(senha, phone)
    if (problema) throw new Error(problema)
  }

  async function avancar() {
    switch (passo) {
      case 'telefone':
        if (!telefoneValido(phone)) throw new Error('Digite o telefone com DDD.')
        irPara((await entrarComSenhaAntiga(phone)) ? 'criar-senha' : 'senha')
        return

      case 'senha':
        if (!senha) throw new Error('Digite sua senha.')
        await entrar(phone, senha)
        if (await precisaCriarSenha()) irPara('criar-senha')
        else onSuccess()
        return

      case 'cadastro':
        if (!fullname.trim()) throw new Error('Digite seu nome.')
        exigirSenhaValida()
        await cadastrar(fullname, phone, senha)
        onSuccess()
        return

      case 'criar-senha':
        exigirSenhaValida()
        await criarSenha(senha)
        onSuccess()
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await avancar()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Algo deu errado. Tente de novo.')
    } finally {
      setLoading(false)
    }
  }

  const { titulo, descricao, acao } = TEXTOS[passo]
  const criandoSenha = passo === 'cadastro' || passo === 'criar-senha'

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-montserrat text-[#181918]">{titulo}</h2>
        <p className="text-zinc-500 text-sm mt-1">{descricao}</p>
      </div>

      <div className="space-y-4">
        {passo === 'telefone' && (
          <div className="space-y-1">
            <label htmlFor={`${id}-telefone`} className="text-xs text-zinc-500 font-medium">Telefone</label>
            <input
              id={`${id}-telefone`}
              type="tel"
              autoComplete="tel-national"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="(62) 99999-9999"
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-[#181918] text-sm bg-zinc-50 outline-none focus:border-[#204820]"
            />
          </div>
        )}

        {(passo === 'senha' || passo === 'cadastro') && (
          <div className="w-full border border-zinc-200 rounded-xl px-4 py-3 text-zinc-500 text-sm bg-zinc-50">
            {phone}
          </div>
        )}

        {passo === 'cadastro' && (
          <div className="space-y-1">
            <label htmlFor={`${id}-nome`} className="text-xs text-zinc-500 font-medium">Nome completo</label>
            <input
              id={`${id}-nome`}
              type="text"
              autoComplete="name"
              value={fullname}
              onChange={e => setFullname(e.target.value)}
              placeholder="João da Silva"
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-[#181918] text-sm bg-zinc-50 outline-none focus:border-[#204820]"
            />
          </div>
        )}

        {passo !== 'telefone' && (
          <CampoSenha
            key={passo}
            label={passo === 'senha' ? 'Senha' : 'Nova senha'}
            value={senha}
            onChange={setSenha}
            autoComplete={criandoSenha ? 'new-password' : 'current-password'}
            dica={criandoSenha ? `Pelo menos ${SENHA_MINIMA} caracteres, sem o seu telefone.` : undefined}
          />
        )}

        {error && <p role="alert" className="text-red-500 text-xs">{error}</p>}
      </div>

      <div className="space-y-3">
        <button
          type="submit"
          disabled={loading}
          className="gradient-background text-white font-semibold w-full py-3 rounded-2xl disabled:opacity-60"
        >
          {loading ? 'Aguarde...' : acao}
        </button>

        {passo === 'senha' && (
          <>
            <button
              type="button"
              onClick={() => irPara('cadastro')}
              className="w-full py-3 rounded-2xl border border-zinc-300 text-sm font-semibold text-[#181918]"
            >
              Primeira vez aqui
            </button>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-sm text-zinc-500 underline"
            >
              Esqueci minha senha
            </a>
          </>
        )}

        {(passo === 'senha' || passo === 'cadastro') && (
          <button
            type="button"
            onClick={() => irPara(passo === 'cadastro' ? 'senha' : 'telefone')}
            className="w-full py-2 text-sm text-zinc-500 font-medium"
          >
            Voltar
          </button>
        )}
      </div>
    </form>
  )
}
