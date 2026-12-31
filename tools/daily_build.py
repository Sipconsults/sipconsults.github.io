#!/usr/bin/env python3
"""SIP Daily builder. Reads daily/posts.json and daily/opps.json, writes:
daily/index.html, daily/<slug>/index.html, daily/feed.xml, and refreshes sitemap.xml.
Run from the repository root:  python3 tools/daily_build.py
Post format (newest last or any order):
{"slug":"my-post","date":"2027-01-01","title":"...","category":"Money|Business|Entrepreneurship|Finance|Opportunity|Growth",
 "summary":"one or two sentences","body":["<p>..</p>","<h2>..</h2>","<ul><li>..</li></ul>"],
 "tool":{"label":"Open the tool","href":"/desk/#loan","text":"why the tool helps"},"sources":[["Title","https://..."]]}
Opportunity format: {"title":"...","org":"...","type":"Grant|Scholarship|Fellowship|Job|Competition|Tender","opens":"2027-01-01","deadline":"2027-03-01","value":"$5,000","who":"...","url":"https://official-site"}
"""
import json, os, re, html, datetime
from urllib.parse import quote as QUOTE
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROOT, 'daily')
BASE = 'https://sipconsults.github.io/'
GA = '''<script async src="https://www.googletagmanager.com/gtag/js?id=G-R76DNTWFEF"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-R76DNTWFEF');</script>'''
CAT = {'Money': '#E11D74', 'Finance': '#4C7BE0', 'Business': '#0B8C80', 'Entrepreneurship': '#10B981', 'Opportunity': '#E0475F', 'Growth': '#8B5CF6'}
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
'''
def head(title, desc, url, ld, ogtype='website'):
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
<meta property="og:type" content="{ogtype}"><meta property="og:site_name" content="SIPCONSULTS"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{url}"><meta property="og:image" content="{BASE}img/pj-speaking.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="alternate" type="application/rss+xml" title="SIP Daily" href="{BASE}daily/feed.xml">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='11' fill='%23070B14'/%3E%3Ctext x='20' y='27' font-size='17' text-anchor='middle' font-family='Georgia' font-weight='700' fill='%2333BFB4'%3ED%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&family=DM+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style></head><body>
<header class="t"><div class="wrap"><a class="brand" href="{BASE}daily/"><b>SIP Daily</b><span><small>BY SIPCONSULTS</small></span></a><nav><a href="{BASE}">SIPCONSULTS</a><a href="{BASE}2027/">Make 2027 Count</a><a href="{BASE}desk/">Business Desk</a><a class="c" href="https://wa.me/2348103059416?text=Please%20add%20me%20to%20SIP%20Daily%20updates">Get it on WhatsApp</a></nav></div></header>'''
FOOT = f'''<footer><div class="wrap"><p><b style="color:#fff;font:600 22px var(--fr)">SIP Daily</b><br>A short daily column on money, finance, business and entrepreneurship, plus a board of open opportunities. By <a href="{BASE}">SIPCONSULTS Company Limited</a>, RC 3250262, Owerri, Nigeria.</p>
<p>Educational content only, not financial, tax or legal advice. Always confirm opportunities on the official website, and never pay anyone to apply for a grant.</p>
<div class="desks"><a href="{BASE}individuals/">Individuals</a><a href="{BASE}students/">Students</a><a href="{BASE}desk/">Business</a><a href="{BASE}organizations/">Organizations</a><a href="{BASE}leaders/">Leaders</a><a href="{BASE}nation/">Nations</a></div>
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

def pcard(p):
    return f'<a class="pc" href="{BASE}daily/{p["slug"]}/" style="--c:{CAT.get(p["category"],"#0B8C80")}"><span class="tag" style="--c:{CAT.get(p["category"],"#0B8C80")}">{E(p["category"])}</span> <span class="meta">{nice(p["date"])} · {mins(p)} min read</span><h3>{E(p["title"])}</h3><p>{E(p["summary"])}</p></a>'

def build():
    posts = json.load(open(os.path.join(D, 'posts.json')))
    opps = json.load(open(os.path.join(D, 'opps.json'))) if os.path.exists(os.path.join(D, 'opps.json')) else []
    posts.sort(key=lambda p: (p['date'], p['slug']), reverse=True)
    today = os.environ.get('SIP_TODAY') or datetime.date.today().isoformat()
    posts = [p for p in posts if p['date'] <= today] or posts[-1:]
    org = {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}
    for p in posts:
        url = f'{BASE}daily/{p["slug"]}/'
        ld = {"@context": "https://schema.org", "@graph": [
            {"@type": "Article", "headline": p['title'][:110], "description": p['summary'], "datePublished": p['date'], "dateModified": p['date'], "articleSection": p['category'],
             "author": {"@type": "Organization", "name": "SIP Daily", "url": BASE + 'daily/'}, "publisher": org, "mainEntityOfPage": url, "image": BASE + 'img/pj-speaking.jpg', "inLanguage": "en"},
            {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "SIPCONSULTS", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "SIP Daily", "item": BASE + 'daily/'}, {"@type": "ListItem", "position": 3, "name": p['title'], "item": url}]}]}
        t = p.get('tool')
        tool = f'<div class="tool"><b>{E(t["label"])}</b><p>{E(t["text"])}</p><a class="btn" href="{E(t["href"] if t["href"].startswith("http") else BASE + t["href"].lstrip("/"))}">Open it free →</a></div>' if t else ''
        lis = ''.join('<li><a href="%s" target="_blank" rel="noopener">%s</a></li>' % (E(u), E(n)) for n, u in p.get('sources', []))
        src = ('<div class="src"><b>Sources</b><ol>' + lis + '</ol></div>') if lis else ''
        st = f'{p["title"]} {url}'
        share = f'<div class="share"><a href="https://wa.me/?text={E(QUOTE(st))}" target="_blank" rel="noopener">Share on WhatsApp</a><a href="https://twitter.com/intent/tweet?text={E(QUOTE(st))}" target="_blank" rel="noopener">Share on X</a><a href="https://www.facebook.com/sharer/sharer.php?u={E(url)}" target="_blank" rel="noopener">Facebook</a><a href="https://www.linkedin.com/sharing/share-offsite/?url={E(url)}" target="_blank" rel="noopener">LinkedIn</a></div>'
        more = ''.join(pcard(q) for q in [q for q in posts if q['slug'] != p['slug']][:3])
        body = '\n'.join(p['body'])
        page = head(p['title'] + ' · SIP Daily', p['summary'], url, ld, 'article') + f'''
<main class="wrap narrow"><article><span class="tag" style="--c:{CAT.get(p["category"],"#0B8C80")}">{E(p["category"])}</span> <span class="meta">SIP Daily · {nice(p["date"])} · {mins(p)} min read</span>
<h1>{E(p["title"])}</h1><p class="lede">{E(p["summary"])}</p>{body}{tool}{share}{src}</article>
<h2 style="font:600 26px var(--fr)">Open opportunities</h2><div class="box" style="background:#fff;border:1px solid var(--line);border-radius:20px;padding:6px 20px">{opps_html(opps, today, 4)}</div>
<h2 style="font:600 26px var(--fr);margin-top:30px">More from SIP Daily</h2><div class="more">{more}</div></main>''' + FOOT
        os.makedirs(os.path.join(D, p['slug']), exist_ok=True)
        open(os.path.join(D, p['slug'], 'index.html'), 'w').write(page)
    f = posts[0]
    ld = {"@context": "https://schema.org", "@graph": [{"@type": "Blog", "name": "SIP Daily", "url": BASE + 'daily/', "publisher": org, "inLanguage": "en", "blogPost": [{"@type": "BlogPosting", "headline": p['title'][:110], "datePublished": p['date'], "url": f'{BASE}daily/{p["slug"]}/'} for p in posts[:20]]}]}
    idx = head('SIP Daily: money, business and opportunity, every morning', 'A short daily read on money, finance, business and entrepreneurship, plus open grants, scholarships and fellowships. Free from SIPCONSULTS.', BASE + 'daily/', ld) + f'''
<section class="hero"><div class="wrap"><p class="eb">New every morning</p><h1>SIP Daily: <em>money, business and opportunity</em></h1><p class="sub">One short, useful read every day on money, finance, business and entrepreneurship, each linked to a free tool you can use straight away. Plus open grants, scholarships and fellowships with their deadlines.</p></div></section>
<main class="wrap"><div class="grid"><div>
<a class="feat" href="{BASE}daily/{f["slug"]}/" style="--c:{CAT.get(f["category"],"#33BFB4")}"><span class="tag" style="--c:{CAT.get(f["category"],"#33BFB4")}">Today · {E(f["category"])}</span><h2>{E(f["title"])}</h2><p>{E(f["summary"])}</p><p style="margin-top:12px;color:#7FE0D8;font-weight:700">Read now →</p></a>
<div class="list">{"".join(pcard(p) for p in posts[1:60])}</div></div>
<aside style="margin-top:24px"><div class="box"><h3>Opportunities board</h3><p class="meta" style="margin:0 0 6px">Open now, closing soonest first. Always apply on the official site.</p>{opps_html(opps, today)}</div>
<div class="box"><h3>Get SIP Daily on WhatsApp</h3><p class="meta">One message a day. No spam.</p><a class="btn wa" href="https://wa.me/2348103059416?text=Please%20add%20me%20to%20SIP%20Daily%20updates">Add me</a></div>
<div class="box"><h3>Make 2027 count</h3><p class="meta">Set three goals the way research says works, and track them weekly.</p><a class="btn" href="{BASE}2027/">Start my plan</a></div></aside></div></main>''' + FOOT
    open(os.path.join(D, 'index.html'), 'w').write(idx)
    # RSS
    def rfc(d): return datetime.datetime.fromisoformat(d + 'T06:00:00').strftime('%a, %d %b %Y %H:%M:%S +0100')
    items = ''.join(f'<item><title>{E(p["title"])}</title><link>{BASE}daily/{p["slug"]}/</link><guid>{BASE}daily/{p["slug"]}/</guid><pubDate>{rfc(p["date"])}</pubDate><category>{E(p["category"])}</category><description>{E(p["summary"])}</description></item>' for p in posts[:30])
    open(os.path.join(D, 'feed.xml'), 'w').write(f'<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>SIP Daily</title><link>{BASE}daily/</link><description>Money, business and opportunity, every morning. By SIPCONSULTS.</description><language>en</language>{items}</channel></rss>')
    # sitemap
    core = [('', '1.0'), ('2027/', '1.0'), ('daily/', '0.9'), ('individuals/', '0.9'), ('students/', '0.9'), ('desk/', '0.9'), ('organizations/', '0.8'), ('leaders/', '0.8'), ('nation/', '0.8')]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'  <url><loc>{BASE}{u}</loc><lastmod>{today}</lastmod><priority>{pr}</priority></url>\n' for u, pr in core) + ''.join(f'  <url><loc>{BASE}daily/{p["slug"]}/</loc><lastmod>{p["date"]}</lastmod><priority>0.7</priority></url>\n' for p in posts) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(sm)
    print(f'SIP Daily built: {len(posts)} posts, {len(opps)} opportunities')

if __name__ == '__main__':
    build()
