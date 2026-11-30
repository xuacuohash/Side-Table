import { useEffect, useMemo, useRef } from 'react';
import { Button, shortTitle } from './components.jsx';
import Where from './Where.jsx';
import { demoNow } from './data/curated.js';

const QUESTIONS = [
  'Can you walk me through it?',
  'What surprised you most?',
  'What would you try next?',
  'Who should I talk to about this?',
  'What was the hardest part to get right?',
];

// Five in-person posters for today: two close to your areas, three from other fields.
export function pickWalk(data, themes) {
  const day = demoNow.day;
  const onSite = (t) => t.type === 'Posters' && !t.remote && t.day === day;
  const out = []; const seen = new Set();
  const add = (t) => { if (t && !seen.has(t.id)) { seen.add(t.id); out.push(t); } };
  for (const th of themes) add(data.themes.find(x => x.id === th)?.focus.map(id => data.byId.get(id)).find(t => t && onSite(t)));
  for (const th of data.themes.filter(x => !themes.includes(x.id))) {
    if (out.length >= 5) break;
    add(th.focus.map(id => data.byId.get(id)).find(t => t && onSite(t)));
  }
  // Not enough in the top picks: fill with other on-site posters from fields not yet on the walk.
  for (const t of data.talks) {
    if (out.length >= 5) break;
    if (onSite(t) && !out.some(o => o.theme === t.theme)) add(t);
  }
  for (const t of data.talks) { if (out.length >= 5) break; if (onSite(t)) add(t); }
  return out.slice(0, 5);
}

export default function PosterWalk({ data, profile, store, setStore, onBack, onOpenTalk }) {
  const stops = useMemo(() => pickWalk(data, profile.themes), [data, profile.themes]);
  const done = new Set(store.walked ?? []);
  const headingRef = useRef(null);
  useEffect(() => { window.scrollTo(0, 0); headingRef.current?.focus(); }, []);
  const label = (id) => data.themes.find(t => t.id === id)?.label ?? id;
  const first = stops[0];

  return (
    <main className="screen detail" aria-labelledby="walk-title">
      <div className="detail__bar"><button type="button" className="back" onClick={onBack}><span aria-hidden="true">←</span> Back</button></div>
      <header className="header">
        <h1 id="walk-title" className="t-display" tabIndex={-1} ref={headingRef}>A poster walk</h1>
        <p className="t-body muted">Five posters, about twenty minutes. Posters are the easiest place to talk at CHI: the author is standing there hoping you'll ask. Each stop comes with one question.</p>
      </header>
      {first && <div className="section__body"><Where floor={data.floors.find(f => f.id === first.floor)} room={first.room} compact /></div>}
      <ol className="section__body walk">
        {stops.map((t, i) => {
          const isDone = done.has(t.id);
          return (
            <li key={t.id} className={`walk__stop ${isDone ? 'is-done' : ''}`}>
              <span className="how__num" aria-hidden="true">{i + 1}</span>
              <div className="walk__body">
                <p className="t-caption muted">{profile.themes.includes(t.theme) ? 'Close to your work' : `A new angle · ${label(t.theme)}`} · {t.dow} {t.start}–{t.end}</p>
                <button type="button" className="walk__title" onClick={() => onOpenTalk(t)}>{shortTitle(t.title, 90)}</button>
                <p className="walk__q"><span className="sr-only">Question to ask: </span>"{QUESTIONS[i % QUESTIONS.length]}"</p>
                <Button variant={isDone ? 'primary' : 'secondary'} aria-pressed={isDone}
                  onClick={() => setStore(s => { const c = new Set(s.walked ?? []); c.has(t.id) ? c.delete(t.id) : c.add(t.id); return { ...s, walked: [...c] }; })}>
                  {isDone ? 'Visited ✓' : 'Mark as visited'}
                </Button>
              </div>
            </li>
          );
        })}
      </ol>
      {stops.length > 0 && done.size >= stops.length && <p className="section__body t-body" role="status">Walk done. Five conversations you didn't have to plan.</p>}
    </main>
  );
}
