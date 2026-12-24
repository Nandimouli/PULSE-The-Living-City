import { useCallback, useEffect, useState } from 'react';
import {
  type AuthUser,
  fetchCurrentUser,
  signInWithEmail,
  signOut,
  signUpWithEmail,
} from '../services/authService';
import { getSupabaseClient, isSupabaseClientConfigured } from '../services/supabaseClient';

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseClientConfigured);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    if (!isSupabaseClientConfigured) {
      setUser(null);
      setLoading(false);
      return;
    }

    const supabase = getSupabaseClient();
    const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
    if (!data.session) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const current = await fetchCurrentUser();
      setUser(current);
      setError(null);
    } catch (err) {
      setUser(null);
      setError(err instanceof Error ? err.message : 'Session expired or backend unreachable.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const { data: subscription } = supabase.auth.onAuthStateChange(() => {
      refreshUser();
    });

    return () => subscription.subscription.unsubscribe();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      setError(null);
      await signInWithEmail(email, password);
      await refreshUser();
    },
    [refreshUser]
  );

  const register = useCallback(
    async (email: string, password: string, fullName: string) => {
      setError(null);
      const data = await signUpWithEmail(email, password, fullName);
      if (data.session) {
        await refreshUser();
      }
      return { needsEmailConfirmation: !data.session };
    },
    [refreshUser]
  );

  const logout = useCallback(async () => {
    await signOut();
    setUser(null);
  }, []);

  return {
    user,
    loading,
    error,
    isConfigured: isSupabaseClientConfigured,
    login,
    register,
    logout,
    refreshUser,
  };
}
