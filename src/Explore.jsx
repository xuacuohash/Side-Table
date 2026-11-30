import ThreadMap from './ThreadMap.jsx';
import Programme from './Programme.jsx';
import PosterWalk from './PosterWalk.jsx';

// Explore: the thread map (default), search, and my day in one place.
export default function Explore({ view, setView, data, store, setStore, saved, profile, onOpenTalk, mapSel, setMapSel }) {
  const myCount = (store.saved?.length ?? 0) + (store.joined?.length ?? 0);
  return (
    <main className="screen" aria-labelledby="explore-title">
      <header className="header">
        <h1 id="explore-title" className="t-display">Explore</h1>
        <div className="segmented" role="tablist" aria-label="Explore view">
          {[['threads', 'Threads'], ['search', 'Schedule'], ['walk', 'Walk'], ['myday', myCount ? `My day · ${myCount}` : 'My day']].map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={view === id} className="segmented__btn" onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
      </header>
      {view === 'threads'
        ? <ThreadMap embedded data={data} profile={profile} onOpenTalk={onOpenTalk} sel={mapSel} setSel={setMapSel} />
        : view === 'walk'
        ? <PosterWalk embedded data={data} profile={profile} store={store} setStore={setStore} onOpenTalk={onOpenTalk} />
        : <Programme embedded data={data} store={store} saved={saved} onOpenTalk={onOpenTalk} view={view} />}
    </main>
  );
}
