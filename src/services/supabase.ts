import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

/**
 * supabase   — настроенный облачный backend;
 * local      — режим предпросмотра в dev-сервере (localStorage, только этот браузер);
 * unconfigured — production-сборка без переменных окружения (экран настройки).
 */
export type BackendMode = 'supabase' | 'local' | 'unconfigured';

export const backendMode: BackendMode = isSupabaseConfigured
  ? 'supabase'
  : import.meta.env.DEV
    ? 'local'
    : 'unconfigured';

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!client) {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY');
    }
    client = createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}
