import { SectionHeader } from './components.jsx';

// Plain-language guide for first-timers. Written from an introvert's point of view.
export default function Guide({ data, onOpenTalk }) {
  const meetups = data.talks.filter(t => t.type === 'Meet-Ups').sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  const a11y = data.conference.accessibilityUrl;

  return (
    <main className="screen" aria-labelledby="guide-title">
      <header className="header">
        <h1 id="guide-title" className="t-display">Guide</h1>
        <p className="t-body muted">The things nobody tells you before your first CHI.</p>
      </header>

      <section className="section__body guide" aria-label="Guides">
        <details open>
          <summary className="t-h3">What happens where</summary>
          <div className="guide__body">
            <ul>
              <li><strong>Paper sessions.</strong> Four or five short talks on one theme, about 12 minutes each. Slipping in or out between talks is normal.</li>
              <li><strong>Posters.</strong> Authors stand next to their poster. The easiest place to talk: they are there to explain, so you only need to ask "Can you walk me through it?"</li>
              <li><strong>Interactive demos.</strong> Things to try with your hands. Trying is the conversation.</li>
              <li><strong>Meet-ups.</strong> Small official gatherings around a shared interest. Like a side table, but organised. List below.</li>
              <li><strong>Receptions.</strong> Loud and crowded. It is fine to come for twenty minutes, find one person, and leave.</li>
            </ul>
          </div>
        </details>

        <details>
          <summary className="t-h3">Floor maps</summary>
          <div className="guide__body">
            <p>Paper talks are in numbered rooms. Posters, demos and sponsor booths share the big hall. Tap a map to open it full size.</p>
            {data.floors.filter(f => f.map).map(f => (
              <a key={f.id} href={f.map} target="_blank" rel="noreferrer" className="where__map" style={{ borderRadius: 8, border: '1px solid var(--line)' }}>
                <img src={f.map} alt={`Floor plan of level ${f.name}`} loading="lazy" />
                <span className="where__open">Level {f.name} ↗</span>
              </a>
            ))}
          </div>
        </details>

        <details>
          <summary className="t-h3">Starting a conversation</summary>
          <div className="guide__body">
            <p>You don't need a pitch. A question about the room you are both in is enough.</p>
            <p className="quote">"What did you think of the last talk?"</p>
            <p className="quote">"Which session are you heading to next?"</p>
            <p className="quote">"How did you end up working on this?" (at a poster)</p>
            <p>If you are at a side table, the starter question does the work for you.</p>
          </div>
        </details>

        <details>
          <summary className="t-h3">Leaving a conversation, kindly</summary>
          <div className="guide__body">
            <p>At CHI everyone is moving between sessions. Leaving is expected, not rude.</p>
            <p className="quote">"I'm going to catch the next talk. Really nice to meet you."</p>
            <p className="quote">"I'll let you meet some others. Maybe see you at a side table?"</p>
            <p className="quote">"I need a quiet minute. Thanks for this."</p>
          </div>
        </details>

        <details>
          <summary className="t-h3">When it gets too much</summary>
          <div className="guide__body">
            <ul>
              <li>Skip a session. Papers are in the ACM Digital Library, and most talks have videos.</li>
              <li>Step outside between sessions. The break after a busy morning is the best time.</li>
              <li>CHI usually offers quiet rooms and other access support. {a11y && <a href={a11y} target="_blank" rel="noreferrer">Read the conference accessibility page ↗</a>}</li>
              <li>"Add to my day" a few talks only. A light plan you keep beats a full one you don't.</li>
            </ul>
          </div>
        </details>
      </section>

      <section className="section" aria-labelledby="meet-h">
        <SectionHeader id="meet-h" title="Meet-ups this week" subtitle={`${meetups.length} small gatherings around shared interests. Tap one for details.`} />
        <ul className="section__body rows">
          {meetups.map(t => (
            <li key={t.id} className="rows__item">
              <button type="button" className="row" onClick={() => onOpenTalk(t)}>
                <span className="row__time">{t.dow}<br />{t.start}</span>
                <span className="row__main">
                  <span className="t-body row__title clamp-2">{t.title.replace(/^Meet-?up:\s*/i, '')}</span>
                  <span className="t-caption muted">{t.room}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
