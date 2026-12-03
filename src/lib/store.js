import { createClient } from '@supabase/supabase-js';

const URL = import.meta.env.VITE_SUPABASE_URL;
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = URL && ANON ? createClient(URL, ANON) : null;
export const DEMO = !supabase;

const DEFAULT_SETTINGS = { min_credits: 30, goal_credits: 35, display_name: null, student_number: null };

// ── Remote store (Node API + Supabase auth) ────────────────────
async function api(path, options = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch(`/api${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

const remote = {
  load: () => api('/plan'),
  upsertItems: (items) => api('/plan/items', { method: 'PUT', body: JSON.stringify(items) }),
  deleteItem: (id) => api(`/plan/items/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  saveSettings: (s) => api('/settings', { method: 'PUT', body: JSON.stringify(s) }),
};

// ── Local demo store (no Supabase configured) ──────────────────
const KEY = 'pppa-planner-demo';
const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || { items: [], settings: DEFAULT_SETTINGS }; }
  catch { return { items: [], settings: DEFAULT_SETTINGS }; }
};
const write = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* ignore */ } };

const local = {
  async load() { return read(); },
  async upsertItems(items) {
    const d = read();
    const map = new Map(d.items.map((i) => [i.item_id, i]));
    items.forEach((i) => map.set(i.item_id, { ...map.get(i.item_id), ...i }));
    d.items = [...map.values()];
    write(d);
    return { items };
  },
  async deleteItem(id) {
    const d = read();
    d.items = d.items.filter((i) => i.item_id !== id);
    write(d);
    return { ok: true };
  },
  async saveSettings(s) {
    const d = read();
    d.settings = { ...d.settings, ...s };
    write(d);
    return { settings: d.settings };
  },
};

export const store = DEMO ? local : remote;
export { DEFAULT_SETTINGS };
