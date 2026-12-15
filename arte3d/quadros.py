# Dois quadrinhos para as salas: xícara de café e ramo de trigo (desenho próprio).
import math, sys
from PIL import Image, ImageDraw
W, H, k = 960, 720, 2
def novo(c): i = Image.new('RGB', (W * k, H * k), c); return i, ImageDraw.Draw(i)
def sai(i, f): i.resize((W, H), Image.LANCZOS).save(f, quality=90)
P = lambda *v: [x * k for x in v]
i, d = novo('#f3e3cc'); d.rectangle(P(0, 500, 960, 720), fill='#c8632a'); d.ellipse(P(250, 60, 710, 520), fill='#f0a24a')
d.ellipse(P(230, 520, 730, 620), fill='#fff8ec'); d.ellipse(P(330, 545, 630, 590), fill='#ead7bb')
d.ellipse(P(600, 330, 740, 470), outline='#fff8ec', width=26 * k); d.rectangle(P(310, 310, 650, 440), fill='#fff8ec'); d.ellipse(P(310, 300, 650, 580), fill='#fff8ec'); d.ellipse(P(310, 270, 650, 350), fill='#fff8ec'); d.ellipse(P(332, 284, 628, 338), fill='#5a2f17'); d.ellipse(P(420, 298, 540, 324), fill='#b9783f')
for x in (410, 480, 550):
    pts = [((x + 16 * math.sin(t / 9)) * k, (240 - t * 1.7) * k) for t in range(70)]; d.line(pts, fill='#fff8ec', width=9 * k, joint='curve')
sai(i, sys.argv[1] + '/quadro_cafe.jpg')
i, d = novo('#2f4a3b')
for s, x0 in ((-1, 400), (0, 480), (1, 560)):
    L = [((x0 + s * (1 - t) ** 1 * 0 + s * 150 * t ** 1.6), 690 - 560 * t) for t in [a / 60 for a in range(61)]]
    d.line([(a * k, b * k) for a, b in L], fill='#d9b26a', width=7 * k)
    for j in range(24, 60, 4):
        x, y = L[j]; a0 = math.atan2(L[j][1] - L[j - 2][1], L[j][0] - L[j - 2][0])
        for q in (-1, 1):
            a = a0 + q * .62; c = (x + math.cos(a) * 34, y + math.sin(a) * 34); e = []
            for m in range(40): u = m / 40 * 2 * math.pi; ex, ey = 36 * math.cos(u), 13 * math.sin(u) * (1 - .25 * math.cos(u)); e.append(((c[0] + ex * math.cos(a) - ey * math.sin(a)) * k, (c[1] + ex * math.sin(a) + ey * math.cos(a)) * k))
            d.polygon(e, fill='#e9c27a' if q > 0 else '#d6a64a')
d.polygon([(a * k, b * k) for a, b in ((400, 560), (560, 560), (572, 600), (388, 600))], fill='#a3242a')
sai(i, sys.argv[1] + '/quadro_trigo.jpg')
