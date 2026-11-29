"""Build compact app data from the CHI programme feed.
Usage: python3 -I build_data.py <feed.json> public/data"""
import json, sys, re, datetime as dt, numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

feed, out = sys.argv[1], sys.argv[2]
d = json.load(open(feed))
ctype = {t['id']: t['name'] for t in d['contentTypes']}
rooms = {r['id']: r['name'] for r in d['rooms']}
slots = {t['id']: t for t in d['timeSlots']}
people = {p['id']: (p['firstName'] + ' ' + p['lastName']).strip() for p in d['people']}
conf_day0 = dt.datetime.fromtimestamp(d['conference']['startDate'] / 1000, dt.timezone.utc).date()

def when(ms):  # feed stores local wall-clock time as UTC epoch
    t = dt.datetime.fromtimestamp(ms / 1000, dt.timezone.utc)
    return (t.date() - conf_day0).days + 1, t.strftime('%a'), t.strftime('%H:%M')

sessions = {}
for s in d['sessions']:
    t = slots.get(s.get('timeSlotId'))
    if not t: continue
    day, dow, start = when(t['startDate']); _, _, end = when(t['endDate'])
    sessions[s['id']] = dict(name=s['name'], type=ctype.get(s['typeId'], ''), room=re.sub(r'^P\d+\s*-\s*', '', rooms.get(s.get('roomId'), '')),
                             day=day, dow=dow, start=start, end=end)

def clean_title(t):
    t = t.strip()
    if ']{' in t: t = t.split(']{', 1)[1]
    return t.strip(' {}')

KEEP = {'Paper', 'Journals', 'Posters', 'Interactive Demos', 'Panels', 'Meet-Ups', 'Workshop', 'Course'}
talks = []
for c in d['contents']:
    typ = ctype.get(c['typeId'], '')
    if typ not in KEEP or not c.get('abstract'): continue
    sid = next((i for i in c['sessionIds'] if i in sessions), None)
    if sid is None: continue
    s = sessions[sid]
    names = [people.get(a.get('personId'), '') for a in c['authors']]
    names = [n for n in names if n]
    doi = ((c.get('addons') or {}).get('doi') or {}).get('url')
    talks.append(dict(id=c['id'], type=typ, title=clean_title(c['title']), abstract=re.sub(r'\s+', ' ', c['abstract']).strip(),
                      session=s['name'], day=s['day'], dow=s['dow'], start=s['start'], end=s['end'], room=s['room'],
                      authors=names[:6], moreAuthors=max(0, len(names) - 6), doi=doi, award=bool(c.get('award'))))

breaks = []
for t in sorted(d['timeSlots'], key=lambda t: t['startDate']):
    if t['type'] in ('BREAK', 'LUNCH'):
        day, dow, start = when(t['startDate']); _, _, end = when(t['endDate'])
        key = (day, start)
        if key not in {(b['day'], b['start']) for b in breaks}:
            breaks.append(dict(day=day, dow=dow, start=start, end=end, kind='Lunch' if t['type'] == 'LUNCH' else 'Coffee break'))

# Interest themes -> ranked "focus" lists
THEMES = [
  ('emotion', 'Emotion & wellbeing', 'emotion regulation emotional wellbeing stress coping mental health affect mood reflection self-tracking eating food'),
  ('ai', 'AI & creativity', 'generative AI creativity creative writing LLM co-creation artists design tools large language models'),
  ('access', 'Accessibility', 'accessibility blind low vision deaf hard of hearing disability assistive technology neurodivergent'),
  ('health', 'Health & care', 'health patients clinical care medical caregivers healthcare clinicians'),
  ('xr', 'XR & the body', 'virtual reality augmented reality mixed reality haptics embodied body movement touch'),
  ('social', 'Social & community', 'social media online community platforms collective moderation misinformation communities'),
  ('learning', 'Learning & education', 'learning education students teachers children classroom tutoring'),
  ('methods', 'Design methods', 'research through design speculative design fiction participatory co-design autoethnography methods'),
]
docs = [t['title'] + '. ' + t['title'] + '. ' + t['session'] + '. ' + t['abstract'] for t in talks]
vec = TfidfVectorizer(stop_words='english', ngram_range=(1, 2), min_df=3, max_df=0.3, sublinear_tf=True)
X = vec.fit_transform(docs)
paperish = np.array([t['type'] in ('Paper', 'Journals', 'Interactive Demos', 'Panels') for t in talks])
themes = []
for key, label, q in THEMES:
    s = cosine_similarity(vec.transform([q]), X).ravel() + 0.02 * paperish
    order = [int(i) for i in np.argsort(-s)[:40]]
    themes.append(dict(id=key, label=label, focus=[talks[i]['id'] for i in order]))

json.dump(dict(conference=dict(name=d['conference']['name'], location=d['conference']['location'], url=d['conference'].get('url'), accessibilityUrl=d['conference'].get('accessibilityFaqUrl'), licence=d['cc_licence']),
               talks=talks, breaks=breaks, themes=themes), open(f'{out}/programme.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(talks), 'talks', len(breaks), 'breaks')
for t in themes:
    byid = {x['id']: x for x in talks}
    print('\n#', t['label']); [print('  -', byid[i]['title'][:90], '|', byid[i]['session'][:40]) for i in t['focus'][:5]]
