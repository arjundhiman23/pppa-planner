import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../lib/store.js';

export default function Auth() {
  const [mode, setMode] = useState('login'); // login | signup | link
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) setMsg({ ok: true, text: 'Almost there! Check your inbox to confirm your email 💌' });
      } else if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
        if (error) throw error;
        setMsg({ ok: true, text: 'A magic login link is on its way to your inbox ✨' });
      }
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="center-screen">
      <motion.form
        className="glass auth-card"
        onSubmit={submit}
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      >
        <motion.div className="auth-emoji" animate={{ rotate: [0, -8, 8, 0] }} transition={{ repeat: Infinity, duration: 4 }}>🎓</motion.div>
        <h1 className="display">My PPPA Planner</h1>
        <p className="muted">Plan every trimester, keep the scholarship safe 💜</p>

        <div className="seg auth-seg">
          {[['login', 'Log in'], ['signup', 'Sign up'], ['link', 'Magic link']].map(([m, l]) => (
            <button type="button" key={m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); setMsg(null); }}>
              {l}
            </button>
          ))}
        </div>

        <label className="field">
          <span>Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@studenti.unimi.it" autoComplete="email" />
        </label>

        <AnimatePresence initial={false}>
          {mode !== 'link' && (
            <motion.label className="field" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
              <span>Password</span>
              <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} />
            </motion.label>
          )}
        </AnimatePresence>

        <button className="btn-primary" disabled={busy}>
          {busy ? 'One sec…' : mode === 'signup' ? 'Create my planner' : mode === 'login' ? 'Let’s go' : 'Send me a link'}
        </button>

        {mode === 'login' && (
          <button type="button" className="link-btn" onClick={() => setMode('link')}>Forgot password? Use a magic link</button>
        )}

        <AnimatePresence>
          {msg && (
            <motion.p className={`auth-msg ${msg.ok ? 'ok' : 'err'}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {msg.text}
            </motion.p>
          )}
        </AnimatePresence>
      </motion.form>
    </div>
  );
}
