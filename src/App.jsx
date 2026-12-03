import { useEffect, useState } from 'react';
import { supabase, DEMO } from './lib/store.js';
import Background from './components/Background.jsx';
import Auth from './components/Auth.jsx';
import Planner from './components/Planner.jsx';

export default function App() {
  const [session, setSession] = useState(DEMO ? { demo: true } : undefined);

  useEffect(() => {
    if (DEMO) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return (
    <>
      <Background />
      {session === undefined ? (
        <div className="center-screen"><div className="loader" /></div>
      ) : session ? (
        <Planner key={session.user?.id || 'demo'} user={session.user} />
      ) : (
        <Auth />
      )}
    </>
  );
}
