import { useDeferredValue, useMemo, useState } from 'react';
import { Icon, Cover } from './components.jsx';
import { allTables } from './Tables.jsx';
import { demoNow } from './data/curated.js';

const PAGE = 30;
const typeLabel = (t) => ({ Posters: 'Poster', 'Interactive Demos': 'Demo', Journals: 'Journal', Panels: 'Panel', 'Meet-Ups': 'Meet-up' }[t] ?? t);

export default function Programme({ data, store, saved, onOpenTalk, view }) {
  const [q, setQ] = useState('');
  const [day, setDay] = useState(demoNow.day);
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
    <>

      {view === 'search' ? (
        <section className="section__body prog">
          <label className="search search--input">
            <Icon name="search" size={18} />
            <span className="sr-only">Search the programme</span>
            <input type="search" value={q} onChange={e => { setQ(e.target.value); setLimit(PAGE); }} placeholder="Search talks, people, topics or rooms" />
          </label>
          <div className="daychips" role="group" aria-label="Filter by day">
            {query.trim() && <button type="button" className={`choice ${day === 0 ? 'is-on' : ''}`} aria-pressed={day === 0} onClick={() => setDay(0)}>All days</button>}
            {days.map(([d, dow]) => (
              <button key={d} type="button" className={`choice ${day === d ? 'is-on' : ''}`} aria-pressed={day === d} onClick={() => { setDay(d); setLimit(PAGE); }}>{dow}</button>
            ))}
          </div>
          {!query.trim() ? <Schedule data={data} day={day || demoNow.day} saved={saved} store={store} onOpenTalk={onOpenTalk} /> : <>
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
          </>}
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
    </>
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

const TYPE_ORDER = { 'Plenary and Keynote': 0, Paper: 1, Journals: 1, Panels: 2, 'Meet-Ups': 3, Workshop: 4, Course: 4, Posters: 5, 'Interactive Demos': 6 };

// The full schedule for one day: time slots, the sessions in each, and the breaks in between.
function Schedule({ data, day, saved, store, onOpenTalk }) {
  const slots = useMemo(() => {
    const map = new Map();
    for (const t of data.talks) {
      if (t.day !== day || t.remote) continue;
      const sk = `${t.start}-${t.end}`;
      if (!map.has(sk)) map.set(sk, { start: t.start, end: t.end, sessions: new Map() });
      const ss = map.get(sk).sessions;
      const key = t.session + '|' + t.room;
      if (!ss.has(key)) ss.set(key, { name: t.session, room: t.room, type: t.type, talks: [] });
      ss.get(key).talks.push(t);
    }
    const out = [...map.values()].map(s => ({ ...s, sessions: [...s.sessions.values()].sort((a, b) => (TYPE_ORDER[a.type] ?? 9) - (TYPE_ORDER[b.type] ?? 9) || a.name.localeCompare(b.name)) }));
    const dayBreaks = data.breaks.filter(b => b.day === day);
    // The feed nests a few short breaks inside longer ones; show only the outer break.
    const breaks = dayBreaks.filter(b => !dayBreaks.some(o => o !== b && o.start <= b.start && o.end >= b.end && (o.start !== b.start || o.end !== b.end)))
      .map(b => ({ ...b, isBreak: true }));
    return [...out, ...breaks].sort((a, b) => a.start.localeCompare(b.start) || (a.isBreak ? 1 : -1));
  }, [data, day]);
  const tables = allTables(store);

  return (
    <ol className="schedule" aria-label="Schedule for the day">
      {slots.map(s => s.isBreak ? (
        <li key={'b' + s.start} className="schedule__break">
          <span className="t-micro">{s.start}–{s.end}</span>
          <span className="t-body">{s.kind}{(() => { const n = tables.filter(t => t.day === day && t.start === s.start).length; return n ? ` · ${n} side ${n === 1 ? 'table' : 'tables'} open in Square` : ''; })()}</span>
        </li>
      ) : (
        <li key={s.start + s.end} className="slot">
          <h2 className="slot__head"><span className="t-micro">{s.start}–{s.end}</span><span className="t-caption muted">{s.sessions.length} {s.sessions.length === 1 ? 'session' : 'sessions'}</span></h2>
          <ul className="sessions">
            {s.sessions.map(se => (
              <li key={se.name + se.room}>
                <details className="session">
                  <summary>
                    <span className="session__name">{se.name}</span>
                    <span className="t-caption muted">{typeLabel(se.type)} · {se.room.replace('Area 1 + 2 + 3: ', 'Hall · ')} · {se.talks.length}</span>
                  </summary>
                  <ul className="rows">
                    {se.talks.map(t => <Row key={t.id} t={t} saved={saved.has(t.id)} onOpen={onOpenTalk} hideTime />)}
                  </ul>
                </details>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
