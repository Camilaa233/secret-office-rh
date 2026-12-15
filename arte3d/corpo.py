# Etapa 1 — esculpe o corpo e o rosto de cada pessoa sobre a malha-base estilizada do Blender Studio (CC0).
import bpy, math, numpy as np
from mathutils import Vector
BASE = None
def ss(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def g(P, c, r):  # influência suave em volta de um ponto
    d = (P - np.array(c)) / np.array(r if hasattr(r, '__len__') else [r] * 3); return np.exp(-(d * d).sum(1))
BRACO = {260, 262, 263, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283, 284, 285, 359, 286}
OLHO = np.array([0.0475, -0.078, 1.463]); OLHO2 = np.array([0.0510, -0.0715, 1.468]); ESC_OLHO = 1.24

def rbf(C, D, P, suave=2e-4):  # deformação suave definida por pontos de controle (núcleo biharmônico)
    C, i = np.unique(np.round(C, 6), axis=0, return_index=True); D = D[i]; n = len(C)
    K = np.linalg.norm(C[:, None] - C[None], axis=2) - suave * np.eye(n); L = np.hstack([np.ones((n, 1)), C])
    M = np.block([[K, L], [L.T, np.zeros((4, 4))]]); W = np.linalg.solve(M, np.vstack([D, np.zeros((4, 3))]))
    out = np.zeros_like(P)
    for k in range(0, len(P), 2000): q = P[k:k + 2000]; out[k:k + 2000] = np.linalg.norm(q[:, None] - C[None], axis=2) @ W[:n] + np.hstack([np.ones((len(q), 1)), q]) @ W[n:]
    return out

def esculpir_rosto(P, viz, arestas, K_, aberta):
    """Cada grupo de vértices diz para onde deve ir; o RBF espalha o movimento sem criar calombos."""
    n = len(P); tem = lambda *k: np.array([bool(viz[i] & set(k)) for i in range(n)]); x, y, z = P.T; ax = np.abs(x); lado = np.where(x < 0, -1., 1.)
    T = np.full((n, 3), np.nan); R = np.random.default_rng(3)
    def por(m, alvo, maximo=400):
        i = np.where(m)[0]; 
        if len(i) > maximo: i = R.choice(i, maximo, replace=False)
        T[i] = alvo[i]
    cranio = (z > 1.335) & ~tem(29, 45, 46, 47, 48, 49, 27, 28, 37); A = P.copy()
    # crânio e contorno do rosto: oval, bochecha cheia, mandíbula suave
    larg = 1.05 + .07 * np.exp(-((z - 1.415) / .03) ** 2) - .07 * ss(z, 1.395, 1.35) - .10 * ss(z, 1.50, 1.60) + .03 * np.exp(-((z - 1.46) / .03) ** 2); A[:, 0] = x * larg; por(cranio & ((ax > .084) | (z > 1.525) | (y > -.01)), A, 420)
    m = cranio & (z < 1.372) & (y < -.03); A = P.copy(); A[:, 0] = x * (.97 - .10 * ss(z, 1.37, 1.34)); A[:, 2] = z + .004; por(m & (ax > .02), A, 70)
    m = cranio & (ax < .02) & (z < 1.353) & (y < -.10); A = P.copy(); A[:, 2] = z + .005; A[:, 1] = y - .002; por(m, A, 30)
    A = P.copy(); A[:, 1] = y - .001; por(cranio & (ax < .035) & (z > 1.495) & (y < -.1), A, 50)
    # pálpebras: olho maior, mais alto que largo, canto externo levemente erguido
    c = np.stack([lado * OLHO[0], np.full(n, OLHO[1]), np.full(n, OLHO[2])], 1); c2 = np.stack([lado * OLHO2[0], np.full(n, OLHO2[1]), np.full(n, OLHO2[2])], 1)
    d = P - c; A = c2 + d * np.array([1.14, 1.22, K_['olho']]); A[:, 2] += K_['canto'] * d[:, 0] * lado; por(tem(28), A, 260)
    # nariz pequeno, arredondado
    cn = np.array([0, -.139, 1.425]); A = cn + (P - cn) * np.array([.74, .80, .78]) * np.array(K_['nariz']); A[:, 2] += .002; por((tem(45) | ((ax < .02) & (z > 1.408) & (z < 1.432) & (y < -.138))), A, 90)
    A = P.copy(); A[:, 0] = x * .8; A[:, 1] = y + .001; por(cranio & (ax < .012) & (z > 1.445) & (z < 1.48) & (y < -.12), A, 25)
    # boca: sorriso fechado ou aberto (lábio de baixo desce em U e leva o queixo junto)
    frente = (ax < .047) & (y < -.11); fora_b = tem(46) & ~tem(44, 47) & (z > 1.361) & (z < 1.3795) & frente; fora_c = tem(44) & ~tem(46, 45) & (z < 1.3945) & (z > 1.376) & frente
    lab = (tem(47, 48) & (y < -.105)) | fora_b | fora_c; baixo = (~tem(47) & tem(48)) | fora_b; u = np.clip(ax / .0443, 0, 1); lg = K_['boca'] * (1.12 if aberta else 1.0); ab = K_['abre'] * aberta
    A = P.copy(); A[:, 0] = x * lg; A[:, 2] = 1.3835 + (z - 1.3835) * .74 - .003 + (.0175 + .004 * aberta) * (ax / .040) ** 2; A[:, 1] = y + .005 - .001 * (ax / .04) ** 2
    A[:, 2] += np.where(baixo, -ab * np.clip(1 - u ** 2.2, 0, 1) + np.where(fora_b, .35 * aberta * (1.3765 - z), 0), .003 * aberta); A[:, 1] += np.where(baixo, .013 * aberta * (1 - u ** 2), 0); por(lab, A, 700)
    if aberta: m = cranio & (z < 1.352) & (z > 1.325) & (ax < .035) & (y < -.10); A = P.copy(); A[:, 2] = z - ab * .55; A[:, 1] = y + .004; por(m, A, 60)
    m = cranio & (ax > .052) & (ax < .078) & (z > 1.385) & (z < 1.425) & (y < -.08); A = P.copy(); A[:, 0] = x * 1.06; A[:, 1] = y - .006; A[:, 2] = z + .004; por(m, A, 40)
    por((z < 1.318) & (z > 1.25), P.copy(), 60)
    i = np.where(~np.isnan(T[:, 0]))[0]; C = P[i]; D = T[i] - C; E = np.array([-1., 1, 1]); C = np.vstack([C, C * E]); D = np.vstack([D, D * E])
    d = rbf(C, D, P); d[ax < 1e-5, 0] = 0
    Q = P + d * ss(z, 1.30, 1.335)[:, None]
    # alisa bochechas, olheiras e sobrancelhas (pálpebras, nariz e lábios ficam nítidos)
    viz2 = [set() for _ in range(n)]
    for a, b in arestas: viz2[a].add(b); viz2[b].add(a)
    olho_ = tem(28, 37); livre = (z > 1.335) & ~tem(29, 46, 47, 48, 49) & ~olho_ & ~(tem(45) & (y < -.14)) & (y < -.03) & (z < 1.53); dist = np.full(n, 9.); sem = np.where(tem(28, 37, 47, 48) | (tem(45) & (y < -.14)))[0]
    frente = set(sem.tolist()); dist[sem] = 0; k = 0
    while frente and k < 6:
        k += 1; prox = {j for i in frente for j in viz2[i] if dist[j] > k}
        for j in prox: dist[j] = k
        frente = prox
    # superfície mínima de curvatura (bi-Laplaciano): bochecha e testa saem lisas entre olhos, nariz e boca
    L = np.zeros((n, n), np.float32)
    for i in np.where(cranio | tem(45, 46, 47, 48, 28, 27, 37))[0]:
        v = list(viz2[i]); pe = 1 / np.maximum(np.linalg.norm(P[v] - P[i], axis=1), 1e-4); L[i, v] = pe / pe.sum(); L[i, i] = -1
    f = np.where(livre & (dist >= 1) & (ax < .098))[0]; sol_ = np.isin(np.arange(n), sem); usa = np.where((np.abs(L[:, f]).sum(1) > 0) & ~sol_)[0]; Lf = L[np.ix_(usa, f)].astype(np.float64); Lc = L[usa].copy().astype(np.float64); Lc[:, f] = 0
    sol = np.linalg.solve(Lf.T @ Lf + 1e-7 * np.eye(len(f)), -Lf.T @ (Lc @ Q)); Q[f] += (sol - Q[f]) * .96
    ax2 = np.abs(Q[:, 0]); B = np.stack([ax2, Q[:, 1], Q[:, 2]], 1); face = livre & (dist >= 1)
    w = g(B, (0.064, -0.112, 1.404), (0.034, 0.05, 0.028)) * np.where(face, np.clip(dist / 4, 0, 1), 0); Q[:, 1] -= .0045 * w; Q[:, 0] += lado * .003 * w
    # formato do rosto: largura, mandíbula e queixo de cada pessoa
    return formato(Q, K_)
def formato(Q, C):
    Q = Q.copy(); z = Q[:, 2]; y = Q[:, 1]; w = ss(z, 1.31, 1.35); f = C['larg'] * (1 + (C['mand'] - 1) * ss(z, 1.425, 1.375)); Q[:, 0] *= 1 + (f - 1) * w
    q = np.exp(-(((z - 1.345) / .022) ** 2)) * ss(-y, .06, .11) * np.exp(-(Q[:, 0] / .05) ** 2); Q[:, 2] -= C['queixo'] * q; Q[:, 1] -= C['queixo'] * .5 * q
    return Q

def orelhas(P, fs, C):
    s = np.sign(P[:, 0]); m = fs == 29; A = P.copy()
    c = np.stack([s * 0.100 * C['larg'], np.full(len(P), 0.0), np.full(len(P), 1.447)], 1)
    w = np.where(m, ss(np.abs(P[:, 0]) / C['larg'], 0.094, 0.104), 0); A += ((c + (P - c) * np.array(C['orelha'])) - A) * w[:, None]; return A

def proporcao(P, braco, C):
    A = P.copy(); x, y, z = P[:, 0], P[:, 1], P[:, 2]; s = np.sign(x)
    # pernas mais curtas e cheias, quadril largo, cintura marcada
    perna = 1 - ss(z, 0.45, 0.86); cx = s * (0.085 - 0.010 * ss(z, .6, .1)); eng = 1.14 * C['perna']
    A[:, 0] = np.where(braco, A[:, 0], A[:, 0] + (cx + (x - cx) * eng - x) * perna); A[:, 1] = np.where(braco, y, y * (1 + .12 * perna))
    q = np.exp(-((z - 0.80) / 0.13) ** 2); q = np.where(braco, 0, q); A[:, 0] *= 1 + (C['quadril'] - .96) * q; A[:, 1] *= 1 + (C['quadril'] - .94) * q
    q = np.where(braco, 0, np.exp(-((z - 1.0) / .075) ** 2)); A[:, 0] *= 1 + (C['cintura'] - 1) * q; A[:, 1] *= 1 + (C['cintura'] - 1) * q
    bu = np.where(braco, 0, np.exp(-((z - 1.12) / .06) ** 2) * ss(-y, .03, .08)); A[:, 1] -= .05 * (C['busto'] - 1) * bu
    zz = np.where(z < .80, z * .74, .592 + (z - .80) * .95); corpo = A.copy(); corpo[:, 2] = zz
    # braços em escala uniforme a partir do ombro (mãos não deformam)
    o = np.stack([s * C['ombro'], np.full(len(P), .01), np.full(len(P), 1.235)], 1); o2 = o.copy(); o2[:, 2] = .592 + (1.235 - .8) * .95; o2[:, 0] *= 1.0
    w = np.where(braco, ss(np.abs(x), C['ombro'], C['ombro'] + .075), 0)
    mao = np.stack([s * np.abs(P[MAO, 0]).mean(), np.full(len(P), P[MAO, 1].mean()), np.full(len(P), P[MAO, 2].mean())], 1); wm = np.where(braco, ss(z, P[MAO, 2].mean() + .015, P[MAO, 2].mean() - .025), 0); P_ = P + (P - mao) * .26 * wm[:, None]; br = o2 + (P_ - o) * .86
    corpo += (br - corpo) * w[:, None]
    # cabeça grande apoiada no pescoço
    piv = np.array([0, -.015, 1.335]); piv2 = np.array([0, -.012, .592 + (1.335 - .80) * .95 - .012]); cab = piv2 + (P - piv) * np.array([1.45, 1.40, 1.45])
    w = ss(z, 1.285, 1.345) * np.where(braco, 0, 1); corpo += (cab - corpo) * w[:, None]
    return corpo

MAO = []; ANEIS = {}
def masculino(F, M, braco, t):
    """Leva o corpo masculino do mesmo pacote para a altura do feminino, sem achatar braços e mãos."""
    z = np.interp(M[:, 2], [0, .475, .847, 1.054, 1.434, 1.545, 1.80], [0, .473, .848, 1.025, 1.275, 1.335, 1.61]); A = M.copy(); A[:, 2] = z; A[:, 0] *= 1.02; A[:, 1] *= 1.0
    s = np.sign(M[:, 0]); o = np.stack([s * .20, np.full(len(M), .03), np.full(len(M), 1.36)], 1); o2 = np.stack([s * .186, np.full(len(M), .015), np.full(len(M), 1.225)], 1)
    br = o2 + (M - o) * .96; w = np.where(braco, ss(np.abs(M[:, 0]), .17, .24), 0); A += (br - A) * w[:, None]
    k = t * (1 - ss(F[:, 2], 1.29, 1.335) * ~braco); return F + (A - F) * k[:, None]
def carregar(base, C):
    nomes = ['GEO-body_female_stylized', 'GEO-body_male_stylized']
    with bpy.data.libraries.load(base) as (a, b): b.objects = nomes
    body, macho = b.objects; body.animation_data_clear(); body.modifiers.clear(); bpy.context.scene.collection.objects.link(body); body.location = (0, 0, 0); body.name = 'Pele'
    le = lambda o: (lambda P: (o.data.vertices.foreach_get('co', P), P.reshape(-1, 3).astype(np.float64))[1])(np.empty(len(o.data.vertices) * 3, np.float32))
    me = body.data; P = le(body); M = le(macho); bpy.data.objects.remove(macho); n = len(P)
    fs = np.empty(len(me.polygons), np.int32); me.attributes['.sculpt_face_set'].data.foreach_get('value', fs)
    viz = {}
    for p in me.polygons:
        for v in p.vertices: viz.setdefault(v, set()).add(int(fs[p.index]))
    braco = np.array([bool(viz[i] & BRACO) for i in range(n)]); orel = np.array([29 if 29 in viz[i] else 0 for i in range(n)]); ar = [tuple(e.vertices) for e in me.edges]
    lado = P[:, 0] > 0; MAO[:] = np.where([262 in viz[i] and bool(viz[i] & {272, 273, 274, 275, 276, 277, 278}) for i in range(n)])[0].tolist() or np.where(braco & (np.abs(P[:, 2] - .893) < .012))[0].tolist()
    res = []
    for aberta in (0, 1):
        F = orelhas(esculpir_rosto(P, viz, ar, C, aberta), orel, C); F = masculino(F, M, braco, C['masc']) if C['masc'] else F; res.append(proporcao(F, braco, C))
    Q = res[C['aberta']]; me.vertices.foreach_set('co', Q.astype(np.float32).ravel()); me.update()
    for k, (a_, b_) in {'ombro': (260, 263), 'cotovelo': (263, 262)}.items(): ANEIS[k] = Q[[i for i in range(n) if a_ in viz[i] and b_ in viz[i] and lado[i]]].mean(0)
    ANEIS['punho'] = Q[[i for i in MAO if lado[i]]].mean(0); print('ANEIS', {k: v.round(4).tolist() for k, v in ANEIS.items()})
    return body, P, Q, res[1 - C['aberta']], fs, braco
def ponto(p):  # leva um ponto do espaço original da cabeça para o final
    piv = np.array([0, -.015, 1.335]); piv2 = np.array([0, -.012, .592 + (1.335 - .80) * .95 - .012]); p = np.array(p, float).copy(); 
    return Vector(piv2 + (p - piv) * np.array([1.45, 1.40, 1.45]))
