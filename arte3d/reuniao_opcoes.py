# Opções para personalizar a sala: mesas, cadeiras, telas, clima, armários e enfeites. Executado dentro de reuniao.py.
def deitado(w, d, h, z, m, r, esc): bloco(lambda: tampo(d, w, h, z, m, None, r, esc), (0, 0, 0), (0, 0, 90))  # fibras no sentido do comprimento
def mesa_executiva():  # nogueira com saia e pés em painel
    deitado(1.50, .75, .036, .724, 'nogueira', .006, 1.2); [cx(s * .66, 0, .02, .036, .64, .704, 'nogueira', .004) for s in (-1, 1)]; [cx(s * .66, 0, 0, .05, .66, .02, 'aco', .003) for s in (-1, 1)]; cx(0, .22, .34, 1.28, .018, .384, 'nogueira', .003); cx(0, -.02, .70, 1.28, .04, .024, 'aco', .002); disco(.55, .28, .7595, .032, .003, 'aco')
def mesa_branca():
    cx(0, 0, .732, 1.20, .65, .028, 'brancoF', .004, 0, 3); q = .53
    for s in (-1, 1): barra((s * q, -.28, .012), (s * q, .28, .012), .05, .025, 'aco'); barra((s * q, -.28, .01), (s * q, -.24, .725), .045, .025, 'aco'); barra((s * q, .28, .01), (s * q, .24, .725), .045, .025, 'aco'); barra((s * q, -.26, .718), (s * q, .26, .718), .045, .025, 'aco')
    cx(0, .20, .692, 1.06, .03, .035, 'aco', .003); disco(0, .27, .7595, .030, .003, 'plast')
def mesa_regulavel():  # elétrica; está na altura de sentar
    deitado(1.30, .68, .028, .732, 'carvalho', .008, 1.1)
    for s in (-1, 1): cx(s * .46, 0, 0, .075, .62, .022, 'brancoP', .006); cx(s * .46, .02, .02, .075, .05, .36, 'brancoP', .004); cx(s * .46, .02, .36, .062, .038, .345, 'brancoP', .004); cx(s * .46, 0, .702, .06, .54, .030, 'brancoP', .004)
    cx(0, .02, .665, .92, .05, .045, 'brancoP', .004); cx(.46, -.315, .707, .12, .045, .024, 'plast', .005); cx(.485, -.338, .712, .035, .0015, .012, 'led', 0); fio([(0, .06, .66), (.1, .09, .35), (.25, .10, .05), (.40, .12, .006)], 'plast', .004)
def mesa_redonda(): torno(0, 0, .730, ((.0001, 0), (.535, 0), (.550, .008), (.550, .022), (.542, .030), (.0001, .030)), 'brancoF', 72); torno(0, 0, 0, ((.0001, 0), (.30, 0), (.305, .006), (.22, .022), (.07, .040), (.045, .09), (.040, .40), (.045, .66), (.14, .728), (.0001, .730)), 'aco', 56)
def mesa_L():  # estação em L
    deitado(1.50, .60, .030, .730, 'carvalho', .005, 1.1); bloco(lambda: tampo(.55, .80, .030, .730, 'carvalho', None, .005, 1.1), (.475, -.70, 0))
    for x, y in ((-.70, .25), (-.70, -.25), (.70, .25), (.70, -1.05), (.25, -1.05)): cx(x, y, 0, .045, .045, .730, 'aco', .003)
    cx(0, .25, .685, 1.36, .03, .045, 'aco', .003); cx(.70, -.40, .685, .03, 1.26, .045, 'aco', .003); cx(-.70, 0, .685, .03, .46, .045, 'aco', .003); cx(.475, -1.05, .685, .42, .03, .045, 'aco', .003)
def cad_ergo():  # tela, apoio de cabeça e lombar
    rodas(.32); coluna(.40); cx(0, .02, .392, .22, .30, .04, 'plast', .012); assento('malha', .50, .48, .075, n=3.0); [braco_T(s) for s in (-1, 1)]
    nv, nu = 22, 17; V = []
    for v in L(0, 1, nv): w = .225 + .025 * math.sin(v * 3.0) - .03 * v; V.append([(u * w, .275 - .035 * math.sin((v - .12) * 4.2) + .085 * v - .055 * abs(u) ** 2, .55 + v * .56) for u in L(-1, 1, nu)])
    add(p.espessura(p.grade('tela', V, M['malhaT'], False, 12), .004)); B = V[0] + [l[-1] for l in V[1:-1]] + V[-1][::-1] + [l[0] for l in V[1:-1]][::-1]; add(p.tubo('arm', p.curva(B + B[:1], 130), .0115, M['plast'], 10))
    tb([(0, .12, .41), (0, .27, .42), (0, .355, .52), (0, .372, .80), (0, .400, 1.05)], .022, 'plast', 12, 30); [tb([(0, .365, z), (s * .12, .345, z + .03), (s * .205, .255 + (z - .6) * .22, z + .05)], .012, 'plast', 8, 12) for z in (.62, .92) for s in (-1, 1)]; alm(.27, .075, .035, 'plast', (0, .300, .70), (90, 0, 0), 2.6, .02, 18)
    tb([(0, .400, 1.05), (0, .405, 1.12), (0, .385, 1.175)], .013, 'plast', 8, 10); alm(.27, .13, .045, 'malha', (0, .357, 1.190), (82, 0, 0), 2.8, .03, 20)
def cad_presidente():  # couro com gomos
    rodas(.33, 'cromo'); coluna(.40); cx(0, 0, .392, .24, .30, .035, 'plast', .012); assento('couro', .53, .51, .12, .475, 3.4)
    for k in range(6): alm(.50 - .012 * abs(k - 2), .125, .085, 'couro', (0, .262 + .012 * k - .010 * math.sin(k * .9), .60 + k * .112), (82, 0, 0), 3.4, .030, 18)
    alm(.48, .66, .05, 'couro', (0, .315, .88), (83, 0, 0), 4.0, .03, 22)
    for s in (-1, 1): tb([(s * .20, -.10, .42), (s * .30, -.13, .46), (s * .315, -.15, .60), (s * .31, -.10, .675), (s * .305, .12, .69), (s * .27, .27, .70)], .013, 'cromo', 10, 34); alm(.062, .27, .040, 'couro', (s * .308, .0, .695), n=2.8, res=16)
def cad_gamer():  # encosto alto com abas, concha inteira
    rodas(.33); coluna(.39); cx(0, 0, .385, .24, .30, .03, 'plast', .01); alm(.50, .52, .10, 'vinil', (0, 0, .46), n=4.2, res=24); alm(.49, .51, .05, 'plast', (0, 0, .425), n=4.2, res=16); [alm(.085, .47, .075, 'gamer', (s * .215, -.005, .492), (0, -s * 24, 0), 4.0, 0, 20) for s in (-1, 1)]; [braco_T(s) for s in (-1, 1)]
    def e():
        nv, nu = 40, 25; V = []; lar = lambda v: np.interp(v, [0, .12, .45, .62, .80, .93, 1], [.20, .225, .255, .225, .235, .175, .10])
        for v in L(0, 1, nv): w = lar(v); V.append([(u * w, .035 - .060 * abs(u) ** 2.6 * (1 - .4 * v), v * .84) for u in L(-1, 1, nu)])
        o = p.grade('enc', V, M['vinil'], False, 4); o.data.materials.append(M['gamer']); P = p.coords(o)
        for f in o.data.polygons: c = P[list(f.vertices)].mean(0); f.material_index = 1 if .60 < abs(c[0]) / lar(c[2] / .84) < .93 and .05 < c[2] / .84 < .90 else 0
        p.espessura(o, .070, 0); b_ = o.modifiers.new('b', 'BEVEL'); b_.width = .024; b_.segments = 4; b_.limit_method = 'ANGLE'; b_.angle_limit = rad(50); p.aplicar(o); add(o)
        alm(.25, .105, .07, 'gamer', (0, -.030, .715), (90, 0, 0), 3.0, 0, 18); alm(.30, .15, .065, 'gamer', (0, -.030, .17), (90, 0, 0), 3.0, 0, 18); [tb([(s * .10, -.040, .715), (s * .17, -.015, .80), (s * .12, .05, .845)], .006, 'plast', 6, 10) for s in (-1, 1)]
    bloco(e, (0, .245, .49), (-11, 0, 0))
def cad_concha(): a = M['eames']; M['eames'] = M['concha']; eames(0, 0, 0); M['eames'] = a
def base_tela(h, m='plast', w=.25, d=.19): cx(0, .02, 0, w, d, .010, m, .006, 0, 3); bloco(lambda: cx(0, 0, 0, .055, .016, h, m, .006), (0, .065, .008), (4, 0, 0))
def painel_(w, h, t, loc, giro=0, inc=0, b=.007): bloco(lambda: (cx(0, .010, -h / 2, w, .020, h, 'plast', .004, 0, 3), cx(0, .028, -h * .25, w * .45, .03, h * .5, 'plast', .012, 0, 3), plano([(-w / 2 + b, -.0012, -h / 2 + b * 1.8), (w / 2 - b, -.0012, -h / 2 + b * 1.8), (w / 2 - b, -.0012, h / 2 - b), (-w / 2 + b, -.0012, h / 2 - b)], t)), loc, (inc, 0, giro))
def monitor24(): base_tela(.34); painel_(.54, .325, 'telaPainel2', (0, 0, .335), 0, -3)
def monitor_ultra():  # 34 polegadas, curvo
    w, h, R, n, z0 = .82, .345, 1.5, 28, .16; a0 = w / R / 2; base_tela(.30, 'aco', .34, .22); P = lambda a, dy: (math.sin(a) * (R + dy), math.cos(a) * (R + dy) - R)  # as pontas vêm para a frente (-y)
    A = L(-a0, a0, n); add(p.obj('tela', [(*P(a * .985, -.0012), z) for z in (z0 + .010, z0 + h - .006) for a in A], [(k, k + 1, k + n + 1, k + n) for k in range(n - 1)], M['telaFundo'], [(k / (n - 1), v) for v in (0, 1) for k in range(n)]))
    add(p.grade('corpo', [[(*P(a, dy), z) for a in A] for dy, z in ((0, z0), (.022, z0), (.030, z0 + h * .3), (.030, z0 + h * .7), (.022, z0 + h), (0, z0 + h), (0, z0))], M['plast'], False, 1)); [cx(s * math.sin(a0) * R, (math.cos(a0) - 1) * R + .011, z0, .004, .024, h, 'plast', .001) for s in (-1, 1)]; cx(0, .045, z0 + .11, .12, .06, .12, 'plast', .012)
def monitor_duplo():  # dois monitores em braço articulado
    cx(0, .12, 0, .11, .11, .012, 'aco', .004); cil(0, .12, .01, .0175, .42, 'aco', 20)
    for s, t in ((-1, 'telaPlan'), (1, 'telaPainel')): tb([(0, .12, .33), (s * .13, .155, .33), (s * .24, .09, .33), (s * .275, .050, .33)], .014, 'aco', 10, 20); painel_(.54, .325, t, (s * .282, 0, .335), -s * 13)
def tv():  # 50 polegadas na parede
    cx(0, -.012, .25, .30, .024, .20, 'aco', .003); cx(0, -.040, 0, 1.11, .032, .64, 'plast', .005, 0, 3); plano([(-.549, -.0566, .016), (.549, -.0566, .016), (.549, -.0566, .633), (-.549, -.0566, .633)], 'telaFundo')
def ar_split():
    w, h = .86, .285; pf = p.curva([(0, 0), (-.16, .006), (-.205, .045), (-.213, .14), (-.205, .235), (-.17, .280), (0, .285)], 26); xs = [-w / 2, -w / 2 + .004, -w / 2 + .012, *L(-w / 2 + .03, w / 2 - .03, 6), w / 2 - .012, w / 2 - .004, w / 2]; e = [.90, .96, .99] + [1] * 6 + [.99, .96, .90]
    add(p.grade('ar', [[(x, y * k, h / 2 + (z - h / 2) * (1 - (1 - k) * .8)) for y, z in pf] for x, k in zip(xs, e)], M['cabine'], False, 1)).data.flip_normals(); [add(p.obj('tampa', [(s * w / 2, y * .90, h / 2 + (z - h / 2) * .92) for y, z in pf], [tuple(range(len(pf)))[::-s]], M['cabine'], liso=False)) for s in (-1, 1)]
    bloco(lambda: cx(0, 0, 0, w * .90, .062, .005, 'brancoP', .002), (0, -.170, -.004), (20, 0, 0)); cx(0, -.140, .000, w * .90, .060, .004, 'plastG', 0); cx(0, -.2120, .058, w * .97, .0022, .0022, 'cinza', 0); cx(w * .36, -.2135, .085, .060, .0015, .018, 'led', .0005); [cx(0, -.04 - k * .016, .2845, w * .92, .006, .002, 'cinza', 0) for k in range(7)]
    tb([(w / 2 - .01, -.05, .05), (w / 2 + .03, -.04, .06), (w / 2 + .035, -.012, .08)], .020, 'brancoP', 10, 10)
def ar_portatil():
    cx(0, 0, .06, .40, .36, .70, 'cabine', .045, 0, 6); cx(0, -.177, .60, .30, .010, .10, 'plastG', .004); [bloco(lambda: cx(0, 0, 0, .29, .022, .003, 'brancoP', .001), (0, -.184, .612 + k * .018), (28, 0, 0)) for k in range(5)]; cx(0, -.02, .759, .18, .10, .004, 'brilho', .001); cx(0, -.04, .7632, .05, .02, .0005, 'led', 0); [disco(s * .15 - .011, t * .13, .030, .028, .022, 'plast', 'x', 18) for s in (-1, 1) for t in (-1, 1)]; [cx(s * .15, t * .13, .050, .03, .03, .014, 'plast', .002) for s in (-1, 1) for t in (-1, 1)]
    P = p.curva([(0, .17, .52), (0, .26, .53), (.04, .33, .62), (.07, .35, .80)], 60); add(p.tubo('duto', P, .062 + .004 * (np.arange(60) // 2 % 2), M['brancoF'], 24))
def gaveteiro():
    cx(0, 0, .045, .40, .48, .55, 'brancoF', .004); [cx(0, -.243, .065 + k * .178, .388, .016, .168, 'brancoP', .003) for k in range(3)]; [cx(0, -.256, .205 + k * .178, .13, .012, .010, 'aco', .003) for k in range(3)]; [disco(s * .16 - .010, t * .19, .022, .022, .020, 'plast', 'x', 16) for s in (-1, 1) for t in (-1, 1)]; [cx(s * .16, t * .19, .030, .03, .03, .016, 'plast', .002) for s in (-1, 1) for t in (-1, 1)]; disco(.16, -.2515, .575, .006, .003, 'cromo', '-y', 12)
def livros_(x, y, z, w, l=0, u=0.):
    o = cx(x, y, z, w, .17, .225, 'livros', .001); uv = o.data.uv_layers.active.data
    for li, k in enumerate(o.data.loops): v = o.data.vertices[k.vertex_index].co; uv[li].uv = (u + (v.x / w + .5) * w / 1.2, .5 * l + (v.z / .225 + .5) * .46)
def reduzida(f, x, y, z, e): i = marca(); f(); bpy.context.view_layer.update(); [setattr(o, 'matrix_basis', Mx.Translation((x, y, z)) @ Mx.Scale(e, 4) @ o.matrix_world) for o in G[grupo][i:]]
def estante():
    for s in (-1, 1): [cx(s * .385, t * .135, 0, .025, .025, 1.80, 'aco', .002) for t in (-1, 1)]; barra((s * .385, -.12, 1.78), (s * .385, .12, 1.78), .02, .02, 'aco')
    for k in range(5): bloco(lambda: tampo(.30, .80, .024, .10 + k * .41, 'nogueira', None, .003, .9), (0, 0, 0), (0, 0, 90))
    livros_(-.18, 0, .534, .38, 0); livros_(.18, 0, .944, .34, 1, .3); livros_(-.25, 0, 1.354, .24, 0, .5); reduzida(lambda: sanseveria(0, 0, .40), .20, 0, 1.354, .5); caneca(-.28, -.04, .944, 'laranja'); [cx(.16, 0, .534 + k * .034, .23, .17, .032, ('verm', 'azulU', 'creme')[k], .003, k * 7 - 6) for k in range(3)]; cx(-.17, 0, .124, .32, .25, .24, 'caixa', .006); cx(.19, 0, .124, .30, .25, .20, 'caixa', .006, 4); reduzida(lambda: pinheirinho(0, 0, 0, .20), -.2, 0, 1.764, 1); torno(.15, 0, 1.764, ((.0001, 0), (.05, 0), (.075, .05), (.03, .11), (.02, .16), (.028, .17), (.0001, .165)), 'laranja', 28)
def armario():
    cx(0, 0, .05, 1.0, .40, .70, 'brancoF', .004); bloco(lambda: tampo(.42, 1.02, .022, .75, 'carvalho', None, .003, 1.0), (0, 0, 0), (0, 0, 90)); [cx(s * .2475, -.205, .06, .485, .016, .68, 'brancoP', .003) for s in (-1, 1)]; [cx(s * .035, -.218, .36, .010, .014, .16, 'aco', .003) for s in (-1, 1)]; cx(0, .01, 0, .96, .34, .05, 'aco', .002)
def planta_piso(): planta('potted_plant_01', 0, 0, 0, 1.12, 30, .3)
def planta_mesa(): planta('potted_plant_04', 0, 0, 0, .30, 30, .6)
def zamia(): sanseveria(0, 0, .62)
def quadro_(m, w=.60, h=.45): cx(0, -.010, 0, w, .020, h, 'aco', .003); cx(0, -.0205, .018, w - .036, .001, h - .036, 'brancoF', 0); plano([(-w / 2 + .05, -.0222, .05), (w / 2 - .05, -.0222, .05), (w / 2 - .05, -.0222, h - .05), (-w / 2 + .05, -.0222, h - .05)], m)
def quadro_cafe(): quadro_('foto1')
def quadro_trigo(): quadro_('foto2')
def lousa():
    w, h = 1.10, .75; cx(0, -.006, 0, w, .012, h, 'vidroB', .002); [cx(0, -.009, z, w + .02, .020, .018, 'lousaA', .003) for z in (-.004, h - .014)]; [cx(s * (w / 2), -.009, -.004, .018, .020, h + .008, 'lousaA', .003) for s in (-1, 1)]; cx(0, -.040, -.022, .50, .060, .010, 'lousaA', .003)
    for k, m in enumerate(('verm', 'azulC', 'plast')): disco(-.16 + k * .15, -.040 - .006 * (k % 2), -.003, .0085, .12, m, 'x', 14)
    cx(.20, -.040, -.012, .09, .04, .026, 'plastG', .004); g = np.random.default_rng(3)
    def risco(P, m): add(p.tubo('r', [(x, -.0135, z) for x, z in P], .0028, M[m], 5, achat=.12, cima=np.tile([0, 1, 0], (len(P), 1))))
    for k in range(3): x, z = -.36 + k * .30, .50; risco([(x + q * .115 * (1 + g.normal(0, .015)), z + r_ * .075 * (1 + g.normal(0, .03))) for q, r_ in ((-1, -1), (0, -1.02), (1, -1), (1.01, 0), (1, 1), (0, 1.03), (-1, 1), (-1.01, 0), (-1, -1.02))], ('azulC', 'verm', 'azulC')[k]); risco([(x - .07 + t * .14, z + .012 * math.sin(t * 34)) for t in L(0, 1, 26)], 'plast')
    for k in range(2): x = -.235 + k * .30; risco([(x, .50), (x + .045, .50)], 'plast'); risco([(x + .028, .515), (x + .048, .50), (x + .028, .485)], 'plast')
    for k in range(4): risco([(-.40 + t * (.30 + .12 * (k % 2)), .32 - k * .062 + .008 * math.sin(t * 60 + k)) for t in L(0, 1, 60)], 'plast')
    risco([(.10, .34), (.10, .10), (.45, .10)], 'plast'); risco([(.12 + k * .05, .12 + .035 * k + .02 * (k % 2)) for k in range(7)], 'verm')
def relogio(): disco(0, 0, .15, .15, .030, 'aco', '-y', 56); disco(0, -.0295, .15, .138, .002, 'brancoF', '-y', 56); [bloco(lambda: cx(0, 0, .112, .006 if k % 3 else .010, .002, .018, 'plast', 0), (0, -.0325, .15), (0, k * 30, 0)) for k in range(12)]; bloco(lambda: cx(0, 0, -.01, .008, .002, .080, 'plast', 0), (0, -.034, .15), (0, -55, 0)); bloco(lambda: cx(0, 0, -.015, .005, .002, .118, 'plast', 0), (0, -.0355, .15), (0, 62, 0)); disco(0, -.034, .15, .007, .005, 'verm', '-y', 14)
def luminaria_mesa(): torno(0, 0, 0, ((.0001, 0), (.075, 0), (.077, .006), (.070, .016), (.012, .022), (.0001, .022)), 'aco', 34); tb([(0, 0, .02), (0, .055, .20), (0, .06, .24)], .0065, 'aco', 10, 12); tb([(0, .06, .24), (0, -.04, .40)], .0065, 'aco', 10, 4); disco(-.016, .06, .24, .013, .032, 'cromo', 'x', 16); bloco(lambda: (torno(0, 0, 0, ((.064, 0), (.060, .020), (.034, .075), (.020, .095), (.0001, .097)), 'laranja', 30), torno(0, 0, .002, ((.0001, .03), (.030, .028), (.034, .015), (.028, .004), (.0001, 0)), 'led', 18)), (0, -.075, .355), (-22, 0, 0))
def luminaria_piso():
    torno(0, 0, 0, ((.0001, 0), (.14, 0), (.142, .006), (.13, .018), (.015, .026), (.0001, .026)), 'aco', 40); cil(0, 0, .02, .010, 1.38, 'aco', 16); torno(0, 0, 1.28, ((.175, 0), (.130, .27), (.127, .27), (.172, 0)), 'creme', 48); torno(0, 0, 1.38, ((.0001, 0), (.030, .02), (.036, .05), (.022, .085), (.0001, .09)), 'led', 20)
def tapete(): cx(0, 0, 0, 1.60, 1.10, .010, 'creme', .004); placa_uv(-.795, -.545, .795, .545, .0105, 'tapeteR', (0, 0, 2.56, 1.76))
def arvore_natal(): arvore(0, 0, 1.25); monte(((.30, -.20, 0, .20, .17, .15, 14, 'papelR', 'fitaO'), (-.26, -.24, 0, .16, .16, .12, -18, 'papelV', 'fitaO')))
def teclado_branco(): cx(0, 0, 0, .43, .125, .009, 'prata', .004, 0, 3); K, a, b_ = teclas(.0184, .003, 'teclas', True, .12); K.location = (0, 0, .009)
def headset():
    P = p.curva([(-.085, 0, .06), (-.092, 0, .14), (-.055, 0, .205), (0, 0, .222), (.055, 0, .205), (.092, 0, .14), (.085, 0, .06)], 40); add(p.tubo('arco', P, .016, M['plast'], 10, achat=.35, cima=np.stack([P[:, 0], P[:, 1] * 0, P[:, 2] - .10], 1))); [(alm(.075, .085, .034, 'estofado', (s * .072, 0, .055), (0, 90, 0), 2.4, 0, 18), alm(.066, .076, .030, 'plast', (s * .094, 0, .055), (0, 90, 0), 2.4, 0, 16)) for s in (-1, 1)]; tb([(-.095, -.01, .04), (-.085, -.06, .015), (-.05, -.095, .012)], .003, 'plast', 8, 14); alm(.016, .020, .014, 'plast', (-.044, -.099, .012), n=2.4, res=8)
def caneca_(): caneca(0, 0, 0, 'laranja'); torno(0, 0, .078, ((.0001, 0), (.0375, 0)), 'pinha', 24)
def porta_lapis_(): porta_lapis(0, 0, 0)
def livros_mesa(): [cx(.004 * (k % 2), 0, sum((.028, .022, .03)[:k]), .16, .225, (.028, .022, .03)[k], ('azulU', 'creme', 'verm')[k], .003, (4, -7, 12)[k]) for k in range(3)]
OPCOES = dict(mesa_executiva=mesa_executiva, mesa_branca=mesa_branca, mesa_regulavel=mesa_regulavel, mesa_redonda=mesa_redonda, mesa_L=mesa_L, cad_ergo=cad_ergo, cad_presidente=cad_presidente, cad_gamer=cad_gamer, cad_concha=cad_concha, monitor24=monitor24, monitor_ultra=monitor_ultra, monitor_duplo=monitor_duplo, tv=tv, ar_split=ar_split, ar_portatil=ar_portatil, gaveteiro=gaveteiro, estante=estante, armario=armario,
    planta_piso=planta_piso, planta_mesa=planta_mesa, zamia=zamia, quadro_cafe=quadro_cafe, quadro_trigo=quadro_trigo, lousa=lousa, relogio=relogio, luminaria_mesa=luminaria_mesa, luminaria_piso=luminaria_piso, tapete=tapete, arvore_natal=arvore_natal, teclado_branco=teclado_branco, headset=headset, caneca=caneca_, porta_lapis=porta_lapis_, livros_mesa=livros_mesa)
