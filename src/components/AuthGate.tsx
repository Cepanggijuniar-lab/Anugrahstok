import React, { useCallback, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { Loader2 } from 'lucide-react';
import { getSupabase, isApprovedUser, isSupabaseConfigured } from '../lib/supabase';
import { LoginScreen } from './LoginScreen';

export interface AuthGateSession {
  user: User;
  signOut: () => Promise<void>;
}

interface AuthGateProps {
  children: (session: AuthGateSession) => React.ReactNode;
}

const NOT_APPROVED_NOTICE = 'Akun ini belum diizinkan oleh admin gudang.';

export function AuthGate({ children }: AuthGateProps) {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(isSupabaseConfigured);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const supabase = getSupabase();

    const applyUser = (next: User | null) => {
      if (next && !isApprovedUser(next)) {
        setNotice(NOT_APPROVED_NOTICE);
        setUser(null);
        void supabase.auth.signOut();
        return;
      }
      setUser(next);
    };

    supabase.auth.getUser().then(({ data }) => {
      applyUser(data.user ?? null);
      setChecking(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      applyUser(session?.user ?? null);
      if (session?.user && isApprovedUser(session.user)) setNotice(null);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  const signOut = useCallback(async () => {
    setNotice(null);
    await getSupabase().auth.signOut();
  }, []);

  if (!isSupabaseConfigured) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <p role="alert" className="text-sm text-rose-700 text-center leading-relaxed">
          Login belum dikonfigurasi. Hubungkan integrasi Supabase pada proyek ini.
        </p>
      </main>
    );
  }

  if (checking) {
    return (
      <main className="min-h-screen bg-slate-100 dark:bg-slate-950 flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-slate-500" aria-label="Memeriksa sesi login" />
      </main>
    );
  }

  if (!user) return <LoginScreen notice={notice} />;

  return <>{children({ user, signOut })}</>;
}
