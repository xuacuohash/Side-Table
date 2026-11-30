import Board from './Board.jsx';
import Tables from './Tables.jsx';

// The Square: the social side of Side Table. Board = be seen; Tables = meet.
export default function Square({ view, setView, ...props }) {
  return (
    <main className="screen" aria-labelledby="square-title">
      <header className="header">
        <h1 id="square-title" className="t-display">Square</h1>
        <div className="segmented" role="tablist" aria-label="Square view">
          {[['board', 'Board'], ['tables', 'Tables']].map(([id, label]) => (
            <button key={id} role="tab" type="button" aria-selected={view === id} className="segmented__btn" onClick={() => setView(id)}>{label}</button>
          ))}
        </div>
      </header>
      {view === 'board' ? <Board {...props} /> : <Tables {...props} embedded />}
    </main>
  );
}
