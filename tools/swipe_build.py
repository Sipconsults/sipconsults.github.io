#!/usr/bin/env python3
"""Builds SipSwipe (swipe/index.html and swipe/cards.json).

Card sources:
  tools/swipe_seed.py       evergreen library (money, facts, business, career, quiz, challenge, growth)
  tools/swipe_leaders.json  lessons from the Hall of Leaders
  swipe/daily.json          new cards added every morning by the DailySip task (list of card dicts, see below)
  daily/posts.json          every DailySip story becomes a card
  daily/opps.json           open opportunities become cards

A card in swipe/daily.json looks like:
  {"t": "money|fact|business|career|quiz|challenge|growth", "h": "Title", "b": "Body text",
   "l": "/optional/link/", "q": {"o": ["a","b","c","d"], "a": 1, "w": "why"}, "d": "YYYY-MM-DD"}
("q" only for quiz cards; for quiz cards "h" is the question.)
"""
import json, os, hashlib, html, datetime, sys
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(HERE)
sys.path.insert(0, HERE)
import swipe_seed as S
BASE = 'https://sipconsults.github.io/'
E = lambda x: html.escape(str(x), quote=True)
TYPES = {
 'money': ('Money', '#E11D74', '#3A0A24'), 'fact': ('Did you know', '#33BFB4', '#062C33'), 'leader': ('Leaders', '#10B981', '#03231A'),
 'business': ('Business', '#2EE6D0', '#062C33'), 'career': ('Career', '#8B5CF6', '#22124A'), 'quiz': ('Quick quiz', '#4C7BE0', '#0E1E44'),
 'challenge': ('Today\u2019s challenge', '#F97316', '#3A1606'), 'growth': ('Growth', '#A78BFA', '#1E1440'), 'news': ('DailySip', '#D946EF', '#2E0A33'),
 'opp': ('Opportunity', '#E0475F', '#330A12')}

def cid(*parts): return hashlib.md5('|'.join(parts).encode()).hexdigest()[:8]

def load():
    cards = []
    for t, rows in [('money', S.MONEY), ('business', S.BUSINESS), ('career', S.CAREER)]:
        for h, b, l in rows: cards.append({'id': cid(t, h), 't': t, 'h': h, 'b': b, 'l': l})
    for t, rows in [('fact', S.FACTS), ('challenge', S.CHALLENGE), ('growth', S.GROWTH)]:
        for r in rows: cards.append({'id': cid(t, r[0]), 't': t, 'h': r[0], 'b': r[1]})
    for q, o, a, w in S.QUIZ: cards.append({'id': cid('quiz', q), 't': 'quiz', 'h': q, 'q': {'o': o, 'a': a, 'w': w}})
    try:
        for x in json.load(open(os.path.join(HERE, 'swipe_leaders.json'))):
            cards.append({'id': cid('leader', x['name'], x['fact']), 't': 'leader', 'h': x['name'], 'n': x['life'], 'b': x['fact'], 'a': x['act'], 'l': '/leaders/#hall'})
    except Exception as e: print('leaders skipped', e)
    try:
        for x in json.load(open(os.path.join(R, 'swipe', 'daily.json'))):
            if x.get('t') not in TYPES or not x.get('h'): continue
            c = {'id': cid(x['t'], x['h']), 't': x['t'], 'h': x['h']}
            for k in ('b', 'l', 'q', 'd'):
                if x.get(k): c[k] = x[k]
            cards.append(c)
    except FileNotFoundError: pass
    except Exception as e: print('daily cards skipped', e)
    try:
        for p in json.load(open(os.path.join(R, 'daily', 'posts.json'))):
            cards.append({'id': cid('news', p['slug']), 't': 'news', 'h': p['title'], 'b': p['summary'], 'l': '/daily/' + p['slug'] + '/', 'd': p['date'], 'c': p['category'],
                          'i': '/daily/img/' + p['slug'] + '.jpg' if os.path.exists(os.path.join(R, 'daily', 'img', p['slug'] + '.jpg')) else ''})
    except Exception as e: print('posts skipped', e)
    try:
        today = datetime.date.today().isoformat()
        for o in json.load(open(os.path.join(R, 'daily', 'opps.json'))):
            if o.get('deadline', '9999') < today: continue
            nm = o.get('title') or o.get('name') or ''
            if not nm: continue
            body = ' '.join(x for x in [(o.get('org') or '') + ('.' if o.get('org') else ''), ('Worth: ' + o['value'] + '.') if o.get('value') else '', ('Who: ' + o['who'] + '.') if o.get('who') else '', ('Deadline: ' + o['deadline'] + '.') if o.get('deadline') else ''] if x)
            cards.append({'id': cid('opp', nm), 't': 'opp', 'h': nm, 'b': body, 'x': o.get('url', ''), 'l': '/daily/#opps', 'd': o.get('opens', '')})
    except Exception as e: print('opps skipped', e)
    seen, out = set(), []
    for c in cards:
        if c['id'] in seen: continue
        seen.add(c['id']); out.append(c)
    return out

def static_card(c):
    lab, col, dark = TYPES[c['t']]
    inner = f'<p class="k">{E(lab)}</p><h2>{E(c["h"])}</h2>'
    if c['t'] == 'leader': inner += f'<p class="n">{E(c.get("n",""))}</p><p class="b">{E(c["b"])}</p><p class="a"><b>Do what they did:</b> {E(c["a"])}</p>'
    elif c['t'] == 'quiz': inner += '<ol class="o">' + ''.join(f'<li>{E(o)}</li>' for o in c['q']['o']) + f'</ol><p class="b">Answer: {E(c["q"]["o"][c["q"]["a"]])}. {E(c["q"]["w"])}</p>'
    else: inner += f'<p class="b">{E(c.get("b",""))}</p>'
    return f'<article class="card" style="--c:{col};--d:{dark}"><div class="in">{inner}</div></article>'

TEMPLATE = open(os.path.join(HERE, 'swipe_template.html')).read()

def build():
    cards = load()
    os.makedirs(os.path.join(R, 'swipe'), exist_ok=True)
    json.dump({'v': datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M'), 'types': {k: list(v) for k, v in TYPES.items()}, 'cards': cards},
              open(os.path.join(R, 'swipe', 'cards.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    # crawlable first screen: newest stories plus a mix of every type
    order = [c for c in cards if c['t'] == 'news'][-3:] + [c for c in cards if c.get('d')][-6:]
    by = {}
    for c in cards: by.setdefault(c['t'], []).append(c)
    i = 0
    while len(order) < 40 and any(by.values()):
        for t in ['money', 'fact', 'leader', 'quiz', 'business', 'career', 'growth', 'challenge', 'opp']:
            if by.get(t) and len(by[t]) > i: order.append(by[t][i])
        i += 1
        if i > 60: break
    ids, pre = set(), []
    for c in order:
        if c['id'] not in ids: ids.add(c['id']); pre.append(c)
    pre = pre[:40]
    counts = {k: sum(1 for c in cards if c['t'] == k) for k in TYPES}
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "name": "SipSwipe: 1-minute money tips, world facts, leader lessons and quizzes", "url": BASE + 'swipe/', "isPartOf": {"@type": "WebSite", "name": "SIPCONSULTS", "url": BASE},
         "description": f"Swipe through {len(cards)} bite-size cards: money tips, surprising facts, lessons from great leaders, career advice, quick quizzes and daily challenges. New cards every day. Free.",
         "publisher": {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}},
        {"@type": "ItemList", "name": "SipSwipe cards", "numberOfItems": len(pre), "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": c['h']} for n, c in enumerate(pre)]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": "What is SipSwipe?", "acceptedAnswer": {"@type": "Answer", "text": "SipSwipe is a free swipe feed from SIPCONSULTS with bite-size cards on money, world facts, leadership, business, careers, quick quizzes and daily challenges. It learns what you like and adds new cards every day."}},
            {"@type": "Question", "name": "Is SipSwipe free?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. No sign-up and no app store. It works in any browser and inside SipApp."}},
            {"@type": "Question", "name": "How often are new cards added?", "acceptedAnswer": {"@type": "Answer", "text": "Every morning, together with the new DailySip stories."}}]},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "SIPCONSULTS", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "SipSwipe", "item": BASE + 'swipe/'}]}]}
    page = (TEMPLATE.replace('{{LD}}', json.dumps(ld, ensure_ascii=False))
            .replace('{{COUNT}}', str(len(cards)))
            .replace('{{STATIC}}', '\n'.join(static_card(c) for c in pre))
            .replace('{{VER}}', datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M')))
    open(os.path.join(R, 'swipe', 'index.html'), 'w').write(page)
    print('SipSwipe built:', len(cards), 'cards', counts)

if __name__ == '__main__':
    build()
