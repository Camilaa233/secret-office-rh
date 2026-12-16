# Texturas das peças extras da sala de reunião: quadros, pôster, mural, globo, telas. Tudo desenho próprio; a logo vem de public/marca.
# uso: python arte3d/texturas_mais.py <pasta com fontes/ e logo.png>
import sys, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
S = sys.argv[1]; T = 'arte3d/tex/'; F = lambda n, t: ImageFont.truetype(f'{S}/fontes/{n}.ttf', t); B, M_, V_ = 'Wigrum-Bold', 'Wigrum-Medium', 'VTCMarsha-Bold'
def nova(w, h, c): I = Image.new('RGB', (w, h), c); return I, ImageDraw.Draw(I)
def grao(I, f=5): a = np.asarray(I, float); return Image.fromarray((a + np.random.default_rng(2).normal(0, f, a.shape[:2])[..., None]).clip(0, 255).astype('uint8'))
# abstrato
I, d = nova(900, 1200, '#f1e6d4'); d.ellipse((120, 140, 620, 640), fill='#e08a4a'); d.pieslice((380, 420, 1000, 1040), 90, 270, fill='#643719'); d.rectangle((130, 760, 470, 1080), fill='#2e5b46'); d.ellipse((560, 170, 760, 370), fill='#f0c65a'); d.arc((200, 520, 800, 1120), 190, 350, fill='#f1e6d4', width=16)
for k in range(5): d.line((500 + k * 34, 900, 640 + k * 34, 1110), fill='#1f2023', width=8)
grao(I).save(T + 'q_abstrato.jpg', quality=90)
# montanhas ao entardecer
y = np.linspace(0, 1, 800)[:, None, None]; I = Image.fromarray(((np.array([247, 196, 138]) * (1 - y) + np.array([236, 132, 92]) * y) * np.ones((800, 1200, 1))).astype('uint8')); d = ImageDraw.Draw(I); d.ellipse((760, 150, 920, 310), fill='#fff0cf')
for k, c in enumerate(('#c9745f', '#9c5560', '#6b4058', '#3d2c44', '#231d2e')): d.polygon([(0, 800), *[(x, 330 + k * 92 + 85 * math.sin(x / (210 - k * 24) + k * 1.9) + 24 * math.sin(x / 37 + k)) for x in range(0, 1210, 8)], (1200, 800)], fill=c)
grao(I, 4).save(T + 'q_montanha.jpg', quality=90)
# cidade à noite
I, d = nova(1200, 800, '#16233f'); random.seed(5); [d.ellipse((x, y_, x + 3, y_ + 3), fill='#dfe6ff') for x, y_ in ((random.randint(0, 1200), random.randint(0, 380)) for _ in range(120))]; d.ellipse((930, 70, 1040, 180), fill='#f7ecc6')
for c, a, b_, j in (('#24365c', 200, 430, 0), ('#1a2746', 130, 350, 1), ('#0d1426', 60, 250, 2)):
    x = -20
    while x < 1200:
        w, h = random.randint(60, 130), random.randint(a, b_); d.rectangle((x, 800 - h, x + w, 800), fill=c)
        if j: [d.rectangle((i, q, i + 9, q + 13), fill=random.choice(('#ffd98a', '#f7b25c', '#ffe9b8'))) for i in range(x + 12, x + w - 14, 22) for q in range(800 - h + 16, 790, 28) if random.random() < .42]
        x += w + random.randint(0, 8)
I.save(T + 'q_cidade.jpg', quality=90)
# folhagem
I, d = nova(900, 1200, '#f6f1e6')
def folha(x, y, a, c, w, cor):
    P = [(t * c, w * math.sin(math.pi * t) ** .8 * s) for s, r in ((1, np.linspace(0, 1, 30)), (-1, np.linspace(1, 0, 30))) for t in r]; k, q = math.cos(a), math.sin(a); d.polygon([(x + u * k - v * q, y + u * q + v * k) for u, v in P], fill=cor); d.line((x, y, x + c * k * .95, y + c * q * .95), fill='#f6f1e6', width=4)
for x, h, c in ((300, 900, '#2e5b46'), (600, 1020, '#5f7f52'), (450, 780, '#8fae6a')):
    for k in range(9): t = k / 8; yy = 1180 - h * t; [folha(x + 22 * math.sin(t * 3), yy, -math.pi / 2 + s * (1.0 - .5 * t), 270 * (1 - .55 * t), 48 * (1 - .4 * t), c) for s in (-1, 1)]
    d.line([(x + 22 * math.sin(t / 20 * 3), 1200 - h * t / 20) for t in range(21)], fill=c, width=9)
grao(I).save(T + 'q_folhas.jpg', quality=90)
# marca e pôster
I, d = nova(900, 1200, '#f07d32'); e = Image.open('public/marca/emblema.png').convert('RGBA').resize((560, 560), Image.LANCZOS); I.paste(e, (170, 200), e); lg = Image.open(S + '/logo.png').convert('RGBA'); a = lg.resize((680, round(680 * lg.height / lg.width)), Image.LANCZOS); I.paste(Image.new('RGB', a.size, '#fffaf2'), (110, 880), a.split()[3]); I.save(T + 'q_deola.jpg', quality=92)
I, d = nova(900, 1200, '#2e2018'); d.rectangle((40, 40, 860, 1160), outline='#e9d3ae', width=7)
for k, (t, z, c) in enumerate((('PRIMEIRO', 118, '#f5ebdd'), ('O CAFÉ', 168, '#f07d32'), ('DEPOIS', 118, '#f5ebdd'), ('A REUNIÃO', 124, '#f0c65a'))): d.text((450, 560 + k * 148), t, font=F(V_, z), fill=c, anchor='mm')
d.rounded_rectangle((300, 250, 560, 440), 46, fill='#f5ebdd'); d.arc((520, 275, 640, 400), 265, 95, fill='#f5ebdd', width=24); d.rounded_rectangle((260, 452, 600, 470), 9, fill='#f5ebdd')
for k in range(3): d.line([(360 + k * 70 + 13 * math.sin(t / 5), 225 - t * 3) for t in range(34)], fill='#f5ebdd', width=9)
I.save(T + 'q_cafe.jpg', quality=92)
# mural de cortiça com recados
g = np.random.default_rng(4); a = np.zeros((800, 1200, 3)) + (196, 150, 98); n = np.asarray(Image.fromarray(g.normal(0, 1, (400, 600)).astype('float32')).resize((1200, 800))); a += n[..., None] * 17; a[n < -1.5] = (132, 90, 52); I = Image.fromarray(a.clip(0, 255).astype('uint8'))
for x, y_, w, h, c, r, t in ((70, 70, 220, 220, '#ffe27a', -5, 'Ideias\nnovas'), (350, 50, 260, 190, '#ffffff', 3, 'Reunião\nàs 10h'), (680, 80, 210, 210, '#f7a9b8', 6, 'Ligar\npara a loja'), (940, 60, 200, 270, '#bfe3c4', -3, 'Cardápio\nda semana'), (90, 370, 280, 350, '#fff6e2', 4, 'Metas\n\n1 ouvir\n2 testar\n3 celebrar'), (440, 320, 220, 220, '#a9d6f0', -6, 'Vai dar\ncerto!'), (720, 380, 390, 300, '#ffffff', -2, 'Aniversários\n\nMês de festa')):
    q = Image.new('RGBA', (w, h), c); u = ImageDraw.Draw(q); u.multiline_text((20, 44), t, font=F(M_, 34), fill='#3a2a1e', spacing=9); q = q.rotate(r, expand=True, resample=Image.BICUBIC); so = Image.new('RGBA', q.size, (40, 20, 5, 255)); I.paste(so, (x + 7, y_ + 9), q.split()[3].filter(ImageFilter.GaussianBlur(4)).point(lambda v: v * .5)); I.paste(q, (x, y_), q); u = ImageDraw.Draw(I); X, Y = x + q.width // 2, y_ + 20; u.ellipse((X - 11, Y - 11, X + 11, Y + 11), fill=g.choice(['#d03a2f', '#2f62b0', '#2f8a55'])); u.ellipse((X - 6, Y - 7, X, Y - 1), fill='#ffffff')
I.save(T + 'cortica.jpg', quality=90)
# calendário
I, d = nova(700, 900, '#fffdf8'); d.rectangle((0, 0, 700, 330), fill='#e08a4a'); d.ellipse((250, 60, 450, 260), fill='#ffe3a8'); d.polygon([(0, 330), (170, 170), (330, 330)], fill='#8a4a24'); d.polygon([(220, 330), (470, 120), (700, 330)], fill='#643719')
for k in range(35): X, Y = 60 + k % 7 * 92, 410 + k // 7 * 92; d.text((X + 14, Y + 14), str(k % 31 + 1), font=F(B, 38), fill='#c2352b' if k % 7 == 0 else '#3a2a1e', anchor='mm')
d.ellipse((60 + 92 * 4 - 18, 410 + 92 * 2 - 18, 60 + 92 * 4 + 46, 410 + 92 * 2 + 46), outline='#c2352b', width=6); I.save(T + 'calendario.jpg', quality=90)
# globo: contornos simplificados dos continentes (longitude, latitude)
I, d = nova(2048, 1024, '#3f7fae'); P = lambda l: [((x + 180) / 360 * 2048, (90 - y_) / 180 * 1024) for x, y_ in l]
for c, l in (('#7fa35a', [(-168, 66), (-140, 70), (-95, 72), (-80, 68), (-60, 55), (-66, 45), (-75, 38), (-81, 26), (-90, 30), (-97, 26), (-95, 18), (-88, 16), (-83, 9), (-78, 8), (-95, 15), (-106, 21), (-117, 33), (-125, 42), (-130, 54), (-150, 60)]), ('#8fb05c', [(-78, 8), (-62, 11), (-50, 1), (-35, -6), (-39, -16), (-48, -26), (-58, -36), (-66, -46), (-69, -54), (-74, -48), (-71, -30), (-76, -14), (-81, -4)]), ('#c9a95c', [(-17, 15), (-8, 34), (10, 37), (32, 31), (43, 12), (51, 11), (40, -5), (40, -16), (33, -27), (20, -35), (13, -22), (9, 3), (-8, 5)]), ('#94a860', [(-9, 37), (-9, 43), (-1, 46), (4, 52), (10, 56), (6, 60), (20, 70), (40, 67), (70, 72), (105, 77), (140, 72), (178, 68), (160, 60), (142, 55), (135, 43), (122, 38), (121, 28), (108, 20), (104, 9), (98, 14), (89, 22), (80, 13), (77, 8), (72, 20), (57, 26), (58, 20), (45, 13), (35, 28), (36, 36), (27, 37), (23, 37), (18, 41), (15, 38), (8, 44), (0, 39)]), ('#c79a55', [(114, -22), (122, -18), (131, -12), (142, -11), (153, -26), (150, -37), (138, -35), (115, -34)]), ('#e8eef0', [(-55, 60), (-45, 60), (-20, 72), (-30, 83), (-58, 80), (-70, 77)]), ('#e8eef0', [(-180, -78), (-60, -72), (0, -70), (90, -66), (180, -76), (180, -90), (-180, -90)]), ('#8aa35c', [(95, 5), (105, -6), (119, -9), (118, 4), (108, 2)]), ('#9aa860', [(131, 32), (141, 36), (144, 43), (139, 40)]), ('#a3a45c', [(44, -24), (50, -15), (47, -25)]), ('#8aa35c', [(-5, 50), (1, 52), (-3, 58), (-6, 56)])): d.polygon(P(l), fill=c, outline='#5d6f3c')
for k in range(0, 2048, 171): d.line((k, 0, k, 1024), fill='#6d9ec4', width=2)
for k in range(0, 1024, 128): d.line((0, k, 2048, k), fill='#6d9ec4', width=2)
I.save(T + 'globo.jpg', quality=90)
# telas: código e jogo; disco de vinil
I, d = nova(1280, 720, '#1b1f2a'); d.rectangle((0, 0, 210, 720), fill='#151823'); random.seed(8)
for k in range(18): d.rounded_rectangle((24, 30 + k * 36, 24 + random.randint(60, 150), 40 + k * 36), 4, fill='#4b5468')
for k in range(20):
    x = 250 + 36 * random.choice((0, 1, 1, 2, 3))
    for _ in range(random.randint(2, 6)): w = random.randint(34, 170); d.rounded_rectangle((x, 28 + k * 34, x + w, 41 + k * 34), 5, fill=random.choice(('#e08a4a', '#7fb4e0', '#9fd08a', '#d7dbe6', '#c79be0'))); x += w + 14
I.save(T + 'tela_codigo.jpg', quality=90)
I, d = nova(1280, 720, '#2a1650')
for k in range(9): d.ellipse((440 - k * 14 + 60, 140 - k * 14 + 60, 840 + k * 14 - 60, 540 + k * 14 - 60), outline='#5b2a86')
d.ellipse((460, 130, 820, 490), fill='#ff8a5c'); [d.rectangle((440, 330 + k * 26, 840, 338 + k * 26), fill='#2a1650') for k in range(6)]; d.rectangle((0, 470, 1280, 720), fill='#170b33')
for k in range(-14, 15): d.line((640 + k * 34, 470, 640 + k * 210, 720), fill='#e858c8', width=3)
for k in range(8): d.line((0, 470 + k * k * 5, 1280, 470 + k * k * 5), fill='#e858c8', width=3)
I.save(T + 'tela_jogo.jpg', quality=90)
I, d = nova(512, 512, '#141416'); [d.ellipse((256 - r, 256 - r, 256 + r, 256 + r), outline='#26262a' if r % 12 else '#3a3a40') for r in range(90, 250, 4)]; d.ellipse((176, 176, 336, 336), fill='#f07d32'); d.text((256, 222), 'DEÔLA', font=F(V_, 34), fill='#fff6e8', anchor='mm'); d.ellipse((249, 249, 263, 263), fill='#ddd'); I.save(T + 'vinil_disco.jpg', quality=90)
fo = Image.new('RGB', (1600, 1200))
for k, a in enumerate(('q_abstrato', 'q_montanha', 'q_cidade', 'q_folhas', 'q_deola', 'q_cafe', 'cortica', 'calendario', 'globo', 'tela_codigo', 'tela_jogo', 'vinil_disco')): q = Image.open(T + a + '.jpg'); q.thumbnail((390, 390)); fo.paste(q, (k % 4 * 400, k // 4 * 400))
fo.save(S + '/sala2/texturas2.jpg')
