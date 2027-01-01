#!/usr/bin/env python3
"""Draws the SipApp icons (run once; outputs go to img/app/)."""
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(H); OUT = os.path.join(R, 'img', 'app')
SPEC = [(225, 29, 116), (139, 92, 246), (51, 191, 180), (76, 123, 224), (16, 185, 129), (224, 71, 95)]
def fr(size):
    f = ImageFont.truetype(os.path.join(H, 'fonts', 'Fraunces-Italic.ttf'), size)
    try: f.set_variation_by_axes([144, 700, 0, 0])
    except Exception: pass
    return f
def icon(S, maskable=False, rounded=True):
    base = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    bg = Image.new('RGB', (S, S), (7, 11, 20))
    glow = Image.new('RGB', (S, S), (7, 11, 20)); g = ImageDraw.Draw(glow)
    g.ellipse([S * .35, -S * .45, S * 1.35, S * .55], fill=(110, 40, 200)); g.ellipse([-S * .5, S * .45, S * .55, S * 1.5], fill=(20, 120, 120))
    bg = Image.blend(bg, glow.filter(ImageFilter.GaussianBlur(S // 5)), .6)
    d = ImageDraw.Draw(bg)
    pad = S * (.2 if maskable else .12)
    f = fr(int(S * (.40 if maskable else .50)))
    d.text((S / 2, S * (.43 if maskable else .41)), 'Sip', font=f, fill=(255, 255, 255), anchor='mm')
    w = S - 2 * pad; y = S * (.72 if maskable else .78); h = max(3, int(S * .035)); seg = w / 6
    for i, c in enumerate(SPEC):
        d.rectangle([pad + i * seg, y, pad + (i + 1) * seg, y + h], fill=c)
    if rounded and not maskable:
        m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * .22), fill=255)
        base.paste(bg, (0, 0), m); return base
    return bg
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    icon(192).save(os.path.join(OUT, 'icon-192.png')); icon(512).save(os.path.join(OUT, 'icon-512.png'))
    icon(512, maskable=True).save(os.path.join(OUT, 'maskable-512.png')); icon(192, maskable=True).save(os.path.join(OUT, 'maskable-192.png'))
    icon(180, rounded=False).convert('RGB').save(os.path.join(OUT, 'apple-touch-icon.png'))
    icon(64).save(os.path.join(OUT, 'favicon-64.png'))
    print('icons done')
