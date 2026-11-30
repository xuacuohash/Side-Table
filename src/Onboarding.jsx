import { useEffect, useRef, useState } from 'react';
import { Button, CupIllustration } from './components.jsx';

const STEPS = [
  { title: 'Talks picked for you, and a new angle', body: 'Talks close to your research, plus a few from other fields that ask the same question as you.' },
  { title: 'Ideas before introductions', body: 'Leave a short thought under a talk. Tap Me too on thoughts you share. No names needed.' },
  { title: 'Meet at a side table', body: 'When a few people share a thought, we suggest a small table at the next coffee break, with a question to start.' },
  { title: 'Be seen, gently', body: 'Pin a note about your work on the Board. Others can offer a chat or pick a talk for you. Only you see the replies.' },
  { title: 'Pass a talk on', body: 'Loved a talk? Leave it for someone you have never met, with a short note. Like a coffee paid forward.' },
];

export default function Onboarding({ themes, initial, onDone }) {
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(initial.themes ?? []);
  const [name, setName] = useState(initial.name ?? '');
  const headingRef = useRef(null);

  useEffect(() => { window.scrollTo(0, 0); headingRef.current?.focus(); }, [step]);

  const toggle = (id) => setPicked(p => p.includes(id) ? p.filter(x => x !== id) : p.length < 3 ? [...p, id] : p);
  const finish = (e) => { e.preventDefault(); if (picked.length) onDone({ name: name.trim(), themes: picked }); };

  return (
    <main className="onboard">
      <div className="onboard__top">
        {step > 0 ? <button type="button" className="back" onClick={() => setStep(step - 1)}><span aria-hidden="true">←</span> Back</button> : <span />}
        <p className="t-caption muted" aria-live="polite">Step {step + 1} of 3</p>
      </div>

      {step === 0 && (
        <section className="onboard__body onboard__welcome">
          <img src={`${import.meta.env.BASE_URL}illustrations/side-table.svg`} alt="" width="280" height="245" className="onboard__art" />
          <p className="t-micro onboard__kicker">Side Table · for CHI</p>
          <h1 className="t-display" tabIndex={-1} ref={headingRef}>CHI is big.<br />Start small.</h1>
          <p className="t-body muted">Thousands of people, thousands of talks. Side Table helps you find your way, especially if you are new to CHI or would rather not start with small talk.</p>
          <div className="onboard__cta">
            <Button onClick={() => setStep(1)}>How it works</Button>
          </div>
        </section>
      )}

      {step === 1 && (
        <section className="onboard__body">
          <h1 className="t-h1" tabIndex={-1} ref={headingRef}>How Side Table works</h1>
          <ol className="how">
            {STEPS.map((s, i) => (
              <li key={s.title} className="how__item">
                <span className="how__num" aria-hidden="true">{i + 1}</span>
                <div>
                  <h2 className="t-h3">{s.title}</h2>
                  <p className="t-small muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="onboard__cta">
            <Button onClick={() => setStep(2)}>Set up my day</Button>
          </div>
        </section>
      )}

      {step === 2 && (
        <form className="onboard__body" onSubmit={finish}>
          <h1 className="t-h1" tabIndex={-1} ref={headingRef}>What do you work on?</h1>
          <p className="t-body muted">Pick up to three. We use them to choose your talks and new angles.</p>
          <fieldset className="choices">
            <legend className="sr-only">Research areas, up to three</legend>
            {themes.map(t => (
              <label key={t.id} className={`choice ${picked.includes(t.id) ? 'is-on' : ''}`}>
                <input type="checkbox" className="sr-only" checked={picked.includes(t.id)} onChange={() => toggle(t.id)}
                  disabled={!picked.includes(t.id) && picked.length >= 3} />
                {t.label}
              </label>
            ))}
          </fieldset>
          <label htmlFor="name" className="t-micro">What should we call you? <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></label>
          <input id="name" className="input" value={name} onChange={e => setName(e.target.value)} maxLength={30} autoComplete="given-name" placeholder="First name" />
          <div className="privacy">
            <CupIllustration />
            <p className="t-caption">No account, no login. What you choose stays on this phone.</p>
          </div>
          <div className="onboard__cta">
            <Button type="submit" disabled={!picked.length}>Start</Button>
            {!picked.length && <p className="t-caption muted">Pick at least one area to start.</p>}
          </div>
        </form>
      )}
    </main>
  );
}
