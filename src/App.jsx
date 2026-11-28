import { useEffect, useState } from 'react';
import Today from './Today.jsx';
import { TabBar } from './components.jsx';

const STORE = 'chi-companion:v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { return {}; } };
const save = (v) => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('today');
  const [stored, setStored] = useState(() => ({ profile: { name: '', themes: ['emotion'] }, saved: [], ...load() }));

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/programme.json`)
      .then(r => r.json())
      .then(d => setData({ ...d, byId: new Map(d.talks.map(t => [t.id, t])) }))
      .catch(e => setError(e));
  }, []);
  useEffect(() => save(stored), [stored]);

  const saved = new Set(stored.saved);
  const toggleSave = (id) => setStored(s => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter(x => x !== id) : [...s.saved, id] }));

  if (error) return <p className="t-body" style={{ padding: 24 }}>Could not load the programme. Please refresh.</p>;
  if (!data) return <p className="t-body muted" style={{ padding: 24 }} role="status">Loading the programme…</p>;

  return (
    <div className="app">
      {tab === 'today'
        ? <Today data={data} profile={stored.profile} saved={saved} onToggleSave={toggleSave} onOpenTalk={() => {}} onNavigate={setTab} />
        : <main className="screen" style={{ padding: 24 }}><h1 className="t-display">{tab[0].toUpperCase() + tab.slice(1)}</h1><p className="t-body muted">Coming next.</p></main>}
      <TabBar current={tab} onChange={setTab} />
      <footer className="sr-only">Programme data © ACM CHI, licensed under CC BY-NC-SA 4.0.</footer>
    </div>
  );
}
