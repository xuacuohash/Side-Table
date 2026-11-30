// The feed gives one rendered plan per floor but no room coordinates, so the card leads with clear
// text (level, room, what else is on that level) and offers the official plan as a zoomable link.
export function floorOf(data, talkOrRoom) {
  if (typeof talkOrRoom === 'object') return data.floors.find(f => f.id === talkOrRoom.floor);
  const m = String(talkOrRoom).match(/Room\s*\d+|Banquet Hall|Area 1 \+ 2 \+ 3[^,]*/i);
  if (!m) return null;
  const t = data.talks.find(x => x.room.toLowerCase().includes(m[0].toLowerCase()) && x.floor);
  return t ? data.floors.find(f => f.id === t.floor) : null;
}

export function alsoOnFloor(data, floor, room) {
  const names = new Set(data.talks.filter(t => t.floor === floor.id && t.room !== room).map(t => t.room.replace(/^Area 1 \+ 2 \+ 3: /, 'Hall: ')));
  const halls = [...names].filter(n => !/^Room/.test(n));
  const rooms = [...names].filter(n => /^Room/.test(n)).sort();
  return [...halls, ...(rooms.length ? [rooms.length > 3 ? `${rooms[0]}–${rooms.at(-1).replace('Room ', '')}` : rooms.join(', ')] : [])];
}

export default function Where({ data, floor, room }) {
  if (!floor) return null;
  const also = data ? alsoOnFloor(data, floor, room) : [];
  return (
    <section className="where" aria-label="Where it is">
      <div className="where__level" aria-hidden="true"><span>Level</span><strong>{floor.name.replace('Auditorium - ', 'Aud. ')}</strong></div>
      <div className="where__text">
        <p className="t-micro">Where it is</p>
        <p className="t-h3">{room}</p>
        <p className="t-caption muted">Level {floor.name}{also.length ? ` · also here: ${also.slice(0, 3).join(', ')}` : ''}</p>
        {floor.map && <a className="section__action where__link" href={floor.map} target="_blank" rel="noreferrer">Open the official floor plan ↗</a>}
      </div>
    </section>
  );
}
