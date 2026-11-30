import { useMemo } from 'react';
import { SectionHeader, TalkCard, AngleCard, TableCard, LeftForYouCard, Chip, Icon, Button, shortTitle } from './components.jsx';
import { THEME_COLOR } from './ThreadMap.jsx';
import { angles, tables, leftForYou, demoNow } from './data/curated.js';

const TILE_CYCLE = ['blue', 'red', 'lilac', 'sage', 'peach', 'sand'];

export default function Today({ data, profile, saved, thanked, onThank, joined, onToggleJoin, onToggleSave, onOpenTalk, onNavigate, onOpenMap, onOpenWalk }) {
  const byId = data.byId;
  const now = demoNow;

  // Your focus: the six best matches across the chosen themes that are still to come, shown in time order.
  const focus = useMemo(() => {
    const seen = new Set(); const out = [];
    const lists = profile.themes.map(t => data.themes.find(x => x.id === t)?.focus ?? []);
    for (let i = 0; i < 40 && out.length < 6; i++) {
      for (const list of lists) {
        const talk = byId.get(list[i]);
        if (!talk || seen.has(talk.id)) continue;
        if (talk.day < now.day || (talk.day === now.day && talk.start < now.time)) continue;
        seen.add(talk.id); out.push(talk);
      }
    }
    return out.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
  }, [data, profile.themes]);

  const newAngles = profile.themes.flatMap(t => angles[t] ?? []).map(a => ({ angle: a, talk: byId.get(a.id) })).filter(x => x.talk);
  const hero = newAngles.length ? newAngles[(now.day - 1) % newAngles.length] : null;
  const heroFrom = hero && profile.themes.find(t => (angles[t] ?? []).some(a => a.id === hero.angle.id));
  const otherAngles = newAngles.filter(x => x !== hero);
  const upcomingTables = tables.filter(t => t.day > now.day || (t.day === now.day && t.start > now.time));
  const nextTable = upcomingTables.find(t => profile.themes.includes(t.theme)) ?? upcomingTables[0];
  const dow = data.breaks.find(b => b.day === now.day)?.dow ?? '';
  const gift = profile.themes.map(t => leftForYou.find(l => l.theme === t)).find(Boolean) ?? leftForYou[0];
  const giftTalk = gift && byId.get(gift.talkId);

  return (
    <main className="screen" aria-labelledby="today-title">
      <header className="header">
        <div className="header__row">
          <h1 id="today-title" className="t-display">Today</h1>
          <Chip tone="dark">Day {now.day} · {dow}</Chip>
        </div>
        <p className="t-body muted">Good morning{profile.name ? `, ${profile.name}` : ''}. {focus.length} talks picked for you, and one left by someone else.</p>
        <button type="button" className="search" onClick={() => onNavigate('search')}>
          <Icon name="search" size={16} /><span className="t-small">Search talks, topics or rooms</span>
        </button>
      </header>

      {hero && (
        <section className="section__body" aria-labelledby="thread-h">
          <article className="hero">
            <p className="t-micro hero__kicker">Today's thread</p>
            <h2 id="thread-h" className="hero__title" style={{ fontSize: `${Math.max(24, Math.min(44, Math.floor(560 / hero.angle.thread.length)))}px` }}>{hero.angle.thread}</h2>
            <ThreadLine from="Your work" fromTile={THEME_COLOR[heroFrom] ?? 'blue'} to={hero.angle.field} toTile={THEME_COLOR[hero.angle.to] ?? 'lilac'} />
            <p className="t-body">{hero.angle.bridge}</p>
            <button type="button" className="hero__talk" onClick={() => onOpenTalk(hero.talk)}>
              <span className="t-h3 clamp-3">{shortTitle(hero.talk.title, 90)}</span>
              <span className="t-caption muted">{hero.talk.dow} {hero.talk.start}–{hero.talk.end} · {hero.talk.room}</span>
            </button>
            <div className="hero__actions">
              <Button onClick={() => onOpenTalk(hero.talk)}>Open the talk</Button>
              <Button variant="secondary" onClick={() => onOpenMap(hero.angle.id)}>See the thread map</Button>
            </div>
          </article>
        </section>
      )}

      <section className="section" aria-labelledby="focus-h">
        <SectionHeader id="focus-h" title="Your focus" subtitle="Close to the research you told us about." action="Search all" onAction={() => onNavigate('search')} />
        <ul className="carousel" aria-labelledby="focus-h">
          {focus.map((t, i) => <li key={t.id}><TalkCard talk={t} tile={TILE_CYCLE[i % TILE_CYCLE.length]} onOpen={onOpenTalk} /></li>)}
        </ul>
      </section>

      <div className="section__body">
        <button type="button" className="walk-link" onClick={onOpenWalk}>
          <img src={`${import.meta.env.BASE_URL}illustrations/side-table.svg`} alt="" />
          <span className="walk-link__text"><span className="t-body" style={{ fontWeight: 500 }}>Take a poster walk</span><span className="t-caption muted">Five posters, twenty minutes, a question for each</span></span>
          <span aria-hidden="true" className="walk-link__chev">→</span>
        </button>
      </div>



      {nextTable && (
        <section className="section" aria-labelledby="table-h">
          <SectionHeader id="table-h" title="Next coffee break" subtitle="A small table with a starter question. Leave anytime." action="All tables" onAction={() => onNavigate('tables')} />
          <div className="section__body"><TableCard table={nextTable} dow={data.breaks.find(b => b.day === nextTable.day)?.dow ?? dow} joined={joined.has(nextTable.id)} onJoin={() => onToggleJoin(nextTable.id)} onOpen={() => onNavigate('tables')} /></div>
        </section>
      )}

      {giftTalk && (
        <section className="section" aria-labelledby="left-h">
          <SectionHeader id="left-h" title="Left for you" subtitle="Someone passed this talk on, with a note." />
          <div className="section__body">
            <LeftForYouCard item={gift} talk={giftTalk} saved={saved.has(giftTalk.id)} onAdd={() => onToggleSave(giftTalk.id)} thanked={thanked.has(gift.id)} onThanks={() => onThank(gift.id)} />
          </div>
        </section>
      )}

      {otherAngles.length > 0 && (
        <section className="section" aria-labelledby="angle-h">
          <SectionHeader id="angle-h" title="More new angles" subtitle="Far from your field, but asking a question you care about." action="Thread map" onAction={() => onOpenMap()} />
          <ul className="carousel" aria-labelledby="angle-h">
            {otherAngles.map(({ angle, talk }) => <li key={talk.id}><AngleCard talk={talk} angle={angle} onOpen={onOpenTalk} /></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}

function ThreadLine({ from, fromTile, to, toTile }) {
  return (
    <div className="threadline" aria-label={`Connects ${from.toLowerCase()} with ${to}`} role="img">
      <svg viewBox="0 0 300 64" width="100%" aria-hidden="true">
        <path d="M34 40 Q150 -6 266 40" fill="none" stroke="#262626" strokeWidth="1.6" strokeDasharray="5 5" strokeLinecap="round" />
        <circle cx="34" cy="40" r="16" fill={`var(--tile-${fromTile})`} stroke="#262626" strokeWidth="1.5" />
        <circle cx="266" cy="40" r="16" fill={`var(--tile-${toTile})`} stroke="#262626" strokeWidth="1.5" />
      </svg>
      <div className="threadline__labels" aria-hidden="true"><span>{from}</span><span>{to}</span></div>
    </div>
  );
}
