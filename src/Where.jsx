// Floor maps come from the official programme feed (one plan image per floor).
export function floorOf(data, talkOrRoom) {
  if (typeof talkOrRoom === 'object') return data.floors.find(f => f.id === talkOrRoom.floor);
  const m = String(talkOrRoom).match(/Room\s*\d+|Banquet Hall|Area 1 \+ 2 \+ 3[^,]*/i);
  if (!m) return null;
  const t = data.talks.find(x => x.room.toLowerCase().includes(m[0].toLowerCase()) && x.floor);
  return t ? data.floors.find(f => f.id === t.floor) : null;
}

export default function Where({ floor, room, compact }) {
  if (!floor?.map) return null;
  return (
    <figure className={`where ${compact ? 'where--compact' : ''}`}>
      <figcaption className="where__cap">
        <span className="t-micro">Where it is</span>
        <span className="t-body"><strong>{room}</strong> · Level {floor.name}</span>
      </figcaption>
      <a href={floor.map} target="_blank" rel="noreferrer" className="where__map">
        <img src={floor.map} alt={`Floor plan of level ${floor.name}. Look for ${room}.`} loading="lazy" />
        <span className="where__open">Open full map ↗</span>
      </a>
    </figure>
  );
}
