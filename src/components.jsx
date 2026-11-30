// Shared UI components. Each one maps to a component in the Figma library.

const ICONS = {
  today: <path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  programme: <><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  square: <><path d="M5 9h14l-1.5 11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" /><path d="M4 6h16" /><path d="M10 3c-.6 1 .6 1.6 0 2.6M14 3c-.6 1 .6 1.6 0 2.6" /></>,
  tables: <><path d="M5 9h14l-1.5 11a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z" /><path d="M4 6h16" /><path d="M10 3c-.6 1 .6 1.6 0 2.6M14 3c-.6 1 .6 1.6 0 2.6" /></>,
  guide: <><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z" /><path d="M4 21V5" /></>,
  me: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>,
  explore: <><circle cx="6" cy="6" r="2.5" /><circle cx="18" cy="8" r="2.5" /><circle cx="10" cy="18" r="2.5" /><path d="M8.3 7.2 15.6 7.8M7 8.3l2.3 7.4M16.6 10.1l-4.9 6" strokeDasharray="2 2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12 5 5 9-10" />,
};

export function Icon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {ICONS[name]}
    </svg>
  );
}

export function CupIllustration() {
  return (
    <svg width="44" height="53" viewBox="0 0 40 48" fill="none" aria-hidden="true">
      <path d="M7 11h26l-3 32a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3L7 11z" fill="#FFFDF7" stroke="#262626" strokeWidth="1.5" />
      <rect x="5" y="6" width="30" height="6" rx="2" fill="#262626" />
      <path d="M8.6 21h22.8l-1.1 13H9.7z" fill="#F6DE6E" stroke="#262626" strokeWidth="1.2" />
    </svg>
  );
}

export function Cover({ id, small }) {
  return (
    <span className={`cover ${small ? 'cover--sm' : ''}`} aria-hidden="true">
      <img src={`https://i.ytimg.com/vi/${id}/mqdefault.jpg`} alt="" loading="lazy" />
      <span className="cover__play" />
    </span>
  );
}

export const Chip = ({ tone = 'yellow', children }) => <span className={`chip chip--${tone}`}>{children}</span>;

export const Button = ({ variant = 'primary', children, ...rest }) => (
  <button type="button" className={`btn btn--${variant}`} {...rest}>{children}</button>
);

export function SectionHeader({ id, title, subtitle, action, onAction }) {
  return (
    <div className="section__head">
      <div className="section__row">
        <h2 id={id} className="t-h2">{title}</h2>
        {action && <button type="button" className="section__action" onClick={onAction}>{action}</button>}
      </div>
      {subtitle && <p className="t-caption muted">{subtitle}</p>}
    </div>
  );
}

const DARK_TILES = new Set(['red']);

export function TalkCard({ talk, tile = 'blue', onOpen }) {
  const dark = DARK_TILES.has(tile);
  return (
    <button type="button" className={`talk ${dark ? 'talk--dark' : 'talk--light'}`}
      style={{ background: `var(--tile-${tile})` }} onClick={() => onOpen(talk)}
      aria-label={`${talk.title}. ${talk.session}. ${talk.dow} ${talk.start} to ${talk.end}, ${talk.room}`}>
      <span className="talk__label"><strong>{talk.dow} {talk.start}–{talk.end}</strong></span>
      <span className="talk__paper" aria-hidden="true">
        {talk.video && <Cover id={talk.video} />}
        <span className="talk__title clamp-3">{shortTitle(talk.title, 60)}</span>
        {!talk.video && <span className="talk__excerpt">{excerpt(talk)}</span>}
        <span className="talk__room">{talk.remote ? 'Online' : talk.room.replace('Area 1 + 2 + 3: ', 'Hall · ')}</span>
      </span>
    </button>
  );
}

export function AngleCard({ talk, angle, onOpen }) {
  return (
    <button type="button" className="card angle" onClick={() => onOpen(talk)}>
      <Chip>Shared thread · {angle.thread}</Chip>
      <h3 className="t-h3 clamp-3">{shortTitle(talk.title, 80)}</h3>
      <p className="angle__bridge">{angle.bridge}</p>
      <span className="angle__link" aria-label={`Connects your work with ${angle.field}`}>
        <Chip tone="dark">Your work</Chip>
        <span className="angle__line" aria-hidden="true" />
        <Chip tone="lilac">{angle.field}</Chip>
      </span>
    </button>
  );
}

export function TableCard({ table, dow, onJoin, onOpen, joined = false }) {
  return (
    <div className={`card table ${joined ? 'is-joined' : ''}`}>
      <div className="timeblock" aria-hidden="true">
        <div className="timeblock__day">{dow.toUpperCase()}</div>
        <div className="timeblock__time">{table.start}</div>
        <div className="timeblock__kind">Break</div>
      </div>
      <button type="button" className="table__content" onClick={onOpen ?? onJoin}>
        <span className="t-caption muted">{joined ? "You're at this table" : `${table.people} ${table.people === 1 ? 'person is' : 'people are'} thinking about this`}</span>
        <span className="t-h3">{table.question}</span>
        <span className="table__place">{table.table} · {table.near}</span>
      </button>
      <button type="button" className={`round-btn ${joined ? 'is-on' : ''}`} onClick={joined ? (onOpen ?? onJoin) : onJoin} aria-pressed={joined}
        aria-label={`${joined ? 'Joined' : 'Join'} ${table.table} at ${dow} ${table.start}: ${table.question}`}>
        <Icon name={joined ? 'check' : 'plus'} size={22} />
      </button>
    </div>
  );
}

export function LeftForYouCard({ item, talk, onAdd, onThanks, saved, thanked }) {
  return (
    <article className="card left" aria-label="A talk left for you">
      <div className="left__tile">
        <CupIllustration />
        <figure className="left__note" style={{ margin: 0 }}>
          <blockquote className="t-hand" style={{ margin: 0 }}>{item.note}</blockquote>
          <figcaption className="t-caption muted">— {item.from}</figcaption>
        </figure>
      </div>
      <div className="left__body">
        <h3 className="t-h3">{shortTitle(talk.title, 80)}</h3>
        <p className="t-caption muted">{talk.dow} {talk.start}–{talk.end} · {talk.session}</p>
        <div className="left__actions">
          <Button onClick={onAdd} aria-pressed={saved}>{saved ? 'Added to my day' : 'Add to my day'}</Button>
          <Button variant="secondary" onClick={onThanks} aria-pressed={thanked} disabled={thanked}>{thanked ? 'Thanks sent ✓' : 'Say thanks'}</Button>
        </div>
        {thanked && <p className="t-caption muted" role="status">We passed your thanks on. They won't see who you are.</p>}
      </div>
    </article>
  );
}

const TABS = [['today', 'Today'], ['explore', 'Explore'], ['square', 'Square'], ['guide', 'Guide'], ['me', 'Me']];
export function TabBar({ current, onChange }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map(([id, label]) => (
        <button key={id} type="button" className="tab" aria-current={current === id ? 'page' : undefined} onClick={() => onChange(id)}>
          <Icon name={id} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

// First sentence or two of the abstract, or the subtitle when the title has one.
export function excerpt(talk) {
  const sub = talk.title.includes(': ') ? talk.title.split(': ').slice(1).join(': ') : '';
  if (sub.length > 30) return sub;
  const s = talk.abstract.split(/(?<=[.!?])\s+/);
  return (s[0].length < 60 && s[1] ? s[0] + ' ' + s[1] : s[0]);
}

// Titles often have a long subtitle after a colon; the card shows the short part.
export function shortTitle(title, max = 48) {
  const head = title.split(/:\s/)[0];
  const t = head.length >= 8 ? head : title;
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t;
}
