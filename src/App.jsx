import { useEffect, useState } from 'react';
import Today from './Today.jsx';
import TalkDetail from './TalkDetail.jsx';
import Onboarding from './Onboarding.jsx';
import Square from './Square.jsx';
import PosterWalk from './PosterWalk.jsx';
import Explore from './Explore.jsx';
import Guide from './Guide.jsx';
import { Button, TabBar } from './components.jsx';

const STORE = 'side-table:v1';
const load = () => { try { return JSON.parse(localStorage.getItem(STORE)) ?? {}; } catch { return {}; } };
const save = (v) => { try { localStorage.setItem(STORE, JSON.stringify(v)); } catch { /* storage unavailable: keep in memory */ } };
const FRESH = { profile: { name: '', themes: [], onboarded: false }, saved: [], joined: [], thoughts: [], meToo: [], left: [], tables: [] };

export default function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('today');
  const [exploreView, setExploreView] = useState('threads');
  const [mapSel, setMapSel] = useState(null);
  const [openTalk, setOpenTalk] = useState(null);
  const [tableDraft, setTableDraft] = useState(null);
  const [squareView, setSquareView] = useState('board');
  const [openWalk, setOpenWalk] = useState(false);
  const [store, setStore] = useState(() => ({ ...FRESH, ...load() }));

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/programme.json`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(d => setData({ ...d, byId: new Map(d.talks.map(t => [t.id, t])) }))
      .catch(setError);
  }, []);
  useEffect(() => save(store), [store]);

  const saved = new Set(store.saved);
  const toggleSave = (id) => setStore(s => ({ ...s, saved: s.saved.includes(id) ? s.saved.filter(x => x !== id) : [...s.saved, id] }));
  const toggleJoin = (id) => setStore(s => ({ ...s, joined: s.joined.includes(id) ? s.joined.filter(x => x !== id) : [...s.joined, id] }));
  const go = (t) => {
    setOpenTalk(null); setOpenWalk(false);
    if (t === 'tables') { setSquareView('tables'); t = 'square'; }
    if (t === 'search') { setExploreView('search'); t = 'explore'; }
    setTab(t); window.scrollTo(0, 0);
  };
  const openTalkAndKeepPlace = (t) => { setOpenTalk(t); };

  if (error) return <p className="t-body" style={{ padding: 24 }}>Could not load the programme. Please check your connection and refresh.</p>;
  if (!data) return <p className="t-body muted" style={{ padding: 24 }} role="status">Loading the programme…</p>;

  if (!store.profile.onboarded) {
    return (
      <div className="app">
        <Onboarding themes={data.themes} initial={store.profile}
          onDone={(p) => { setStore(s => ({ ...s, profile: { ...p, onboarded: true } })); go('today'); }} />
      </div>
    );
  }

  const themeLabel = (id) => data.themes.find(t => t.id === id)?.label ?? id;
  let screen;
  if (openTalk) {
    screen = <TalkDetail data={data} talk={openTalk} saved={saved.has(openTalk.id)} onToggleSave={toggleSave} onBack={() => setOpenTalk(null)}
      store={store} setStore={setStore} onNavigate={go} onStartTable={(q) => { setTableDraft(q); go('tables'); }} />;
  } else if (openWalk) {
    screen = <PosterWalk data={data} profile={store.profile} store={store} setStore={setStore} onBack={() => setOpenWalk(false)} onOpenTalk={openTalkAndKeepPlace} />;
  } else if (tab === 'today') {
    screen = <Today data={data} profile={store.profile} saved={saved} thanked={new Set(store.thanked ?? [])}
      onThank={(id) => setStore(s => ({ ...s, thanked: [...(s.thanked ?? []), id] }))} joined={new Set(store.joined)} onToggleJoin={toggleJoin}
      onToggleSave={toggleSave} onOpenTalk={setOpenTalk} onNavigate={go} onOpenMap={(id) => { if (id) setMapSel(id); setExploreView('threads'); go('explore'); }} onOpenWalk={() => setOpenWalk(true)} />;
  } else if (tab === 'explore') {
    screen = <Explore view={exploreView} setView={setExploreView} data={data} store={store} saved={saved} profile={store.profile}
      onOpenTalk={setOpenTalk} mapSel={mapSel} setMapSel={setMapSel} />;
  } else if (tab === 'square') {
    screen = <Square view={squareView} setView={setSquareView} data={data} store={store} setStore={setStore} draft={tableDraft}
      clearDraft={() => setTableDraft(null)} onOpenTalk={setOpenTalk} />;
  } else if (tab === 'guide') {
    screen = <Guide data={data} onOpenTalk={setOpenTalk} />;
  } else {
    screen = (
      <main className="screen" aria-labelledby="me-title">
        <div className="me">
          <h1 id="me-title" className="t-display">{store.profile.name || 'Me'}</h1>
          <p className="t-body">Working on</p>
          <div className="choices">{store.profile.themes.map(t => <span key={t} className="choice is-on">{themeLabel(t)}</span>)}</div>
          <p className="t-body muted">{store.saved.length} talks in my day · {store.joined.length} tables · {store.left.length} talks left for others</p>
          <Button variant="secondary" onClick={() => { setExploreView('myday'); go('explore'); }}>See my day</Button>
          <Button variant="secondary" onClick={() => setStore(s => ({ ...s, profile: { ...s.profile, onboarded: false } }))}>Change my areas or replay the intro</Button>
          <Button variant="secondary" onClick={() => { if (window.confirm('Clear everything Side Table saved on this phone?')) setStore(FRESH); }}>Clear my data</Button>
          <p className="t-caption muted">Side Table has no accounts. Everything above is stored only in this browser on this phone.</p>
          <p className="t-caption muted">This prototype uses the CHI 2026 programme as a stand-in for CHI 2027. Other attendees' thoughts, tables and notes are demo content.</p>
          <p className="t-caption muted">Programme data © ACM CHI, licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noreferrer">CC BY-NC-SA 4.0</a>.</p>
        </div>
      </main>
    );
  }

  return (
    <div className="app">
      {screen}
      <TabBar current={tab} onChange={go} />
    </div>
  );
}
