import React, { useState } from 'react';
import { Eye, EyeOff, Loader2, Lock, Mail, ShieldCheck, Warehouse } from 'lucide-react';
import { getSupabase } from '../lib/supabase';

interface LoginScreenProps {
  notice?: string | null;
}

function describeAuthError(error: { message?: string; status?: number; code?: string }): string {
  const code = error.code || '';
  const message = (error.message || '').toLowerCase();
  if (code === 'email_not_confirmed' || message.includes('not confirmed')) {
    return 'Email belum dikonfirmasi. Hubungi admin gudang.';
  }
  if (error.status === 429 || code.includes('rate_limit')) {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  if (code === 'invalid_credentials' || error.status === 400) {
    return 'Email atau kata sandi salah.';
  }
  return 'Terjadi kesalahan tak terduga. Coba lagi beberapa saat lagi.';
}

export function LoginScreen({ notice }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);
    try {
      const { error: signInError } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) setError(describeAuthError(signInError));
    } catch {
      setError('Tidak dapat terhubung ke server login. Periksa koneksi internet.');
    } finally {
      setSubmitting(false);
    }
  };

  const message = error || notice;

  return (
    <main className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-12 h-12 rounded-xl bg-slate-900 dark:bg-sky-600 text-white flex items-center justify-center">
            <Warehouse className="w-6 h-6" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white text-balance">
              MASTER STOK GUDANG CENTRAL
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed text-pretty">
              Masuk dengan akun yang diberikan admin gudang.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col gap-4 shadow-sm"
          noValidate
        >
          {message && (
            <div
              role="alert"
              className="text-sm rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 px-3 py-2 leading-relaxed"
            >
              {message}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-email" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@perusahaan.com"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="login-password" className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !email.trim() || !password}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 text-center">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          Akun baru hanya dapat dibuat oleh admin.
        </p>
      </div>
    </main>
  );
}
