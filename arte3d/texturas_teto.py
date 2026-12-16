# Superfícies do teto em tons de cinza (a cor entra no site): tábuas de madeira, concreto aparente e placa mineral.
# Uso: python arte3d/texturas_teto.py   →   public/assets/v7/forro-*.jpg
import numpy as np
from PIL import Image

W, D, N = 2.6, 2.7, 2048  # a sala em metros; a textura cobre o teto inteiro
R = np.random.default_rng(7)


def borrar(a, sx, sy):  # gaussiana que dá a volta, feita em frequência
    fy, fx = np.fft.fftfreq(a.shape[0])[:, None], np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a) * np.exp(-2 * (np.pi ** 2) * ((fx * sx) ** 2 + (fy * sy) ** 2)), s=a.shape)


def ruido(h, w, sx, sy):
    a = borrar(R.standard_normal((h, w)), sx, sy); return a / a.std()


def degrau(v, a, b):
    t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def salvar(a, nome, n=None, q=88):
    im = Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8)); im = im.resize((n, n), Image.LANCZOS) if n else im
    im.save(f'public/assets/v7/forro-{nome}.jpg', quality=q); print(nome, im.size, round(float(a.mean()), 3))


x, y = (np.arange(N) + .5) / N * W, (np.arange(N) + .5) / N * D; X, Y = np.meshgrid(x, y)


def madeira():  # tábuas de 10 cm no sentido do comprimento, com sulco entre elas e emendas desencontradas
    larg, sai = .10, np.zeros((N, N)); veio = .55 * ruido(N, N, 1.1, 90) + .45 * ruido(N, N, 3.2, 160) + .5 * ruido(N, N, 14, 260); poro = np.clip(ruido(N, N, .7, 16) - 1.5, 0, 2)
    for k in range(26):
        a, b = int(k * larg / W * N), int((k + 1) * larg / W * N); corte = R.uniform(.5, D - .5); pula = int(R.integers(N))
        for parte, (c, d) in enumerate(((0, int(corte / D * N)), (int(corte / D * N), N))):
            v, p = (np.roll(q, (pula + parte * 700, parte * 333), (0, 1))[c:d, a:b] for q in (veio, poro)); u = (np.arange(b - a) + .5) / (b - a); t = (np.arange(c, d) + .5) / N * D
            arco = np.sin(26 * np.sqrt((u[None] - R.uniform(.25, .75)) ** 2 * 5 + (t[:, None] - R.uniform(0, D)) ** 2 * .09) + .5 * v); tom = R.normal(0, .035)
            f = .80 + tom + .030 * v + .022 * arco - .05 * p; borda = np.minimum(u, 1 - u) * larg; f = f * (.52 + .48 * degrau(borda, .0012, .0052)) * (.35 + .65 * degrau(borda, .0004, .0018))
            ponta = np.minimum(t - t[0], t[-1] - t); f = f * (.55 + .45 * degrau(ponta, .0002, .0022))[:, None] if D > t[-1] - t[0] else f; sai[c:d, a:b] = f
    salvar(sai, 'madeira')


def concreto():  # painéis de forma, com juntas finas, furos de amarração e manchas
    f = .78 + .030 * ruido(N, N, 150, 130) + .022 * ruido(N, N, 46, 40) + .012 * ruido(N, N, 10, 9) + .010 * ruido(N, N, 1.3, 1.3); jx, jy = (0, W / 2, W), (0, D / 3, D * 2 / 3, D)
    for i in range(2):
        for j in range(3): f[int(jy[j] / D * N):int(jy[j + 1] / D * N), int(jx[i] / W * N):int(jx[i + 1] / W * N)] += R.normal(0, .016)
    def furo(cx, cy, r, forca, macio): return forca * (1 - degrau(np.hypot(X - cx, Y - cy), r - macio, r + macio))
    for v, js in ((X, jx[1:2]), (Y, jy[1:3])):
        for j in js: d = np.abs(v - j + .0006 * ruido(N, N, 30, 30)); f *= 1 - .42 * (1 - degrau(d, .0008, .0030)); f *= 1 - .07 * (1 - degrau(d, .002, .022))
    for i in range(2):
        for j in range(3):
            for sx in (.16, W / 2 - .16):
                for sy in (.16, D / 3 - .16): f *= 1 - furo(jx[i] + sx, jy[j] + sy, .0125, .62, .0015); f *= 1 - furo(jx[i] + sx, jy[j] + sy, .024, .07, .008)
    bolha = np.ones((N, N))  # bolhinhas de ar
    for _ in range(420):
        cx, cy, r = R.uniform(0, N), R.uniform(0, N), R.uniform(.9, 3.4) ** 1.0; a, b, c, d = int(max(cy - 6, 0)), int(min(cy + 7, N)), int(max(cx - 6, 0)), int(min(cx + 7, N)); yy, xx = np.mgrid[a:b, c:d]; bolha[a:b, c:d] *= 1 - R.uniform(.15, .42) * (1 - degrau(np.hypot(xx - cx, yy - cy), r - .8, r + .8))
    salvar(f * bolha, 'concreto')


def placa():  # uma placa mineral de 62,5 cm: pontinhos e fissuras miúdas, borda rebaixada junto do perfil
    n = 1024; a = ruido(n, n, 1.6, 1.6); fis = ruido(n, n, 3.4, 1.5); f = .955 - .10 * degrau(a, 1.9, 2.5) - .13 * degrau(fis, 2.0, 2.6) + .006 * ruido(n, n, .8, .8)
    u = (np.arange(n) + .5) / n * .625; e = np.minimum(u, .625 - u); d = np.minimum(e[None], e[:, None]); salvar(f * (.80 + .20 * degrau(d, .011, .030)), 'placa', 1024)


madeira(); concreto(); placa()
