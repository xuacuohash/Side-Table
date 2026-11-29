import { useMemo } from 'react';
import { SectionHeader, TalkCard, AngleCard, TableCard, LeftForYouCard, Chip, Icon } from './components.jsx';
import { angles, tables, leftForYou, demoNow } from './data/curated.js';

const TILE_CYCLE = ['blue', 'red', 'lilac', 'sage', 'peach', 'sand'];

export default function Today({ data, profile, saved, joined, onToggleJoin, onToggleSave, onOpenTalk, onNavigate }) {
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
        <button type="button" className="search" onClick={() => onNavigate('programme')}>
          <Icon name="search" size={16} /><span className="t-small">Search talks, topics or rooms</span>
        </button>
      </header>

      <section className="section" aria-labelledby="focus-h">
        <SectionHeader id="focus-h" title="Your focus" subtitle="Close to the research you told us about." action="View all" onAction={() => onNavigate('programme')} />
        <ul className="carousel" aria-labelledby="focus-h">
          {focus.map((t, i) => <li key={t.id}><TalkCard talk={t} tile={TILE_CYCLE[i % TILE_CYCLE.length]} onOpen={onOpenTalk} /></li>)}
        </ul>
      </section>

      {newAngles.length > 0 && (
        <section className="section" aria-labelledby="angle-h">
          <SectionHeader id="angle-h" title="A new angle" subtitle="Far from your field, but asking a question you care about." />
          <ul className="carousel" aria-labelledby="angle-h">
            {newAngles.map(({ angle, talk }) => <li key={talk.id}><AngleCard talk={talk} angle={angle} onOpen={onOpenTalk} /></li>)}
          </ul>
        </section>
      )}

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
            <LeftForYouCard item={gift} talk={giftTalk} saved={saved.has(giftTalk.id)} onAdd={() => onToggleSave(giftTalk.id)} onThanks={() => {}} />
          </div>
        </section>
      )}
    </main>
  );
}
