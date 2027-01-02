#!/usr/bin/env python3
"""Builds SipFinance at finance/index.html (static, crawlable) and finance/fin.js."""
import os, sys, json, html
HERE = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from finance_content import LESSONS, GUIDES, GLOSSARY, BIASES, CHANNELS, TRACKS
from urllib.parse import quote_plus
E = lambda s: html.escape(str(s), quote=True)
BASE = 'https://sipconsults.github.io/'
WA_COMMUNITY = 'https://chat.whatsapp.com/CvglfBuosnlKeGrcsWtTXW'

ICON = {
 'learn': '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',
 'stocks': '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
 'capital': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h10M7 17h6"/>',
 'money': '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2"/>',
 'buy': '<path d="M6 6h15l-2 9H8L6 3H3"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/>',
 'tools': '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M8 19h8"/>',
 'check': '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8 11l2 2 4-4"/>',
 'faith': '<path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.1 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.8 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"/>',
 'home': '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
 'book': '<path d="M4 4h10a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 8h6"/>',
}
def svg(k, s=22): return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg>'

TOOLS = [
 ('growth', 'Growth calculator', 'See what regular investing can grow into, before and after inflation.'),
 ('tbill', 'Treasury bill calculator', 'Price, interest and true yield of a T-bill.'),
 ('bond', 'Bond income calculator', 'Quarterly interest and total income from a bond.'),
 ('dividend', 'Dividend calculator', 'Gross and net dividend after 10% withholding tax, and dividend yield.'),
 ('cost', 'NGX trade cost calculator', 'Every fee on a Nigerian share trade, and the rise you need to break even.'),
 ('return', 'Stock return calculator', 'Your real gain including dividends and fees, per year.'),
 ('value', 'Intrinsic value calculator', 'Estimate what a share may be worth and your margin of safety.'),
 ('position', 'Position size calculator', 'How many shares to buy so one bad trade cannot hurt you much.'),
 ('cgt', 'Tax exemption checker', 'Are your share gains tax-free under the 2026 rules?'),
 ('risk', 'Risk profile quiz', 'Five questions to see which part of the investment ladder fits you now.'),
]

def lessons_html():
    out = []; n = 0
    for tk, tname in TRACKS:
        items = [l for l in LESSONS if l[1] == tk]
        out.append(f'<h2 class="track" id="learn-track-{tk}">{E(tname)} <small>{len(items)} lessons</small></h2>')
        for key, track, title, sub, points, tip, link, yq, ch in items:
            n += 1
            pts = ''.join(f'<li>{E(p)}</li>' for p in points)
            cn, cu = CHANNELS[ch]
            yt = 'https://www.youtube.com/results?search_query=' + quote_plus(yq)
            out.append(f'''<details class="lesson" id="learn-{key}" data-lesson="{key}"><summary><span class="ln">{n}</span><span class="lt"><b>{E(title)}</b><small>{E(sub)}</small></span><span class="done-dot" aria-hidden="true"></span></summary>
<div class="lbody"><ul>{pts}</ul><div class="watch"><b>Watch and learn more</b><a href="{yt}" target="_blank" rel="noopener">YouTube videos on this topic</a><a href="{cu}" target="_blank" rel="noopener">{E(cn)}</a></div><div class="lfoot"><a class="btn sm ghost" href="{link}">{E(tip)}</a><button class="btn sm" type="button" data-done="{key}">Mark as learned</button></div></div></details>''')
    return '\n'.join(out)

track_links = ''.join(f'<a class="btn sm ghost" href="#learn/track-{k}">{E(n)}</a>' for k, n in TRACKS)

def guides_html():
    out = []
    for key, title, meta, need, steps, cost, watch in GUIDES:
        out.append(f'''<article class="guide card" id="buy-{key}"><h3>{E(title)}</h3><p class="meta">{E(meta)}</p>
<div class="g2"><div><h4>You need</h4><ul class="need">{''.join(f'<li>{E(x)}</li>' for x in need)}</ul></div>
<div><h4>Steps</h4><ol class="steps">{''.join(f'<li>{E(x)}</li>' for x in steps)}</ol></div></div>
<div class="g3"><div class="note"><b>Costs</b>{''.join(f'<p>{E(x)}</p>' for x in cost)}</div><div class="note warn"><b>Watch out</b>{''.join(f'<p>{E(x)}</p>' for x in watch)}</div></div></article>''')
    return '\n'.join(out)

def glossary_html():
    return ''.join(f'<div class="gl" data-t="{E(t.lower()+" "+d.lower())}"><b>{E(t)}</b><span>{E(d)}</span></div>' for t, d in GLOSSARY)

def biases_html():
    return ''.join(f'<label class="bias"><input type="checkbox" value="{k}"><span>{E(q)}</span></label>' for k, q, n, a in BIASES)

CSS = r"""
@media(max-width:760px){.sipapp-pill{bottom:calc(84px + env(safe-area-inset-bottom))!important}}
.toast{white-space:nowrap;max-width:92vw;overflow:hidden;text-overflow:ellipsis;font-size:14px}
h2.track,details.lesson,article.guide,.panel{scroll-margin-top:90px}

.srcs{font-size:13.5px;color:var(--ink2);margin:10px 0 0;display:flex;flex-wrap:wrap;gap:6px 12px}.srcs a{font-weight:800}
.cks{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:0 10px;margin-top:10px}
label.rq{display:inline-flex;gap:6px;align-items:center;border:1.5px solid var(--line);border-radius:999px;padding:8px 13px;font-weight:700;font-size:14px;cursor:pointer;background:#fff}label.rq input{accent-color:var(--mint)}label.rq:has(input:checked){border-color:var(--navy);background:var(--navy);color:#fff}
.dyor{margin-top:12px;border:1.5px solid rgba(124,240,200,.5);border-radius:14px;padding:12px 14px;font-size:14px;color:#E6FFF6;background:rgba(15,163,127,.14)}
.vz{display:inline-block;padding:3px 10px;border-radius:999px;font-weight:800;font-size:12.5px;color:#fff;white-space:nowrap}.vz.buy{background:#0FA37F}.vz.hold{background:#4C6FE0}.vz.sell{background:#D6455D}
.panel h2{font-size:24px}.fs b{display:block;margin-bottom:8px}

:root{--bg:#F5F7FA;--card:#fff;--ink:#0B1B2E;--ink2:#3B4A5E;--ink3:#6B7A90;--line:#E3E8EF;--navy:#071426;--navy2:#0D2240;--mint:#0FA37F;--mint2:#E3F6EF;--red:#D6455D;--amber2:#FDEFF3;--fr:"Fraunces",Georgia,serif;--sans:"DM Sans",system-ui,-apple-system,sans-serif;--spec:linear-gradient(90deg,#E11D74,#8B5CF6,#33BFB4,#4C7BE0,#10B981,#E0475F)}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:var(--bg);color:var(--ink);font:16.5px/1.6 var(--sans);-webkit-font-smoothing:antialiased;padding-bottom:calc(74px + env(safe-area-inset-bottom))}
a{color:var(--mint)}button,input,select{font:inherit}
.spec{height:4px;background:var(--spec)}
header.top{position:sticky;top:0;z-index:30;background:var(--navy);color:#fff;box-shadow:0 8px 24px -16px rgba(0,0,0,.5)}
.wrap{max-width:1120px;margin:0 auto;padding:0 18px}
.bar{display:flex;align-items:center;justify-content:space-between;height:60px;gap:12px}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none}.brand .ic{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#0FA37F,#0D6E8C);display:grid;place-items:center;font:700 15px var(--fr)}
.brand b{font:600 21px var(--fr)}.brand b em{font-style:italic;color:#7CF0C8}.brand small{display:block;font:800 9.5px var(--sans);letter-spacing:.18em;color:#8FA3BF;margin-top:-3px}
.home-link{color:#C9D6E8;text-decoration:none;font-weight:700;font-size:14px;border:1px solid rgba(255,255,255,.18);padding:7px 12px;border-radius:999px;white-space:nowrap}
nav.tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;padding-bottom:8px}nav.tabs::-webkit-scrollbar{display:none}
nav.tabs a{display:flex;align-items:center;gap:8px;color:#C9D6E8;text-decoration:none;font-weight:700;font-size:14.5px;padding:9px 14px;border-radius:999px;white-space:nowrap}
nav.tabs a.on{background:#fff;color:var(--navy)}nav.tabs a:hover{color:#fff}nav.tabs a.on:hover{color:var(--navy)}
@media(max-width:760px){nav.tabs{display:none}}
nav.bottom{position:fixed;left:0;right:0;bottom:0;z-index:40;background:#fff;border-top:1px solid var(--line);padding-bottom:env(safe-area-inset-bottom);display:none}
nav.bottom .in{display:grid;grid-template-columns:repeat(5,1fr)}nav.bottom a{display:flex;flex-direction:column;align-items:center;gap:2px;padding:9px 0 8px;font:700 11px var(--sans);color:var(--ink3);text-decoration:none}nav.bottom a.on{color:var(--mint)}
@media(max-width:760px){nav.bottom{display:block}}
main{padding:22px 0 30px}
section.view{display:none}section.view.on{display:block;animation:fade .25s}@keyframes fade{from{opacity:0;transform:translateY(6px)}}
.crumb{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--ink3);margin:0 0 10px}.crumb a{color:var(--ink3);text-decoration:none;font-weight:700}.crumb .back{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid var(--line);border-radius:999px;padding:6px 12px;color:var(--ink);font-weight:800}
h1{font:600 clamp(30px,5.4vw,50px)/1.08 var(--fr);margin:6px 0 10px;letter-spacing:-.015em}h1 em{font-style:italic;color:var(--mint)}
h2{font:600 clamp(24px,3.6vw,32px)/1.15 var(--fr);margin:26px 0 10px}h3{font:600 22px/1.2 var(--fr);margin:0 0 6px}h4{font:800 13px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);margin:14px 0 6px}
.lead{font-size:18.5px;color:var(--ink2);max-width:62ch;margin:0 0 16px}
.eb{font:800 12px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--mint);margin:0}
.card{background:var(--card);border:1px solid var(--line);border-radius:20px;padding:20px;box-shadow:0 12px 30px -26px rgba(11,27,46,.35)}
.hero{background:radial-gradient(700px 300px at 100% 0%,rgba(15,163,127,.35),transparent 60%),radial-gradient(500px 300px at 0% 100%,rgba(76,123,224,.3),transparent 60%),var(--navy);color:#fff;border-radius:26px;padding:clamp(22px,4vw,40px);margin-bottom:18px}
.hero h1{color:#fff}.hero h1 em{color:#7CF0C8}.hero .lead{color:#C9D6E8}
.start{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.start a{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;text-decoration:none;font-weight:700;font-size:14.5px;padding:10px 14px;border-radius:999px}.start a:hover{background:#fff;color:var(--navy)}
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.tile{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px;transition:transform .15s,box-shadow .15s}
.tile:hover{transform:translateY(-2px);box-shadow:0 18px 30px -22px rgba(11,27,46,.5)}.tile i{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:var(--mint2);color:var(--mint)}
.tile b{font:600 19px var(--fr)}.tile span{font-size:14.5px;color:var(--ink2)}.tile em{font-style:normal;font-weight:800;font-size:13.5px;color:var(--mint);margin-top:auto}
.tile.dark{background:var(--navy);color:#fff;border-color:var(--navy)}.tile.dark span{color:#C9D6E8}.tile.dark i{background:rgba(124,240,200,.15);color:#7CF0C8}.tile.dark em{color:#7CF0C8}
.trust{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:16px}.trust div{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;font-size:14px;color:var(--ink2)}.trust b{display:block;color:var(--ink);font-size:15px}
.disc{font-size:13.5px;color:var(--ink3);background:#fff;border:1px dashed var(--line);border-radius:14px;padding:12px 14px;margin-top:18px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;padding:12px 18px;font-weight:800;font-size:15px;background:var(--mint);color:#fff;cursor:pointer;text-decoration:none}.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line)}.btn.dark{background:var(--navy)}.btn.sm{padding:9px 14px;font-size:14px}
.prog{display:flex;align-items:center;gap:12px;margin:8px 0 16px}.prog .tr{flex:1;height:10px;border-radius:10px;background:var(--line);overflow:hidden}.prog .tr i{display:block;height:100%;width:0;background:var(--mint);transition:width .4s}.prog b{font-size:14px;white-space:nowrap}
details.lesson{background:#fff;border:1px solid var(--line);border-radius:18px;margin:10px 0;overflow:hidden}details.lesson summary{display:flex;gap:14px;align-items:center;padding:16px 18px;cursor:pointer;list-style:none}details.lesson summary::-webkit-details-marker{display:none}
.ln{flex:0 0 36px;height:36px;border-radius:12px;display:grid;place-items:center;background:var(--mint2);color:var(--mint);font-weight:800}.lt{flex:1}.lt b{display:block;font-size:17px}.lt small{color:var(--ink3);font-size:14px}
.done-dot{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);flex:0 0 22px}details.lesson.done .done-dot{background:var(--mint);border-color:var(--mint)}details.lesson.done .ln{background:var(--mint);color:#fff}
.lbody{padding:0 18px 18px 68px}.lbody li{margin:6px 0;color:var(--ink2)}.lfoot{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.watch{display:flex;gap:8px 14px;flex-wrap:wrap;align-items:center;margin-top:12px;padding:10px 12px;border-radius:12px;background:#F0F4F8;font-size:14px}.watch b{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink3)}.watch a{font-weight:800}
h2.track{display:flex;align-items:baseline;gap:10px;margin:28px 0 6px}h2.track small{font:700 13px var(--sans);color:var(--ink3)}
@media(max-width:560px){.lbody{padding:0 16px 16px}}
.g2{display:grid;grid-template-columns:1fr 2fr;gap:18px}.g3{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}@media(max-width:760px){.g2,.g3{grid-template-columns:1fr}}
.guide{margin:14px 0;scroll-margin-top:130px}.guide .meta{color:var(--mint);font-weight:800;font-size:14px;margin:0}.need{padding-left:18px;margin:0}.need li{margin:4px 0;color:var(--ink2)}
ol.steps{counter-reset:s;list-style:none;padding:0;margin:0}ol.steps li{counter-increment:s;position:relative;padding:0 0 12px 40px;color:var(--ink2)}ol.steps li:before{content:counter(s);position:absolute;left:0;top:0;width:28px;height:28px;border-radius:50%;background:var(--navy);color:#fff;font-weight:800;font-size:13px;display:grid;place-items:center}
.note{background:var(--mint2);border-radius:14px;padding:12px 14px;font-size:14.5px}.note p{margin:4px 0 0}.note.warn{background:var(--amber2)}
table.t{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;font-size:14.5px}table.t th,table.t td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}table.t th{background:#F0F4F8;font-size:13px;letter-spacing:.04em}
.tw{overflow-x:auto;border:1px solid var(--line);border-radius:16px}
.toolgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}.toolgrid a{text-decoration:none}
.panel{display:none;margin-top:16px;scroll-margin-top:130px}.panel.on{display:block}
.form{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.f label{display:block;font-weight:800;font-size:13.5px;margin-bottom:5px}.f small{display:block;color:var(--ink3);font-size:12.5px;margin-top:4px;line-height:1.4}.f small a{font-weight:700}
.f input,.f select{width:100%;padding:12px 13px;border:1.5px solid var(--line);border-radius:12px;background:#fff;color:var(--ink);font-size:16px}.f input:focus,.f select:focus{outline:none;border-color:var(--mint)}
.out{margin-top:14px;background:var(--navy);color:#fff;border-radius:18px;padding:18px}.out .k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.out .k div{background:rgba(255,255,255,.07);border-radius:12px;padding:10px 12px}.out .k b{display:block;font:600 24px var(--fr)}.out .k span{font-size:12.5px;color:#A9BAD1;font-weight:700}.out p{margin:10px 0 0;color:#C9D6E8;font-size:14.5px}
.fs{border:1px solid var(--line);border-radius:18px;padding:16px;margin:12px 0;background:#fff}.fs legend{font:800 13px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3);padding:0 6px}
.seg{display:flex;gap:6px;flex-wrap:wrap}.seg button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:9px 14px;font-weight:800;font-size:14px;cursor:pointer;color:var(--ink)}.seg button.on{background:var(--navy);color:#fff;border-color:var(--navy)}
.verdict{display:flex;gap:18px;align-items:center;flex-wrap:wrap}.vchip{font:600 34px var(--fr);padding:10px 22px;border-radius:18px;color:#fff}.vchip.buy{background:#0FA37F}.vchip.hold{background:#4C6FE0}.vchip.sell{background:#D6455D}
.gauge{flex:1;min-width:220px}.gauge .gt{height:14px;border-radius:10px;background:linear-gradient(90deg,#D6455D 0 45%,#4C6FE0 45% 68%,#0FA37F 68%);position:relative}.gauge .gt i{position:absolute;top:-6px;width:4px;height:26px;border-radius:3px;background:#fff;box-shadow:0 0 0 2px var(--navy)}.gauge .gl{display:flex;justify-content:space-between;font-size:12px;color:#A9BAD1;margin-top:6px;font-weight:700}
.mtab td:nth-child(3){font-weight:800}.sc{display:inline-block;min-width:44px;text-align:center;padding:3px 8px;border-radius:999px;font-weight:800;font-size:13px;color:#fff}
.bias{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin:6px 0;background:#fff;cursor:pointer}.bias input{margin-top:4px;width:18px;height:18px;accent-color:var(--mint)}
.alert{border-radius:14px;padding:12px 14px;margin:8px 0;font-size:14.5px}.alert.r{background:#FDECEF;color:#8A1C2F}.alert.y{background:#EEF2FF;color:#2A3C8F}.alert.g{background:var(--mint2);color:#07563F}
.gls{width:100%;padding:13px 14px;border:1.5px solid var(--line);border-radius:14px;font-size:16px;margin:6px 0 12px}.gl{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:6px 0}.gl b{display:block}.gl span{color:var(--ink2);font-size:14.5px}
.faith{background:linear-gradient(160deg,#0F3D2E,#081C15);color:#F3EEE4;border-radius:24px;padding:clamp(20px,4vw,34px)}.faith h2{color:#fff;margin-top:6px}.faith p{color:#D9D2C3}.faith .btn{background:#F3EEE4;color:#0F3D2E}.faith .btn.ghost{background:transparent;color:#F3EEE4;border-color:rgba(243,238,228,.35)}
footer{color:var(--ink3);font-size:13.5px;padding:10px 0 30px}footer .desks{display:flex;gap:12px;flex-wrap:wrap;margin:8px 0}footer a{color:var(--ink2);font-weight:700;text-decoration:none}
.wl{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.toast{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%);background:var(--navy);color:#fff;font-weight:800;padding:12px 18px;border-radius:999px;z-index:60;box-shadow:0 16px 40px -10px rgba(0,0,0,.5)}

/* ===== Classic financial theme ===== */
:root{--bg:#F8F5EE;--card:#FFFDF8;--ink:#14161B;--ink2:#3C4250;--ink3:#6E6A60;--line:#DCD5C6;--navy:#0B1F3A;--navy2:#13294B;--mint:#0B6B4F;--mint2:#E7F1EC;--red:#B42318;--amb:#B7791F;--fr:"Fraunces",Georgia,"Times New Roman",serif}
body{background:var(--bg);font-variant-numeric:tabular-nums}
.spec{display:none}
header.top{background:var(--navy);box-shadow:none;border-bottom:3px double #C9C1AF}
.brand .ic{border-radius:4px;background:#FFFDF8;color:var(--navy)}.brand b em{color:#9FD9C2}
.home-link{border-radius:4px}
nav.tabs a{border-radius:4px!important}
.tape{background:#081629;color:#C9D2DF;font:600 12.5px var(--sans);white-space:nowrap;overflow:hidden;border-bottom:1px solid rgba(255,255,255,.08);height:28px;line-height:28px}
.tape-in{display:inline-block;padding-left:100%;animation:tape 90s linear infinite}.tape:hover .tape-in{animation-play-state:paused}
.tape-in span{margin-right:26px}.tape-in b{color:#fff;margin-right:6px}.tape-in .u{color:#6FD3A8}.tape-in .d{color:#FF8A80}
@keyframes tape{to{transform:translateX(-100%)}}
@media(prefers-reduced-motion:reduce){.tape-in{animation:none;padding-left:16px}}
h1,h2,h3{font-family:var(--fr);font-weight:600;letter-spacing:-.01em}h1 em,h2 em{color:var(--mint)}
.eb{font:800 11.5px var(--sans);letter-spacing:.16em;text-transform:uppercase;color:var(--ink3);border-top:2px solid var(--ink);display:inline-block;padding-top:6px}
.card,.tile,details.lesson,.fs,.panel,table.t,.tw,.guide,.note,.out,.faith{border-radius:6px!important;box-shadow:none!important}
.card,.tile,details.lesson,.fs,.guide{background:var(--card);border:1px solid var(--line)}
.hero{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line);border-top:4px solid var(--navy);border-radius:6px!important}
.hero h1{color:var(--ink)!important}.hero h1 em{color:var(--mint)!important}.hero .lead{color:var(--ink2)!important}.hero .eb{color:var(--ink3)!important}
.hero .start a{background:#fff!important;color:var(--ink)!important;border:1px solid var(--line)!important;border-radius:4px!important}.hero .start a.hot{background:var(--navy)!important;color:#fff!important;border-color:var(--navy)!important}
.tile.dark{background:var(--navy)!important}
.btn{border-radius:4px!important;background:var(--navy)}.btn.ghost{background:#fff}.btn.dark{background:#0B6B4F}
.seg button,label.rq{border-radius:4px!important}
table.t th{background:#EFE9DC;text-transform:uppercase;font-size:11.5px;letter-spacing:.08em;color:var(--ink2)}
.out{background:var(--navy)}
.disc{border:1px solid var(--line);background:#FBF6EA;border-left:4px solid var(--navy);border-radius:4px!important;color:var(--ink2)}
nav.bottom{background:#FFFDF8;border-top:1px solid var(--line)}
details.manual{margin:22px 0 8px;border:1px solid var(--line);border-radius:6px;background:var(--card)}details.manual>summary{cursor:pointer;padding:14px 16px;font-weight:800;color:var(--ink2)}details.manual[open]>summary{border-bottom:1px solid var(--line)}details.manual>div{padding:12px}
/* analyser */
.az{background:var(--card);border:1px solid var(--line);border-top:4px solid var(--navy);border-radius:6px;padding:18px}
.az h3{margin:0 0 8px;font-size:15px;font:800 12px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:var(--ink3)}
.mkts{display:flex;gap:0;border:1px solid var(--line);border-radius:4px;overflow:hidden;width:max-content;max-width:100%;margin-bottom:10px}.mkts button{border:0;border-right:1px solid var(--line);background:#fff;padding:8px 14px;font-weight:800;font-size:13.5px;cursor:pointer;color:var(--ink2)}.mkts button:last-child{border-right:0}.mkts button.on{background:var(--navy);color:#fff}
.combo{position:relative}.combo input{width:100%;padding:14px 44px 14px 14px;font-size:17px;border:1.5px solid var(--ink);border-radius:4px;background:#fff;color:var(--ink)}.combo input:focus{outline:none;box-shadow:0 0 0 3px rgba(11,31,58,.15)}
.combo .caret{position:absolute;right:14px;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--ink3)}
.combo ul{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:20;max-height:330px;overflow:auto;margin:0;padding:0;list-style:none;background:#fff;border:1px solid var(--ink);border-radius:4px;box-shadow:0 18px 40px -18px rgba(0,0,0,.35)}
.combo li{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-bottom:1px solid #EEE8DB;cursor:pointer}.combo li:last-child{border-bottom:0}.combo li.on,.combo li:hover{background:#F1ECE0}
.combo li .sy{font:800 12.5px var(--sans);background:var(--navy);color:#fff;padding:3px 7px;border-radius:3px;min-width:64px;text-align:center}.combo li .nm{font-weight:700;line-height:1.25}.combo li .nm small{display:block;color:var(--ink3);font-weight:600;font-size:12.5px}.combo li .px{font-weight:800;text-align:right;font-size:14px}
.combo li.none{display:block;color:var(--ink3);cursor:default}
.sheet{margin-top:16px;border:1px solid var(--line);border-radius:6px;overflow:hidden}
.sheet .sh-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;padding:14px 16px;background:#F3EEE2;border-bottom:1px solid var(--line);flex-wrap:wrap}
.sheet .sh-top h2{margin:0;font-size:24px;line-height:1.15}.sheet .sh-top .tk{font:800 12.5px var(--sans);letter-spacing:.06em;color:var(--ink3)}
.sheet .sh-top .pr{text-align:right}.sheet .sh-top .pr b{display:block;font:600 28px var(--fr)}.sheet .sh-top .pr small{color:var(--ink3);font-weight:700}
.facts{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));margin:0}.facts div{padding:11px 16px;border-right:1px solid #EEE8DB;border-bottom:1px solid #EEE8DB}.facts dt{font:800 11px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}.facts dd{margin:2px 0 0;font-weight:800;font-size:16px}
.rng{padding:12px 16px}.rng .bar{position:relative;height:6px;background:linear-gradient(90deg,#B42318,#B7791F,#0B6B4F);border-radius:3px;margin:8px 0 4px}.rng .bar i{position:absolute;top:-5px;width:3px;height:16px;background:var(--ink)}.rng .lab{display:flex;justify-content:space-between;font-size:12.5px;color:var(--ink3);font-weight:700}
.conf{padding:12px 16px;border-top:1px solid #EEE8DB;display:grid;gap:6px}.conf label{font-weight:800;font-size:14px}.conf label small{font-weight:600;color:var(--ink3)}.conf input{padding:11px 12px;font-size:16px;border:1.5px solid var(--line);border-radius:4px;background:#fff;max-width:260px}
.asof{padding:9px 16px;font-size:12.5px;color:var(--ink3);background:#FBF8F1;border-top:1px solid #EEE8DB}.asof a{color:var(--ink2);font-weight:700}
.az-simple{max-width:560px;margin:0 auto;padding:22px}.azsel{width:100%;padding:13px 12px;font-size:16.5px;border:1.5px solid var(--ink);border-radius:4px;background:#fff;color:var(--ink);font-weight:700}
.mini{display:grid;grid-template-columns:repeat(2,1fr);margin:14px 0 0;border:1px solid var(--line);border-radius:6px;background:#fff;overflow:hidden}.mini div{padding:9px 12px;border-bottom:1px solid #EEE8DB}.mini div:nth-child(even){border-left:1px solid #EEE8DB}.mini .w{grid-column:1/-1;border-left:0!important}.mini dt{font:800 10.5px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}.mini dd{margin:1px 0 0;font-weight:800;font-size:15.5px}
.azl{display:block;font-weight:800;margin-bottom:6px}.azdisc{text-align:center;font-size:12.5px;color:var(--ink3);margin:12px 0 0}
.conf2{margin:14px 0;padding:12px 14px;border:1px solid var(--line);border-radius:6px;background:#FBF8F1}.conf2 label{font-weight:800;font-size:14px;display:block;margin-bottom:6px}.conf2 div{display:flex;gap:8px}.conf2 input{flex:1;min-width:0;padding:10px 12px;font-size:16px;border:1.5px solid var(--line);border-radius:4px}
.lights{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0 12px}
.lt{text-align:center;padding:16px 6px;border-radius:6px;border:1.5px solid #CFC8B8;background:#ECE8DF;color:#9A9487;font:800 20px var(--sans);letter-spacing:.12em;transition:all .45s}
.lt small{display:block;font:700 11px var(--sans);letter-spacing:.06em;margin-top:2px;text-transform:none}
.lt.on.buy{background:#0B6B4F;border-color:#0B6B4F;color:#fff;box-shadow:0 0 0 4px rgba(11,107,79,.18),0 10px 30px -10px rgba(11,107,79,.7)}
.lt.on.hold{background:#B7791F;border-color:#B7791F;color:#fff;box-shadow:0 0 0 4px rgba(183,121,31,.2),0 10px 30px -10px rgba(183,121,31,.7)}
.lt.on.sell{background:#B42318;border-color:#B42318;color:#fff;box-shadow:0 0 0 4px rgba(180,35,24,.18),0 10px 30px -10px rgba(180,35,24,.7)}
.lt.dim{opacity:.45}
.go{width:100%;display:flex;align-items:center;justify-content:center;gap:12px;padding:17px;border:0;border-radius:6px;background:var(--navy);color:#fff;font:800 18px var(--sans);cursor:pointer;letter-spacing:.02em}.go:disabled{background:#B9B3A6;cursor:not-allowed}
.go .spin{width:22px;height:22px;border-radius:50%;border:3px solid rgba(255,255,255,.35);border-top-color:#fff;animation:sp .8s linear infinite}@keyframes sp{to{transform:rotate(360deg)}}
.steps-live{text-align:center;color:var(--ink3);font-weight:700;font-size:14px;min-height:22px;margin-top:8px}
.lights{scroll-margin-top:120px}.verdict-line b{font-size:19px}
.verdict-line{margin:14px 0 6px;padding:14px 16px;border-radius:6px;background:#F3EEE2;border-left:5px solid var(--navy);font-size:16.5px}.verdict-line.buy{border-left-color:#0B6B4F}.verdict-line.hold{border-left-color:#B7791F}.verdict-line.sell{border-left-color:#B42318}
.seebtn{width:100%;margin-top:10px;padding:14px;border:1.5px solid var(--navy);background:#fff;color:var(--navy);font:800 16px var(--sans);border-radius:6px;cursor:pointer}
.reasons{margin-top:14px}.reasons h4{font:800 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;margin:16px 0 6px;color:var(--ink3)}
.rs{list-style:none;margin:0;padding:0}.rs li{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #EEE8DB}.rs li i{flex:0 0 10px;height:10px;border-radius:50%;margin-top:7px}.rs.g li i{background:#0B6B4F}.rs.r li i{background:#B42318}.rs li small{display:block;color:var(--ink3);font-size:12.5px}
.scorebar{display:flex;align-items:center;gap:12px;margin:8px 0}.scorebar .tr{flex:1;height:10px;border-radius:5px;background:linear-gradient(90deg,#B42318 0 45%,#B7791F 45% 68%,#0B6B4F 68%);position:relative}.scorebar .tr i{position:absolute;top:-5px;width:4px;height:20px;background:var(--ink);border-radius:2px}.scorebar b{font:600 22px var(--fr);white-space:nowrap}
.vchip.hold,.vz.hold{background:#B7791F!important}.vchip.buy,.vz.buy{background:#0B6B4F!important}.vchip.sell,.vz.sell{background:#B42318!important}
.gauge .gt{background:linear-gradient(90deg,#B42318 0 45%,#B7791F 45% 68%,#0B6B4F 68%)!important}
@media(max-width:560px){.lt{font-size:16px;padding:13px 4px}.sheet .sh-top .pr{text-align:left}}

.stape{margin-top:10px;overflow:hidden;white-space:nowrap;border:1px solid rgba(255,255,255,.14);border-radius:4px;background:rgba(0,0,0,.25);height:36px;line-height:36px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent);mask-image:linear-gradient(90deg,transparent,#000 6%,#000 94%,transparent)}
.stape-in{display:inline-block;animation:stape 30s linear infinite;font:700 14px var(--sans);color:#fff}.stape-in span{margin:0 4px}.stape-in em{font-style:normal;color:#6FD3A8;font-size:11.5px;letter-spacing:.08em;text-transform:uppercase;margin-right:4px}.stape-in b{color:#5D6F88;margin:0 10px}
.stape:hover .stape-in{animation-play-state:paused}@keyframes stape{to{transform:translateX(-50%)}}
@media(prefers-reduced-motion:reduce){.stape-in{animation:none}.stape{overflow-x:auto}}
.radar{background:#fff;border:1px solid var(--line);border-radius:6px;margin:12px 0;padding:10px;text-align:center}.radar svg{width:100%;max-width:320px;height:auto}.radar p{margin:0;font-size:12.5px;color:var(--ink3)}
.board{max-width:560px;margin:16px auto 0;background:var(--card);border:1px solid var(--line);border-top:4px solid var(--navy);border-radius:6px;padding:16px}.bq{margin:0 0 8px;font:600 19px var(--fr);color:#0B6B4F}
.bh{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.bh h3{margin:0;font-size:22px}.board .mkts{margin:0}
.board h4{margin:14px 0 4px;font:800 11.5px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}.bsum{margin:10px 0 0;font-size:13.5px;font-weight:700;color:var(--ink2);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.brow{display:grid;grid-template-columns:24px 14px 1fr auto;gap:10px;align-items:center;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #EEE8DB;padding:9px 2px;cursor:pointer;font:inherit;color:var(--ink)}.brow:hover{background:#F6F2E8}.bn{font-weight:800;color:var(--ink3);font-size:13px}.bt b{display:block;font-size:15px;line-height:1.25}.bt small{color:var(--ink3);font-weight:700;font-size:12px}.bs{font:600 20px var(--fr)}
.bl{display:inline-block;width:12px;height:12px;border-radius:50%}.bl.buy{background:#13A26B;box-shadow:0 0 8px rgba(19,162,107,.6)}.bl.hold{background:#D98E1F;box-shadow:0 0 8px rgba(217,142,31,.6)}.bl.sell{background:#D8352A;box-shadow:0 0 8px rgba(216,53,42,.6)}
.knob{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;margin-bottom:16px;border-radius:8px;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.12)}.knob button{border:0;border-radius:6px;padding:11px 6px;background:transparent;color:#C9D6E8;font:800 13.5px var(--sans);cursor:pointer;line-height:1.2}.knob button.on{background:#fff;color:#0B1F3A;box-shadow:0 4px 14px -4px rgba(0,0,0,.5)}
.mode{margin-top:12px;background:var(--card);color:var(--ink);border-radius:6px;padding:16px}.mode h4{margin:0 0 4px;font:600 21px var(--fr);color:var(--ink);letter-spacing:0;text-transform:none}.mode>p{margin:0 0 10px;color:var(--ink2);font-size:14.5px}
.mv{display:flex;align-items:center;gap:10px;padding:12px 14px;border-radius:6px;background:#F3EEE2;border-left:5px solid var(--ink3);margin-bottom:10px}.mv.buy{border-left-color:#13A26B}.mv.hold{border-left-color:#D98E1F}.mv.sell{border-left-color:#D8352A}.mv b{font-size:17px}.mv span:last-child{margin-left:auto;font:600 22px var(--fr)}
.tl{margin:8px 0 12px;padding-left:18px}.tl li{margin:5px 0}
.lvl{margin:8px 0 12px}.lvbar{position:relative;margin-top:8px}.lvbar .lvz{position:absolute;left:0;right:0;top:6px;height:8px;border-radius:4px;background:linear-gradient(90deg,#F4C7C1,#F3E1B9,#BFE8D4)}.lvbar i{position:absolute;top:0;width:3px;height:20px;margin-left:-1px;border-radius:2px}.lvbar em{position:absolute;font-style:normal;font-size:11.5px;font-weight:800;white-space:nowrap;transform:translateX(-50%)}.lvlab{display:flex;justify-content:space-between;font-size:12px;color:var(--ink3);font-weight:700}
/* compare */
.cmp{max-width:900px;margin:0 auto}.cmpin{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}.cmpin label{display:grid;gap:5px;font-weight:800;font-size:12.5px;letter-spacing:.1em;text-transform:uppercase;color:#C9D6E8}.cmpin input,.cmpin select{padding:13px 12px;font-size:16.5px;border:0;border-radius:4px;background:#fff;color:var(--ink);font-weight:700}
.rates{margin-top:12px;font-size:13px;color:#9FB3CC}.rates summary{cursor:pointer;font-weight:800;color:#C9D6E8}.rates .cmpin{margin-top:10px}
.opts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px}.opt{background:var(--card);color:var(--ink);border-radius:6px;padding:14px;border-top:5px solid var(--c)}.opt h3{margin:0;font-size:19px}.opt .big{font:600 26px var(--fr);margin:6px 0 0}.opt .sub{color:var(--ink3);font-size:13px;font-weight:700}.opt dl{margin:10px 0 0;display:grid;gap:6px}.opt dl div{display:flex;justify-content:space-between;gap:8px;border-top:1px solid #EEE8DB;padding-top:6px;font-size:14px}.opt dt{color:var(--ink3);font-weight:700}.opt dd{margin:0;font-weight:800;text-align:right}
.opt.best{box-shadow:0 0 0 3px var(--c)!important}.opt .tag{display:inline-block;background:var(--c);color:#fff;font:800 11px var(--sans);letter-spacing:.08em;padding:3px 8px;border-radius:3px;margin-bottom:6px}
.bars{margin-top:14px;background:var(--card);color:var(--ink);border-radius:6px;padding:14px}.bars .b{display:grid;grid-template-columns:140px 1fr 120px;gap:10px;align-items:center;margin:8px 0;font-size:14px;font-weight:700}.bars .tr{height:14px;background:#EEE8DB;border-radius:3px;overflow:hidden}.bars .tr i{display:block;height:100%;background:var(--c)}.bars .b span:last-child{text-align:right}
.mix{margin-top:14px;background:var(--card);color:var(--ink);border-radius:6px;padding:16px}.mix h4{margin:0 0 8px;font:600 20px var(--fr)}.mixbar{display:flex;height:26px;border-radius:4px;overflow:hidden;margin:8px 0}.mixbar i{display:flex;align-items:center;justify-content:center;color:#fff;font:800 12px var(--sans);font-style:normal}
@media(max-width:760px){.opts{grid-template-columns:1fr}.bars .b{grid-template-columns:100px 1fr 90px}}
/* purchase planner */
.plan{margin-top:14px;background:#FFFDF8;color:var(--ink);border-radius:6px;padding:16px;border-top:4px solid #2EA078}.plan h4{margin:0 0 10px;font:600 20px var(--fr);letter-spacing:0;text-transform:none;color:var(--ink)}
.pg{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.pg label{display:grid;gap:5px;font-weight:800;font-size:13.5px}.pg input,.pg select{padding:11px 12px;font-size:16px;border:1.5px solid var(--line);border-radius:4px;background:#fff;color:var(--ink)}
.plout{margin-top:12px}.plout .k{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.plout .k div{background:#F3EEE2;border-radius:6px;padding:9px 10px}.plout .k span{display:block;font:800 10.5px var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--ink3)}.plout .k b{font:600 18px var(--fr)}
.plout h5{margin:12px 0 4px;font:800 12px var(--sans);letter-spacing:.12em;text-transform:uppercase;color:var(--ink3)}.plout ul{margin:0;padding-left:18px}.plout li{margin:4px 0}.plf,.plnote{font-size:12.5px;color:var(--ink3);margin:8px 0 0}
@media(max-width:480px){.plout .k{grid-template-columns:1fr}}
/* terminal look for the analyser */
.az.term{background:radial-gradient(600px 260px at 100% 0%,rgba(46,160,120,.22),transparent 60%),linear-gradient(180deg,#0B1F3A,#081629);color:#E8EEF6;border:1px solid #1D3557;border-top:3px solid #2EA078;box-shadow:0 30px 60px -30px rgba(8,22,41,.7);position:relative;overflow:hidden}
.az.term:before{content:"";position:absolute;inset:auto 0 0 0;height:120px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 120' preserveAspectRatio='none'%3E%3Cpath d='M0 95 L40 88 L80 92 L120 70 L160 76 L200 60 L240 66 L280 44 L320 52 L360 38 L400 46 L440 28 L480 36 L520 20 L560 26 L600 12' fill='none' stroke='%232EA078' stroke-opacity='.35' stroke-width='2'/%3E%3C/svg%3E") bottom/100% 100% no-repeat;pointer-events:none;opacity:.8}
.az.term>*{position:relative}
.term-top{display:flex;align-items:center;gap:8px;font:800 11.5px var(--sans);letter-spacing:.16em;color:#9FB3CC;margin:-4px 0 12px}.term-top .dot{width:8px;height:8px;border-radius:50%;background:#2EE6A0;box-shadow:0 0 10px #2EE6A0;animation:blink 1.6s infinite}.term-top .cnt{margin-left:auto;color:#6FD3A8;letter-spacing:.06em}@keyframes blink{50%{opacity:.35}}
.snap{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:16px}.sn{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:6px;padding:8px 10px}.sn b{display:block;font:800 12px var(--sans);letter-spacing:.06em;color:#fff}.sn span{display:block;font:600 17px var(--fr);color:#E8EEF6}.sn em{font-style:normal;font-size:12px;font-weight:800;color:#9FB3CC}.sn em.u{color:#6FD3A8}.sn em.d{color:#FF8A80}
.az.term .azl{color:#C9D6E8;font-size:12.5px;letter-spacing:.12em;text-transform:uppercase}
.az.term .azsel,.az.term .combo input{background:#fff;color:#14161B;border:0;box-shadow:0 0 0 1px #1D3557}
.az.term .mini{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.12)}.az.term .mini div{border-color:rgba(255,255,255,.08)!important}.az.term .mini dt{color:#9FB3CC}.az.term .mini dd{color:#fff}
.az.term .lights{grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0 16px}
.az.term .lt{background:transparent;border:0;color:#5D6F88;font:800 14px var(--sans);letter-spacing:.14em;padding:0;display:flex;flex-direction:column;align-items:center;gap:8px;box-shadow:none!important}
.az.term .lt i{width:74px;height:74px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3A4A63,#1B2A41 70%);box-shadow:inset 0 -6px 14px rgba(0,0,0,.5),0 0 0 4px rgba(255,255,255,.04);transition:all .5s}
.az.term .lt.on{color:#fff}.az.term .lt.on.buy i{background:radial-gradient(circle at 35% 30%,#8CF5C4,#13A26B 60%,#0B6B4F);box-shadow:0 0 30px 6px rgba(19,162,107,.6),0 0 0 4px rgba(19,162,107,.25)}
.az.term .lt.on.hold i{background:radial-gradient(circle at 35% 30%,#FFD9A0,#D98E1F 60%,#A8670F);box-shadow:0 0 30px 6px rgba(217,142,31,.6),0 0 0 4px rgba(217,142,31,.25)}
.az.term .lt.on.sell i{background:radial-gradient(circle at 35% 30%,#FFB4AA,#D8352A 60%,#A11F16);box-shadow:0 0 30px 6px rgba(216,53,42,.6),0 0 0 4px rgba(216,53,42,.25)}
.az.term .lt.dim{opacity:.5}
.az.term .go{background:#2EA078;color:#fff;font-size:18px}.az.term .go:disabled{background:#2A3B55;color:#7F93AD}
.az.term .steps-live{color:#9FD9C2}
.az.term .verdict-line{background:rgba(255,255,255,.07);color:#fff}.az.term .seebtn{background:transparent;color:#fff;border-color:rgba(255,255,255,.5)}
.az.term .azdisc{color:#8EA3BE}
.az.term #azWhy{background:var(--card);color:var(--ink);border-radius:6px;padding:14px;margin-top:12px}
@media(max-width:560px){.az.term .lt i{width:62px;height:62px}}
"""

def page():
    tiles = [
      ('learn', '#learn', 'Learn investing free', '23 lessons: basics, fundamental analysis, technical analysis, bonds and more.', 'Start learning'),
      ('stocks', '#stocks', 'Stock market', 'How shares work on the NGX, in the US and across Africa, with real fees.', 'Understand stocks'),
      ('capital', '#capital', 'Capital market', 'Bonds, funds, ETFs and REITs explained simply.', 'Explore'),
      ('money', '#money', 'Money market', 'Treasury bills, money market funds and fixed deposits compared.', 'Compare'),
      ('buy', '#buy', 'How to buy', 'Step-by-step: shares, US stocks, T-bills, savings bonds and funds.', 'See the steps'),
      ('tools', '#tools', 'Free calculators', 'Growth, T-bills, bonds, dividends, fees, returns and tax.', 'Open tools'),
    ]
    tiles_html = ''.join(f'<a class="tile" href="{h}"><i>{svg(k)}</i><b>{E(t)}</b><span>{E(s)}</span><em>{E(c)} →</em></a>' for k, h, t, s, c in tiles)
    tiles_html += f'<a class="tile dark" href="#check"><i>{svg("check")}</i><b>Analyse a stock</b><span>Pick a Nigerian, US or African stock and get BUY, HOLD or SELL on our checklist, with every reason in plain words.</span><em>Analyse a stock →</em></a>'
    tiles_html += f'<a class="tile" href="#faith"><i>{svg("faith")}</i><b>Faith and Finance</b><span>Money with values: the weekly community with Peejay.</span><em>Join us →</em></a>'
    tools_cards = ''.join(f'<a class="tile" href="#tools/{k}"><i>{svg("tools",20)}</i><b>{E(t)}</b><span>{E(s)}</span><em>Open →</em></a>' for k, t, s in TOOLS)
    invest_cards = ''.join(f'<a class="tile" href="{h}"><i>{svg(k)}</i><b>{E(t)}</b><span>{E(s)}</span><em>{E(c)} →</em></a>' for k, h, t, s, c in tiles[1:5])
    guide_links = ''.join(f'<a class="btn sm ghost" href="#buy/{g[0]}">{E(g[1])}</a>' for g in GUIDES)
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebApplication", "name": "SipFinance Stock Analyser", "applicationCategory": "FinanceApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "NGN"}, "featureList": "One-click BUY, HOLD or SELL checklist for every NGX-listed stock plus US and African shares; plain-language reasons; purchase planner with NGX fees; compare stocks, money market funds and Treasury bills", "url": BASE + 'finance/', "publisher": {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}},
        {"@type": "WebPage", "name": "SipFinance: analyse any stock in one click, learn investing free", "url": BASE + 'finance/',
         "description": "Free investing academy, step-by-step guides to buy Nigerian shares, US stocks, Treasury bills and FGN Savings Bonds, calculators and a stock checker with sentiment and psychology.",
         "publisher": {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}},
        {"@type": "Course", "name": "SipFinance Investing Academy", "description": "23 free lessons in five tracks: start here, fundamental analysis (income statement, balance sheet, cash flow, valuation ratios, intrinsic value, business quality), technical analysis (candlesticks, trends, support and resistance, moving averages, RSI and MACD, chart patterns, risk management), bonds and the money market, and investor psychology and scams.",
         "provider": {"@type": "Organization", "name": "SIPCONSULTS Company Limited", "url": BASE}, "isAccessibleForFree": True, "inLanguage": "en",
         "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online", "courseWorkload": "PT4H"}},
        {"@type": "HowTo", "name": "How to buy shares on the Nigerian Exchange", "step": [{"@type": "HowToStep", "text": s} for s in GUIDES[0][4]]},
        {"@type": "HowTo", "name": "How to buy the FGN Savings Bond", "step": [{"@type": "HowToStep", "text": s} for s in GUIDES[3][4]]},
        {"@type": "HowTo", "name": "How to buy Treasury bills in Nigeria", "step": [{"@type": "HowToStep", "text": s} for s in GUIDES[2][4]]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": "How do I start buying shares in Nigeria?", "acceptedAnswer": {"@type": "Answer", "text": "Open an account with a stockbroker licensed by the SEC and registered with the NGX. The broker opens a CSCS account and gives you a CHN. Fund the account and place an order. Trades settle in one business day since 1 June 2026."}},
            {"@type": "Question", "name": "What is the minimum for the FGN Savings Bond?", "acceptedAnswer": {"@type": "Answer", "text": "₦5,000, then multiples of ₦1,000, up to ₦50 million per offer, through the DMO portal or a DMO-appointed stockbroker."}},
            {"@type": "Question", "name": "Do I pay tax when I sell Nigerian shares?", "acceptedAnswer": {"@type": "Answer", "text": "Under the Nigeria Tax Act 2025, gains on Nigerian shares are exempt when total sale proceeds in 12 months stay below ₦150 million and gains do not exceed ₦10 million. Otherwise gains are taxed at your personal income tax band."}},
            {"@type": "Question", "name": "Can I buy Treasury bills with small money?", "acceptedAnswer": {"@type": "Answer", "text": "Direct CBN purchase needs over ₦50 million, but many banks pool customers' money and accept from about ₦100,000."}},
            {"@type": "Question", "name": "I don't know which stock to buy. Where do I start?", "acceptedAnswer": {"@type": "Answer", "text": "Go to SipFinance. The stock board ranks Nigerian, US and African stocks by their score on a fixed checklist of their latest published figures, and one tap shows BUY, HOLD or SELL with every reason. It is free and educational, so do your own research before you invest."}},
            {"@type": "Question", "name": "How do I know if a stock is a buy, hold or sell?", "acceptedAnswer": {"@type": "Answer", "text": "On SipFinance, pick the country and the stock and tap Analyse. It scores the company's latest published figures on a fixed checklist and shows BUY, HOLD or SELL with every reason, so you do not need to learn technical or fundamental analysis first. It is educational, so do your own research."}},
            {"@type": "Question", "name": "Is SipFinance investment advice?", "acceptedAnswer": {"@type": "Answer", "text": "No. SipFinance is free education. The Stock Checker scores the figures you enter with a transparent checklist. SIPCONSULTS is not an SEC-registered investment adviser."}}]},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "SIPCONSULTS", "item": BASE}, {"@type": "ListItem", "position": 2, "name": "SipFinance", "item": BASE + 'finance/'}]}]}
    tabs = [('check', 'Analyse a stock'), ('compare', 'Compare'), ('home', 'Home'), ('learn', 'Learn'), ('invest', 'Invest'), ('tools', 'Tools')]
    toptabs = ''.join(f'<a href="#{k}" data-tab="{k}">{svg({"invest":"stocks","compare":"stocks"}.get(k,k),18)}{t}</a>' for k, t in tabs)
    bottom = ''.join(f'<a href="#{k}" data-tab="{k}">{svg({"invest":"stocks","compare":"stocks"}.get(k,k),22)}{ {"check":"Analyse"}.get(k,t) }</a>' for k, t in tabs if k != 'home')
    crumb = lambda name: f'<div class="crumb"><a class="back" href="#home">← SipFinance</a><span>/</span><span>{E(name)}</span></div>'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Stock analyser: BUY, HOLD or SELL in one click, free · SipFinance</title>
<meta name="description" content="Don't know which stock to buy? No need to learn technical or fundamental analysis. Pick any Nigerian (NGX), US or African stock and get BUY, HOLD or SELL in one click, with every reason in plain words. Compare stocks, mutual funds and Treasury bills free.">
<link rel="canonical" href="{BASE}finance/">
<meta name="theme-color" content="#0B1F3A"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:type" content="website"><meta property="og:site_name" content="SIPCONSULTS"><meta property="og:url" content="{BASE}finance/">
<meta property="og:title" content="BUY, HOLD or SELL? Analyse any stock in one click, free">
<meta property="og:description" content="Don't just buy a stock. Check if you should, with just a click. Pick any Nigerian, US or African stock and see BUY, HOLD or SELL and why. Free on SipFinance.">
<meta property="og:image" content="{BASE}img/app/og-sipfinance.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="/finance/manifest.webmanifest"><link rel="apple-touch-icon" href="/img/app/fin-apple.png"><link rel="icon" type="image/png" href="/img/app/favicon-64.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="SipFinance">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,600&family=DM+Sans:wght@400;500;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<style>{CSS}</style>
</head>
<body>
<div class="spec"></div>
<header class="top"><div class="tape" aria-hidden="true"><div class="tape-in" id="tape"></div></div><div class="wrap"><div class="bar"><a class="brand" href="#check"><span class="ic">S$</span><span><b>Sip<em>Finance</em></b><small>BY SIPCONSULTS</small></span></a><a class="home-link" href="/">SIPCONSULTS home</a></div>
<nav class="tabs" aria-label="SipFinance">{toptabs}</nav></div></header>
<main class="wrap">

<section class="view" id="v-home" data-view="home">
 <div class="hero"><p class="eb" style="color:#7CF0C8">Free for everyone, everywhere</p><h1>What people pay for, <em>now free.</em></h1>
 <p class="lead">Learn how money grows, how to buy shares, bonds and Treasury bills step by step, run the numbers with free calculators, and check any stock with a clear checklist.</p>
 <div class="start"><a href="#learn">I am a complete beginner</a><a href="#buy/ngx">I want to buy Nigerian shares</a><a href="#buy/us">I want US stocks</a><a href="#money">Where do I keep emergency money?</a><a href="#buy/bond">I have ₦5,000 to start</a><a href="#check" class="hot">Analyse a stock now</a></div></div>
 <div class="tiles">{tiles_html}</div>
 <div class="trust"><div><b>Built on official sources</b>SEC Nigeria, NGX, CBN, DMO and the Nigeria Tax Act 2025, checked January 2027.</div><div><b>No sign-up</b>Everything works in your browser. Your notes and watchlist stay on your phone.</div><div><b>Plain English</b>Written so a secondary school student can follow every step.</div></div>
 <p class="disc">SipFinance is free financial education. It is not investment, tax or legal advice, and SIPCONSULTS is not an SEC-registered investment adviser. Rules, fees and rates change: confirm with the official source or a registered professional before you invest. Investments can fall in value.</p>
</section>

<section class="view" id="v-learn" data-view="learn">{crumb("Learn")}
 <p class="eb">The SipFinance Academy</p><h1>Learn investing, <em>one lesson at a time.</em></h1><p class="lead">23 lessons in five tracks, from your first naira to fundamental and technical analysis. Each lesson takes a few minutes, links to a free tool, and points you to trusted videos if you want to go deeper.</p>
 <div class="start" style="margin:0 0 10px">{track_links}</div>
 <div class="prog"><div class="tr"><i id="lp"></i></div><b id="lpt">0 of {len(LESSONS)} learned</b></div>
 {lessons_html()}
 <p style="margin-top:16px"><a class="btn ghost" href="#glossary">{svg("book",18)} Open the glossary</a></p>
</section>

<section class="view" id="v-invest" data-view="invest">{crumb("Invest")}
 <p class="eb">Understand before you buy</p><h1>Where your money <em>can work.</em></h1><p class="lead">Pick a market to understand it, or jump straight to the buying steps.</p>
 <div class="tiles">{invest_cards}</div>
 <h2>Step-by-step buying guides</h2><div class="start" style="margin-top:0">{guide_links}</div>
</section>

<section class="view" id="v-stocks" data-view="stocks">{crumb("Stock market")}
 <p class="eb">Stock market</p><h1>How shares <em>really work.</em></h1>
 <p class="lead">When you buy a share you own a piece of a real business. You earn from dividends and from selling for more than you paid. Prices move daily, so shares suit money you can leave for five years or more.</p>
 <div class="card"><h3>The Nigerian Exchange (NGX) in one minute</h3><ul>
 <li>The SEC regulates the market. You trade through a stockbroker licensed by the SEC and registered with the NGX.</li>
 <li>Your shares are held in your name at the CSCS, under your CHN (Clearing House Number).</li>
 <li>Since 1 June 2026, trades settle in one business day (T+1). NGX trading hours were extended to 4pm.</li>
 <li>Dividends are paid into your bank account once you set up an e-mandate with your broker or the registrar.</li></ul></div>
 <h2>What a Nigerian share trade costs</h2>
 <div class="tw"><table class="t"><tr><th>Charge</th><th>When you buy</th><th>When you sell</th></tr>
 <tr><td>Brokerage commission</td><td>0.75% to 1.35%</td><td>0.75% to 1.35%</td></tr><tr><td>SEC fee</td><td>0.3%</td><td>None</td></tr>
 <tr><td>NGX fee</td><td>None</td><td>0.3%</td></tr><tr><td>CSCS fee</td><td>None</td><td>0.3% plus 7.5% VAT</td></tr><tr><td>Stamp duty</td><td>0.08%</td><td>0.08%</td></tr></table></div>
 <p class="disc">From the NGX published market structure and the CSCS 2026 price list. Brokers may add VAT and small alert fees. Use the <a href="#tools/cost">trade cost calculator</a> to see the total on your amount.</p>
 <h2>US and global stocks</h2><div class="card"><ul>
 <li>Nigerians can buy US shares and ETFs through apps registered with SEC Nigeria that hold the shares through regulated US brokers. Many allow fractional shares from a few dollars.</li>
 <li>Your return depends on the share price and on the naira to dollar exchange rate.</li>
 <li>Big African exchanges include Johannesburg (JSE), Nairobi (NSE) and Ghana (GSE). Access usually needs a local broker or a fund that invests there.</li></ul>
 <div class="lfoot"><a class="btn sm" href="#buy/ngx">Buy Nigerian shares</a><a class="btn sm ghost" href="#buy/us">Buy US stocks</a><a class="btn sm dark" href="#check">Analyse a stock</a></div></div>
</section>

<section class="view" id="v-capital" data-view="capital">{crumb("Capital market")}
 <p class="eb">Capital market</p><h1>Long-term money: <em>bonds, shares and funds.</em></h1>
 <p class="lead">The capital market is where governments and companies raise money for more than a year, and where investors earn for funding them.</p>
 <div class="tw"><table class="t"><tr><th>Product</th><th>What it is</th><th>Start from</th><th>Good for</th></tr>
 <tr><td>FGN Savings Bond</td><td>A 2 or 3 year loan to the Federal Government, sold monthly by the DMO, interest every three months</td><td>₦5,000</td><td>Safe, steady income</td></tr>
 <tr><td>FGN bonds (auction)</td><td>Bigger government bonds of 5 to 30 years, sold at DMO auctions or bought later through a broker</td><td>₦50 million at auction</td><td>Large, long-term income</td></tr>
 <tr><td>Corporate bonds</td><td>Loans to companies, usually at higher rates than government bonds</td><td>Varies</td><td>Higher income, more risk</td></tr>
 <tr><td>Sukuk</td><td>Ethical, asset-backed government or company financing</td><td>Varies</td><td>Income with Islamic principles</td></tr>
 <tr><td>Shares (equities)</td><td>Ownership in listed companies</td><td>One share</td><td>Long-term growth</td></tr>
 <tr><td>Mutual funds and ETFs</td><td>A professionally managed or index-tracking basket</td><td>A few thousand naira</td><td>Easy diversification</td></tr>
 <tr><td>REITs</td><td>Funds that own property and pay out rental income</td><td>One unit</td><td>Property income without buying a house</td></tr></table></div>
 <h2>Who is who</h2><div class="trust"><div><b>SEC</b>Regulates the capital market and registers brokers, fund managers and advisers.</div><div><b>NGX</b>The exchange where securities are listed and traded.</div><div><b>CSCS</b>Holds your securities in your name.</div><div><b>DMO</b>Issues government bonds and savings bonds.</div></div>
 <div class="lfoot" style="margin-top:14px"><a class="btn sm" href="#buy/bond">Buy the FGN Savings Bond</a><a class="btn sm ghost" href="#tools/bond">Bond income calculator</a><a class="btn sm ghost" href="#buy/fund">Buy a fund</a></div>
</section>

<section class="view" id="v-money" data-view="money">{crumb("Money market")}
 <p class="eb">Money market</p><h1>Short-term money that <em>still earns.</em></h1>
 <p class="lead">For emergency funds and money you need within months: safer than shares, better than an idle account.</p>
 <div class="tw"><table class="t"><tr><th></th><th>Treasury bills</th><th>Money market fund</th><th>Fixed deposit</th></tr>
 <tr><td>What</td><td>Short-term government loan sold at a discount</td><td>A fund of T-bills, bank placements and similar</td><td>Money locked at a bank for a set rate</td></tr>
 <tr><td>Start from</td><td>About ₦100,000 through many banks (₦50,001,000 direct at the CBN)</td><td>Often ₦1,000 to ₦10,000</td><td>Set by each bank</td></tr>
 <tr><td>Length</td><td>91, 182 or 364 days</td><td>No fixed term; withdraw in a few working days</td><td>Agreed term</td></tr>
 <tr><td>Safety</td><td>Backed by the Federal Government</td><td>SEC-regulated; not a bank deposit, not NDIC-insured</td><td>Bank deposit</td></tr>
 <tr><td>How you earn</td><td>Pay less now, receive full face value at maturity</td><td>Daily or monthly interest added to your balance</td><td>Interest at the agreed rate</td></tr></table></div>
 <p class="disc">T-bill auctions are held by the CBN about every two weeks on Wednesdays. Rates change at every auction: check your bank or the CBN website for the latest.</p>
 <div class="lfoot"><a class="btn sm" href="#buy/tbill">Buy Treasury bills</a><a class="btn sm ghost" href="#buy/mmf">Invest in a money market fund</a><a class="btn sm ghost" href="#tools/tbill">T-bill calculator</a></div>
</section>

<section class="view" id="v-buy" data-view="buy">{crumb("How to buy")}
 <p class="eb">Step by step</p><h1>How to buy, <em>exactly.</em></h1><p class="lead">What you need, every step in order, the costs and what to watch out for.</p>
 <div class="start" style="margin:0 0 6px">{guide_links}</div>
 {guides_html()}
</section>

<section class="view" id="v-tools" data-view="tools">{crumb("Tools")}
 <p class="eb">Free calculators</p><h1>Run the numbers <em>before you invest.</em></h1>
 <div class="toolgrid">{tools_cards}</div>
 <div id="toolPanels"></div>
</section>

<section class="view" id="v-check" data-view="check">{crumb("Analyse a stock")}
 <p class="eb" style="display:table;margin:10px auto 6px">Stock analyser</p><h1 style="text-align:center;margin-top:0">Is this stock a <em>BUY</em>, HOLD or SELL?</h1>
 <p class="lead" style="text-align:center;margin:0 auto 4px"><b>Don't just buy a stock. Check if you should, with just a click.</b></p><p class="lead" style="text-align:center;margin:0 auto 14px;font-size:15.5px">Don't struggle with technical or fundamental analysis. Get it straight from SipFinance: pick a country, pick a stock, tap Analyse.</p>
 <div id="analyser"><p class="lead">Loading market data…</p></div>
 <p class="disc" style="max-width:560px;margin:18px auto 0"><b>Important:</b> For educational purposes only. Do your own research (DYOR). Results come from published figures and a fixed checklist, shown in full. They are not a recommendation from SIPCONSULTS to buy, hold or sell any security. SIPCONSULTS is not registered with the SEC as an investment adviser. Figures can be out of date or wrong: check the company's official filings and speak with an SEC-registered adviser before you invest. Past results do not guarantee future returns. Investments can fall in value.</p>
</section>

<section class="view" id="v-compare" data-view="compare">{crumb("Compare")}
 <p class="eb" style="display:table;margin:10px auto 6px">Compare and decide</p><h1 style="text-align:center;margin-top:0">Stocks, mutual funds or <em>Treasury bills?</em></h1>
 <p class="lead" style="text-align:center;margin:0 auto 14px">Enter your money and how long you can leave it. See what each option could give you, side by side.</p>
 <div id="cmp"></div>
</section>

<section class="view" id="v-glossary" data-view="glossary">{crumb("Glossary")}
 <p class="eb">Glossary</p><h1>Finance words, <em>made plain.</em></h1>
 <input class="gls" id="gls" type="search" placeholder="Search a word, e.g. dividend, P/E, CSCS" aria-label="Search glossary">
 <div id="glist">{glossary_html()}</div>
</section>

<section class="view" id="v-faith" data-view="faith">{crumb("Faith and Finance")}
 <div class="faith"><p class="eb" style="color:#C9D9C9">Faith and Finance with Peejay</p><h2>Money with values. Build. Own. Pass it on.</h2>
 <p>SipFinance gives you the tools. Faith and Finance gives you the why: honest money lessons, weekly challenges and a community of people building wealth with integrity. 2027 is the year we build.</p>
 <div class="lfoot"><a class="btn" href="{WA_COMMUNITY}" target="_blank" rel="noopener">Join the Monday Money Conversation</a><a class="btn ghost" href="/peejayhub">Peejay's books and links</a></div></div>
</section>

</main>
<footer class="wrap"><div class="desks"><a href="/">SIPCONSULTS</a><a href="/individuals/">Individuals</a><a href="/students/">Students</a><a href="/desk/">Business</a><a href="/organizations/">Organizations</a><a href="/leaders/">Leaders</a><a href="/nation/">Nations</a><a href="/daily/">DailySip</a><a href="/swipe/">SipSwipe</a><a href="/app/">SipApp</a></div>
<p>SipFinance by SIPCONSULTS Company Limited · RC 3250262 · Free education, not investment advice.</p></footer>
<nav class="bottom" aria-label="SipFinance"><div class="in">{bottom}</div></nav>
<script>window.SIPFIN={{tools:{json.dumps([[k,t,s] for k,t,s in TOOLS])},lessons:{len(LESSONS)},biases:{json.dumps([[k,q,n,a] for k,q,n,a in BIASES])}}};</script>
<script src="fin.js?v={{VER}}" defer></script>
<script src="/pwa.js" defer></script>
</body></html>'''

if __name__ == '__main__':
    import datetime
    os.makedirs(os.path.join(R, 'finance'), exist_ok=True)
    ver = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d%H%M')
    GA = '<!-- Google Analytics -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=G-R76DNTWFEF"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag(\'js\',new Date());gtag(\'config\',\'G-R76DNTWFEF\');</script>\n'
    html = page().replace('{VER}', ver).replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + GA, 1)
    open(os.path.join(R, 'finance', 'index.html'), 'w').write(html)
    print('SipFinance page built')
