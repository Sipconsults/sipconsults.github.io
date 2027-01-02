#!/usr/bin/env python3
"""DailySip builder. Reads daily/posts.json and daily/opps.json, writes:
daily/index.html, daily/<slug>/index.html, daily/feed.xml, and refreshes sitemap.xml.
Run from the repository root:  python3 tools/daily_build.py
Post format (newest last or any order):
{"slug":"my-post","date":"2027-01-01","title":"...","category":"Money|Business|Entrepreneurship|Finance|Opportunity|Growth",
 "summary":"one or two sentences","body":["<p>..</p>","<h2>..</h2>","<ul><li>..</li></ul>"],
 "tool":{"label":"Open the tool","href":"/desk/#loan","text":"why the tool helps"},"sources":[["Title","https://..."]],
 "photo":{"url":"https://images.unsplash.com/photo-...","by":"Photographer name","page":"https://unsplash.com/photos/...","alt":"what the photo shows"}}
 "photo" is optional: without it a real photo is picked from tools/photo_library.json by topic.
Opportunity format: {"title":"...","org":"...","type":"Grant|Scholarship|Fellowship|Job|Competition|Tender","opens":"2027-01-01","deadline":"2027-03-01","value":"$5,000","who":"...","url":"https://official-site"}
"""
import json, os, re, html, datetime, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    import cover
except Exception as _e:  # Pillow missing: pages still build, without new images
    cover = None; print('cover images skipped:', _e)
from urllib.parse import quote as QUOTE
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'daily')
BASE = 'https://sipconsults.github.io/'
GA = '''<script async src="https://www.googletagmanager.com/gtag/js?id=G-R76DNTWFEF"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-R76DNTWFEF');</script>'''
CAT = {'Money': '#E11D74', 'Finance': '#4C7BE0', 'Business': '#0B8C80', 'Entrepreneurship': '#10B981', 'Opportunity': '#E0475F', 'Growth': '#8B5CF6', 'Sports': '#0EA5E9', 'Trending': '#D946EF'}
E = lambda s: html.escape(str(s or ''), quote=True)
MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
def nice(d):
    y, m, dd = map(int, d.split('-')); return f'{dd} {MON[m-1]} {y}'
def strip(h): return re.sub(r'<[^>]+>', '', h)
def mins(p): return max(2, round(len(strip(' '.join(p['body'])).split()) / 220))

CSS = '''
:root{--mid:#070B14;--mid2:#0F1626;--iv:#F7F5F0;--sf:#fff;--ink:#0B1220;--ink2:#4A5568;--ink3:#718096;--line:#E3E0D8;--teal:#0B8C80;--fr:"Fraunces",Georgia,serif;--sans:"DM Sans",system-ui,-apple-system,sans-serif;
--spec:linear-gradient(90deg,#E11D74,#8B5CF6,#33BFB4,#4C7BE0,#10B981,#E0475F)}
*{box-sizing:border-box}html,body{margin:0}body{font:17px/1.7 var(--sans);color:var(--ink);background:var(--iv);-webkit-font-smoothing:antialiased}a{color:#0B6F66}
.wrap{max-width:1140px;margin:0 auto;padding:0 18px}.narrow{max-width:740px}
header.t{background:var(--mid);color:#fff;position:sticky;top:0;z-index:10}header.t:after{content:"";display:block;height:3px;background:var(--spec)}
header.t .wrap{display:flex;justify-content:space-between;align-items:center;height:60px;gap:12px}
.brand{color:#fff;text-decoration:none;display:flex;align-items:center;gap:10px;font:700 15px var(--sans)}.brand b{font:600 22px var(--fr)}.brand small{display:block;font:700 10px var(--sans);letter-spacing:.16em;color:#9FB0C8}
header.t nav a{color:#D7DEEA;text-decoration:none;font-weight:700;font-size:14px;margin-left:14px}header.t nav a.c{background:#fff;color:var(--mid);padding:8px 14px;border-radius:999px}
@media(max-width:640px){header.t nav a:not(.c){display:none}.brand span{display:none}}
header.t nav a{white-space:nowrap}.brand{white-space:nowrap}
.hero{background:radial-gradient(800px 400px at 90% 0%,rgba(139,92,246,.3),transparent 60%),radial-gradient(700px 400px at 0% 100%,rgba(51,191,180,.25),transparent 60%),var(--mid);color:#fff;padding:52px 0 44px}
.eb{font:800 12px var(--sans);letter-spacing:.18em;text-transform:uppercase;margin:0;color:#7FE0D8}
h1{font:600 clamp(38px,6vw,68px)/1.02 var(--fr);letter-spacing:-.02em;margin:12px 0 14px}h1 em{font-style:italic;background:var(--spec);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero p.sub{color:#C5CEDC;font-size:19px;max-width:60ch;margin:0}
.grid{display:grid;gap:20px}@media(min-width:960px){.grid{grid-template-columns:1.6fr 1fr;align-items:start}}
.feat{display:block;text-decoration:none;color:#fff;border-radius:24px;padding:28px;background:linear-gradient(150deg,var(--mid2),var(--mid));border-top:5px solid var(--c,#33BFB4);margin-top:-26px;box-shadow:0 30px 60px -30px rgba(0,0,0,.5)}
.feat h2{font:600 clamp(28px,3.6vw,40px)/1.1 var(--fr);margin:10px 0}.feat p{color:#C5CEDC;margin:0}
.tag{display:inline-block;font:800 11px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:#fff;background:var(--c,#0B8C80);padding:4px 10px;border-radius:999px}
.meta{font-size:13.5px;color:var(--ink3)}
.list{display:grid;gap:12px;margin-top:22px}.pc{display:block;text-decoration:none;color:var(--ink);background:var(--sf);border:1px solid var(--line);border-left:5px solid var(--c,#0B8C80);border-radius:18px;padding:18px 20px}
.pc h3{font:600 23px/1.2 var(--fr);margin:8px 0 6px}.pc p{margin:0;color:var(--ink2);font-size:15.5px}
aside .box{background:var(--sf);border:1px solid var(--line);border-radius:20px;padding:20px;margin-bottom:16px}aside h3{font:600 24px var(--fr);margin:0 0 6px}
.op{display:block;text-decoration:none;color:var(--ink);padding:12px 0;border-top:1px solid var(--line)}.op b{display:block;font-size:15.5px}.op span{font-size:13.5px;color:var(--ink2)}.op i{display:inline-block;font-style:normal;font:800 11px var(--sans);text-transform:uppercase;letter-spacing:.08em;color:#E0475F;margin-top:4px}
.btn{display:inline-block;text-decoration:none;font:700 15px var(--sans);padding:12px 18px;border-radius:999px;background:var(--mid);color:#fff}.btn.wa{background:#1FA855}.btn.l{background:var(--sf);color:var(--ink);border:1.5px solid var(--line)}
article{padding:40px 0 20px}article h1{color:var(--ink);font-size:clamp(34px,5vw,54px)}article .lede{font-size:20px;color:var(--ink2);margin:0 0 20px}
article h2{font:600 28px/1.2 var(--fr);margin:32px 0 8px}article ul,article ol{padding-left:22px}article li{margin:6px 0}
.tool{margin:30px 0;padding:22px;border-radius:20px;background:linear-gradient(150deg,var(--mid2),var(--mid));color:#fff}.tool p{color:#C5CEDC;margin:6px 0 14px}.tool b{font:600 22px var(--fr)}.tool .btn{background:#fff;color:var(--mid)}
.src{font-size:14px;color:var(--ink2);border-top:1px solid var(--line);padding-top:14px;margin-top:28px}.src ol{padding-left:18px}
.share{display:flex;flex-wrap:wrap;gap:8px;margin:20px 0}.share a{font:700 13.5px var(--sans);text-decoration:none;padding:9px 14px;border-radius:999px;border:1.5px solid var(--line);color:var(--ink);background:var(--sf)}
.more{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));margin:12px 0 40px}
footer{background:var(--mid);color:#9FB0C8;padding:34px 0;font-size:14px;margin-top:40px}footer a{color:#7FE0D8}
.desks{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.desks a{font:700 13px var(--sans);text-decoration:none;color:#fff;padding:7px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.2)}

.thumb{display:block;width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;border-radius:14px;margin:0 0 12px;background:#0F1626}
.pc .thumb{margin:-6px 0 10px}.feat .thumb{border-radius:16px;margin:4px 0 14px}
.cover{width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover;border-radius:20px;margin:18px 0 8px;box-shadow:0 30px 60px -34px rgba(7,11,20,.55);background:#0F1626}figure.ph{margin:0}figure.ph figcaption{font-size:12.5px;color:#6B7A90;margin:-2px 0 10px}figure.ph figcaption a{color:inherit}
.grid>div,.grid>aside{min-width:0}.tabs{display:flex;gap:8px;overflow-x:auto;padding:16px 0 4px;scrollbar-width:none}.tabs button{flex:0 0 auto;font:800 13.5px var(--sans);padding:10px 16px;border-radius:999px;border:1.5px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
.tabs button.on{background:var(--mid);color:#fff;border-color:var(--mid)}
.qz{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap;text-decoration:none;color:#fff;border-radius:22px;padding:22px 24px;margin:22px 0 0;background:radial-gradient(500px 200px at 100% 0%,rgba(217,70,239,.45),transparent 60%),radial-gradient(400px 200px at 0% 100%,rgba(14,165,233,.4),transparent 60%),var(--mid2)}
.qz b{font:600 26px/1.15 var(--fr);display:block}.qz span{color:#C5CEDC;font-size:15px}.qz i{font-style:normal;font:800 15px var(--sans);background:#fff;color:var(--mid);padding:12px 18px;border-radius:999px;white-space:nowrap}
.dlimg{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0 6px}.dlimg a{font:700 13.5px var(--sans)}
'''
IDXJS = "<script>(function(){var b=document.querySelectorAll('.tabs button'),l=document.querySelectorAll('#plist .pc');b.forEach(function(x){x.onclick=function(){b.forEach(function(y){y.classList.remove('on')});x.classList.add('on');var c=x.dataset.c;l.forEach(function(p){p.style.display=(c==='All'||p.dataset.cat===c)?'':'none'})}});\ntry{var s=JSON.parse(localStorage.getItem('sipdaily.q')||'{}');if(s.streak){document.getElementById('stk').textContent='You are on a '+s.streak+'-day streak. Best: '+(s.best||s.streak)+' days. Do not break it today.'}}catch(e){}})();</script>"
def head(title, desc, url, ld, ogtype='website', img=None, alt='DailySip by SIPCONSULTS'):
    img = img or BASE + 'img/og-2027.jpg'
    return f'''<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
{GA}
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<meta name="theme-color" content="#070B14">
<meta property="og:type" content="{ogtype}"><meta property="og:site_name" content="SIPCONSULTS"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{E(alt)}"><meta name="twitter:image" content="{img}"><meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="SipApp"><script src="/pwa.js" defer></script>
<link rel="alternate" type="application/rss+xml" title="DailySip" href="{BASE}daily/feed.xml">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='11' fill='%23070B14'/%3E%3Ctext x='20' y='27' font-size='17' text-anchor='middle' font-family='Georgia' font-weight='700' fill='%2333BFB4'%3ED%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&family=DM+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style></head><body>
<header class="t"><div class="wrap"><a class="brand" href="{BASE}daily/"><b>DailySip</b><span><small>BY SIPCONSULTS</small></span></a><nav><a href="{BASE}">SIPCONSULTS</a><a href="{BASE}daily/quiz/">Daily Quiz</a><a href="{BASE}finance/">SipFinance</a><a href="{BASE}2027/">Make 2027 Count</a><a class="c" href="https://wa.me/2348103059416?text=Please%20add%20me%20to%20DailySip%20updates">Get it on WhatsApp</a></nav></div></header>'''
FOOT = f'''<footer><div class="wrap"><p><b style="color:#fff;font:600 22px var(--fr)">DailySip</b><br>A short daily column on money, finance, business and entrepreneurship, plus a board of open opportunities. By <a href="{BASE}">SIPCONSULTS Company Limited</a>, RC 3250262, Owerri, Nigeria.</p>
<p>Educational content only, not financial, tax or legal advice. Always confirm opportunities on the official website, and never pay anyone to apply for a grant.</p>
<div class="desks"><a href="{BASE}individuals/">Individuals</a><a href="{BASE}students/">Students</a><a href="{BASE}desk/">Business</a><a href="{BASE}organizations/">Organizations</a><a href="{BASE}leaders/">Leaders</a><a href="{BASE}nation/">Nations</a><a href="{BASE}finance/">SipFinance</a></div>
<p><a href="{BASE}daily/feed.xml">RSS feed</a></p></div></footer></body></html>'''

def opps_html(opps, today, limit=None):
    live = [o for o in opps if o.get('deadline', '9999') >= today]
    live.sort(key=lambda o: o.get('deadline', '9999'))
    out = []
    for o in live[:limit]:
        dl = o.get('deadline'); days = (datetime.date.fromisoformat(dl) - datetime.date.fromisoformat(today)).days if dl else None
        opens = o.get('opens')
        status = (f'Opens {nice(opens)}' if opens and opens > today else (f'Closes {nice(dl)} · {days} days left' if dl else 'Rolling'))
        out.append(f'<a class="op" href="{E(o["url"])}" target="_blank" rel="noopener"><b>{E(o["title"])}</b><span>{E(o.get("org",""))} · {E(o.get("type",""))}{" · "+E(o["value"]) if o.get("value") else ""}</span><br><span>{E(o.get("who",""))}</span><br><i>{status}</i></a>')
    return ''.join(out) or '<p class="meta">New opportunities are added every morning.</p>'


# ---------- real photos (Unsplash License, hotlinked) ----------
try:
    PH = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'photo_library.json')))
except Exception:
    PH = {}
def _norm(ph):
    if not ph or not (ph.get('url') or ph.get('id')): return None
    u = (ph.get('id') or ph.get('url')).split('?')[0]
    if not u.startswith('https://images.unsplash.com/'): return None
    return {'id': u, 'by': ph.get('by', ''), 'page': ph.get('page', 'https://unsplash.com/'), 'alt': ph.get('alt', '')}
def assign_photos(posts):
    recent = []
    for p in sorted(posts, key=lambda q: (q['date'], q['slug'])):
        own = _norm(p.get('photo'))
        if own:
            p['_ph'] = own; recent.append(own['id']); continue
        text = (p['title'] + ' ' + p.get('summary', '')).lower()
        groups = [g for g, kws in PH.get('_keywords', {}).items() if any(k in text for k in kws)]
        groups += [g for g in PH.get('_category', {}).get(p.get('category'), ['city']) if g not in groups]
        cands = [x for g in groups for x in PH.get(g, [])]
        if not cands: p['_ph'] = None; continue
        start = int(__import__('hashlib').md5(p['slug'].encode()).hexdigest(), 16) % len(cands)
        order = cands[start:] + cands[:start]
        pref = [x for x in order if x in PH.get(groups[0], [])] + order
        pick = next((x for x in pref if x['id'] not in recent[-8:]), pref[0])
        p['_ph'] = _norm(pick); recent.append(pick['id'])
def phurl(p, w=1200, h=630):
    ph = p.get('_ph')
    return ph and f"{ph['id']}?auto=format&fit=crop&w={w}&h={h}&q=72"
def credit(p):
    ph = p.get('_ph')
    return ph and f'<figcaption>Photo: <a href="{E(ph["page"])}?utm_source=sipconsults&amp;utm_medium=referral" target="_blank" rel="noopener">{E(ph["by"])}</a> on <a href="https://unsplash.com/?utm_source=sipconsults&amp;utm_medium=referral" target="_blank" rel="noopener">Unsplash</a></figcaption>'

def imgurl(p, post=False):
    return p.get('_img') and (BASE + 'daily/img/' + p['slug'] + ('-post' if post else '') + '.jpg')
def thumb(p):
    u = phurl(p, 800, 420) or imgurl(p)
    fb = imgurl(p)
    oe = f' onerror="this.onerror=null;this.srcset=\'\';this.src=\'{fb}\'"' if fb and u != fb else ''
    return f'<img class="thumb"{oe} src="{u}" alt="{E((p.get("_ph") or {}).get("alt") or p["title"])}" width="1200" height="630" loading="lazy" decoding="async">' if u else ''
def pcard(p):
    return f'<a class="pc" data-cat="{E(p["category"])}" href="{BASE}daily/{p["slug"]}/" style="--c:{CAT.get(p["category"],"#0B8C80")}">{thumb(p)}<span class="tag" style="--c:{CAT.get(p["category"],"#0B8C80")}">{E(p["category"])}</span> <span class="meta">{nice(p["date"])} · {mins(p)} min read</span><h3>{E(p["title"])}</h3><p>{E(p["summary"])}</p></a>'

def build():
    posts = json.load(open(os.path.join(D, 'posts.json')))
    opps = json.load(open(os.path.join(D, 'opps.json'))) if os.path.exists(os.path.join(D, 'opps.json')) else []
    posts.sort(key=lambda p: (p['date'], p.get('pri', 0), p['slug']), reverse=True)
    today = os.environ.get('SIP_TODAY') or datetime.date.today().isoformat()
    posts = [p for p in posts if p['date'] <= today] or posts[-1:]
    org = {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}
    for p in posts:
        if cover:
            try:
                cover.make(p, CAT.get(p['category'], '#0B8C80'), os.path.join(D, 'img'))
            except Exception as e:
                print('cover failed for', p['slug'], e)
        p['_img'] = os.path.exists(os.path.join(D, 'img', p['slug'] + '.jpg'))
    assign_photos(posts)
    for p in posts:
        url = f'{BASE}daily/{p["slug"]}/'
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "Article", "headline": p['title'][:110], "description": p['summary'], "datePublished": p['date'], "dateModified": p['date'], "articleSection": p['category'],
             "author": {"@type": "Organization", "name": "DailySip", "url": BASE + 'daily/'}, "publisher": org, "mainEntityOfPage": url, "image": [x for x in [phurl(p), imgurl(p), imgurl(p, True)] if x] or BASE + 'img/og-2027.jpg', "inLanguage": "en"},
            {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "SIPCONSULTS", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "DailySip", "item": BASE + 'daily/'}, {"@type": "ListItem", "position": 3, "name": p['title'], "item": url}]}]}
        t = p.get('tool')
        tool = f'<div class="tool"><b>{E(t["label"])}</b><p>{E(t["text"])}</p><a class="btn" href="{E(t["href"] if t["href"].startswith("http") else BASE + t["href"].lstrip("/"))}">Open it free →</a></div>' if t else ''
        lis = ''.join('<li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (E(u), E(n)) for n, u in p.get('sources', []))
        src = ('<div class="src"><b>Sources</b><ol>' + lis + '</ol></div>') if lis else ''
        st = f'{p["title"]} {url}'
        share = f'<div class="share"><a href="https://wa.me/?text={E(QUOTE(st))}" target="_blank" rel="noopener">Share on WhatsApp</a><a href="https://twitter.com/intent/tweet?text={E(QUOTE(st))}" target="_blank" rel="noopener">Share on X</a><a href="https://www.facebook.com/sharer/sharer.php?u={E(url)}" target="_blank" rel="noopener">Facebook</a><a href="https://www.linkedin.com/sharing/share-offsite/?url={E(url)}" target="_blank" rel="noopener">LinkedIn</a></div>'
        more = ''.join(pcard(q) for q in [q for q in posts if q['slug'] != p['slug']][:3])
        body = '\n'.join(p['body'])
        oe = f' onerror="this.onerror=null;this.srcset=\'\';this.src=\'{imgurl(p)}\'"' if p['_img'] else ''
        photo = (f'<figure class="ph"><img class="cover"{oe} src="{phurl(p)}" srcset="{phurl(p, 800, 420)} 800w, {phurl(p)} 1200w" sizes="(max-width:760px) 100vw, 760px" alt="{E(p["_ph"]["alt"] or p["title"])}" width="1200" height="630" decoding="async" fetchpriority="high">{credit(p)}</figure>') if p.get('_ph') else ''
        cov = photo + ((f'<div class="dlimg"><span class="meta">Share this on your Status:</span><a href="{imgurl(p, True)}" download="{p["slug"]}-sip-daily.jpg">Download the image</a></div>') if p['_img'] else '')
        if not p.get('_ph') and p['_img']: cov = f'<img class="cover" src="{imgurl(p)}" alt="{E(p["title"])}" width="1200" height="630" decoding="async">' + cov
        quizbox = f'<a class="qz" href="{BASE}daily/quiz/"><div><b>Think you read it well?</b><span>Take today\'s 5-question DailySip Quiz and keep your streak alive.</span></div><i>Play the quiz →</i></a>'
        page = head(p['title'] + ' · DailySip', p['summary'], url, ld, 'article', phurl(p) or imgurl(p), (p.get('_ph') or {}).get('alt') or p['title']) + f'''
<main class="wrap narrow"><article><span class="tag" style="--c:{CAT.get(p["category"],"#0B8C80")}">{E(p["category"])}</span> <span class="meta">DailySip · {nice(p["date"])} · {mins(p)} min read</span>
<h1>{E(p["title"])}</h1><p class="lede">{E(p["summary"])}</p>{cov}{body}{tool}{share}{quizbox}{src}</article>
<h2 style="font:600 26px var(--fr)">Open opportunities</h2><div class="box" style="background:#fff;border:1px solid var(--line);border-radius:20px;padding:6px 20px">{opps_html(opps, today, 4)}</div>
<h2 style="font:600 26px var(--fr);margin-top:30px">More from DailySip</h2><div class="more">{more}</div></main>''' + FOOT
        os.makedirs(os.path.join(D, p['slug']), exist_ok=True)
        open(os.path.join(D, p['slug'], 'index.html'), 'w').write(page)
    f = posts[0]
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "Blog", "name": "DailySip", "alternateName": ["Daily Sip", "SIP Daily"], "description": "What Nigeria and the world are talking about, explained every morning: trending news, money, business, sports and opportunities, plus a daily quiz.", "url": BASE + 'daily/', "publisher": org, "inLanguage": "en", "blogPost": [{"@type": "BlogPosting", "headline": p['title'][:110], "datePublished": p['date'], "url": f'{BASE}daily/{p["slug"]}/'} for p in posts[:20]]}]}
    cats = ['All'] + [c for c in ['Trending', 'Sports', 'Money', 'Business', 'Opportunity', 'Growth', 'Finance', 'Entrepreneurship'] if any(p['category'] == c for p in posts)]
    tabs = ''.join(f'<button class="{"on" if c == "All" else ""}" data-c="{c}">{c}</button>' for c in cats)
    idx = head('DailySip: news, money, sports and opportunity, every morning', 'What Nigeria and the world are talking about, explained in minutes: trending news, money, business, sports and open grants, plus a daily quiz. Free from SIPCONSULTS.', BASE + 'daily/', ld, 'website', imgurl(f), f['title']) + f'''
<section class="hero"><div class="wrap"><p class="eb">New every morning</p><h1>DailySip: <em>know it first</em></h1><p class="sub">What everyone is talking about, explained in minutes. Trending news, money, business, sports and open opportunities, every morning. Then test yourself in the daily quiz and keep your streak.</p></div></section>
<main class="wrap"><div class="grid"><div>
<a class="feat" href="{BASE}daily/{f["slug"]}/" style="--c:{CAT.get(f["category"],"#33BFB4")}">{thumb(f)}<span class="tag" style="--c:{CAT.get(f["category"],"#33BFB4")}">Today · {E(f["category"])}</span><h2>{E(f["title"])}</h2><p>{E(f["summary"])}</p><p style="margin-top:12px;color:#7FE0D8;font-weight:700">Read now →</p></a>
<a class="qz" href="{BASE}daily/quiz/"><div><b>Today's DailySip Quiz</b><span>5 quick questions from today's news. Build your streak, level up, share your score.</span></div><i>Play now →</i></a>
<div class="tabs" role="tablist">{tabs}</div>
<div class="list" id="plist">{"".join(pcard(p) for p in posts[1:60])}</div></div>
<aside style="margin-top:24px"><div class="box" id="opps" style="scroll-margin-top:80px"><h3>Opportunities board</h3><p class="meta" style="margin:0 0 6px">Open now, closing soonest first. Always apply on the official site.</p>{opps_html(opps, today)}</div>
<div class="box"><h3>SipFinance</h3><p class="meta">Learn the stock market free, from your first naira to fundamental and technical analysis. Check any stock.</p><a class="btn" href="/finance/">Start learning</a></div>
<div class="box"><h3>SipSwipe</h3><p class="meta">Money tips, world facts, leader lessons and quick quizzes. Swipe and learn something new every second.</p><a class="btn" href="/swipe/">Start swiping</a></div>
<div class="box"><h3>Get SipApp</h3><p class="meta">DailySip, the quiz and every SIPCONSULTS tool on your home screen. Free, no app store.</p><a class="btn" href="/get/">Install SipApp</a></div>
<div class="box"><h3>Get DailySip on WhatsApp</h3><p class="meta">One message a day. No spam.</p><a class="btn wa" href="https://wa.me/2348103059416?text=Please%20add%20me%20to%20DailySip%20updates">Add me</a></div>
<div class="box"><h3>Your quiz streak</h3><p class="meta" id="stk">Play today's quiz to start your streak.</p><a class="btn" href="{BASE}daily/quiz/">Play today's quiz</a></div>
<div class="box"><h3>Make 2027 count</h3><p class="meta">Set three goals the way research says works, and track them weekly.</p><a class="btn" href="{BASE}2027/">Start my plan</a></div></aside></div></main>
{IDXJS}''' + FOOT
    open(os.path.join(D, 'index.html'), 'w').write(idx)
    build_quiz(posts, today)
    # RSS
    def rfc(d): return datetime.datetime.fromisoformat(d + 'T06:00:00').strftime('%a, %d %b %Y %H:%M:%S +0100')
    items = ''.join(f'<item><title>{E(p["title"])}</title><link>{BASE}daily/{p["slug"]}/</link><guid>{BASE}daily/{p["slug"]}/</guid><pubDate>{rfc(p["date"])}</pubDate><category>{E(p["category"])}</category>{('<enclosure url="' + imgurl(p) + '" type="image/jpeg" length="0"/>') if p['_img'] else ''}<description>{E(p["summary"])}</description></item>' for p in posts[:30])
    open(os.path.join(D, 'feed.xml'), 'w').write(f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>DailySip</title><link>{BASE}daily/</link><description>Money, business and opportunity, every morning. By SIPCONSULTS.</description><language>en</language>{items}</channel></rss>')
    # sitemap
    core = [('', '1.0'), ('2027/', '1.0'), ('app/', '0.9'), ('swipe/', '0.9'), ('finance/', '0.9'), ('get/', '0.8'), ('2027/install/', '0.8'), ('daily/', '0.9'), ('daily/quiz/', '0.9'), ('individuals/', '0.9'), ('students/', '0.9'), ('desk/', '0.9'), ('organizations/', '0.8'), ('leaders/', '0.8'), ('nation/', '0.8')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n' + ''.join(f'  <url><loc>{BASE}{u}</loc><lastmod>{today}</lastmod><priority>{pr}</priority></url>\n' for u, pr in core) + ''.join(f'  <url><loc>{BASE}daily/{p["slug"]}/</loc><lastmod>{p["date"]}</lastmod><priority>0.7</priority>' + (f'<image:image><image:loc>{imgurl(p)}</image:loc></image:image><image:image><image:loc>{imgurl(p, True)}</image:loc></image:image>' if p['_img'] else '') + '</url>\n' for p in posts) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
    print(f'DailySip built: {len(posts)} posts, {len(opps)} opportunities')

QCSS = """
.qwrap{max-width:680px;margin:0 auto;padding:26px 18px 50px}
.qtop{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.chip{font:800 12.5px var(--sans);letter-spacing:.06em;padding:8px 13px;border-radius:999px;background:#fff;border:1.5px solid var(--line);color:var(--ink)}
.chip.s{background:var(--mid);color:#fff;border-color:var(--mid)}
.bar{height:8px;border-radius:9px;background:#E7E3DA;margin:18px 0 22px;overflow:hidden}.bar i{display:block;height:100%;width:0;background:var(--spec);transition:width .4s}
.qcard{background:#fff;border:1px solid var(--line);border-radius:24px;padding:24px;box-shadow:0 24px 50px -36px rgba(7,11,20,.4)}
.qcard h2{font:600 clamp(24px,4.4vw,32px)/1.2 var(--fr);margin:6px 0 18px}
.opt{display:block;width:100%;text-align:left;font:600 17px/1.35 var(--sans);padding:15px 18px;margin:10px 0;border-radius:16px;border:2px solid var(--line);background:#FBFAF7;color:var(--ink);cursor:pointer;transition:transform .12s,background .2s,border-color .2s}
.opt:hover{border-color:#B9C2D0}.opt:active{transform:scale(.98)}
.opt.ok{background:#DCFCE7;border-color:#16A34A;animation:pop .35s}.opt.no{background:#FFE4E6;border-color:#E11D48;animation:shake .35s}
@keyframes pop{50%{transform:scale(1.04)}}@keyframes shake{20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
.why{display:none;margin-top:12px;padding:14px 16px;border-radius:14px;background:#F1F5F9;font-size:15.5px;color:var(--ink2)}.why a{font-weight:700}
.next{display:none;margin-top:16px;width:100%;font:800 17px var(--sans);padding:15px;border-radius:999px;border:0;background:var(--mid);color:#fff;cursor:pointer}
.res{text-align:center}.big{font:600 96px/1 var(--fr);margin:6px 0;background:var(--spec);-webkit-background-clip:text;background-clip:text;color:transparent}
.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:20px 0}.stats div{background:#F7F5F0;border-radius:16px;padding:14px 6px}.stats b{display:block;font:600 30px var(--fr)}.stats span{font-size:12px;color:var(--ink3);font-weight:700;text-transform:uppercase;letter-spacing:.08em}
.sharebtns{display:grid;gap:10px;margin-top:10px}.sharebtns a,.sharebtns button{display:block;font:800 16px var(--sans);padding:14px;border-radius:999px;border:0;cursor:pointer;text-decoration:none;text-align:center}
.wa2{background:#1FA855;color:#fff}.dk{background:var(--mid);color:#fff}.lt{background:#fff;color:var(--ink);border:1.5px solid var(--line)!important}
.cd{margin-top:18px;font-size:15px;color:var(--ink2)}.cd b{font:600 22px var(--fr);color:var(--ink)}
.burst{position:fixed;pointer-events:none;width:9px;height:9px;border-radius:50%;z-index:99;animation:fly .8s ease-out forwards}
@keyframes fly{to{transform:translate(var(--x),var(--y)) scale(.3);opacity:0}}
.lvl{display:inline-block;margin-top:8px;font:800 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;padding:6px 12px;border-radius:999px;background:#EDE9FE;color:#5B21B6}
.faq{margin-top:34px}.faq h2{font:600 26px var(--fr)}.faq h3{font:600 19px var(--fr);margin:18px 0 4px}.faq p{margin:0;color:var(--ink2)}
"""

QJS = r"""
(function(){
var Q=window.SIPQ,DAY=window.SIPQDAY,K='sipdaily.q',$=function(s){return document.querySelector(s)};
var S;try{S=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){S={}}S.played=S.played||{};
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function dayAdd(d,n){var t=new Date(d+'T12:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
var LV=[[0,'Newcomer'],[10,'Sharp'],[30,'Insider'],[75,'Expert'],[150,'Legend']];
function level(){var c=S.correct||0,n=LV[0][1],nx=null;for(var i=0;i<LV.length;i++){if(c>=LV[i][0])n=LV[i][1];else{nx=LV[i];break}}return {name:n,next:nx,c:c}}
function beep(ok){try{var a=new (window.AudioContext||window.webkitAudioContext)(),o=a.createOscillator(),g=a.createGain();o.frequency.value=ok?880:220;o.type='sine';g.gain.value=.05;o.connect(g);g.connect(a.destination);o.start();o.frequency.exponentialRampToValueAtTime(ok?1320:160,a.currentTime+.15);o.stop(a.currentTime+.18)}catch(e){}}
function burst(el){if(!el)return;var r=el.getBoundingClientRect(),C=['#E11D74','#8B5CF6','#33BFB4','#4C7BE0','#10B981','#E0475F'];for(var i=0;i<18;i++){var d=document.createElement('i');d.className='burst';d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';d.style.background=C[i%6];var a=Math.random()*6.28,v=60+Math.random()*90;d.style.setProperty('--x',Math.cos(a)*v+'px');d.style.setProperty('--y',Math.sin(a)*v+'px');document.body.appendChild(d);setTimeout(function(x){x.remove()}.bind(null,d),900)}}
var i=0,score=0,ans=[];
function chips(){$('#stkChip').textContent='Streak '+(S.streak||0);$('#lvChip').textContent=level().name}
function show(){var q=Q[i];$('#bar').style.width=(i/Q.length*100)+'%';
 $('#qbox').innerHTML='<p class="meta">Question '+(i+1)+' of '+Q.length+' · '+q.cat+'</p><h2>'+q.q+'</h2>'+q.o.map(function(o,k){return '<button class="opt" data-k="'+k+'">'+o+'</button>'}).join('')+'<div class="why" id="why">'+q.why+' <a href="'+q.url+'">Read the story →</a></div><button class="next" id="next">'+(i+1<Q.length?'Next question →':'See my score →')+'</button>';
 [].forEach.call(document.querySelectorAll('.opt'),function(b){b.onclick=function(){pick(+b.dataset.k,b)}})}
function pick(k,b){var q=Q[i],all=document.querySelectorAll('.opt');[].forEach.call(all,function(x){x.disabled=true});var ok=k===q.a;ans.push(ok?1:0);
 if(ok){score++;b.classList.add('ok');burst(b)}else{b.classList.add('no');all[q.a].classList.add('ok')}beep(ok);if(navigator.vibrate)navigator.vibrate(ok?25:[30,40,30]);
 $('#why').style.display='block';var n=$('#next');n.style.display='block';n.onclick=function(){i++;if(i<Q.length)show();else finish()}}
function finish(){var last=S.last;if(last!==DAY){S.streak=(last===dayAdd(DAY,-1))?(S.streak||0)+1:1;S.best=Math.max(S.best||0,S.streak);S.last=DAY;S.correct=(S.correct||0)+score;S.games=(S.games||0)+1}
 S.played[DAY]={score:score,ans:ans,n:Q.length};save();result()}
function shareText(r){var st=S.streak||1;return 'DailySip Quiz, '+window.SIPQNICE+'\nI scored '+r.score+'/'+r.n+'  '+r.ans.map(function(x){return x?'\u25A0':'\u25A1'}).join('')+'\nStreak: '+st+' day'+(st===1?'':'s')+' | Level: '+level().name+'\nCan you beat me? '+location.origin+location.pathname}
function result(){var r=S.played[DAY];chips();$('#bar').style.width='100%';var L=level();
 var msg=r.score===r.n?'Perfect score. You are ahead of the news.':r.score>=r.n-1?'Brilliant. Nearly perfect.':r.score>=Math.ceil(r.n/2)?'Good work. Read the stories and come back tomorrow.':'Tough one. The stories will catch you up in minutes.';
 $('#qbox').innerHTML='<div class="res"><p class="meta">Your score today</p><div class="big">'+r.score+'/'+r.n+'</div><p style="margin:0;font-weight:700">'+msg+'</p><span class="lvl">Level: '+L.name+'</span>'+(L.next?'<p class="meta" style="margin:8px 0 0">'+(L.next[0]-L.c)+' more correct answers to reach '+L.next[1]+'</p>':'')+
 '<div class="stats"><div><b>'+(S.streak||0)+'</b><span>Day streak</span></div><div><b>'+(S.best||0)+'</b><span>Best streak</span></div><div><b>'+(S.correct||0)+'</b><span>Total correct</span></div></div>'+
 '<div class="sharebtns"><a class="wa2" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(shareText(r))+'">Challenge friends on WhatsApp</a><button class="dk" id="card">Download my score card</button><button class="lt" id="copy">Copy my result</button></div>'+
 '<p class="cd">Next quiz in <b id="cdn">...</b><br>Come back tomorrow to keep your '+(S.streak||1)+'-day streak.</p></div>';
 $('#copy').onclick=function(){var t=shareText(r);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){$('#copy').textContent='Copied. Paste it anywhere.'}).catch(function(){prompt('Copy this',t)})};
 $('#card').onclick=function(){card(r)};tick();setInterval(tick,1000);if(r.score>=r.n-1)setTimeout(function(){burst($('.big'));burst($('.big'))},200)}
function tick(){var n=new Date(),t=new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate(),5,0,0));if(t<=n)t.setUTCDate(t.getUTCDate()+1);var s=Math.floor((t-n)/1000),e=$('#cdn');if(e)e.textContent=Math.floor(s/3600)+'h '+Math.floor(s/60)%60+'m '+s%60+'s'}
function rr(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else x.rect(a,b,w,h);x.fill()}
function card(r){var c=document.createElement('canvas');c.width=1080;c.height=1350;var x=c.getContext('2d');var g=x.createLinearGradient(0,0,1080,1350);g.addColorStop(0,'#1A1040');g.addColorStop(.5,'#070B14');g.addColorStop(1,'#062C33');x.fillStyle=g;x.fillRect(0,0,1080,1350);
 var C=['#E11D74','#8B5CF6','#33BFB4','#4C7BE0','#10B981','#E0475F'];C.forEach(function(cl,k){x.fillStyle=cl;x.fillRect(k*180,0,180,10)});
 x.fillStyle='#fff';x.font='600 50px Georgia,serif';x.fillText('DailySip Quiz',90,150);x.fillStyle='#9FB0C8';x.font='700 34px system-ui,sans-serif';x.fillText(window.SIPQNICE,90,205);
 x.fillStyle='#fff';x.font='600 300px Georgia,serif';x.fillText(r.score+'/'+r.n,90,560);
 r.ans.forEach(function(a,k){x.fillStyle=a?'#10B981':'#E0475F';rr(x,90+k*130,630,105,105,22)});
 x.fillStyle='#fff';x.font='800 54px system-ui,sans-serif';x.fillText((S.streak||1)+'-day streak',90,870);x.fillStyle='#C5CEDC';x.font='700 40px system-ui,sans-serif';x.fillText('Level: '+level().name,90,935);
 x.fillStyle='#fff';x.font='600 64px Georgia,serif';x.fillText('Can you beat me?',90,1080);
 x.fillStyle='#D946EF';rr(x,90,1150,900,100,50);x.fillStyle='#fff';x.font='800 40px system-ui,sans-serif';x.fillText('sipconsults.github.io/daily/quiz',150,1214);
 c.toBlob(function(b){var f;try{f=new File([b],'sip-daily-quiz.png',{type:'image/png'})}catch(e){}if(f&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:shareText(r)}).catch(function(){})}else{var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='sip-daily-quiz.png';document.body.appendChild(a);a.click();a.remove()}})}
chips();if(S.played[DAY])result();else show();
})();
"""

def build_quiz(posts, today):
    day = posts[0]['date'] if posts else today
    pool = []
    for p in sorted(posts, key=lambda p: (p['date'] == day, p['date']), reverse=True):
        for q in p.get('quiz', []):
            pool.append({'q': E(q['q']), 'o': [E(o) for o in q['o']], 'a': int(q['a']), 'why': E(q.get('why', '')), 'cat': E(p['category']), 'url': f'{BASE}daily/{p["slug"]}/'})
    qs = pool[:5]
    if not qs:
        return
    url = BASE + 'daily/quiz/'
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "Quiz", "name": f"DailySip Quiz: {nice(day)}", "url": url, "about": "Daily news, money, business and sports quiz", "educationalLevel": "General", "inLanguage": "en", "datePublished": day,
         "publisher": {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE},
         "hasPart": [{"@type": "Question", "name": html.unescape(q['q']), "eduQuestionType": "Multiple choice", "acceptedAnswer": {"@type": "Answer", "text": html.unescape(q['o'][q['a']])}} for q in qs]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": "What is the DailySip Quiz?", "acceptedAnswer": {"@type": "Answer", "text": "A free 5-question quiz on the day's trending news, money, business and sports stories from DailySip. A new quiz goes live every morning."}},
            {"@type": "Question", "name": "How does the streak work?", "acceptedAnswer": {"@type": "Answer", "text": "Play on consecutive days to grow your streak. Miss a day and it starts again from one. Your streak and level are saved on your phone."}},
            {"@type": "Question", "name": "Is the DailySip Quiz free?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. No sign-up, no app, and it works on any phone."}}]},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "SIPCONSULTS", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "DailySip", "item": BASE + 'daily/'}, {"@type": "ListItem", "position": 3, "name": "Daily Quiz", "item": url}]}]}
    lead = posts[0]
    todays = ' '.join(f'<a href="{BASE}daily/{p["slug"]}/">{E(p["title"])}</a>.' for p in posts if p['date'] == day)
    page = head(f"DailySip Quiz: today's news quiz, {nice(day)}", "Play the free DailySip Quiz: 5 quick questions on today's trending news, money, business and sports. Build your streak, level up and challenge your friends. New quiz every morning.", url, ld, 'website', imgurl(lead), 'DailySip Quiz') + f'''
<style>{QCSS}</style>
<main class="qwrap"><p class="eb" style="color:#0B8C80">DailySip Quiz · {nice(day)}</p><h1 style="font-size:clamp(32px,6vw,46px);margin:6px 0 0;color:var(--ink)">How well do you know <em>today?</em></h1>
<div class="qtop" style="margin-top:14px"><span class="chip s" id="stkChip">Streak 0</span><span class="chip" id="lvChip">Newcomer</span><span class="chip">{len(qs)} questions · 1 minute</span></div>
<div class="bar"><i id="bar"></i></div><div class="qcard" id="qbox"><noscript>Turn on JavaScript to play the quiz.</noscript></div>
<div class="faq"><h2>About the daily quiz</h2><h3>A new quiz every morning</h3><p>Five questions drawn from today's DailySip stories on trending news, money, business and sports. Each answer links to the story, so you learn something real in a minute.</p>
<h3>Keep your streak</h3><p>Play every day to grow your streak and climb from Newcomer to Sharp, Insider, Expert and Legend. Your progress stays on your phone, with no sign-up.</p>
<h3>Today's stories</h3><p>{todays}</p></div></main>
<script>window.SIPQ={json.dumps(qs, ensure_ascii=False)};window.SIPQDAY="{day}";window.SIPQNICE="{nice(day)}";</script><script>{QJS}</script>''' + FOOT
    os.makedirs(os.path.join(D, 'quiz'), exist_ok=True)
    open(os.path.join(D, 'quiz', 'index.html'), 'w').write(page)


def build_swipe():
    try:
        import swipe_build
        swipe_build.build()
    except Exception as e:
        print('SipSwipe build skipped:', e)

if __name__ == '__main__':
    build()
    build_swipe()
