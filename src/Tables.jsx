import { useEffect, useRef, useState } from 'react';
import { Button, SectionHeader, TableCard } from './components.jsx';
import Where, { floorOf } from './Where.jsx';
import { tables as seedTables, demoNow, authorTables } from './data/curated.js';
import { shortTitle } from './components.jsx';

const TABLE_SPOTS = ['by the coffee station', 'near the main stairs', 'by the poster hall'];

export function allTables(store) {
  return [...seedTables, ...(store.tables ?? [])];
}

export default function Tables({ data, store, setStore, draft, clearDraft, embedded, onOpenTalk }) {
  const [open, setOpen] = useState(null);
  const [showAllMine, setShowAllMine] = useState(false);
  const joined = new Set(store.joined ?? []);
  const list = allTables(store);
  // Some breaks in the feed sit inside a longer break (e.g. 10:35–10:50 inside 10:30–11:15); keep only the outer one.
  const coffee = data.breaks.filter(b => b.kind === 'Coffee break');
  const upcoming = coffee
    .filter(b => !coffee.some(o => o !== b && o.day === b.day && o.start <= b.start && o.end >= b.end && (o.start < b.start || o.end > b.end)))
    .filter(b => b.day > demoNow.day || (b.day === demoNow.day && b.start > demoNow.time));
  // You can be at one table per break.
  const clashFor = (day, start, exceptId) => list.find(t => joined.has(t.id) && t.id !== exceptId && t.day === day && t.start === start);
  const groups = upcoming.map(b => ({ b, items: list.filter(t => t.day === b.day && t.start === b.start) })).filter(g => g.items.length);
  const mine = list.filter(t => joined.has(t.id))
    .sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  const MINE_PREVIEW = 2;
  const mineShown = showAllMine ? mine : mine.slice(0, MINE_PREVIEW);

  const toggleJoin = (id) => setStore(s => {
    const cur = new Set(s.joined ?? []); cur.has(id) ? cur.delete(id) : cur.add(id);
    return { ...s, joined: [...cur] };
  });

  const switchTo = (fromId, toId) => setStore(s => ({ ...s, joined: [...(s.joined ?? []).filter(x => x !== fromId), toId] }));

  const start = ({ question, slot }) => {
    const [day, time] = slot.split('|');
    const id = 'mine-' + Date.now();
    const n = (store.tables ?? []).length;
    const clash = clashFor(+day, time);
    setStore(s => ({ ...s, tables: [...(s.tables ?? []), { id, day: +day, start: time, table: `Table ${11 + n}`, near: TABLE_SPOTS[n % 3], people: 1, question, mine: true }],
      joined: [...(s.joined ?? []).filter(x => x !== clash?.id), id] }));
    clearDraft();
  };

  return (
    <div className="tables">
      <p className="section__body t-body muted">Small, optional meet-ups at coffee breaks. Three to five people, about fifteen minutes, one question to start.</p>

      {draft != null && <StartTable question={draft} breaks={upcoming} onStart={start} onCancel={clearDraft} clashFor={clashFor} />}

      {mine.length > 0 && (
        <section className="section" aria-labelledby="mine-h">
          <SectionHeader id="mine-h" title="Your tables" subtitle="Tap a table to see where it is and how to say hello." />
          <ul className="section__body stack" id="mine-list">
            {mineShown.map(t => <li key={t.id}><TableCard table={t} dow={dowOf(data, t.day)} joined onJoin={() => setOpen(t)} onOpen={() => setOpen(t)} /></li>)}
          </ul>
          {mine.length > MINE_PREVIEW && (
            <div className="section__body">
              <Button variant="secondary" aria-expanded={showAllMine} aria-controls="mine-list" onClick={() => setShowAllMine(v => !v)}>
                {showAllMine ? 'Show fewer' : `Show ${mine.length - MINE_PREVIEW} more ${mine.length - MINE_PREVIEW === 1 ? 'table' : 'tables'}`}
              </Button>
            </div>
          )}
        </section>
      )}

      <details className="section__body fold">
        <summary className="fold__head">
          <span className="fold__text">
            <span className="t-h2">Hosted by authors</span>
            <span className="t-caption muted">{authorTables.length} small tables opened by authors. First-time attendees are seated first.</span>
          </span>
        </summary>
        <ul className="rows rows--cards fold__body">
          {authorTables.map(a => {
            const t = data.byId.get(a.talkId); if (!t) return null;
            const asked = (store.seatRequests ?? []).includes(a.id);
            return (
              <li key={a.id} className="rows__item">
                <button type="button" className="row" onClick={() => onOpenTalk?.(t)}>
                  <span className="row__main">
                    <span className="t-micro">{dowOf(data, a.day)} {a.start} · {a.seats} seats{asked ? ' · you asked' : ''}</span>
                    <span className="t-body row__title clamp-2">{shortTitle(t.title, 80)}</span>
                    <span className="t-caption muted">{a.near}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </details>

      {groups.map(({ b, items }) => {
        const rest = items.filter(t => !joined.has(t.id));
        if (!rest.length) return null;
        const mineHere = clashFor(b.day, b.start);
        return (
        <section key={b.day + b.start} className="section" aria-labelledby={`g-${b.day}-${b.start}`}>
          <SectionHeader id={`g-${b.day}-${b.start}`} title={`${b.dow} · ${b.start}`}
            subtitle={`Day ${b.day} coffee break, until ${b.end}` + (mineHere ? `. You're at ${mineHere.table} for this break.` : '')} />
          <ul className="section__body stack">
            {rest.map(t => (
              <li key={t.id}><TableCard table={t} dow={b.dow} joined={false} onJoin={() => { if (!clashFor(t.day, t.start)) toggleJoin(t.id); setOpen(t); }} onOpen={() => setOpen(t)} /></li>
            ))}
          </ul>
        </section>
        );
      })}

      <div className="section__body">
        {draft == null && <StartTable compact breaks={upcoming} onStart={start} clashFor={clashFor} />}
      </div>

      {open && <TableSheet table={open} dow={dowOf(data, open.day)} joined={joined.has(open.id)} floor={floorOf(data, open.near)}
        clash={joined.has(open.id) ? null : clashFor(open.day, open.start, open.id)}
        onSwitch={(from) => switchTo(from.id, open.id)}
        onToggle={() => toggleJoin(open.id)} onClose={() => setOpen(null)} />}
    </div>
  );
}

const dowOf = (data, day) => data.breaks.find(b => b.day === day)?.dow ?? '';

function StartTable({ question = '', breaks, onStart, onCancel, compact, clashFor }) {
  const [q, setQ] = useState(question);
  const [slot, setSlot] = useState(breaks[0] ? `${breaks[0].day}|${breaks[0].start}` : '');
  const [openForm, setOpenForm] = useState(!compact);
  useEffect(() => setQ(question), [question]);
  if (!openForm) return <Button variant="secondary" onClick={() => setOpenForm(true)}>Start a table with your own question</Button>;
  return (
    <form className="card start" onSubmit={(e) => { e.preventDefault(); if (q.trim() && slot) { onStart({ question: q.trim(), slot }); setQ(''); if (compact) setOpenForm(false); } }}>
      <h2 className="t-h3">Start a table</h2>
      <label htmlFor="tq" className="t-micro">Starter question</label>
      <textarea id="tq" rows={2} maxLength={120} value={q} onChange={e => setQ(e.target.value)} placeholder="A question people can answer in a minute" />
      <label htmlFor="ts" className="t-micro">When</label>
      <select id="ts" className="input" value={slot} onChange={e => setSlot(e.target.value)}>
        {breaks.map(b => <option key={b.day + b.start} value={`${b.day}|${b.start}`}>Day {b.day} · {b.dow} {b.start}</option>)}
      </select>
      {(() => { const [d, t] = slot.split('|'); const c = clashFor?.(+d, t); return c && <p className="t-caption" role="status">You're at {c.table} for this break. Starting this table moves you here, as host.</p>; })()}
      <p className="t-caption muted">We pick a spot near the coffee and show your table to people who share the thought.</p>
      <div className="sheet__actions">
        {(onCancel || compact) && <Button variant="secondary" onClick={() => (onCancel ? onCancel() : setOpenForm(false))}>Cancel</Button>}
        <Button type="submit" disabled={!q.trim()}>Start table</Button>
      </div>
    </form>
  );
}

function TableSheet({ table, dow, joined, onToggle, onClose, floor, clash, onSwitch }) {
  const ref = useRef(null);
  const [confirming, setConfirming] = useState(false);
  const [lost, setLost] = useState(false);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.open && d.close(); }, []);
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="ts-h" onClose={onClose} onCancel={onClose}>
      <div className="sheet__inner">
        <p className="t-micro onboard__kicker">Day {table.day} · {dow} {table.start} · {table.table}</p>
        <h2 id="ts-h" className="t-h2">{joined ? 'You are at this table' : 'Join this table?'}</h2>
        <figure className="napkin">
          <figcaption className="t-caption muted">Starter question</figcaption>
          <blockquote className="t-hand">{table.question}</blockquote>
        </figure>
        <ul className="tips">
          <li><strong>Where:</strong> {table.table}, {table.near}. Look for the yellow cup sign.</li>
          <li><strong>Saying hello:</strong> "Is this the side table?" is the whole introduction.</li>
          <li><strong>Leaving:</strong> stay fifteen minutes or five. "I'm heading to the next talk, lovely to meet you" is always fine.</li>
        </ul>
        {floor && <Where floor={floor} room={`${table.table}, ${table.near}`} />}
        <button type="button" className="section__action" aria-expanded={lost} onClick={() => setLost(v => !v)} style={{ alignSelf: 'flex-start' }}>I can't find it</button>
        {lost && (
          <ul className="tips" aria-label="Finding your table">
            <li>Side tables are standing tables with a <strong>yellow cup sign</strong> and the table number.</li>
            <li>Go to the coffee station closest to {table.near.replace(/^(near|by) (the )?/, '')}; the tables are within sight of it.</li>
            <li>Any student volunteer can point you to the side tables.</li>
            <li>Running late is fine. Tables stay for the whole break.</li>
          </ul>
        )}
        {clash && <p className="t-body clash" role="status">You're already at <strong>{clash.table}</strong> for this break. You can be at one table per break, so joining this one moves you here.</p>}
        <p className="t-caption muted">{table.people + (joined && !table.mine ? 1 : 0)} people so far · only your first name is shown, if you gave one.</p>
        {confirming ? (
          <div className="confirm" role="alertdialog" aria-labelledby="confirm-h">
            <p id="confirm-h" className="t-body"><strong>Leave this table?</strong> Your spot opens up for someone else. Nobody is told who left.</p>
            <div className="sheet__actions">
              <Button variant="secondary" onClick={() => setConfirming(false)} autoFocus>Stay</Button>
              <Button onClick={() => { onToggle(); setConfirming(false); ref.current.close(); }}>Yes, leave</Button>
            </div>
          </div>
        ) : (
          <div className="sheet__actions">
            {joined
              ? <><Button variant="secondary" onClick={() => setConfirming(true)}>Leave this table</Button><Button onClick={() => ref.current.close()}>See you there</Button></>
              : clash
                ? <><Button variant="secondary" onClick={() => ref.current.close()}>Keep {clash.table}</Button><Button onClick={() => onSwitch(clash)}>Switch to {table.table}</Button></>
                : <><Button variant="secondary" onClick={() => ref.current.close()}>Not now</Button><Button onClick={() => onToggle()}>Join table</Button></>}
          </div>
        )}
      </div>
    </dialog>
  );
}
