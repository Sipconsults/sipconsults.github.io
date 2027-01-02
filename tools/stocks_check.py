#!/usr/bin/env python3
"""Validate finance/stocks.json for the SipFinance stock analyser. Run from the repo root:
    python3 tools/stocks_check.py
Exits with code 1 and prints problems if anything is wrong. Never publish a file that fails.

File format:
{"updated": "YYYY-MM-DD",
 "stocks": [{
   "sym": "DANGCEM", "name": "Dangote Cement Plc", "mkt": "ngx|us|af", "ex": "NGX|NYSE|NASDAQ|JSE|NSE Kenya|GSE|BRVM",
   "cur": "NGN|USD|ZAR|KES|GHS|XOF", "sector": "Cement", "about": "one plain sentence on what the company does",
   "listed": "year or YYYY-MM-DD the shares were first listed on this exchange (leave out if not confirmed)",
   "founded": "year the company was founded or incorporated (leave out if not confirmed)",
   "price": 1190.7, "mcap": 19950000000000, "vol": 250000,            # last close, market value, average daily shares traded
   "hi52": 1250, "lo52": 480,                                          # 52-week high and low
   "eps": 27.36, "dps": 30, "bvps": 120.5, "roe": 26.9, "de": 0.75,     # EPS (trailing 12 months), dividend per share (last 12 months), book value per share, ROE %, debt to equity
   "rg": 18.2, "pg": 25.1, "yp": 5, "fin": false,                      # revenue growth % YoY, profit or EPS growth % YoY, profitable years of last 5, bank/insurer
   "ma50": 1100, "ma200": 900, "rsi": 61,                              # optional chart figures
   "analyst": "buy|mix|sell", "news": "pos|neu|neg", "flags": [],       # optional; flags from: f_audit f_gc f_reg f_thin f_one f_pump
   "next_results": "YYYY-MM-DD (optional, date the next results are due)",
   "risks": [["One plain sentence on what could go wrong for a shareholder", "https://source"]],
   "price_asof": "YYYY-MM-DD", "fund_asof": "YYYY-MM-DD", "fund_period": "9M 2026",
   "src": [["Source title", "https://..."]]
 }]}
Required: sym name mkt ex cur price mcap eps price_asof fund_asof src. Everything else is optional but makes results better.
"""
import json, sys, datetime, re
p = 'finance/stocks.json'
errs, warns = [], []
try:
    d = json.load(open(p))
except Exception as e:
    print('INVALID JSON:', e); sys.exit(1)
today = datetime.date.today()
S = d.get('stocks', [])
if not isinstance(S, list): errs.append('stocks must be a list')
seen = set()
NUM = ['price', 'mcap', 'vol', 'hi52', 'lo52', 'eps', 'dps', 'bvps', 'roe', 'de', 'rg', 'pg', 'yp', 'ma50', 'ma200', 'rsi']
for s in S:
    k = f"{s.get('sym')}/{s.get('mkt')}"
    for f in ['sym', 'name', 'mkt', 'ex', 'cur', 'price', 'mcap', 'eps', 'price_asof', 'fund_asof', 'src']:
        if s.get(f) in (None, '', []): errs.append(f'{k}: missing {f}')
    if k in seen: errs.append(f'{k}: duplicate')
    seen.add(k)
    if s.get('mkt') not in ('ngx', 'us', 'af'): errs.append(f'{k}: mkt must be ngx, us or af')
    for f in NUM:
        if f in s and s[f] is not None and not isinstance(s[f], (int, float)): errs.append(f'{k}: {f} must be a number')
    try:
        if not (s['price'] > 0 and s['mcap'] > 0): errs.append(f'{k}: price and mcap must be positive')
    except Exception: pass
    if isinstance(s.get('hi52'), (int, float)) and isinstance(s.get('lo52'), (int, float)):
        if s['lo52'] > s['hi52']: errs.append(f'{k}: lo52 above hi52')
        elif isinstance(s.get('price'), (int, float)) and not (s['lo52'] * 0.85 <= s['price'] <= s['hi52'] * 1.15): warns.append(f'{k}: price far outside 52-week range, check dates')
    if isinstance(s.get('rsi'), (int, float)) and not (0 < s['rsi'] < 100): errs.append(f'{k}: rsi must be between 0 and 100 (leave out if unknown)')
    for f in ('ma50', 'ma200'):
        if isinstance(s.get(f), (int, float)) and isinstance(s.get('price'), (int, float)) and not (0.4 < s[f] / s['price'] < 2.5):
            errs.append(f'{k}: {f} {s[f]} does not fit price {s["price"]}: figures are from different dates, refresh or remove it')
    if isinstance(s.get('eps'), (int, float)) and isinstance(s.get('price'), (int, float)) and s['eps'] > 0 and s['price'] / s['eps'] > 400:
        warns.append(f'{k}: P/E above 400, check EPS')
    for f in ('price_asof', 'fund_asof'):
        v = s.get(f)
        if v:
            try:
                dd = datetime.date.fromisoformat(v)
                if dd > today: errs.append(f'{k}: {f} is in the future')
                if f == 'price_asof' and (today - dd).days > 21: warns.append(f'{k}: price is {(today - dd).days} days old')
            except Exception: errs.append(f'{k}: {f} must be YYYY-MM-DD')
    for t in s.get('src', []):
        if not (isinstance(t, list) and len(t) == 2 and str(t[1]).startswith('https://')): errs.append(f'{k}: src entries must be ["title","https://..."]')
    for t in s.get('risks', []):
        if not (isinstance(t, list) and len(t) == 2): errs.append(f'{k}: risks entries must be ["text","https://..."]')
    for f in s.get('flags', []):
        if f not in ('f_audit', 'f_gc', 'f_reg', 'f_thin', 'f_one', 'f_pump'): errs.append(f'{k}: unknown flag {f}')
    for f in ('name', 'about', 'sector'):
        if re.search('[\u2013\u2014]', str(s.get(f, ''))): errs.append(f'{k}: {f} contains a dash character')
for w in warns: print('warning:', w)
for e in errs: print('ERROR:', e)
print(f'stocks.json: {len(S)} stocks, {len(errs)} errors, {len(warns)} warnings')
sys.exit(1 if errs else 0)
