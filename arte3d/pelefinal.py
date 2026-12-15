# Pele visível do corpo + cabeça nova + orelhas, barba e bigode, e a chave "boca". Executado dentro de pessoa.py.
vis_ = [i for i in visivel if np.mean([Q[v][2] for v in pele.data.polygons[i].vertices]) < 1.0360]
nova, uv_ = p.recorte('PeleVis', pele, vis_, mPele); p.pintar(nova, cor[uv_]); bpy.data.objects.remove(bpy.data.objects['Pele']); nova = p.subdiv(nova, 1); nova.data.uv_layers.new(name='UVMap') if not nova.data.uv_layers else None
barba = None; BALT = None
if C['barba'] == 'cheia':
    ax, y, z = np.abs(V0c[:, 0]), V0c[:, 1], V0c[:, 2]; px = lambda d: EZ - d * U
    # limite de cima: costeleta fina, bochecha, canto da boca; abertura em volta da boca e pontinha sob o lábio
    tf_ = np.interp(ax / U, [0, 8, 13.5, 16.2, 17.4, 20.6, 22.4, 25, 28.5, 31, 34], [px(36.2), px(36.2), px(34.8), px(31), px(21.5), px(21), px(27.5), px(27), px(23), px(17), px(12)]); tl_ = np.interp(y, [-.115, -.095, -.075, -.058, -.044, -.030, -.018], [px(25), px(22.5), px(18.5), px(12.5), px(5), px(-1.5), px(-5)]); teto = tf_ + (np.maximum(tf_ * 0 - 9, tl_) - tf_) * ss(y, -.118, -.100)
    m = 1 - ss(z, teto - .0030, teto + .0028); tras = np.interp(z, [1.09, 1.12, px(24), px(17), px(8), px(-6)], [-.045, -.018, .002, -.010, -.0165, -.0165]); m = m * (1 - ss(y, tras - .006, tras + .003)) * np.where(y > -.075, ss(z, 1.092, 1.102), 1)
    pont = np.exp(-((ax / .0125) ** 4 + ((z - px(33.2)) / .0135) ** 4)); m = np.maximum(m, pont * (y < -.1)); MB = m
    N_ = p.normais(cabObj); tom('#3a2317', .55 * MB); p.pintar(cabObj, np.clip(corC, 0, 1)); fb = [f.index for f in cabObj.data.polygons if max(MB[v] for v in f.vertices) > .06 and len(f.vertices) == 3]; barba, ub = p.recorte('Barba', cabObj, fb, mBarba); mm = MB[ub]
    pel = np.array([noise.noise(Vector((q_[0] * 420, q_[1] * 420, q_[2] * 120))) for q_ in V0c[ub]]); dd = (.0078 * np.clip(mm, 0, 1) ** .8 * (1 + .22 * pel) - .0012)[:, None]; p.mover(barba, V0c[ub] + N_[ub] * dd); tufos = [barba]; r2 = np.random.default_rng(4)
    for i in r2.choice(ub, 900): # fios curtos penteados para baixo
        if MB[i] < .18: continue
        o = V0c[i] + N_[i] * (.0040 * MB[i]); d = np.array([.30 * V0c[i, 0], -.25 * ss(np.array([z[i]]), 1.16, 1.10)[0], -1.0]) + r2.normal(0, .16, 3); d -= N_[i] * (d @ N_[i]); d = d / np.linalg.norm(d); L_ = r2.uniform(.010, .016) * (.55 + .45 * MB[i]); tt = np.linspace(0, 1, 4)[:, None]; tufos.append(p.tubo('Barba', o + d * L_ * (tt - .3) + N_[i] * .0042 * np.sin(tt * 2.2) * (.4 + .6 * MB[i]), [.0011, .0016, .0012, .0001], mBarba, 3))
    barba = p.juntar('Barba', tufos)
if C['barba']:
    cheia = C['barba'] == 'cheia'; XM = (19.8 if cheia else 17.2) * U; zb = CAB.linha(np.array([0.]))[0] + CAB.lu; tufos = [barba] if barba else []; r2 = np.random.default_rng(8)
    for s in (1, -1):
        t = np.linspace(0, 1, 26); xx = .0012 + XM * t; zz = CAB.linha(np.minimum(xx, CAB.bw)) + CAB.lu * np.clip(1 - (xx / CAB.lc) ** 2, 0, 1) + .0070 - .0022 * t + (.0016 * np.sin(t * np.pi) - .0150 * ss(t, .72, 1) if cheia else .0008 * np.sin(t * np.pi) + .0030 * ss(t, .75, 1)); w = (.0072 if cheia else .0064) * np.clip(np.minimum(.62 + t * 2.2, (1 - t) * (2.2 if cheia else 1.7) + (.62 if cheia else .04)), 0, 1); tufos.append(fita_('Barba', np.stack([xx * s, zz], 1), w, .0052 * np.clip(w / .006, .2, 1), mBarba, n=9))
        for k in range(150):
            a = r2.uniform(.0, .94); i = a * 25; x0 = np.interp(a, t, xx); z0 = np.interp(a, t, zz) + r2.uniform(-.75, .9) * np.interp(a, t, w); o = frentep(x0 * s, z0) + [0, -.0040 * np.clip(np.interp(a, t, w) / .006, .2, 1), 0]; d = np.array([s * (.75 + .5 * a), -.05, -.42 + .42 * a]) + r2.normal(0, .08, 3); d /= np.linalg.norm(d); L_ = r2.uniform(.008, .013); tt = np.linspace(0, 1, 4)[:, None]; tufos.append(p.tubo('Barba', o + d * L_ * (tt - .3) + np.array([0, -.0022, 0]) * np.sin(tt * 2.6), [.0008, .0013, .0010, .0001], mBarba, 3))
    barba = p.juntar('Barba', tufos); VB = p.coords(barba); BALT = CAB.abrir(VB)
nC = len(VC); nova = p.juntar('Pele', [nova, cabObj] + orelhasO); V_ = p.coords(nova); V_ALT = np.where((V_[:, 2] > 1.07)[:, None], CAB.abrir(V_), V_)
