import express from 'express';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

const db = SUPABASE_URL && SERVICE_KEY
  ? createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
  : null;

const KINDS = ['compulsory', 'lab', 'choice', 'thesis', 'free', 'activity'];
const STATUSES = ['planned', 'attending', 'passed'];
const ROUTES = ['pppa', 'external', 'lab', 'italian', 'internship', 'recognition'];

function cleanItem(raw, userId) {
  const int = (v) => (v === null || v === undefined || v === '' ? null : Number.parseInt(v, 10));
  const item = {
    user_id: userId,
    item_id: String(raw.item_id || '').slice(0, 64),
    course_id: raw.course_id ? String(raw.course_id).slice(0, 64) : null,
    name: String(raw.name || '').trim().slice(0, 160),
    credits: int(raw.credits),
    category: String(raw.category || 'skills').slice(0, 32),
    kind: KINDS.includes(raw.kind) ? raw.kind : 'free',
    year: int(raw.year) === 2 ? 2 : 1,
    term: [1, 2, 3].includes(int(raw.term)) ? int(raw.term) : null,
    status: STATUSES.includes(raw.status) ? raw.status : 'planned',
    grade: int(raw.grade),
    laude: Boolean(raw.laude),
    needs_approval: Boolean(raw.needs_approval),
    notes: raw.notes ? String(raw.notes).slice(0, 2000) : null,
    route: ROUTES.includes(raw.route) ? raw.route : null,
    steps: Array.isArray(raw.steps) ? raw.steps.slice(0, 30).map((s) => String(s).slice(0, 40)) : [],
    updated_at: new Date().toISOString(),
  };
  if (!item.item_id || !item.name) throw new Error('item_id and name are required');
  if (!(item.credits >= 1 && item.credits <= 30)) throw new Error('credits must be 1–30');
  if (item.grade !== null && !(item.grade >= 18 && item.grade <= 30)) item.grade = null;
  if (item.status !== 'passed') { item.grade = null; item.laude = false; }
  if (item.grade !== 30) item.laude = false;
  return item;
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '200kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, db: Boolean(db) }));

  // Every other /api route needs a logged-in Supabase user
  app.use('/api', async (req, res, next) => {
    if (!db) return res.status(503).json({ error: 'Server is missing SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY' });
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Not logged in' });
    const { data, error } = await db.auth.getUser(token);
    if (error || !data?.user) return res.status(401).json({ error: 'Session expired — please log in again' });
    req.user = data.user;
    next();
  });

  app.get('/api/plan', async (req, res) => {
    const uid = req.user.id;
    const [items, settings] = await Promise.all([
      db.from('plan_items').select('*').eq('user_id', uid),
      db.from('user_settings').select('*').eq('user_id', uid).maybeSingle(),
    ]);
    if (items.error) return res.status(500).json({ error: items.error.message });
    res.json({
      items: items.data,
      settings: settings.data || { min_credits: 30, goal_credits: 35, display_name: null },
    });
  });

  // Upsert one or many items
  app.put('/api/plan/items', async (req, res) => {
    try {
      const list = Array.isArray(req.body) ? req.body : [req.body];
      if (list.length > 100) throw new Error('Too many items');
      const rows = list.map((r) => cleanItem(r, req.user.id));
      const { data, error } = await db.from('plan_items').upsert(rows).select();
      if (error) throw error;
      res.json({ items: data });
    } catch (e) {
      res.status(400).json({ error: e.message });
    }
  });

  app.delete('/api/plan/items/:itemId', async (req, res) => {
    const { error } = await db.from('plan_items').delete()
      .eq('user_id', req.user.id).eq('item_id', req.params.itemId);
    if (error) return res.status(500).json({ error: error.message });
    res.json({ ok: true });
  });

  app.put('/api/settings', async (req, res) => {
    const n = (v, d) => { const x = Number.parseInt(v, 10); return x >= 1 && x <= 120 ? x : d; };
    const row = {
      user_id: req.user.id,
      display_name: req.body.display_name ? String(req.body.display_name).slice(0, 60) : null,
      student_number: req.body.student_number ? String(req.body.student_number).slice(0, 20) : null,
      min_credits: n(req.body.min_credits, 30),
      goal_credits: n(req.body.goal_credits, 35),
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await db.from('user_settings').upsert(row).select().single();
    if (error) return res.status(500).json({ error: error.message });
    res.json({ settings: data });
  });

  return app;
}
