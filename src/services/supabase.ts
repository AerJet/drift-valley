/**
 * Thin Supabase service. Every call is safe when Supabase is not
 * configured: the app must run on a bare GitHub Pages deploy with no
 * environment variables at all, so each function degrades to a local
 * (guest) fallback instead of throwing.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { AuthProvider, SupabaseProfileRow } from '../types/game';

const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

export const isSupabaseConfigured = Boolean(url && anon && url.startsWith('http'));

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anon as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
      realtime: { params: { eventsPerSecond: 12 } },
    })
  : null;

export const authRedirectUrl = () =>
  typeof window === 'undefined' ? undefined : `${window.location.origin}${window.location.pathname}`;

export async function sendMagicLink(email: string): Promise<{ ok: boolean; message: string }> {
  if (!supabase) return { ok: false, message: 'Cloud saves are off in this build — enter as a guest instead.' };
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: authRedirectUrl(), shouldCreateUser: true },
  });
  if (error) return { ok: false, message: error.message };
  return {
    ok: true,
    message: 'Check your valley postbox! Click the magic link in your email to enter Drift Valley.',
  };
}

/**
 * After a magic-link (or OAuth) redirect, Supabase leaves its tokens or
 * code either in the URL hash or in a `?code=` query param. Wipe them so
 * the address bar reads as a clean valley URL again.
 */
export function clearAuthUrlParams() {
  if (typeof window === 'undefined') return;
  const { pathname, search, hash } = window.location;
  const cleanedSearch = search
    .replace(/([?&])(code|state|error|error_description|error_code)=[^&]*/g, '$1')
    .replace(/[?&]{2,}/g, (m) => (m.includes('?') ? '?' : '&'))
    .replace(/[?&]$/, '');
  if (hash.startsWith('#access_token') || hash.startsWith('#error')) {
    window.history.replaceState({}, '', `${pathname}${cleanedSearch}`);
    return;
  }
  if (cleanedSearch !== search) {
    window.history.replaceState({}, '', `${pathname}${cleanedSearch}${hash}`);
  }
}

export async function signInWithOAuth(provider: AuthProvider): Promise<{ ok: boolean; message: string }> {
  if (provider === 'magiclink') return { ok: false, message: 'Use the email field for a magic link.' };
  if (!supabase) return { ok: false, message: 'OAuth needs a Supabase project — enter as a guest for now.' };
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: authRedirectUrl(), skipBrowserRedirect: false },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: `Opening ${provider}…` };
}

export async function currentSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session ?? null;
}

export async function signOutCloud() {
  if (!supabase) return;
  await supabase.auth.signOut();
}

/* ── profiles ─────────────────────────────────────────────────── */

export async function loadProfile(userId: string): Promise<SupabaseProfileRow | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
  if (error) return null;
  return (data as SupabaseProfileRow | null) ?? null;
}

export async function saveProfile(row: SupabaseProfileRow): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('profiles').upsert({ ...row, updated_at: new Date().toISOString() });
  return !error;
}

export async function saveTodos(userId: string, todos: { id: string; text: string; done: boolean }[]) {
  if (!supabase) return false;
  if (!todos.length) return true;
  const rows = todos.map((t) => ({
    id: t.id,
    user_id: userId,
    text: t.text,
    done: t.done,
    starred: false,
    minutes: 0,
  }));
  const { error } = await supabase.from('todos').upsert(rows);
  return !error;
}

export async function loadShrine(): Promise<{ progressMinutes: number } | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from('shrine')
    .select('progress_minutes')
    .order('progress_minutes', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return { progressMinutes: Number(data.progress_minutes) || 0 };
}
