import type { AuthError } from '@supabase/supabase-js'
import { supabase } from '../supabaseClient'

export const SENHA_MINIMA = 8

function soDigitos(phone: string) {
  return phone.replace(/\D/g, '')
}

// O Supabase exige e-mail ou SMS para criar conta. O app usa o telefone como
// identificação, então cada número vira um e-mail interno que ninguém recebe.
function emailDoTelefone(phone: string) {
  return `${soDigitos(phone)}@quadra.app`
}

export function telefoneValido(phone: string) {
  return /^\d{10,11}$/.test(soDigitos(phone))
}

export function validarSenha(senha: string, phone: string): string | null {
  if (senha.length < SENHA_MINIMA) return `Use pelo menos ${SENHA_MINIMA} caracteres.`

  const digitos = soDigitos(phone)
  if (digitos && soDigitos(senha).includes(digitos)) return 'Não use o seu telefone na senha.'
  if (new Set(senha).size === 1) return 'Escolha uma senha menos óbvia.'

  return null
}

function traduzirErro(error: AuthError): Error {
  switch (error.code) {
    case 'invalid_credentials':
      return new Error('Telefone ou senha incorretos.')
    case 'user_already_exists':
    case 'email_exists':
      return new Error('Esse telefone já tem cadastro. Volte e entre com a sua senha.')
    case 'same_password':
      return new Error('Escolha uma senha diferente da atual.')
    case 'weak_password':
      return new Error('Escolha uma senha mais forte.')
    case 'over_request_rate_limit':
      return new Error('Muitas tentativas. Espere alguns minutos e tente de novo.')
    case 'unexpected_failure':
      // O gatilho do banco recusa quando o telefone já veio de uma reserva
      // feita pelo painel, que cria o cliente sem acesso ao app.
      return new Error('Não deu para criar o cadastro. Se você já reservou pelo balcão, fale com a gente no WhatsApp.')
    default:
      return new Error('Algo deu errado. Tente de novo.')
  }
}

export async function entrar(phone: string, senha: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: emailDoTelefone(phone),
    password: senha,
  })
  if (error) throw traduzirErro(error)
  return data.user
}

export async function cadastrar(fullname: string, phone: string, senha: string) {
  const { data, error } = await supabase.auth.signUp({
    email: emailDoTelefone(phone),
    password: senha,
    options: {
      data: { fullname: fullname.trim(), phone: phone.trim(), senha_propria: true },
    },
  })
  if (error) throw traduzirErro(error)
  if (!data.session) throw new Error('Não deu para criar o cadastro. Tente de novo.')
  return data.user
}

// Contas antigas nasceram com uma senha montada a partir do telefone. Esta
// função existe só para essas pessoas entrarem uma última vez e criarem a
// própria senha. Remover depois de trocar as senhas que sobrarem no banco.
export async function entrarComSenhaAntiga(phone: string): Promise<boolean> {
  const { data } = await supabase.auth.signInWithPassword({
    email: emailDoTelefone(phone),
    password: `quadra_${soDigitos(phone)}`,
  })
  return Boolean(data.session)
}

export async function criarSenha(senha: string) {
  const { error } = await supabase.auth.updateUser({
    password: senha,
    data: { senha_propria: true },
  })
  if (error) throw traduzirErro(error)
}

// Verdadeiro para quem está conectado mas ainda usa a senha antiga ou uma
// senha provisória gerada pelo painel.
export async function precisaCriarSenha(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession()
  return Boolean(session) && session?.user.user_metadata?.senha_propria !== true
}
