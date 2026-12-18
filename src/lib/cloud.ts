/**
 * Saved clients, in Supabase. Each designer's clients are rows in public.clients,
 * the whole brand as one JSON document. The database's own rules (row level
 * security) let each signed-in person see and change only their own.
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import { loadClient, type Client, type Logo } from './client';

export interface ClientCard {
  id: string;
  name: string;
  logo: Logo | null;
  updatedAt: string;
}

const moves = new Map<string, Promise<boolean>>();
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MOVED = 'brandbook.client.v1.moved';

export function cloudStore(db: SupabaseClient, userId: string) {
  const store = {
    /** The Clients screen needs only each name and logo, newest change first. */
    async list(): Promise<ClientCard[]> {
      const { data, error } = await db
        .from('clients')
        .select('id, name, updated_at, logo:data->logo')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      return (data ?? []).map((r) => ({ id: r.id, name: r.name, logo: (r.logo as Logo | null) ?? null, updatedAt: r.updated_at }));
    },

    async open(id: string): Promise<Client | null> {
      const { data, error } = await db.from('clients').select('data').eq('id', id).maybeSingle();
      if (error) throw error;
      return data ? { ...(data.data as Client), id } : null;
    },

    async save(client: Client): Promise<void> {
      const { error } = await db.from('clients').upsert({ id: client.id, name: client.name || 'Untitled', data: client });
      if (error) throw error;
    },

    /**
     * The client a designer made before accounts came in (stage 1) lives in this
     * browser only. The first account to sign in here takes it; the copy in the
     * browser stays where it was, as a backup. Asked twice at once (React runs
     * start-up effects twice while developing), it moves only once.
     */
    moveLocalClient(): Promise<boolean> {
      let run = moves.get(userId);
      if (!run) {
        run = (async () => {
          if (localStorage.getItem(MOVED)) return false;
          const local = loadClient();
          if (!local) return false;
          const client = { ...local, id: UUID.test(local.id) ? local.id : crypto.randomUUID() };
          await store.save(client);
          localStorage.setItem(MOVED, JSON.stringify({ user: userId, client: client.id, at: new Date().toISOString() }));
          return true;
        })();
        moves.set(userId, run);
        run.catch(() => moves.delete(userId));
      }
      return run;
    },
  };
  return store;
}

export type CloudStore = ReturnType<typeof cloudStore>;
