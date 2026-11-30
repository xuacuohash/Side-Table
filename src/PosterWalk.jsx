import { useMemo } from 'react';
import { Button, shortTitle } from './components.jsx';
import Where from './Where.jsx';
import PosterPreview from './PosterPreview.jsx';
import { demoNow } from './data/curated.js';

const QUESTIONS = [
  'Can you walk me through it?',
  'What surprised you most?',
  'What would you try next?',
  'Who should I talk to about this?',
  'What was the hardest part to get right?',
];

// Walks are cut from one ordered list of today's on-site posters: two close to your areas, then three
// from other fields, repeating. Each new walk takes the next five, so every walk is different.
export function walkOrder(data, themes) {
  const day = demoNow.day;
  const onSite = data.talks.filter(t => t.type === 'Posters' && !t.remote && t.day === day);
  const rank = new Map(); data.themes.forEach(th => th.focus.forEach((id, i) => rank.set(id, i)));
  const byTheme = {};
  for (const t of onSite) (byTheme[t.theme] ??= []).push(t);
  for (const k in byTheme) byTheme[k].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  const mine = themes.filter(t => byTheme[t]?.length), others = Object.keys(byTheme).filter(t => !themes.includes(t));
  const out = []; let mi = 0, oi = 0;
  const take = (k) => { const q = byTheme[k]; return q && q.length ? q.shift() : null; };
  while (out.length < onSite.length) {
    let added = 0;
    for (let i = 0; i < 2; i++) { const t = mine.length ? take(mine[mi++ % mine.length]) : null; if (t) { out.push(t); added++; } }
    for (let i = 0; i < 3; i++) { const t = others.length ? take(others[oi++ % others.length]) : null; if (t) { out.push(t); added++; } }
    if (!added) { for (const k in byTheme) while (byTheme[k].length) out.push(byTheme[k].shift()); }
  }
  return out;
}

export default function PosterWalk({ data, profile, store, setStore, onOpenTalk }) {
  const order = useMemo(() => walkOrder(data, profile.themes), [data, profile.themes]);
  const rounds = Math.max(1, Math.ceil(order.length / 5));
  const round = (store.walkRound ?? 0) % rounds;
  const stops = order.slice(round * 5, round * 5 + 5);
  const nextWalk = () => { setStore(s => ({ ...s, walkRound: ((s.walkRound ?? 0) + 1) % rounds })); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const done = new Set(store.walked ?? []);
  const label = (id) => data.themes.find(t => t.id === id)?.label ?? id;
  const first = stops[0];

  return (
    <div className="walkpage">
      <div className="section__body walk__intro">
        <p className="t-body muted">Five posters, about twenty minutes. Posters are the easiest place to talk at CHI: the author is standing there hoping you'll ask. Each stop comes with one question.</p>
        <p className="t-caption muted">Walk {round + 1} of {rounds} · {order.length} posters on site today · <button type="button" className="section__action" style={{ fontSize: 14 }} onClick={nextWalk}>Different posters</button></p>
      </div>
      {first && <div className="section__body"><Where data={data} floor={data.floors.find(f => f.id === first.floor)} room={first.room} /></div>}
      <div className="gallery" role="region" aria-label="Poster walk, swipe sideways">
        <ol className="gallery__wall">
          {stops.map((t, i) => {
            const isDone = done.has(t.id);
            return (
              <li key={t.id} className={`gallery__stop ${isDone ? 'is-done' : ''}`}>
                <span className="gallery__num" aria-hidden="true">{i + 1}</span>
                <button type="button" className="gallery__frame" onClick={() => onOpenTalk(t)} aria-label={`Stop ${i + 1}: ${t.title}. Open details.`}>
                  <PosterPreview talk={t} />
                </button>
                <div className="gallery__caption">
                  <p className="t-caption muted">{profile.themes.includes(t.theme) ? 'Close to your work' : `A new angle · ${label(t.theme)}`}</p>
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
      </div>
      <p className="section__body t-caption muted">Previews are laid out from each poster's title and abstract. The real poster is in the hall: {first ? first.room.replace('Area 1 + 2 + 3: ', 'Hall, ') : ''}.</p>
      {stops.length > 0 && stops.every(t => done.has(t.id)) && (
        <div className="section__body"><div className="confirm" role="status">
          <p className="t-body"><strong>Walk done.</strong> Five conversations you didn't have to plan.</p>
          <Button onClick={nextWalk}>Start another walk</Button>
        </div></div>
      )}
    </div>
  );
}
