import { useState, type FormEvent } from 'react';
import { ArrowLeft, Eye, EyeOff, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../lib/assets';
import { isSupabaseConfigured } from '../lib/supabase';
import { SafeImage } from './ui/SafeImage';

export function AuthView() {
  const { authMode, setAuthMode, register, login, resetPasswordRequest, navigate, showToast } = useApp();
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [recoverSent, setRecoverSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (authMode === 'register') {
        const res = await register(firstName, email, password);
        if (!res.ok) setError(res.error ?? 'Não foi possível criar a conta.');
      } else if (authMode === 'login') {
        const res = await login(email, password);
        if (!res.ok) setError(res.error ?? 'Não foi possível iniciar sessão.');
      } else {
        const res = await resetPasswordRequest(email);
        if (!res.ok) {
          setError(res.error ?? 'Não foi possível processar o pedido.');
        } else {
          setRecoverSent(true);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleInfo = () => {
    if (!isSupabaseConfigured) {
      showToast(
        'O login com Google ativa-se automaticamente ao configurar as credenciais do Supabase (.env). Use e-mail e palavra-passe para entrar já.',
        'info',
      );
    } else {
      showToast('Inicie o fluxo OAuth Google a partir do projeto Supabase configurado.', 'info');
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] lg:grid lg:grid-cols-12">
      {/* Left visual editorial panel */}
      <div className="relative hidden lg:col-span-6 lg:flex lg:flex-col lg:justify-between overflow-hidden bg-[#111111] p-10 text-white">
        <SafeImage
          src={ASSETS.heroFitness}
          alt="Ambiente de treino calmo e moderno"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
          fallbackType="fitness"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/65 to-[#111111]/60" />

        <div className="relative flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="inline-flex items-center gap-2 text-xs font-medium text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar à página inicial
          </button>
          <span className="font-display-heading text-lg font-bold tracking-wider">APERTE A CINTURA</span>
        </div>

        <div className="relative max-w-lg pb-6">
          <h1 className="font-display-heading text-5xl font-bold leading-[1.03] tracking-tight text-white">
            Está na hora de cuidar melhor da sua cintura.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-white/80">
            Um plano simples de alimentação, exercícios e hábitos saudáveis para acompanhar a sua evolução.
          </p>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex min-h-screen flex-col justify-center bg-[#F3F1F1] px-6 py-10 lg:col-span-6 lg:px-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#111111]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Início
            </button>
            <span className="font-display-heading text-base font-bold tracking-wider text-[#111111]">
              APERTE A CINTURA
            </span>
          </div>

          <div className="rounded-2xl bg-white p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="font-display-heading text-3xl font-bold tracking-tight text-[#111111]">
                {authMode === 'register'
                  ? 'Começar agora'
                  : authMode === 'login'
                    ? 'Entrar na minha conta'
                    : 'Recuperar palavra-passe'}
              </h2>
              <p className="mt-1.5 text-sm text-[#666666]">
                {authMode === 'register'
                  ? 'Crie a sua conta para iniciar o programa de 20 dias.'
                  : authMode === 'login'
                    ? 'O seu progresso continua guardado no ponto onde parou.'
                    : 'Indique o seu e-mail para receber instruções de recuperação.'}
              </p>
            </div>

            {authMode !== 'recover' && (
              <div className="mb-6 flex rounded-lg bg-[#F3F1F1] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAuthMode('register');
                  }}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    authMode === 'register' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Criar conta
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setAuthMode('login');
                  }}
                  className={`flex-1 rounded-md py-2 text-xs font-semibold transition-colors ${
                    authMode === 'login' ? 'bg-white text-[#111111] shadow-sm' : 'text-[#666666] hover:text-[#111111]'
                  }`}
                >
                  Já tenho conta
                </button>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {authMode === 'register' && (
                <div>
                  <label htmlFor="auth-name" className="mb-1.5 block text-xs font-semibold text-[#111111]">
                    Primeiro nome
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Ex.: Ana"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] transition-colors focus:border-[#C8102E] focus:outline-none"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="mb-1.5 block text-xs font-semibold text-[#111111]">
                  E-mail
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemplo@dominio.ao"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm text-[#111111] transition-colors focus:border-[#C8102E] focus:outline-none"
                />
              </div>

              {authMode !== 'recover' && (
                <div>
                  <label htmlFor="auth-password" className="mb-1.5 block text-xs font-semibold text-[#111111]">
                    Palavra-passe
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPass ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mínimo de 6 caracteres"
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 pr-10 text-sm text-[#111111] transition-colors focus:border-[#C8102E] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass((s) => !s)}
                      aria-label={showPass ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A8A8A] hover:text-[#111111]"
                    >
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-lg border border-[#C8102E]/25 bg-[#C8102E]/5 px-3.5 py-2.5 text-xs font-medium text-[#A90E27]">
                  {error}
                </div>
              )}

              {recoverSent && authMode === 'recover' && (
                <div className="rounded-lg border border-black/10 bg-[#F3F1F1] px-3.5 py-2.5 text-xs leading-relaxed text-[#333333]">
                  O pedido de recuperação foi registado. Quando o Supabase estiver ligado com envio de e-mail, receberá um link seguro para redefinir a palavra-passe.
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#C8102E] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#A90E27] disabled:opacity-60"
              >
                {submitting
                  ? 'A processar...'
                  : authMode === 'register'
                    ? 'Criar conta e continuar'
                    : authMode === 'login'
                      ? 'Entrar'
                      : 'Enviar recuperação'}
              </button>
            </form>

            {authMode === 'login' && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setRecoverSent(false);
                    setAuthMode('recover');
                  }}
                  className="text-xs font-medium text-[#666666] underline underline-offset-4 hover:text-[#111111]"
                >
                  Esqueci-me da palavra-passe
                </button>
              </div>
            )}

            {authMode === 'recover' && (
              <div className="mt-4 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setRecoverSent(false);
                    setAuthMode('login');
                  }}
                  className="text-xs font-medium text-[#666666] underline underline-offset-4 hover:text-[#111111]"
                >
                  Voltar ao início de sessão
                </button>
              </div>
            )}

            {authMode !== 'recover' && (
              <>
                <div className="my-6 flex items-center gap-3">
                  <div className="h-px flex-1 bg-black/10" />
                  <span className="text-[11px] font-medium text-[#8A8A8A]">ou</span>
                  <div className="h-px flex-1 bg-black/10" />
                </div>

                <button
                  type="button"
                  onClick={handleGoogleInfo}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-black/15 bg-white py-2.5 text-sm font-medium text-[#111111] transition-colors hover:bg-[#F3F1F1]"
                >
                  <span>Continuar com Google</span>
                </button>
              </>
            )}

            <div className="mt-6 flex items-start gap-2 rounded-lg bg-[#F3F1F1] p-3 text-[11px] leading-relaxed text-[#555555]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#8A8A8A]" aria-hidden="true" />
              <span>
                {isSupabaseConfigured
                  ? 'Os seus dados estão sincronizados com a base de dados configurada.'
                  : 'Os seus dados e progresso ficam guardados de forma persistente neste navegador. Pode ligar o Supabase posteriormente com as variáveis de ambiente indicadas em supabase/schema.sql.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
