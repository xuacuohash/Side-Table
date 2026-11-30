import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Chip, Icon, shortTitle } from './components.jsx';
import { boardNotes, demoReplies } from './data/curated.js';

const ASKS = ['Feedback', 'People working on this', 'Talks I should see'];
const TILTS = [-1.5, 1, -0.5, 1.5, -1, 0.5];
const THEME_TILE = { emotion: 'blue', ai: 'lilac', access: 'sage', health: 'peach', xr: 'sand', social: 'blue', learning: 'sage', methods: 'peach' };

export default function Board({ data, store, setStore, onOpenTalk }) {
  const [filter, setFilter] = useState('for-you');
  const [pinning, setPinning] = useState(false);
  const [picking, setPicking] = useState(null);
  const themeLabel = (id) => data.themes.find(t => t.id === id)?.label ?? id;
  const mine = store.notes ?? [];
  const talkTo = new Set(store.talkTo ?? []);
  const sent = store.sentPicks ?? {};
  const reported = new Set(store.reported ?? []);
  const notes = boardNotes.filter(n => !reported.has(n.id) && (filter === 'all' || store.profile.themes.includes(n.theme)));

  // Prototype only: a demo reply "arrives" a few seconds after you pin a note.
  useEffect(() => {
    const pending = mine.find(n => !n.demoDelivered);
    if (!pending) return;
    const t = setTimeout(() => setStore(s => ({ ...s, notes: s.notes.map(n => n.id === pending.id ? { ...n, demoDelivered: true, replies: demoReplies } : n) })), 4000);
    return () => clearTimeout(t);
  }, [mine]);

  return (
    <div className="board">
      <div className="section__body board__intro">
        <p className="t-body muted">Pin what you are working on, or stuck on. Others can offer a chat or pick a talk for you. <strong>Only you see the replies.</strong> No likes, no rankings.</p>
        <Button onClick={() => setPinning(true)}>Pin a note</Button>
      </div>

      {mine.map(n => (
        <section key={n.id} className="section__body" aria-label="Your note">
          <article className="note note--mine">
            <p className="t-micro onboard__kicker">Your note · {themeLabel(n.theme)}</p>
            <p className="t-h3">{n.text}</p>
            <div className="note__asks">{n.asks.map(a => <Chip key={a} tone="lilac">{a}</Chip>)}</div>
            <div className="replies" aria-live="polite">
              <p className="t-micro">Replies, only visible to you</p>
              {!n.replies?.length && <p className="t-caption muted">Nothing yet. People usually reply between sessions.</p>}
              {n.replies?.map((r, i) => (
                <div key={i} className="reply">
                  {r.kind === 'pick' ? (
                    <>
                      <p className="t-caption muted">{cap(r.from)} picked a talk for you <span className="demo-tag">demo</span></p>
                      <button type="button" className="reply__talk" onClick={() => onOpenTalk(data.byId.get(r.talkId))}>{shortTitle(data.byId.get(r.talkId)?.title ?? '', 70)} →</button>
                      <p className="t-hand">{r.note}</p>
                    </>
                  ) : (
                    <p className="t-small"><strong>{cap(r.from)}</strong> would talk about this. <span className="demo-tag">demo</span></p>
                  )}
                </div>
              ))}
            </div>
            <button type="button" className="section__action" onClick={() => setStore(s => ({ ...s, notes: s.notes.filter(x => x.id !== n.id) }))}>Take my note down</button>
          </article>
        </section>
      ))}

      <div className="section__body board__filter" role="group" aria-label="Which notes to show">
        <button type="button" className={`choice ${filter === 'for-you' ? 'is-on' : ''}`} aria-pressed={filter === 'for-you'} onClick={() => setFilter('for-you')}>In your areas</button>
        <button type="button" className={`choice ${filter === 'all' ? 'is-on' : ''}`} aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>All notes</button>
      </div>

      <ul className="section__body board__list" aria-label="Notes from other attendees">
        {notes.length === 0 && <li className="t-body muted">No notes in your areas yet. Try "All notes".</li>}
        {notes.map((n, i) => (
          <li key={n.id}>
            <article className="note" style={{ '--tilt': `${TILTS[i % TILTS.length]}deg`, '--pin': `var(--tile-${THEME_TILE[n.theme]})` }}>
              <span className="note__pin" aria-hidden="true" />
              <p className="t-caption muted">{n.who} · {themeLabel(n.theme)}</p>
              <p className="t-body note__text">{n.text}</p>
              <div className="note__asks" aria-label="Asking for">{n.asks.map(a => <Chip key={a} tone="lilac">{a}</Chip>)}</div>
              {n.where && <p className="t-caption"><span aria-hidden="true">📍</span> {n.where}</p>}
              <div className="note__actions">
                <button type="button" className={`metoo ${talkTo.has(n.id) ? 'is-on' : ''}`} aria-pressed={talkTo.has(n.id)}
                  onClick={() => setStore(s => { const c = new Set(s.talkTo ?? []); c.has(n.id) ? c.delete(n.id) : c.add(n.id); return { ...s, talkTo: [...c] }; })}>
                  {talkTo.has(n.id) ? "I'd talk ✓" : "I'd talk about this"}
                </button>
                <button type="button" className="metoo" onClick={() => setPicking(n)} aria-label={sent[n.id] ? 'Talk picked' : 'Pick a talk for them'}>{sent[n.id] ? 'Picked ✓' : 'Pick a talk'}</button>
                <button type="button" className="note__report t-caption" aria-label="Report this note" onClick={() => setStore(s => ({ ...s, reported: [...(s.reported ?? []), n.id] }))}>Report</button>
              </div>
            </article>
          </li>
        ))}
      </ul>
      {reported.size > 0 && <p className="section__body t-caption" role="status">Thanks. {reported.size === 1 ? 'The note you reported is' : 'Notes you reported are'} hidden for you and sent to the CHI volunteers for review.</p>}
      <p className="section__body t-caption muted">Notes from other attendees are demo content in this prototype.</p>

      {pinning && <PinSheet themes={data.themes} defaultTheme={store.profile.themes[0]} onClose={() => setPinning(false)}
        onPin={(n) => setStore(s => ({ ...s, notes: [{ id: 'note-' + Date.now(), replies: [], ...n }, ...(s.notes ?? [])] }))} />}
      {picking && <PickSheet note={picking} data={data} onClose={() => setPicking(null)}
        onSend={(talkId, msg) => setStore(s => ({ ...s, sentPicks: { ...(s.sentPicks ?? {}), [picking.id]: { talkId, msg } } }))} />}
    </div>
  );
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function useModal(onClose) {
  const ref = useRef(null);
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.open && d.close(); }, []);
  return [ref, { onClose, onCancel: onClose }];
}

function PinSheet({ themes, defaultTheme, onPin, onClose }) {
  const [ref, handlers] = useModal(onClose);
  const [text, setText] = useState('');
  const [asks, setAsks] = useState(['Feedback']);
  const [theme, setTheme] = useState(defaultTheme ?? themes[0].id);
  const [where, setWhere] = useState('');
  const toggle = (a) => setAsks(x => x.includes(a) ? x.filter(y => y !== a) : [...x, a]);
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="pin-h" {...handlers}>
      <form className="sheet__inner" onSubmit={(e) => { e.preventDefault(); if (!text.trim() || !asks.length) return; onPin({ text: text.trim(), asks, theme, where: where.trim() }); ref.current.close(); }}>
        <h2 id="pin-h" className="t-h2">Pin a note</h2>
        <label htmlFor="pin-text" className="t-micro">What are you working on, or stuck on?</label>
        <textarea id="pin-text" rows={3} maxLength={160} value={text} onChange={e => setText(e.target.value)} placeholder="One or two sentences is plenty" />
        <fieldset className="choices"><legend className="t-micro">What would help?</legend>
          {ASKS.map(a => <label key={a} className={`choice ${asks.includes(a) ? 'is-on' : ''}`}><input type="checkbox" className="sr-only" checked={asks.includes(a)} onChange={() => toggle(a)} />{a}</label>)}
        </fieldset>
        <fieldset className="choices"><legend className="t-micro">Area</legend>
          {themes.map(t => <label key={t.id} className={`choice ${theme === t.id ? 'is-on' : ''}`}><input type="radio" name="pin-theme" className="sr-only" checked={theme === t.id} onChange={() => setTheme(t.id)} />{t.label}</label>)}
        </fieldset>
        <label htmlFor="pin-where" className="t-micro">Where can people find you? <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
        <input id="pin-where" className="input" maxLength={60} value={where} onChange={e => setWhere(e.target.value)} placeholder="e.g. my poster on Tuesday, or the side tables" />
        <p className="t-caption muted">Your note shows your area, not your name. You can take it down anytime.</p>
        <div className="sheet__actions">
          <Button variant="secondary" onClick={() => ref.current.close()}>Cancel</Button>
          <Button type="submit" disabled={!text.trim() || !asks.length}>Pin it</Button>
        </div>
      </form>
    </dialog>
  );
}

function PickSheet({ note, data, onSend, onClose }) {
  const [ref, handlers] = useModal(onClose);
  const [q, setQ] = useState('');
  const [chosen, setChosen] = useState(null);
  const [msg, setMsg] = useState('');
  const [done, setDone] = useState(false);
  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return data.talks.filter(t => t.theme === note.theme).slice(0, 5);
    return data.talks.filter(t => terms.every(w => (t.title + ' ' + t.session).toLowerCase().includes(w))).slice(0, 8);
  }, [q, data, note]);
  return (
    <dialog ref={ref} className="sheet" aria-labelledby="pick-h" {...handlers}>
      {done ? (
        <div className="sheet__inner">
          <h2 id="pick-h" className="t-h2">Sent</h2>
          <p className="t-body muted">Only they will see it. They won't see who you are unless you sign your note.</p>
          <Button onClick={() => ref.current.close()}>Done</Button>
        </div>
      ) : (
        <form className="sheet__inner" onSubmit={(e) => { e.preventDefault(); if (!chosen) return; onSend(chosen.id, msg.trim()); setDone(true); }}>
          <h2 id="pick-h" className="t-h2">Pick a talk for them</h2>
          <p className="t-small muted">"{note.text}"</p>
          <label className="search search--input"><Icon name="search" size={18} /><span className="sr-only">Search talks</span>
            <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search the programme" /></label>
          <fieldset className="pick-list"><legend className="sr-only">Choose one talk</legend>
            {results.map(t => (
              <label key={t.id} className={`pick ${chosen?.id === t.id ? 'is-on' : ''}`}>
                <input type="radio" name="pick" className="sr-only" checked={chosen?.id === t.id} onChange={() => setChosen(t)} />
                <span className="t-small" style={{ fontWeight: 500 }}>{shortTitle(t.title, 70)}</span>
                <span className="t-caption muted">{t.dow} {t.start} · {t.session}</span>
              </label>
            ))}
          </fieldset>
          <label htmlFor="pick-msg" className="t-micro">Why this one? <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
          <textarea id="pick-msg" rows={2} maxLength={120} value={msg} onChange={e => setMsg(e.target.value)} placeholder="It reminded me of your question about…" />
          <div className="sheet__actions">
            <Button variant="secondary" onClick={() => ref.current.close()}>Cancel</Button>
            <Button type="submit" disabled={!chosen}>Send</Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
