#!/usr/bin/env python3
"""SIP Daily cover designer. Makes two images per post with Pillow:
  daily/img/<slug>.jpg        1200x630  link preview (WhatsApp, Facebook, X, LinkedIn, Google)
  daily/img/<slug>-post.jpg   1080x1350 ready-to-post image for Status, Instagram and Facebook
Safe to run many times: existing images are kept unless the title or category changed.
"""
import os, hashlib, json, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, 'fonts')
MID = (7, 11, 20)
SPEC = [(225, 29, 116), (139, 92, 246), (51, 191, 180), (76, 123, 224), (16, 185, 129), (224, 71, 95)]
MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

def hexrgb(h):
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def font(name, size, wght, opsz=None):
    f = ImageFont.truetype(os.path.join(FONTS, name + '.ttf'), size)
    try:
        if name.startswith('Fraunces'):
            f.set_variation_by_axes([opsz or min(144, size), wght, 0, 0])
        else:
            f.set_variation_by_axes([min(40, opsz or 14), wght])
    except Exception:
        pass
    return f

def wrap(draw, text, f, width):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if draw.textlength(t, font=f) <= width: cur = t
        else:
            if cur: lines.append(cur)
            cur = w
    if cur: lines.append(cur)
    return lines

def fit_title(draw, text, W, maxH, start, minsize, lh=1.08):
    s = start
    while s >= minsize:
        f = font('Fraunces', s, 640)
        lines = wrap(draw, text, f, W)
        if len(lines) * s * lh <= maxH: return f, lines, s
        s -= 4
    f = font('Fraunces', minsize, 640); lines = wrap(draw, text, f, W)
    return f, lines, minsize

def background(W, H, c):
    img = Image.new('RGB', (W, H), MID)
    glow = Image.new('RGB', (W, H), MID); g = ImageDraw.Draw(glow)
    r = int(max(W, H) * .55)
    g.ellipse([W - r * 1.1, -r * .9, W + r * .9, r * .8], fill=c)
    g.ellipse([-r * .9, H - r * .6, r * .5, H + r * .9], fill=tuple(int(v * .55) for v in SPEC[2]))
    glow = glow.filter(ImageFilter.GaussianBlur(max(W, H) // 5))
    img = Image.blend(img, glow, .55)
    d = ImageDraw.Draw(img)
    for x in range(24, W, 36):            # faint dot grid
        for y in range(24, H, 36):
            d.point((x, y), fill=(34, 42, 60))
    seg = W / len(SPEC)                   # six-desk spectrum bar
    for i, col in enumerate(SPEC):
        d.rectangle([int(i * seg), 0, int((i + 1) * seg), 7], fill=col)
    return img

def pill(d, x, y, text, f, bg, fg=(255, 255, 255), pad=(18, 9)):
    w = d.textlength(text, font=f); asc, desc = f.getmetrics()
    d.rounded_rectangle([x, y, x + w + pad[0] * 2, y + asc + desc + pad[1] * 2], radius=999, fill=bg)
    d.text((x + pad[0], y + pad[1]), text, font=f, fill=fg)
    return x + w + pad[0] * 2

def nice(date):
    y, m, dd = map(int, date.split('-')); return f'{dd} {MON[m - 1]} {y}'

def draw_card(p, color, W, H, social):
    c = hexrgb(color)
    img = background(W, H, c); d = ImageDraw.Draw(img)
    M = 72 if not social else 84
    small = font('DMSans', 24 if not social else 30, 800)
    # top row: SIP Daily mark + category
    d.rounded_rectangle([M, M - 6, M + 58, M + 52], radius=16, fill=(255, 255, 255))
    d.text((M + 29, M + 23), 'SIP', font=font('Fraunces', 24, 800), fill=MID, anchor='mm')
    d.text((M + 76, M - 2), 'SIP Daily', font=font('Fraunces', 30 if not social else 36, 640), fill=(255, 255, 255))
    d.text((M + 78, M + 34), 'BY SIPCONSULTS', font=font('DMSans', 15 if not social else 18, 800), fill=(159, 176, 200))
    cat = p['category'].upper()
    cw = d.textlength(cat, font=small) + 36
    pill(d, W - M - cw, M - 2, cat, small, c)
    # title
    top = M + 120 if not social else M + 210
    bottom = H - (170 if not social else 560)
    f, lines, s = fit_title(d, p['title'], W - 2 * M - (40 if not social else 0), bottom - top, 76 if not social else 104, 40 if not social else 56)
    y = top
    for ln in lines:
        d.text((M, y), ln, font=f, fill=(255, 255, 255)); y += int(s * 1.08)
    if social:
        sf = font('DMSans', 38, 450)
        summ = p.get('summary', '').replace('\u20a6', 'N')   # DM Sans has no naira sign
        sl = wrap(d, summ, sf, W - 2 * M)[:4]
        y += 40
        d.rectangle([M, y, M + 90, y + 6], fill=c); y += 34
        for ln in sl:
            d.text((M, y), ln, font=sf, fill=(215, 222, 234)); y += 54
    # footer
    fy = H - M - 56
    d.text((M, fy + 12), nice(p['date']), font=font('DMSans', 24 if not social else 30, 700), fill=(159, 176, 200))
    btn = 'Read free: sipconsults.github.io/daily' if social else 'sipconsults.github.io/daily'
    bf = font('DMSans', 24 if not social else 30, 800)
    bw = d.textlength(btn, font=bf) + 48
    pill(d, W - M - bw, fy, btn, bf, c, pad=(24, 14))
    return img

def make(p, color, outdir):
    os.makedirs(outdir, exist_ok=True)
    key = hashlib.md5(json.dumps([p['title'], p['category'], p['date'], p.get('summary', ''), color, 3]).encode()).hexdigest()[:10]
    stamp = os.path.join(outdir, '.' + p['slug'] + '.key')
    a, b = os.path.join(outdir, p['slug'] + '.jpg'), os.path.join(outdir, p['slug'] + '-post.jpg')
    if os.path.exists(a) and os.path.exists(b) and os.path.exists(stamp) and open(stamp).read() == key:
        return
    draw_card(p, color, 1200, 630, False).save(a, quality=86, optimize=True, progressive=True)
    draw_card(p, color, 1080, 1350, True).save(b, quality=86, optimize=True, progressive=True)
    open(stamp, 'w').write(key)
