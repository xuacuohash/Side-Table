# Side Table — for CHI

A mobile web app for the **ACM CHI 2027 Digital Experience Competition**, designed for
first-time and introverted attendees. It helps people find talks without getting stuck
in a filter bubble, and meet others through ideas before small talk.

- **Your focus**: talks close to your research, from the real CHI programme feed.
- **A new angle**: talks far from your field that share a deeper thread with it, each with a one-line bridge.
- **Coffee tables**: small, opt-in meet-ups at real coffee breaks, with a starter question.
- **Left for you**: attendees pass a talk on to someone they have never met, with a short note.
- **Today's thread & Thread map**: one shared question that links your field to a far one, and a map of all 34 threads across 8 areas.
- **The Board**: pin a note about your work; others offer a chat or pick a talk for you. Replies are private: no likes, no rankings.
- **Poster walk & floor maps**: five posters, twenty minutes, one question each; every talk shows its floor plan.

## Privacy
No account and no login. Your interests and saved talks stay in your browser's local storage on your own device.
Social features in this prototype use clearly marked demo content (`src/data/curated.js`).

## Run locally
```bash
npm install
npm run dev
```

## Data
`public/data/programme.json` is built from the official CHI programme feed with
`python3 -I scripts/build_data.py <feed.json> public/data`.
The prototype uses CHI 2026 data as a stand-in until the CHI 2027 feed is published.

Programme data © ACM CHI, licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
That licence applies to the data; the app's source code is MIT licensed (see `LICENSE`).

## AI use
Code was written with AI assistance (Claude). "A new angle" picks and bridge sentences are AI-assisted editorial curation.
