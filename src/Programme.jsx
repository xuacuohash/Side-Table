import { useDeferredValue, useMemo, useState } from 'react';
import { Icon, Cover } from './components.jsx';
import { allTables } from './Tables.jsx';

const PAGE = 30;
const typeLabel = (t) => ({ Posters: 'Poster', 'Interactive Demos': 'Demo', Journals: 'Journal', Panels: 'Panel', 'Meet-Ups': 'Meet-up' }[t] ?? t);

export default function Programme({ data, store, saved, onOpenTalk, view, setView }) {
  const [q, setQ] = useState('');
  const [day, setDay] = useState(0);
  const [limit, setLimit] = useState(PAGE);
  const query = useDeferredValue(q);

  const days = useMemo(() => [...new Map(data.talks.map(t => [t.day, t.dow])).entries()].sort((a, b) => a[0] - b[0]), [data]);
  const index = useMemo(() => data.talks.map(t => [t, `${t.title} ${t.session} ${t.authors.join(' ')} ${t.room} ${t.abstract}`.toLowerCase()]), [data]);

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    return index.filter(([t, hay]) => (!day || t.day === day) && terms.every(w => hay.includes(w))).map(([t]) => t)
      .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  }, [index, query, day]);

  const myDay = useMemo(() => {
    const joined = new Set(store.joined ?? []);
    const talks = data.talks.filter(t => saved.has(t.id)).map(t => ({ kind: 'talk', day: t.day, dow: t.dow, start: t.start, t }));
    const tables = allTables(store).filter(t => joined.has(t.id)).map(t => ({ kind: 'table', day: t.day, dow: days.find(d => d[0] === t.day)?.[1], start: t.start, t }));
    return [...talks, ...tables].sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  }, [data, store, saved, days]);

  return (
    <main className="screen" aria-labelledby="prog-title">
      <header className="header">
        <h1 id="prog-title" className="t-display">Programme</h1>
        <div className="segmented" role="tablist" aria-label="Programme view">
          {[['search', 'Search'], ['myday', `My day · ${myDay.length}`]].map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={view === id} className="segmented__btn" onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
      </header>

      {view === 'search' ? (
        <section className="section__body prog">
          <label className="search search--input">
            <Icon name="search" size={18} />
            <span className="sr-only">Search the programme</span>
            <input type="search" value={q} onChange={e => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Talks, people, topics or rooms" />
          </label>
          <div className="daychips" role="group" aria-label="Filter by day">
            <button type="button" className={`choice ${day === 0 ? 'is-on' : ''}`} aria-pressed={day === 0} onClick={() => setDay(0)}>All days</button>
            {days.map(([d, dow]) => (
              <button key={d} type="button" className={`choice ${day === d ? 'is-on' : ''}`} aria-pressed={day === d} onClick={() => { setDay(d); setLimit(PAGE); }}>{dow}</button>
            ))}
          </div>
          <p className="t-caption muted" aria-live="polite">{results.length.toLocaleString()} {results.length === 1 ? 'result' : 'results'}</p>
          <ul className="rows">
            {groupBySlot(results.slice(0, limit)).map(g => (
              <li key={g.key} className="slot">
                <h2 className="slot__head"><span className="t-micro">{g.dow} · {g.start}–{g.end}</span><span className="t-caption muted">{g.items.length} in this list</span></h2>
                <ul className="rows">
                  {g.items.map(t => <Row key={t.id} t={t} saved={saved.has(t.id)} onOpen={onOpenTalk} hideTime />)}
                </ul>
              </li>
            ))}
          </ul>
          {results.length > limit && <button type="button" className="section__action" onClick={() => setLimit(limit + PAGE)}>Show more</button>}
        </section>
      ) : (
        <section className="section__body prog" aria-label="My day">
          {myDay.length === 0
            ? <p className="t-body muted">Nothing here yet. Tap "Add to my day" on a talk, or join a table.</p>
            : <ul className="rows">
                {myDay.map((x, i) => {
                  const newDay = i === 0 || myDay[i - 1].day !== x.day;
                  return (
                    <li key={x.kind + x.t.id} className="rows__item">
                      {newDay && <h2 className="t-h3 rows__day">{x.dow} · Day {x.day}</h2>}
                      {x.kind === 'talk'
                        ? <RowButton t={x.t} saved onOpen={onOpenTalk} />
                        : <div className="row row--table"><span className="row__time">{x.start}</span><span><span className="t-micro onboard__kicker">Side table · {x.t.table}</span><span className="t-body row__title">{x.t.question}</span></span></div>}
                    </li>
                  );
                })}
              </ul>}
        </section>
      )}
    </main>
  );
}

const Row = ({ t, saved, onOpen, hideTime }) => <li className="rows__item"><RowButton t={t} saved={saved} onOpen={onOpen} hideTime={hideTime} /></li>;

// The feed only has session times, so talks are grouped by session slot rather than shown with a misleading exact time.
function groupBySlot(list) {
  const out = []; let cur = null;
  for (const t of list) {
    const key = `${t.day}-${t.start}-${t.end}`;
    if (!cur || cur.key !== key) { cur = { key, dow: t.dow, start: t.start, end: t.end, items: [] }; out.push(cur); }
    cur.items.push(t);
  }
  return out;
}

function RowButton({ t, saved, onOpen, hideTime }) {
  return (
    <button type="button" className="row" onClick={() => onOpen(t)}>
      {!hideTime && <span className="row__time">{t.dow}<br />{t.start}</span>}
      <span className="row__main">
        <span className="t-body row__title clamp-2">{t.title}</span>
        <span className="t-caption muted clamp-2">{t.remote ? 'Video ' + typeLabel(t.type).toLowerCase() : typeLabel(t.type)} · {t.session} · {t.room}</span>
      </span>
      {t.video && <Cover id={t.video} small />}
      {saved && <span className="row__saved" aria-label="In my day"><Icon name="check" size={16} /></span>}
    </button>
  );
}
