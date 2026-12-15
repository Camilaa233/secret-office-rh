# Pele visível, com a boca pintada no rosto original e a chave "boca" (abre/fecha). Executado dentro de pessoa.py.
def colar_orig(o, ix): a = o.data.attributes.new('orig', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', P0[ix].astype(np.float32).ravel())
MIOLO = tem(47, 48, 49) & ~tem(44, 45, 46); cor[MIOLO] = lin('#4a1512')  # só a parte de dentro da boca escurece
nova, uv_ = p.recorte('PeleVis', pele, visivel, mPele); p.pintar(nova, cor[uv_]); colar_orig(nova, uv_); alt_, _ = p.recorte('alt', pele, visivel, mPele); p.mover(alt_, QB[uv_])
for o in (bpy.data.objects.get('Pele'),): bpy.data.objects.remove(o)
nova.name = 'Pele'; nova = p.subdiv(nova, 1); alt_ = p.subdiv(alt_, 1); V_ALT = p.coords(alt_); bpy.data.objects.remove(alt_)
O_ = np.empty(len(nova.data.vertices) * 3, np.float32); nova.data.attributes['orig'].data.foreach_get('vector', O_); O_ = O_.reshape(-1, 3).astype(float); nova.data.attributes.remove(nova.data.attributes['orig'])
ax_, y_, z_ = np.abs(O_[:, 0]), O_[:, 1], O_[:, 2]; ss = corpo.ss; pf = np.sqrt(np.clip(1 - (ax_ / .0455) ** 2, 0, 1)); cup = 1 - .18 * np.exp(-(ax_ / .006) ** 2); SE = 1.3785
lab = (1 - ss(ax_, .0335, .0405)) * (y_ < -.10) * (1 - ss(y_, -.132 + .03 * (1 - pf), -.128 + .03 * (1 - pf))) * ss(z_, SE - .0128 * pf - .0008, SE - .0128 * pf + .0010) * (1 - ss(z_, SE + .0068 * pf * cup - .0006, SE + .0068 * pf * cup + .0010))
c_ = np.empty(len(O_) * 4, np.float32); nova.data.color_attributes['Cor'].data.foreach_get('color', c_); c_ = c_.reshape(-1, 4)[:, :3].astype(float)
c_ += (np.array(lin(C['labio'])) - c_) * ((.78 if C['cilios'] else .5) * lab)[:, None]
barba = None
if C['barba']:
    m_ = mascara_barba(O_); bar = np.array(lin('#2c1b14'))
    if C['barba'] == 'cheia':
        c_ += (bar - c_) * (m_ * .85)[:, None]; N_ = p.normais(nova); fb = [f.index for f in nova.data.polygons if max(m_[v] for v in f.vertices) > .03]; barba, ub = p.recorte('Barba', nova, fb, mBarba); mm = m_[ub]; dd = (.0105 * np.clip(mm, 0, 1) ** .6 * (1 + .25 * np.array([noise.noise(Vector(q_ * 260)) for q_ in O_[ub]])) - .0016)[:, None]
        B0 = p.coords(nova)[ub] + N_[ub] * dd; BALT = V_ALT[ub] + N_[ub] * dd; p.mover(barba, B0)
p.pintar(nova, np.clip(c_, 0, 1))
if C['barba'] == 'bigode':  # bigode em fios grossos sobre o lábio
    tf = []; alt_b = []
    def sobre(V, x, dz):  # ponto logo acima do lábio de cima
        i = np.argmin((O_[:, 0] - x) ** 2 * 3 + (O_[:, 2] - (1.3925 + dz)) ** 2 + 9 * (O_[:, 1] > -.10)); return V[i]
    V0 = p.coords(nova)
    for s in (1, -1):
        for dz, r in ((.0008, .0062),):
            for V, l in ((V0, tf), (V_ALT, alt_b)): P = p.curva([sobre(V, s * x, dz - 90 * max(0, x - .026) ** 2 * .22) + np.array([0, -.0035, 0]) for x in (.002, .013, .025, .036, .047)], 18); t = np.linspace(0, 1, 18); l.append(p.tubo('Barba', P, r * np.clip(np.minimum(.6 + t * 3, (1 - t) * 2 + .08), 0, 1), mBarba, 8, achat=.8, cima=np.tile([0, -1, .2], (18, 1))))
    barba = p.juntar('Barba', tf); a_ = p.juntar('altb', alt_b); BALT = p.coords(a_); bpy.data.objects.remove(a_)
