import { useEffect, useRef, useState } from 'react';
import { Button, Chip, Cover, SectionHeader } from './components.jsx';
import Where from './Where.jsx';
import { allTables } from './Tables.jsx';
import { angles, thoughts as seedThoughts, leaveTargets, authorTables, tableNotes } from './data/curated.js';

const TABLE_THRESHOLD = 3;

export default function TalkDetail({ data, talk, saved, onToggleSave, onBack, store, setStore, onStartTable, onNavigate }) {
  const [notice, setNotice] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [draft, setDraft] = useState('');
  const [leaving, setLeaving] = useState(false);
  const headingRef = useRef(null);

  useEffect(() => { window.scrollTo(0, 0); headingRef.current?.focus(); }, [talk.id]);

  const angle = Object.values(angles).flat().find(a => a.id === talk.id);
  const mine = (store.thoughts ?? []).filter(t => t.talkId === talk.id);
  const meToo = new Set(store.meToo ?? []);
  const list = [...mine.map(t => ({ ...t, mine: true, meToo: 0 })), ...(seedThoughts[talk.id] ?? [])]
    .map(t => ({ ...t, count: t.meToo + (meToo.has(t.id) ? 1 : 0) }));
  const ripe = list.find(t => t.count >= TABLE_THRESHOLD && meToo.has(t.id));
  const leftHere = (store.left ?? []).find(l => l.talkId === talk.id);

  const toggleMeToo = (id) => setStore(s => {
    const cur = new Set(s.meToo ?? []); cur.has(id) ? cur.delete(id) : cur.add(id);
    return { ...s, meToo: [...cur] };
  });
  const share = (e) => {
    e.preventDefault();
    const text = draft.trim(); if (!text) return;
    const id = 'me-' + Date.now();
    setStore(s => ({ ...s, thoughts: [...(s.thoughts ?? []), { id, talkId: talk.id, text }] }));
    setDraft('');
    // Prototype only: simulate two people at the talk echoing the thought, and one of them opening a table.
    // In a deployed version this would arrive from the server.
    setTimeout(() => {
      setStore(s => ({ ...s, echoes: { ...(s.echoes ?? {}), [id]: 2 } }));
      setNotice({ id, text });
    }, 3500);
  };
  const joinEcho = () => {
    const tid = 'echo-' + notice.id;
    setStore(s => ({ ...s,
      tables: [...(s.tables ?? []).filter(t => t.id !== tid), { id: tid, day: 2, start: '10:30', table: 'Table 12', near: 'by the window seats', people: 2, question: notice.text }],
      // one table per break: joining this one replaces any other table at the same break
      joined: [...new Set([...(s.joined ?? []).filter(j => !allTables(s).some(t => t.id === j && t.day === 2 && t.start === '10:30')), tid])] }));
    setNotice(null); onNavigate?.('tables');
  };

  const short = talk.abstract.length > 320 && !expanded;
  const authors = talk.authors.join(', ') + (talk.moreAuthors ? ` and ${talk.moreAuthors} more` : '');

  return (
    <main className="screen detail">
      {notice && (
        <div className="notice" role="status">
          <p className="t-small"><strong>2 people said “me too” to your thought.</strong> One of them started a side table for the 10:30 break.</p>
          <div className="notice__actions">
            <button type="button" className="notice__go" onClick={joinEcho}>See the table</button>
            <button type="button" className="notice__later" onClick={() => setNotice(null)}>Later</button>
          </div>
        </div>
      )}
      <div className="detail__bar">
        <button type="button" className="back" onClick={onBack}><span aria-hidden="true">←</span> Back</button>
      </div>

      <header className="detail__head">
        <div className="detail__meta">
          <Chip tone="dark">{talk.dow} {talk.start}–{talk.end}</Chip>
          <Chip tone="lilac">{talk.room}</Chip>
          <Chip tone="lilac">{talk.type === 'Posters' ? 'Poster' : talk.type === 'Interactive Demos' ? 'Demo' : talk.type}</Chip>
        </div>
        <h1 className="t-h1" tabIndex={-1} ref={headingRef}>{talk.title}</h1>
        <p className="t-caption muted">{authors}</p>
        <p className="t-caption">Session: {talk.session}</p>
      </header>

      {angle && (
        <aside className="bridge" aria-label="Why this is on your list">
          <Chip>Shared thread · {angle.thread}</Chip>
          <p className="t-body">{angle.bridge}</p>
        </aside>
      )}

      {talk.video && (
        <div className="section__body">
          <a className="detail__video" href={`https://www.youtube.com/watch?v=${talk.video}`} target="_blank" rel="noreferrer">
            <Cover id={talk.video} />
            <span className="section__action">Watch the presentation video ↗</span>
          </a>
        </div>
      )}

      <section className="section__body detail__abstract" aria-label="Abstract">
        <p className={`t-body ${short ? 'clamp-6' : ''}`}>{talk.abstract}</p>
        {talk.abstract.length > 320 && (
          <button type="button" className="section__action" onClick={() => setExpanded(v => !v)} aria-expanded={expanded}>
            {expanded ? 'Show less' : 'Read the full abstract'}
          </button>
        )}
      </section>

      <div className="section__body detail__actions">
        <Button onClick={() => onToggleSave(talk.id)} aria-pressed={saved}>{saved ? 'Added to my day' : 'Add to my day'}</Button>
        <Button variant="secondary" onClick={() => setLeaving(true)}>{leftHere ? 'Left for someone' : 'Leave it for someone'}</Button>
        {talk.doi && <a className="section__action detail__doi" href={talk.doi} target="_blank" rel="noreferrer">Open in ACM Digital Library ↗</a>}
      </div>

      <div className="section__body">
        {talk.remote
          ? <p className="t-body muted">This is a remote video presentation. Watch it online any time.</p>
          : <Where data={data} floor={data.floors.find(f => f.id === talk.floor)} room={talk.room} />}
      </div>

      <AuthorTable talk={talk} store={store} setStore={setStore} data={data} />

      <section className="section" aria-labelledby="thoughts-h">
        <SectionHeader id="thoughts-h" title="Thoughts" subtitle="Short notes from people at this talk. No names, just ideas." />
        <div className="section__body thoughts">
          {ripe && (
            <div className="card ripe" role="status">
              <p className="t-body"><strong>{ripe.count} people</strong> are thinking about the same thing.</p>
              <Button onClick={() => onStartTable(ripe.text)}>Start a coffee table</Button>
            </div>
          )}
          {list.length === 0 && <p className="t-small muted">No thoughts yet. Yours could be the first.</p>}
          <ul className="thought-list">
            {list.map(t => (
              <li key={t.id} className="card thought">
                <p className="t-body">{t.text}</p>
                <div className="thought__foot">
                  <span className="t-caption muted">{t.mine ? (store.echoes?.[t.id] ? `You · ${store.echoes[t.id]} people said me too` : 'You') : 'Someone here'}</span>
                  {!t.mine && (
                    <button type="button" className={`metoo ${meToo.has(t.id) ? 'is-on' : ''}`} aria-pressed={meToo.has(t.id)} onClick={() => toggleMeToo(t.id)}>
                      Me too · {t.count}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <form className="compose" onSubmit={share}>
            <label htmlFor="thought" className="t-micro">Share a thought or question</label>
            <textarea id="thought" rows={3} maxLength={200} value={draft} onChange={e => setDraft(e.target.value)}
              placeholder="What did this make you think of?" />
            <div className="compose__foot">
              <span className="t-caption muted" aria-live="polite">{200 - draft.length} characters left</span>
              <Button type="submit" disabled={!draft.trim()}>Share</Button>
            </div>
          </form>
        </div>
      </section>

      {leaving && <LeaveSheet talk={talk} onClose={() => setLeaving(false)}
        onLeave={(entry) => { setStore(s => ({ ...s, left: [...(s.left ?? []).filter(l => l.talkId !== talk.id), entry] })); }} existing={leftHere} />}
    </main>
  );
}

function LeaveSheet({ talk, onClose, onLeave, existing }) {
  const ref = useRef(null);
  const [target, setTarget] = useState(existing?.target ?? '');
  const [note, setNote] = useState(existing?.note ?? '');
  const [done, setDone] = useState(false);

  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.open && d.close(); }, []);

  const submit = (e) => {
    e.preventDefault();
    if (!target) return;
    onLeave({ talkId: talk.id, target, note: note.trim(), at: Date.now() });
    setDone(true);
  };

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="leave-h" onClose={onClose} onCancel={onClose}>
      {done ? (
        <div className="sheet__inner">
          <h2 id="leave-h" className="t-h2">Left at the counter</h2>
          <p className="t-body muted">Someone in <strong>{target}</strong> who hasn't found this talk yet will see it, with your note. They won't see who you are.</p>
          <Button onClick={() => ref.current.close()}>Done</Button>
        </div>
      ) : (
        <form className="sheet__inner" onSubmit={submit}>
          <h2 id="leave-h" className="t-h2">Leave it for someone</h2>
          <p className="t-small muted">Like a coffee paid forward. Pick who might enjoy this talk and add a short note.</p>
          <fieldset className="choices">
            <legend className="t-micro">Someone working on</legend>
            {leaveTargets.map(t => (
              <label key={t} className={`choice ${target === t ? 'is-on' : ''}`}>
                <input type="radio" name="target" value={t} checked={target === t} onChange={() => setTarget(t)} className="sr-only" />
                {t}
              </label>
            ))}
          </fieldset>
          <label htmlFor="note" className="t-micro">Your note (optional)</label>
          <textarea id="note" rows={3} maxLength={140} value={note} onChange={e => setNote(e.target.value)} placeholder="Why might they like it?" />
          <div className="sheet__actions">
            <Button variant="secondary" onClick={() => ref.current.close()}>Cancel</Button>
            <Button type="submit" disabled={!target}>Leave it</Button>
          </div>
        </form>
      )}
    </dialog>
  );
}

function AuthorTable({ talk, store, setStore, data }) {
  const at = authorTables.find(a => a.talkId === talk.id);
  const requested = (store.seatRequests ?? []).includes(at?.id);
  const following = (store.following ?? []).includes(at?.id);
  const notes = at && tableNotes[at.id];
  const dow = at && data.breaks.find(b => b.day === at.day)?.dow;
  return (
    <section className="section" aria-labelledby="authors-h">
      <SectionHeader id="authors-h" title="Meet the authors" subtitle="Authors choose whether to host a small table. There are no public contact details or messages." />
      <div className="section__body">
        {at ? (
          <div className="card author-table">
            <p className="t-micro onboard__kicker">An author is hosting a side table</p>
            <p className="t-h3">{dow} {at.start} · {at.seats} seats · {at.near}</p>
            <p className="t-small muted">{at.asked + (requested ? 1 : 0)} people have asked. First-time attendees are seated first; if more people ask than there are seats, seats are drawn by lot the evening before.</p>
            {requested
              ? <><Button variant="secondary" onClick={() => setStore(s => ({ ...s, seatRequests: s.seatRequests.filter(x => x !== at.id) }))}>Withdraw my request</Button>
                  <p className="t-caption" role="status">Requested. You'll hear the evening before. The author never sees a list of names.</p></>
              : <Button onClick={() => setStore(s => ({ ...s, seatRequests: [...(s.seatRequests ?? []), at.id] }))}>Ask for a seat</Button>}
            <div className="follow">
              <p className="t-small"><strong>No seat?</strong> Follow along: the author shares a few notes from the table afterwards.</p>
              <button type="button" className={`metoo ${following ? 'is-on' : ''}`} aria-pressed={following}
                onClick={() => setStore(s => { const c = new Set(s.following ?? []); c.has(at.id) ? c.delete(at.id) : c.add(at.id); return { ...s, following: [...c] }; })}>
                {following ? 'Following ✓' : 'Follow along'}
              </button>
              {following && notes && (
                <div className="table-notes" aria-live="polite">
                  <p className="t-micro">Notes from the table <span className="demo-tag">demo</span></p>
                  <ul>{notes.map(n => <li key={n} className="t-small">{n}</li>)}</ul>
                </div>
              )}
              {following && !notes && <p className="t-caption muted" role="status">You'll see the notes here after the break.</p>}
            </div>
          </div>
        ) : (
          <p className="t-small muted">The authors haven't opened a table for this talk. You can leave a question in Thoughts below; authors can read them.</p>
        )}
      </div>
    </section>
  );
}
