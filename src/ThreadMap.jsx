import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Chip, shortTitle } from './components.jsx';
import { angles } from './data/curated.js';

export const THEME_COLOR = { emotion: 'blue', ai: 'lilac', access: 'sage', health: 'peach', xr: 'sand', social: 'blue', learning: 'sage', methods: 'peach' };
const SIZE = 360, C = SIZE / 2, R = 128;

export function allThreads(data) {
  return Object.entries(angles).flatMap(([from, list]) => list.map(a => ({ ...a, from, talk: data.byId.get(a.id) }))).filter(t => t.talk);
}

export default function ThreadMap({ data, profile, onOpenTalk, sel: selProp, setSel: setSelProp, embedded }) {
  const mine = profile.themes;
  const [showAll, setShowAll] = useState(false);
  const [area, setArea] = useState(null);
  const threads = useMemo(() => allThreads(data), [data]);
  const visible = threads.filter(t => area ? (t.from === area || t.to === area) : (showAll || mine.includes(t.from)));
  const [selLocal, setSelLocal] = useState(visible[0]?.id);
  const sel = selProp ?? selLocal; const setSel = setSelProp ?? setSelLocal;
  const selected = threads.find(t => t.id === sel);
  useEffect(() => { if (!selProp && visible[0]) setSel(visible[0].id); }, []);

  const pos = useMemo(() => Object.fromEntries(data.themes.map((t, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / data.themes.length;
    return [t.id, { x: C + R * Math.cos(a), y: C + R * Math.sin(a), a }];
  })), [data]);
  const label = (id) => data.themes.find(t => t.id === id)?.label ?? id;

  // Several threads can join the same two areas; bend each one a little differently.
  const pairCount = {};
  const curves = visible.map(t => {
    const key = [t.from, t.to].sort().join('|'); const k = (pairCount[key] = (pairCount[key] ?? 0) + 1) - 1;
    const p1 = pos[t.from], p2 = pos[t.to];
    const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    // Pull the curve toward the centre, then push it sideways so it never runs through "You".
    const dx = p2.x - p1.x, dy = p2.y - p1.y, len = Math.hypot(dx, dy) || 1;
    const side = 64 + 22 * k;
    const qx = mx + (C - mx) * 0.35 - (dy / len) * side, qy = my + (C - my) * 0.35 + (dx / len) * side;
    return { t, d: `M${p1.x},${p1.y} Q${qx},${qy} ${p2.x},${p2.y}` };
  });

  return (
    <div className="tmap-wrap">
      <p className="section__body t-body muted">Every line is a question two fields share. Pick a thread to see the talk on the other end.</p>

      <div className="tmap" aria-hidden="true">
        <svg viewBox={`-64 -12 ${SIZE + 128} ${SIZE + 24}`} width="100%" role="presentation">
          {mine.map(id => <line key={id} x1={C} y1={C} x2={pos[id].x} y2={pos[id].y} stroke="#262626" strokeWidth="1.5" />)}
          {curves.map(({ t, d }) => {
            const on = t.id === sel;
            return (
              <g key={t.id} className="tmap__thread" onClick={() => setSel(t.id)}>
                <path d={d} fill="none" stroke="transparent" strokeWidth="14" />
                <path d={d} fill="none" stroke={on ? '#E0B700' : '#262626'} strokeOpacity={on ? 1 : mine.includes(t.from) ? 0.55 : 0.2}
                  strokeWidth={on ? 3.5 : 1.3} strokeDasharray={on ? 'none' : '4 4'} strokeLinecap="round" />
              </g>
            );
          })}
          {data.themes.map(t => {
            const p = pos[t.id]; const isMine = mine.includes(t.id);
            const lx = C + (R + 44) * Math.cos(p.a), ly = C + (R + 40) * Math.sin(p.a);
            const anchor = Math.abs(Math.cos(p.a)) < 0.3 ? 'middle' : Math.cos(p.a) > 0 ? 'start' : 'end';
            const words = t.label.split(' & ');
            return (
              <g key={t.id} className="tmap__node" onClick={() => { const next = area === t.id ? null : t.id; setArea(next); const first = threads.find(x => x.from === next || x.to === next); if (first) setSel(first.id); }}>
                {area === t.id && <circle cx={p.x} cy={p.y} r={isMine ? 27 : 21} fill="none" stroke="#E0B700" strokeWidth="3" />}
                <circle cx={p.x} cy={p.y} r={isMine ? 20 : 14} fill={`var(--tile-${THEME_COLOR[t.id]})`} stroke="#262626" strokeWidth={isMine ? 2 : 1} />
                <text x={anchor === 'middle' ? lx : p.x + (Math.cos(p.a) > 0 ? 26 : -26)} y={anchor === 'middle' ? ly : p.y + 4} textAnchor={anchor}
                  className="tmap__label" fontWeight={isMine ? 600 : 400}>
                  {words.map((w, i) => <tspan key={i} x={anchor === 'middle' ? lx : p.x + (Math.cos(p.a) > 0 ? 26 : -26)} dy={i ? 14 : 0}>{i ? '& ' + w : w}</tspan>)}
                </text>
              </g>
            );
          })}
          <circle cx={C} cy={C} r="26" fill="#262626" />
          <text x={C} y={C + 5} textAnchor="middle" className="tmap__you">You</text>
        </svg>
      </div>

      <div className="section__body tmap__controls">
        <button type="button" className={`choice ${!showAll && !area ? 'is-on' : ''}`} aria-pressed={!showAll && !area} onClick={() => { setShowAll(false); setArea(null); }}>From your areas</button>
        <button type="button" className={`choice ${showAll && !area ? 'is-on' : ''}`} aria-pressed={showAll && !area} onClick={() => { setShowAll(true); setArea(null); }}>All {threads.length} threads</button>
      </div>
      <div className="section__body tmap__areas" role="group" aria-label="Show threads touching one area. You can also tap a circle on the map.">
        {data.themes.map(t => (
          <button key={t.id} type="button" className={`choice ${area === t.id ? 'is-on' : ''}`} aria-pressed={area === t.id}
            onClick={() => { const next = area === t.id ? null : t.id; setArea(next); const first = threads.find(x => x.from === next || x.to === next); if (first) setSel(first.id); }}>{t.label}</button>
        ))}
      </div>

      {selected && (
        <section className="section__body" aria-live="polite" aria-label="Selected thread">
          <article className="card tmap__card">
            <Chip>Shared thread · {selected.thread}</Chip>
            <p className="t-caption muted">{label(selected.from)} <span aria-hidden="true">⟷</span><span className="sr-only">connects to</span> {label(selected.to)}</p>
            <h2 className="t-h3">{shortTitle(selected.talk.title, 90)}</h2>
            <p className="t-small muted">{selected.bridge}</p>
            <Button onClick={() => onOpenTalk(selected.talk)}>Open the talk</Button>
          </article>
        </section>
      )}

      <section className="section" aria-labelledby="threads-h">
        <div className="section__head"><h2 id="threads-h" className="t-h2">{area ? `Threads touching ${label(area)}` : 'Threads on the map'}</h2></div>
        <ul className="section__body rows rows--cards">
          {visible.map(t => (
            <li key={t.id} className="rows__item">
              <button type="button" className="row" aria-pressed={t.id === sel} onClick={() => { setSel(t.id); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                <span className="row__main">
                  <span className="t-micro">{t.thread}</span>
                  <span className="t-body row__title clamp-2">{shortTitle(t.talk.title, 80)}</span>
                  <span className="t-caption muted">{label(t.from)} → {label(t.to)}</span>
                </span>
                {t.id === sel && <span className="row__saved" aria-hidden="true">●</span>}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
