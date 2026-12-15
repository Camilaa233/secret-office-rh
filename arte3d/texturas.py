# Texturas das salas (placas, toalhas, quadros originais). Nada vem dos quadros do vídeo.
import sys, math, random, numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
S = sys.argv[1]; T = 'arte3d/tex/'
for n in ('VTCMarsha-Bold', 'Wigrum-Bold', 'Wigrum-Medium'): f = TTFont(f'public/fontes/{n}.woff2'); f.flavor = None; f.save(f'{S}/fontes/{n}.ttf')
F = lambda n, t: ImageFont.truetype(f'{S}/fontes/{n}.ttf', t)
def centro(d, y, t, f, c, W): b = d.textbbox((0, 0), t, font=f); d.text(((W - b[2] - b[0]) / 2, y), t, font=f, fill=c)
placas = [('Sala de', 'Treinamento'), ('Lab de Pessoas', 'Oficina do Noel'), ('Sala', 'Reservada'), ('Copa', 'Cafezinho'), ('RH e', 'Administrativo'), ('Bem-vindo à', 'Recepção')]
A = Image.new('RGB', (1024, 768), '#d9651c'); d = ImageDraw.Draw(A)
for i, (a, b) in enumerate(placas):
    P = Image.new('RGB', (512, 256), '#d9651c'); e = ImageDraw.Draw(P); e.rectangle((10, 10, 501, 245), outline='#f3a36b', width=3); centro(e, 52, a, F('Wigrum-Medium', 42), '#fff3e6', 512)
    t = 64; b = b.upper()
    while e.textlength(b, font=F('VTCMarsha-Bold', t)) > 440: t -= 2
    centro(e, 112, b, F('VTCMarsha-Bold', t), '#ffffff', 512); A.paste(P, (i % 2 * 512, i // 2 * 256))
A.save(T + 'placas.jpg', quality=92)
def xadrez(c, arq): n = 8; I = np.full((256, 256, 3), 255.); c = np.array(c); k = 256 // n; y, x = np.mgrid[:256, :256]; a = (x // k % 2 == 0); b = (y // k % 2 == 0); I[a ^ b] = (255 + c) / 2 * 1.0; I[a & b] = c; Image.fromarray(I.clip(0, 255).astype('uint8')).save(T + arq, quality=90)
xadrez((176, 32, 38), 'xadrez_v.jpg'); xadrez((24, 116, 78), 'xadrez_g.jpg')
p = Image.open(T + 'piso.jpg').convert('RGB'); m = np.asarray(ImageEnhance.Contrast(p).enhance(1.15), float) / 255; m = m ** 1.35 * np.array([.80, .56, .40]); Image.fromarray((m.clip(0, 1) * 255).astype('uint8')).resize((512, 512)).save(T + 'madeira.jpg', quality=88)
# listras do tecido das cadeiras da sala reservada
I = Image.new('RGB', (256, 256), '#a4513f'); d = ImageDraw.Draw(I); random.seed(2)
for y in range(0, 256, 8):
    for x in range(0, 256, 16): d.rectangle((x + (y // 8 % 2) * 8, y, x + (y // 8 % 2) * 8 + 7, y + 5), fill=random.choice(('#e8d8c4', '#d9a58f', '#7d2f28', '#c9826c')))
I.save(T + 'listra.jpg', quality=88)
# retrato a carvão com venda vermelha (releitura original: o "amigo secreto" vendado, com gorro)
random.seed(8); W, H = 600, 800; I = Image.new('RGB', (W, H), '#efe6d6'); d = ImageDraw.Draw(I, 'RGBA')
def risco(x0, y0, x1, y1, c, w, n=3, j=7):
    for _ in range(n): q = [(x0 + (x1 - x0) * t + random.gauss(0, j), y0 + (y1 - y0) * t + random.gauss(0, j)) for t in np.linspace(0, 1, 6)]; d.line(q, fill=c, width=w, joint='curve')
for k in range(420): a = random.uniform(math.pi, 2 * math.pi); r = random.uniform(.25, 1); x = 300 + math.cos(a) * 165 * r; y = 300 + math.sin(a) * 175 * r; risco(x, y, x + random.gauss(0, 45), y + random.gauss(20, 34), (30, 26, 24, 70), random.choice((2, 3, 5)), 1, 4)
for a, b in zip(np.linspace(0, math.pi, 22), np.linspace(0, math.pi, 22)[1:]): risco(300 + math.cos(a) * 140, 330 + math.sin(a) * 215, 300 + math.cos(b) * 140, 330 + math.sin(b) * 215, (40, 34, 30, 150), 4, 3, 3)
for k in range(90): y = random.uniform(305, 385); risco(140 + random.gauss(0, 12), y + 8, 462 + random.gauss(0, 12), y - 10 + random.gauss(0, 6), (176, 28, 36, 110), random.choice((4, 7, 10)), 1, 4)
risco(290, 400, 282, 452, (40, 34, 30, 150), 3); risco(282, 456, 318, 458, (40, 34, 30, 170), 4); risco(250, 498, 350, 496, (60, 30, 28, 190), 5, 4, 3); risco(262, 512, 338, 512, (60, 30, 28, 110), 4)
for s in (-1, 1): risco(300 + s * 70, 520, 300 + s * 76, 650, (40, 34, 30, 150), 4); risco(300 + s * 76, 650, 300 + s * 240, 720, (40, 34, 30, 150), 5); [risco(300 + s * random.uniform(90, 230), 690 + random.uniform(0, 40), 300 + s * random.uniform(90, 230), 790, (40, 34, 30, 60), 3, 1) for _ in range(40)]
I.filter(ImageFilter.GaussianBlur(.7)).save(T + 'retrato.jpg', quality=90)
# paisagem de camadas (trigais), releitura original
W, H = 512, 720; y, x = np.mgrid[:H, :W]; I = np.zeros((H, W, 3)); I[:] = (236, 226, 206)
cs = [(112, 140, 150), (196, 190, 170), (232, 196, 128), (222, 150, 60), (200, 110, 34), (240, 178, 74), (214, 134, 44), (170, 84, 30), (246, 200, 110), (226, 150, 56)]
for k, c in enumerate(cs):
    b = 120 + k * 58 + 46 * np.sin(x / W * 5.2 + k * 1.7) + 18 * np.sin(x / W * 13 + k * 3.1); m_ = y > b; s_ = 1 + .10 * np.sin((y - b) / 5 + x / 40); I[m_] = (np.array(c)[None, None] * s_[..., None])[m_]
Image.fromarray(I.clip(0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(.6)).save(T + 'paisagem.jpg', quality=90)
# telão do treinamento, cortiças, roleta, tela do ponto, calendário
def tela(arq, W, H, fundo, f): I = Image.new('RGB', (W, H), fundo); f(I, ImageDraw.Draw(I, 'RGBA')); I.save(T + arq, quality=90)
def quem(I, d):
    for k in range(70): x, y, r = random.uniform(0, 1024), random.uniform(0, 576), random.uniform(1, 4); d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 240, 220, random.randint(60, 190)))
    centro(d, 60, 'QUEM SERÁ?', F('VTCMarsha-Bold', 118), '#fff6ea', 1024); centro(d, 208, 'O jogo do amigo secreto', F('Wigrum-Medium', 38), '#ffd9b0', 1024)
    for k in range(7): x = 120 + k * 131; c = (60, 22, 14, 255); d.ellipse((x - 36, 320, x + 36, 396), fill=c); d.rounded_rectangle((x - 54, 402, x + 54, 540), 40, fill=c); d.text((x - 13, 330), '?', font=F('VTCMarsha-Bold', 46), fill='#f9b487')
tela('telao.jpg', 1024, 576, '#a3242a', quem)
def ponto(I, d): centro(d, 36, 'PONTO NATALINO', F('VTCMarsha-Bold', 50), '#ffffff', 512); centro(d, 110, 'Bata o ponto do dia', F('Wigrum-Medium', 30), '#cfe8d6', 512); [d.rounded_rectangle((40 + k % 4 * 112, 170 + k // 4 * 80, 136 + k % 4 * 112, 238 + k // 4 * 80), 12, fill=(255, 255, 255, 235) if k != 5 else (240, 125, 50, 255)) for k in range(8)]
tela('ponto.jpg', 512, 340, '#1f6b4a', ponto)
def cortica(W, H, sem):
    r = np.random.default_rng(sem); n = r.normal(0, 13, (H, W, 1)) + r.normal(0, 10, (H // 4 + 1, W // 4 + 1, 1)).repeat(4, 0).repeat(4, 1)[:H, :W]; return Image.fromarray((np.array([186, 130, 82])[None, None] + n).clip(0, 255).astype('uint8'))
def papel(I, x, y, w, h, c, ang, txt=None, tam=24, cor='#4a2a16'):
    P = Image.new('RGBA', (w, h), c); d = ImageDraw.Draw(P)
    if txt: 
        for i, l in enumerate(txt.split('\n')): centro(d, 14 + i * (tam + 8), l, F('Wigrum-Bold', tam), cor, w)
    P = P.rotate(ang, expand=True, resample=Image.BICUBIC); s = Image.new('RGBA', P.size, (30, 14, 6, 90)); s.putalpha(P.getchannel('A').point(lambda v: int(v * .35))); I.paste(s, (x + 4, y + 6), s); I.paste(P, (x, y), P)
I = cortica(1024, 640, 1); d = ImageDraw.Draw(I, 'RGBA'); pts = []
for k in range(7):
    x, y = [(70, 60), (300, 40), (540, 70), (790, 50), (150, 340), (430, 360), (740, 340)][k]; P = Image.new('RGBA', (150, 180), '#fffaf2'); e = ImageDraw.Draw(P); e.rectangle((12, 12, 138, 134), fill=('#8d3b2f', '#2f5b45', '#b9803c', '#6b4a7a', '#2f5570', '#a85a2a', '#40604a')[k]); e.ellipse((52, 32, 98, 82), fill='#2a1710'); e.rounded_rectangle((36, 84, 114, 150), 24, fill='#2a1710'); e.rectangle((12, 134, 138, 180), fill='#fffaf2'); e.text((62, 34), '?', font=F('VTCMarsha-Bold', 40), fill='#f9b487'); centro(e, 142, 'quem é?', F('Wigrum-Medium', 22), '#4a2a16', 150); P = P.rotate(random.uniform(-6, 6), expand=True, resample=Image.BICUBIC); I.paste(P, (x, y), P); pts.append((x + P.width // 2, y + 12))
papel(I, 590, 520, 190, 70, '#ffe9a8', -3, 'PISTAS', 30)
for a, b in ((0, 1), (1, 5), (5, 2), (2, 3), (4, 5), (5, 6), (3, 6), (0, 4)): d.line((pts[a], pts[b]), fill=(190, 24, 32, 255), width=5)
for q in pts: d.ellipse((q[0] - 9, q[1] - 9, q[0] + 9, q[1] + 9), fill=(214, 40, 44, 255))
I.save(T + 'pistas.jpg', quality=90)
I = cortica(640, 512, 4)
for k, (x, y, c, t) in enumerate([(30, 30, '#fff8ec', 'RECADOS\nDO RH'), (250, 40, '#ffe08a', 'Adoro\ncafé!'), (450, 30, '#f7b9a0', 'Toco\nviolão'), (40, 250, '#bfe0c4', 'Tenho 3\ngatos'), (240, 270, '#fff8ec', '3 coisas\nsobre mim'), (450, 260, '#ffe08a', 'Feliz\nNatal!')]): papel(I, x, y, 150, 150, c, random.uniform(-7, 7), t, 26)
I.save(T + 'mural.jpg', quality=90)
def roleta(I, d):
    cs = ['#a3242a', '#f5ebdd', '#2f6b45', '#d6a64a'] * 3; tx = ['Caneca', 'Livro', 'Chocolate', 'Planta', 'Vela', 'Meias', 'Jogo', 'Perfume', 'Caderno', 'Garrafa', 'Cesta', 'Surpresa']
    for k in range(12): d.pieslice((6, 6, 762, 762), k * 30 - 105, k * 30 - 75, fill=cs[k], outline='#5d3220', width=3)
    for k in range(12): L = Image.new('RGBA', (768, 768)); e = ImageDraw.Draw(L); f = F('Wigrum-Bold', 34); w = e.textlength(tx[k], font=f); e.text((384 - w / 2, 62), tx[k], font=f, fill='#4a2a16' if k % 4 in (1, 3) else '#fff6ea'); L = L.rotate(-k * 30, resample=Image.BICUBIC); I.paste(L, (0, 0), L)
tela('roleta.jpg', 768, 768, '#5d3220', roleta)
def portas(I, d):
    cs = ['#a3242a', '#2f6b45', '#d6a64a', '#f1e4cf', '#b5652f']
    for k in range(24): x, y = k % 4 * 128, k // 4 * 128; c = cs[(k * 7 + k // 4) % 5]; d.rectangle((x + 5, y + 5, x + 122, y + 122), fill=c); d.rectangle((x + 13, y + 13, x + 114, y + 114), outline=(255, 255, 255, 110), width=2); n = [13, 4, 20, 8, 1, 17, 11, 23, 6, 15, 3, 19, 22, 9, 14, 2, 18, 7, 24, 12, 5, 21, 10, 16][k]; f = F('VTCMarsha-Bold', 52); d.text((x + 64, y + 60), str(n), font=f, fill='#4a2a16' if c in ('#d6a64a', '#f1e4cf') else '#fff6ea', anchor='mm')
tela('advento.jpg', 512, 768, '#5d3220', portas)
def setas(I, d):
    for k, t in enumerate(('RECEPÇÃO', 'TREINAMENTO', 'COPA', 'OFICINA', 'SEGREDO', 'RH')): c = ['#a3242a', '#2f6b45', '#c98f34'][k % 3]; d.rectangle((0, k * 128, 768, k * 128 + 127), fill=c); d.text((384, k * 128 + 62), t, font=F('VTCMarsha-Bold', 74), fill='#fff6ea', anchor='mm')
tela('setas.jpg', 768, 768, '#a3242a', setas)
def saida(I, d): centro(d, 22, 'SAÍDA', F('Wigrum-Bold', 66), '#ffffff', 256)
tela('saida.jpg', 256, 110, '#14603c', saida)
# pães no escuro: quadro original a partir de formas suaves
W, H = 768, 512; I = Image.new('RGB', (W, H), '#17130f'); random.seed(5)
for k in range(13):
    cx_, ang, comp, la = 90 + k * 52, random.uniform(-16, 16), random.uniform(230, 360), random.uniform(44, 62); P = Image.new('RGBA', (int(la), int(comp))); e = ImageDraw.Draw(P); n = np.zeros((int(comp), int(la), 4)); yy, xx = np.mgrid[:int(comp), :int(la)]; u = (xx / la - .5) * 2; v = (yy / comp - .5) * 2; f = np.clip(1 - np.abs(u) ** 2.2 - np.abs(v) ** 9, 0, 1); lu = (.25 + .85 * np.clip(.55 - u * .6, 0, 1)) * f ** .35; cor_ = np.array([196, 132, 66]) * lu[..., None]; cort = np.abs(((yy + xx * .9) / comp * 5) % 1 - .5) < .10; cor_[cort] = cor_[cort] * .55 + np.array([240, 214, 170]) * lu[cort][:, None] * .6; n[..., :3] = cor_ + np.random.default_rng(k).normal(0, 6, cor_.shape); n[..., 3] = (f > .04) * 255; P = Image.fromarray(n.clip(0, 255).astype('uint8')).rotate(ang, expand=True, resample=Image.BICUBIC); I.paste(P, (int(cx_ - P.width / 2), int(H - comp * .92 + random.uniform(-20, 30))), P)
I.save(T + 'paes.jpg', quality=90)
fl = [Image.open(T + n).resize((320, 320)) for n in ('placas.jpg', 'xadrez_v.jpg', 'madeira.jpg', 'listra.jpg', 'retrato.jpg', 'paisagem.jpg', 'telao.jpg', 'ponto.jpg', 'pistas.jpg', 'mural.jpg', 'roleta.jpg', 'advento.jpg', 'setas.jpg', 'saida.jpg', 'paes.jpg')]; C = Image.new('RGB', (1600, 960))
for i, f in enumerate(fl): C.paste(f, (i % 5 * 320, i // 5 * 320))
C.save(S + '/tex.jpg')
