import { excerpt, shortTitle } from './components.jsx';
import { THEME_COLOR } from './ThreadMap.jsx';

// A typographic stand-in for the real poster, laid out from the title, authors and abstract.
// The feed has no poster images; posters with a presentation video use its frame as the figure.
export default function PosterPreview({ talk }) {
  const tile = THEME_COLOR[talk.theme] ?? 'blue';
  const body = talk.abstract.split(/(?<=[.!?])\s+/).slice(0, 4).join(' ');
  return (
    <div className="poster" aria-hidden="true">
      <div className="poster__band" style={{ background: `var(--tile-${tile})` }}>
        <span>CHI · Poster</span><span>{talk.dow}</span>
      </div>
      <div className="poster__body">
        <p className="poster__title">{shortTitle(talk.title, 70)}</p>
        <p className="poster__authors">{talk.authors.slice(0, 3).join(', ')}{talk.authors.length > 3 || talk.moreAuthors ? ' et al.' : ''}</p>
        {talk.video
          ? <img className="poster__figure" src={`https://i.ytimg.com/vi/${talk.video}/mqdefault.jpg`} alt="" loading="lazy" />
          : <p className="poster__lead"><span>{excerpt(talk)}</span></p>}
        <p className="poster__text">{body}</p>
      </div>
    </div>
  );
}
