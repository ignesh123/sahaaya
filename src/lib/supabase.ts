import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Supabase integration point.
 * Set VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY in .env.local to enable the
 * real backend (auth, Postgres, row-level security — see supabase/schema.sql).
 * Without them the app runs on the local demo adapter (browser localStorage)
 * and clearly labels itself as demo mode. Nothing is faked as "delivered".
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase: SupabaseClient | null = url && anon ? createClient(url, anon) : null;
export const backendMode: 'supabase' | 'local-demo' = supabase ? 'supabase' : 'local-demo';

/** Data-adapter contract both backends implement. */
export interface DataAdapter {
  mode: typeof backendMode;
  load<T>(key: string): Promise<T | null>;
  save<T>(key: string, value: T): Promise<void>;
}

export const localAdapter: DataAdapter = {
  mode: 'local-demo',
  async load(key) { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  async save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ } },
};
