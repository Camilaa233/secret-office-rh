# Texturas da sala de reunião. Madeiras geradas por anéis de crescimento; telas e rótulos são desenhos próprios, sem dados reais.
import sys, math, random, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.path.insert(0, 'arte3d'); from abnt import teclado
S = sys.argv[1]; T = 'arte3d/tex/'; F = lambda n, t: ImageFont.truetype(f'{S}/fontes/{n}.ttf', t); B, M_ = 'Wigrum-Bold', 'Wigrum-Medium'; rs = np.random.default_rng(5)
def ruido(h, w, ey, ex, n=4):
    r = np.zeros((h, w)); a = 1.
    for k in range(n):
        g = rs.standard_normal((max(2, int(ey * 2 ** k)) + 1, max(2, int(ex * 2 ** k)) + 1)); r += a * np.asarray(Image.fromarray(g.astype('float32')).resize((w, h), Image.BICUBIC)); a *= .5
    return r
cor = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)
def madeira(arq, claro, meio, escuro, larg, N=1024, aneis=1.0, veio=.5, junta=.55, onda=1.):  # fibras na vertical; tábuas coladas lado a lado
    im = np.zeros((N, N, 3)); X = np.linspace(0, 1, N)
    nt = round(1 / larg)
    for k in range(nt):
        a, b = round(k * N / nt), round((k + 1) * N / nt); w = b - a; y, x = np.mgrid[0:N, 0:w] / N; c = rs.uniform(-.06, .10) + w / N / 2; prof = rs.uniform(.015, .06)
        d = np.hypot(x - c + .012 * onda * ruido(N, w, 2, 1, 2), prof + .05 * onda * (np.sin(y * 2.2 + rs.uniform(0, 6)) * .5 + .5) + .006 * onda * ruido(N, w, 5, 1, 2)); f = (d * 115 * aneis + rs.uniform(0, 9)) % 1
        t = np.clip((f - .35) / .55, 0, 1) ** 2.2 * (f < .93); t = t * (.75 + .25 * ruido(N, w, 3, 2, 2).clip(-1, 1)); p = ruido(N, w, 8, 60, 3) * .07 * veio / .5
        q = (cor(claro)[None, None] * (1 - t[..., None]) + cor(escuro) * t[..., None]) * .72 + cor(meio) * .28; q = q * (1 + p[..., None]) * rs.uniform(.93, 1.06)
        borda = np.minimum(np.arange(w), w - 1 - np.arange(w)); q *= (1 - junta * .5 * np.exp(-borda / 1.3))[None, :, None]; im[:, a:b] = q
    Image.fromarray(im.clip(0, 255).astype('uint8')).save(T + arq, quality=91)
madeira('pinho.jpg', '#dfa45a', '#c98543', '#a55f25', 1 / 9, aneis=1.15, onda=.42); madeira('nogueira.jpg', '#8a5a38', '#6b4128', '#3f2415', 1 / 5, aneis=.8, veio=.9, junta=.3); madeira('carvalho.jpg', '#e2c79d', '#d3b283', '#b8925f', 1 / 6, aneis=1.1, veio=.8, junta=.25)
# ponta das tábuas (anéis em arco), como na borda da mesa da foto
H, W = 64, 1024; im = np.zeros((H, W, 3))
for k in range(9):
    a, b = round(k * W / 9), round((k + 1) * W / 9); y, x = np.mgrid[0:H, 0:b - a].astype(float); d = np.hypot(x - (b - a) * rs.uniform(.2, .8), y + rs.uniform(25, 70) * (1 if k % 2 else -1) - (0 if k % 2 else H)); f = (d / 11) % 1; t = np.clip((f - .3) / .6, 0, 1) ** 2
    q = cor('#d49a52') * (1 - t[..., None]) + cor('#8d5122') * t[..., None]; q[:, :2] *= .6; im[:, a:b] = q
Image.fromarray(im.clip(0, 255).astype('uint8')).save(T + 'pinho_topo.jpg', quality=90)
# teclas com letras
for arq, num in (('teclas.jpg', True), ('teclas_note.jpg', False)):
    K, W_ = teclado(num); e = 2048 / W_ if num else 1536 / W_; I = Image.new('RGB', (int(W_ * e), int(6 * e)), '#1b1c1f'); d = ImageDraw.Draw(I)
    for x, y, w, h, t in K:
        f = F(M_, int(e * (.40 if len(t) == 1 else .22))); d.text(((x + (.30 if len(t) == 1 else .16)) * e, (y + .13) * e), t, font=f, fill='#e9ebee')
    I.save(T + arq, quality=90)
# mousepad vermelho com florzinhas no canto
I = Image.new('RGB', (512, 420), '#b3123a'); d = ImageDraw.Draw(I)
for i in range(3):
    for j in range(2):
        x, y = 372 + i * 48, 318 + j * 50
        for k in range(5): a = k * 1.2566 - 1.57; d.ellipse((x + math.cos(a) * 11 - 9, y + math.sin(a) * 11 - 9, x + math.cos(a) * 11 + 9, y + math.sin(a) * 11 + 9), outline='#ffd9e0', width=3)
I.save(T + 'mousepad.jpg', quality=91)
def base(w, h, c='#f7f7f9'): I = Image.new('RGB', (w, h), c); return I, ImageDraw.Draw(I)
def painel(arq, barra, cores, sem):  # página de indicadores genérica
    random.seed(sem); I, d = base(1280, 720); d.rectangle((0, 0, 1280, 44), fill=barra); [d.ellipse((18 + k * 22, 15, 32 + k * 22, 29), fill=c) for k, c in enumerate(('#e25b4a', '#e9b949', '#67b26b'))]; d.rounded_rectangle((120, 9, 760, 35), 12, fill='#ffffff22' if 0 else '#5b5d66'); d.rectangle((0, 44, 190, 720), fill='#eceef2')
    for k in range(11): d.rounded_rectangle((22, 72 + k * 44, 22 + random.randint(70, 140), 84 + k * 44), 5, fill='#c3c8d2' if k != 2 else cores[0])
    d.rounded_rectangle((214, 66, 1256, 210), 10, fill=cores[1]); d.text((244, 98), 'Painel da semana', font=F(B, 44), fill='#ffffff'); d.text((246, 156), 'Resultados e tarefas do time', font=F(M_, 22), fill='#ffffffcc' if 0 else '#f3e8df')
    for k, (t, v) in enumerate((('Pedidos', '1.284'), ('Entregas', '97%'), ('Equipe', '42'), ('Tarefas', '18'))): x = 214 + k * 264; d.rounded_rectangle((x, 228, x + 248, 330), 9, fill='#ffffff', outline='#dfe2e8', width=2); d.text((x + 18, 244), t, font=F(M_, 20), fill='#7a7f8a'); d.text((x + 18, 270), v, font=F(B, 40), fill='#2a2c33')
    d.rounded_rectangle((214, 348, 890, 700), 9, fill='#ffffff', outline='#dfe2e8', width=2); pts = [(240 + i * 42, 620 - 130 * (.5 + .5 * math.sin(i * .7 + sem)) - i * 5 - random.randint(0, 34)) for i in range(16)]; d.polygon([(240, 676), *pts, (pts[-1][0], 676)], fill='#f6ddcb'); d.line(pts, fill=cores[0], width=6, joint='curve')
    d.rounded_rectangle((908, 348, 1256, 700), 9, fill='#ffffff', outline='#dfe2e8', width=2)
    for k in range(6): h = random.randint(60, 250); d.rounded_rectangle((936 + k * 52, 676 - h, 970 + k * 52, 676), 5, fill=cores[k % 2])
    I.save(T + arq, quality=90)
painel('tela_painel.jpg', '#34363e', ('#e06f2d', '#5a3722'), 3); painel('tela_painel2.jpg', '#2b3a4a', ('#2f7f6d', '#274b5a'), 8)
I, d = base(1280, 720, '#ffffff'); d.rectangle((0, 0, 1280, 70), fill='#1f6b4a'); d.text((24, 16), 'Planilha de planejamento', font=F(B, 32), fill='#ffffff'); random.seed(4)  # planilha
for r in range(17):
    for c in range(9): x, y = c * 142, 70 + r * 38; d.rectangle((x, y, x + 142, y + 38), outline='#d5d9de', fill='#e8f2ec' if r == 0 or c == 0 else '#ffffff'); d.rounded_rectangle((x + 14, y + 13, x + 14 + random.randint(34, 108), y + 25), 4, fill='#4f8b6f' if r == 0 else '#b9bfc8')
I.save(T + 'tela_planilha.jpg', quality=90)
I = Image.new('RGB', (1280, 720)); y = np.linspace(0, 1, 720)[:, None, None]; I = Image.fromarray(((cor('#2d5f86') * (1 - y) + cor('#f0a56a') * y) * np.ones((720, 1280, 1))).astype('uint8')); d = ImageDraw.Draw(I); d.ellipse((860, 330, 1010, 480), fill='#ffe3b0')  # papel de parede
for k, c in enumerate(('#7b5a6b', '#543f57', '#33293f')): d.polygon([(0, 720), *[(x, 470 + k * 75 + 55 * math.sin(x / (190 - k * 35) + k * 2) + 18 * math.sin(x / 47 + k)) for x in range(0, 1300, 12)], (1290, 720)], fill=c)
I.save(T + 'tela_fundo.jpg', quality=91)
# adesivo do ventilador, rótulo da garrafa, folhas, livros e tecido mescla
I, d = base(256, 256, '#17181a'); d.ellipse((24, 24, 232, 232), outline='#e8e8ea', width=7); d.ellipse((42, 42, 214, 214), outline='#b9bcc2', width=2); d.pieslice((60, 48, 196, 168), 180, 360, fill='#e8e8ea'); d.text((128, 150), 'TURBO', font=F('VTCMarsha-Bold', 46), fill='#ffffff', anchor='mm'); d.rectangle((76, 178, 180, 196), fill='#c2352b'); I.save(T + 'adesivo.jpg', quality=92)
I, d = base(1024, 256, '#1f57b8'); d.rectangle((0, 0, 1024, 26), fill='#e9f3ff'); d.rectangle((0, 230, 1024, 256), fill='#e9f3ff')
for k in range(2): x = 256 + k * 512; d.ellipse((x - 180, 52, x + 180, 204), fill='#ffffff'); d.text((x, 112), 'ÁGUA', font=F('VTCMarsha-Bold', 66), fill='#1f57b8', anchor='mm'); d.text((x, 166), 'mineral sem gás', font=F(M_, 28), fill='#1f57b8', anchor='mm')
I.save(T + 'rotulo.jpg', quality=91)
I, d = base(724, 1024, '#fbfaf7'); random.seed(9); d.text((70, 70), 'Pauta da reunião', font=F(B, 38), fill='#3a3a3e')
for k in range(22): d.rounded_rectangle((70, 150 + k * 36, 70 + random.randint(260, 580), 158 + k * 36), 3, fill='#b4b6bc' if k % 6 else '#c2352b')
I.save(T + 'folha.jpg', quality=90)
I = Image.new('RGB', (1024, 512), '#222'); d = ImageDraw.Draw(I); random.seed(6); x = 0  # lombadas, duas fileiras
for r in range(2):
    x = 0
    while x < 1024: w = random.randint(26, 58); h = random.randint(190, 246); c = random.choice(('#8a2f2b', '#22506b', '#e3d6bf', '#3b5f45', '#d98a3a', '#34343c', '#c9b48a', '#5d3b63')); d.rectangle((x, r * 256 + 256 - h, x + w - 2, r * 256 + 256), fill=c); d.rectangle((x + 4, r * 256 + 256 - h + 22, x + w - 6, r * 256 + 256 - h + 32), fill='#efe3c8'); d.rectangle((x + 4, r * 256 + 222, x + w - 6, r * 256 + 227), fill='#efe3c8'); x += w
I.save(T + 'livros.jpg', quality=91)
n = rs.normal(0, 1, (256, 256)); n = (n + np.roll(n, 1, 1) + np.roll(n, 2, 1)) / 1.7; y, x = np.mgrid[:256, :256]; v = 235 + n * 15 + ((x // 2 + y // 2) % 2) * 10; Image.fromarray(np.repeat(v.clip(0, 255)[..., None], 3, 2).astype('uint8')).save(T + 'mescla.jpg', quality=90)
n = np.zeros((256, 256, 3)) + cor('#efe7da'); n *= (1 + rs.normal(0, .07, (256, 256, 1))); r = (np.hypot(x - 128, y - 128)); n[(np.abs((x + y) % 64 - 32) < 3) | (np.abs((x - y) % 64 - 32) < 3)] = cor('#9a6a45'); Image.fromarray(n.clip(0, 255).astype('uint8')).save(T + 'tapete.jpg', quality=90)
fo = Image.new('RGB', (1800, 1400)); 
for k, a in enumerate(('pinho', 'nogueira', 'carvalho', 'pinho_topo', 'teclas', 'teclas_note', 'mousepad', 'tela_painel', 'tela_planilha', 'tela_fundo', 'rotulo', 'livros')): q = Image.open(T + a + '.jpg'); q.thumbnail((440, 440)); fo.paste(q, (k % 4 * 450, k // 4 * 460))
fo.save(S + '/sala2/texturas.jpg')
