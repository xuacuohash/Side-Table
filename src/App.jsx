import { useEffect, useState } from 'react';
import Today from './Today.jsx';
import TalkDetail from './TalkDetail.jsx';
import Onboarding from './Onboarding.jsx';
import { Button } from './components.jsx';
import { TabBar } from './components.jsx';

const STORE = 'chi-companion:v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { return {}; } };
const save = (v) => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* storage unavailable */ } };

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('today');
  const [openTalk, setOpenTalk] = useState(null);
  const [stored, setStored] = useState(() => ({ profile: { name: '', themes: [], onboarded: false }, saved: [], ...load() }));

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/programme.json`)
      .then(r => r.json())
      .then(d => setData({ ...d, byId: new Map(d.talks.map(t => [t.id, t])) }))
      .catch(e => setError(e));
  }, []);
  useEffect(() => save(stored), [stored]);

  const saved = new Set(stored.saved);
  const toggleSave = (id) => setStored(s => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter(x => x !== id) : [...s.saved, id] }));

  const go = (t) => { setOpenTalk(null); setTab(t); window.scrollTo(0, 0); };

  if (error) return <p className="t-body" style={{ padding: 24 }}>Could not load the programme. Please refresh.</p>;
  if (!data) return <p className="t-body muted" style={{ padding: 24 }} role="status">Loading the programme…</p>;

  if (!stored.profile.onboarded) {
    return (
      <div className="app">
        <Onboarding themes={data.themes} initial={stored.profile}
          onDone={(p) => { setStored(s => ({ ...s, profile: { ...p, onboarded: true } })); setTab('today'); }} />
      </div>
    );
  }

  const themeLabel = (id) => data.themes.find(t => t.id === id)?.label ?? id;
  const me = (
    <main className="screen">
      <div className="me">
        <h1 className="t-display">Me</h1>
        <p className="t-body">{stored.profile.name || 'You'} · working on</p>
        <div className="choices">{stored.profile.themes.map(t => <span key={t} className="choice is-on">{themeLabel(t)}</span>)}</div>
        <p className="t-caption muted">{stored.saved.length} talks in my day · {(stored.left ?? []).length} left for others</p>
        <Button variant="secondary" onClick={() => setStored(s => ({ ...s, profile: { ...s.profile, onboarded: false } }))}>Change my areas / replay the intro</Button>
        <p className="t-caption muted">Everything here is stored only on this phone. Programme data © ACM CHI, licensed under CC BY-NC-SA 4.0.</p>
      </div>
    </main>
  );

  return (
    <div className="app">
      {openTalk
        ? <TalkDetail talk={openTalk} saved={saved.has(openTalk.id)} onToggleSave={toggleSave} onBack={() => setOpenTalk(null)}
            store={stored} setStore={setStored} onNavigate={go} />
        : tab === 'today'
          ? <Today data={data} profile={stored.profile} saved={saved} onToggleSave={toggleSave} onOpenTalk={setOpenTalk} onNavigate={go} />
          : tab === 'me' ? me : <main className="screen" style={{ padding: 24 }}><h1 className="t-display">{tab[0].toUpperCase() + tab.slice(1)}</h1><p className="t-body muted">Coming next.</p></main>}
      <TabBar current={tab} onChange={go} />
      <footer className="sr-only">Programme data © ACM CHI, licensed under CC BY-NC-SA 4.0.</footer>
    </div>
  );
}
