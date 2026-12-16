# Sala de reunião real (fotos e vídeo IMG_0512) com móveis soltos: a casca da sala sai vazia e cada peça sai sozinha, com luz e sombra próprias.
# uso: blender -b --python arte3d/reuniao.py -- <pasta> <casca|hoje|opcoes|mais|luzes|arte> <ver|assar> [peças]
# Convenções: origem no centro da base; quem usa senta do lado -y e a peça olha para -y. Peça de parede: origem na parede, saindo para -y.
import ast, sys
A_ = sys.argv[sys.argv.index('--') + 1:]; PASTA, PARTE, FAZER = A_[:3]; SO = A_[3].split(',') if len(A_) > 3 else None
sys.argv = sys.argv[:sys.argv.index('--') + 1] + [PASTA, 'nenhuma', 'ver']
F_ = open('arte3d/salas.py', encoding='utf8').read(); exec(compile(F_[:F_.index("exec(open('arte3d/salas_planta.py'")], 'salas', 'exec'))
sys.path.insert(0, 'arte3d'); from abnt import teclado as abnt
rad = math.radians; V3 = Vector; LARG, FUNDO = 2.6, 2.7; PORTA_Y = .50
for k, c, r, me, t, e_ in (('paredeR', '#f4f2ee', .92, 0, 0, 0), ('tetoR', '#f3f1ed', .95, 0, 0, 0), ('pinho', '#ffffff', .42, 0, 'pinho.jpg', 0), ('pinhoT', '#ffffff', .5, 0, 'pinho_topo.jpg', 0), ('nogueira', '#ffffff', .34, 0, 'nogueira.jpg', 0), ('carvalho', '#ffffff', .45, 0, 'carvalho.jpg', 0), ('ferro', '#54302a', .5, .1, 0, 0),
    ('vinil', '#1b1c1f', .36, 0, 0, 0), ('estofado', '#1f2023', .92, 0, 0, 0), ('estofadoC', '#4b4d52', .95, 0, 0, 0), ('couro', '#7a4325', .38, 0, 0, 0), ('malha', '#26282c', .8, 0, 0, 0), ('concha', '#f2efe9', .36, 0, 0, 0), ('gamer', '#b3262b', .42, 0, 0, 0), ('plast', '#1a1b1d', .5, 0, 0, 0), ('plastG', '#3d4046', .5, 0, 0, 0), ('brilho', '#101113', .12, 0, 0, 0),
    ('grafite', '#55585e', .38, .35, 0, 0), ('prata', '#a9acb1', .34, .5, 0, 0), ('carvao', '#33363b', .40, .3, 0, 0), ('teclas', '#ffffff', .55, 0, 'teclas.jpg', 0), ('teclasN', '#ffffff', .55, 0, 'teclas_note.jpg', 0), ('mousepad', '#ffffff', .9, 0, 'mousepad.jpg', 0), ('adesivo', '#ffffff', .25, 0, 'adesivo.jpg', 0), ('rotulo', '#ffffff', .35, 0, 'rotulo.jpg', 0), ('folhaP', '#ffffff', .9, 0, 'folha.jpg', 0), ('livros', '#ffffff', .7, 0, 'livros.jpg', 0), ('tapeteR', '#ffffff', .98, 0, 'tapete.jpg', 0),
    ('telaPainel', '#050505', .22, 0, 'tela_painel.jpg', .9), ('telaPainel2', '#050505', .22, 0, 'tela_painel2.jpg', .9), ('telaPlan', '#050505', .22, 0, 'tela_planilha.jpg', .85), ('telaFundo', '#050505', .18, 0, 'tela_fundo.jpg', .9), ('telaOff', '#0b0c10', .10, 0, 0, 0), ('brancoP', '#f0f0ee', .35, 0, 0, 0), ('brancoF', '#f3f2ef', .55, 0, 0, 0), ('mangueira', '#eec72d', .45, 0, 0, 0), ('azulC', '#2b62a8', .5, 0, 0, 0), ('tampaA', '#2a6fd0', .3, 0, 0, 0), ('verdeF', '#37a24a', .5, 0, 0, 0), ('pele', '#efb895', .6, 0, 0, 0),
    ('casaco', '#15161a', .98, 0, 0, 0), ('mochila', '#17181b', .9, 0, 0, 0), ('cabine', '#e9ebea', .45, 0, 0, 0), ('vidroB', '#f7f9fa', .10, 0, 0, 0), ('aco', '#24262a', .45, .3, 0, 0), ('lousaA', '#c9ccd0', .3, .8, 0, 0)): nova(k, c, r, me, t or None, e_)
M['painelLed'] = mat('PainelLed', '#ffffff', .6); b = bsdf(M['painelLed']); b.inputs['Emission Color'].default_value = (1, .985, .955, 1); b.inputs['Emission Strength'].default_value = 1.0
M['plasticoT'] = mat('Transparente', '#e6f0f4', .06, Alpha=.30); M['plasticoT2'] = mat('TransparenteF', '#dfe9ee', .12, Alpha=.55); M['malhaT'] = mat('MalhaT', '#26282c', .8, Alpha=.86); M['led'] = mat('Led', '#ffe9c4', .5); b = bsdf(M['led']); b.inputs['Emission Color'].default_value = (1, .86, .62, 1); b.inputs['Emission Strength'].default_value = 2.2

# ---------- ferramentas ----------
def bloco(f, loc=(0, 0, 0), r=(0, 0, 0)):  # constrói na origem e leva com giro livre (graus)
    i = marca(); f(); bpy.context.view_layer.update(); R = Mx.Translation(loc) @ __import__('mathutils').Euler([rad(a) for a in r]).to_matrix().to_4x4()
    for o in G[grupo][i:]: o.matrix_basis = R @ o.matrix_world
    bpy.context.view_layer.update()
def alm(w, d, h, m, loc=(0, 0, 0), r=(0, 0, 0), n=4.0, curv=0, res=20):
    o = almofada(w, d, h, curv, n, res); o.data.materials[0] = M[m]; o.location = loc; o.rotation_euler = [rad(a) for a in r]; return o
def disco(x, y, z, r, h, m, eixo='z', seg=28):  # cilindro curto em qualquer eixo, começando em (x, y, z)
    o = cil(0, 0, 0, r, h, m, seg, None, min(.002, h / 3, r / 3)); o.rotation_euler = {'z': (0, 0, 0), 'y': (rad(-90), 0, 0), '-y': (rad(90), 0, 0), 'x': (0, rad(90), 0)}[eixo]; o.location = (x, y, z); return o
def barra(a, b, w, h, m, r=.004):  # perfil retangular entre dois pontos
    a, b = V3(a), V3(b); d = b - a; o = cx(0, 0, 0, w, h, d.length, m, r); o.location = (a + b) / 2; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); return o
def placa_uv(x0, y0, x1, y1, z, m, uv=(0, 0, 1, 1)):  # retângulo deitado com recorte da textura
    return add(p.obj('pl', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], M[m], [(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])], liso=False))
def tampo(w, d, h, z, m, mt=None, r=.005, esc=1.0):  # tampo de madeira, fibras ao longo de y, topo das tábuas à mostra
    o = cx(0, 0, z, w, d, h, m, r, 0, 3); uv = o.data.uv_layers.active.data
    if mt: o.data.materials.append(M[mt])
    for f in o.data.polygons:
        n = f.normal; k = max(range(3), key=lambda i: abs(n[i])); ponta = mt and k == 1
        if ponta: f.material_index = 1
        for li in f.loop_indices: v = o.data.vertices[o.data.loops[li].vertex_index].co; uv[li].uv = ((v.x + w / 2) / w, (v.z + h / 2) / h) if ponta else ((v.x + (v.z if k == 0 else 0) + w / 2) / esc, (v.y + d / 2) / esc)
    return o
def teclas(u, hz, m='teclas', num=True, folga=.10):  # u = passo em metros; centro na origem, letras viradas para quem usa (-y)
    K, W = abnt(num); V = []; F = []; U = []
    for x, y, w, h, t in K:
        x0, x1 = (x + folga / 2 - W / 2) * u, (x + w - folga / 2 - W / 2) * u; y1, y0 = (3 - y - folga / 2) * u, (3 - y - h + folga / 2) * u; c = min(.0016, u * .09); j = len(V)
        V += [(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0), (x0 + c, y0 + c, hz), (x1 - c, y0 + c, hz), (x1 - c, y1 - c, hz), (x0 + c, y1 - c, hz)]
        a, b, e, g = x / W, 1 - (y + h) / 6, (x + w) / W, 1 - y / 6; q = [(a, b), (e, b), (e, g), (a, g)]; U += q + q; F += [(j + 4, j + 5, j + 6, j + 7), (j, j + 1, j + 5, j + 4), (j + 1, j + 2, j + 6, j + 5), (j + 2, j + 3, j + 7, j + 6), (j + 3, j, j + 4, j + 7)]
    return add(p.obj('teclas', V, F, M[m], U, liso=False)), W * u, 6 * u
def fio(P, m='plast', r=.0028, n=None): return tb(P, r, m, 6, n)
def novelo(x, y, z, r, voltas, m, e=.0032, sem=1, ac=.6):  # cabo enrolado
    g = np.random.default_rng(sem); P = []
    for k in range(voltas * 9): a = k * 2 * math.pi / 9; q = r * (1 + .16 * math.sin(k * .37) + g.normal(0, .05)); P.append((x + math.cos(a) * q, y + math.sin(a) * q * ac, z + e + (k / (voltas * 9)) * e * voltas * .9 + abs(g.normal(0, .002))))
    return tb(P, e, m, 6, voltas * 22)

# ---------- casca ----------
def casca():
    global LX, LY, CASCA; LX, LY = LARG, FUNDO; W, D = LARG, FUNDO; CASCA = {}; lx, ly, lw = 1.35, 1.25, .60
    def parte(k): CASCA[k] = G['moveis'][parte.i:]; parte.i = marca()
    parte.i = marca(); add(p.obj('Piso', [(0, 0, 0), (W, 0, 0), (W, D, 0), (0, D, 0)], [(0, 1, 2, 3)], M['piso'], [((a * .707 - b_ * .707) / 3.5, (a * .707 + b_ * .707) / 2.0) for a, b_ in ((0, 0), (W, 0), (W, D), (0, D))], liso=False)); parte('piso')
    gx, gy = [0, lx - lw / 2, lx + lw / 2, W], [0, ly - lw / 2, ly + lw / 2, D]; o = add(p.obj('Teto', [(x, y, ALT) for x in gx for y in gy], [(i * 4 + k, i * 4 + k + 1, i * 4 + k + 5, i * 4 + k + 4) for i in range(3) for k in range(3) if (i, k) != (1, 1)], M['tetoR'], liso=False))
    if o.data.polygons[0].normal.z > 0: o.data.flip_normals()
    for s in (-1, 1): cx(lx + s * (lw / 2 + .006), ly, ALT - .008, .028, lw + .04, .03, 'brancoP', .003); cx(lx, ly + s * (lw / 2 + .006), ALT - .008, lw + .04, .028, .03, 'brancoP', .003)
    plano([(lx - lw / 2, ly + lw / 2, ALT + .006), (lx + lw / 2, ly + lw / 2, ALT + .006), (lx + lw / 2, ly - lw / 2, ALT + .006), (lx - lw / 2, ly - lw / 2, ALT + .006)], 'painelLed')
    disco(.10, D - .12, ALT - .0015, .038, .0012, 'plast'); fio([(.085, D - .13, ALT), (.10, D - .12, ALT - .022), (.125, D - .125, ALT)], 'cabo', .003); parte('teto')  # furo com os cabos à mostra
    for nome, a, c, vao in (('i', (0, 0), (W, 0), ()), ('d', (W, 0), (W, D), ((PORTA_Y - .41, PORTA_Y + .41, 0, 2.10),)), ('f', (W, D), (0, D), ()), ('e', (0, D), (0, 0), ())):
        parede(a, c, 'paredeR', vao); a, c = np.array(a, float), np.array(c, float); C = np.linalg.norm(c - a); u = (c - a) / C; n = np.array([-u[1], u[0]]); x = 0
        for v in [*vao, (C, C)]:
            if v[0] - x > .02: q = a + u * (x + v[0]) / 2 + n * .007; cx(q[0], q[1], 0, *((v[0] - x, .014) if abs(u[0]) > .5 else (.014, v[0] - x)), .075, 'rodape', .004)
            x = v[1]
        if nome == 'd': i_ = marca(); porta(W - .005, PORTA_Y, -90, None, False, lado=-1); FOLHA = G['moveis'][i_ + 3:]; del G['moveis'][i_ + 3:]  # no canto, maçaneta para o lado da cadeira com o casaco
        if nome == 'e':  # friso do forro e tampa redonda
            cx(.008, D / 2, ALT - .03, .016, D, .03, 'tetoR', .004); disco(0, D - .24, 1.80, .048, .007, 'brancoP', 'x', 36); [disco(.006, D - .24 + s * .030, 1.80, .0035, .002, 'plast', 'x', 10) for s in (-1, 1)]
        if nome == 'f':  # espera amarela do ar-condicionado, com os anéis do conduíte
            E = p.curva([(1.32, D + .01, 2.08), (1.32, D - .035, 2.085), (1.295, D - .075, 2.115), (1.255, D - .085, 2.145)], 64); add(p.tubo('mang', E, .0150 + .0016 * (np.arange(64) // 2 % 2), M['mangueira'], 16)); disco(1.32, D - .004, 2.08, .024, .004, 'concreto', 'y', 20)
        parte(nome)
    CASCA['folha'] = FOLHA; DOB = V3((W - .0155, PORTA_Y - .41, 0)); bpy.context.view_layer.update(); R = Mx.Translation(DOB) @ Mx.Rotation(rad(88), 4, 'Z') @ Mx.Translation(-DOB); CASCA['folhaA'] = []  # dobradiça no canto; abre para dentro, encostando na parede 'i'
    for o in FOLHA: c = o.copy(); c.data = o.data.copy(); bpy.context.scene.collection.objects.link(c); c.matrix_basis = R @ o.matrix_world; CASCA['folhaA'].append(c); c.hide_render = True

# ---------- peças de hoje ----------
def mesa_madeira():  # pinho colado sobre estrutura de ferro
    L_ = .95; tampo(L_, L_, .038, .722, 'pinho', 'pinhoT', .006); q = L_ / 2 - .022
    for s in (-1, 1): cx(0, s * q, .672, L_ - .05, .035, .036, 'ferro', .003); cx(s * q, 0, .672, .035, L_ - .05, .036, 'ferro', .003); cx(0, s * .28, .704, L_ - .06, .03, .018, 'ferro', .002)
    for s in (-1, 1):
        for t in (-1, 1): cx(s * q, t * q, 0, .042, .042, .712, 'ferro', .003)
def rodas(r=.29, m='plast', giro=.3):
    torno(0, 0, .06, ((.0001, 0), (.030, 0), (.036, .012), (.036, .075), (.028, .09), (.0001, .09)), m, 24)
    for k in range(5):
        g = 2 * math.pi * k / 5 + giro; c, s_ = math.cos(g), math.sin(g); cima = np.tile([0, 0, 1], (12, 1))
        add(p.tubo('p', p.curva([(c * .02, s_ * .02, .118), (c * r * .5, s_ * r * .5, .108), (c * r * .92, s_ * r * .92, .082), (c * r, s_ * r, .074)], 12), L(.027, .017, 12), M[m], 10, achat=.72, cima=cima)); cil(c * r, s_ * r, .040, .010, .036, m, 12)
        a = g + .8; ca, sa = math.cos(a), math.sin(a)
        for t in (-1, 1): o = cil(0, 0, -.0085, .026, .017, 'plast', 22); o.rotation_euler = (0, rad(90), a); o.location = (c * r + ca * t * .013 - sa * .006, s_ * r + sa * t * .013 + ca * .006, .027)
        an = L(rad(-15), rad(195), 12); V = [[(c * r + ca * t - sa * (.006 + math.cos(q) * .0285), s_ * r + sa * t + ca * (.006 + math.cos(q) * .0285), .0275 + math.sin(q) * .0285) for q in an] for t in (-.0225, 0, .0225)]; add(p.espessura(p.grade('capa', V, M[m], False, 1), .003))
def coluna(z1, m='plast'): torno(0, 0, .13, ((.0001, 0), (.026, 0), (.026, (z1 - .13) * .55), (.0001, (z1 - .13) * .55)), m, 20); cil(0, 0, .15, .0145, z1 - .15, 'cromo', 18); torno(0, 0, z1 - .05, ((.0001, 0), (.020, 0), (.032, .035), (.032, .05), (.0001, .05)), m, 20)
def assento(m, w=.47, d=.46, h=.085, z=.465, n=3.6): alm(w, d, h, m, (0, 0, z), n=n, res=24); alm(w * .97, d * .97, .035, 'plast', (0, 0, z - h * .42), n=n, res=16)
def cad_simples():  # vinil preto, sem braços, encosto preso por barra curva
    rodas(); coluna(.40); cx(0, 0, .395, .22, .26, .028, 'plast', .008); assento('vinil', .46, .45, .10)
    def enc():
        alm(.44, .38, .060, 'vinil', r=(90, 0, 0), n=2.9, curv=.035, res=24); alm(.425, .365, .050, 'plast', (0, .022, 0), (90, 0, 0), 2.9, .035, 20); cx(0, .050, -.10, .11, .02, .13, 'plast', .008)
        for s in (-1, 1): disco(s * .03, .058, -.02, .010, .008, 'cromo', 'y', 14)
    bloco(enc, (0, .238, .80), (-9, 0, 0))
    P = p.curva([(0, .06, .402), (0, .20, .392), (0, .292, .41), (0, .322, .50), (0, .318, .64), (0, .302, .765)], 30); add(p.tubo('h', P, .0165, M['plast'], 12)); torno(0, .3215, .50, ((.0165, 0), (.024, .004), (.024, .075), (.0165, .079)), 'plast', 18); tb([(.02, .322, .545), (.052, .322, .545)], .008, 'plast', 8, 4); tb([(.12, .04, .40), (.22, .04, .395), (.255, .04, .385)], .006, 'plast', 8, 8); alm(.022, .05, .012, 'plast', (.265, .04, .383), n=2.4, res=8)
def braco_T(s, m='plast'):
    tb([(s * .16, .03, .415), (s * .235, .03, .412), (s * .272, .03, .43), (s * .280, .028, .49)], .015, m, 10, 16); cx(s * .280, .028, .47, .022, .058, .16, m, .008); cx(s * .280, .028, .58, .030, .072, .035, m, .010); tb([(s * .292, .028, .555), (s * .302, .028, .555)], .010, m, 10, 3)
    alm(.082, .255, .030, m, (s * .278, .005, .672), (3, 0, 0), 3.0, 0, 16); tb([(s * .280, .03, .61), (s * .280, .03, .655)], L(.018, .030, 6), m, 10, 6)
def cad_bracos(m='estofado', alto=.46, larg=.45):  # executiva de tecido com braços em T
    rodas(.31); coluna(.40); cx(0, 0, .395, .24, .28, .03, 'plast', .01); assento(m, .49, .47, .09, n=3.2); [braco_T(s) for s in (-1, 1)]
    def enc(): alm(larg, alto, .065, m, r=(90, 0, 0), n=3.0, curv=.04, res=26); alm(larg * .97, alto * .97, .05, 'plast', (0, .025, 0), (90, 0, 0), 3.0, .04, 20)
    bloco(enc, (0, .255, .60 + alto / 2), (-8, 0, 0)); add(p.tubo('h', p.curva([(0, .10, .405), (0, .24, .40), (0, .30, .47), (0, .315, .66), (0, .325, .78)], 20), .034, M['plast'], 10, achat=.35, cima=np.tile([0, 1, .2], (20, 1)))); tb([(-.12, .04, .40), (-.23, .04, .392), (-.27, .04, .372)], .006, 'plast', 8, 8); alm(.024, .07, .012, 'plast', (-.28, .04, .366), n=2.4, res=8)
def cad_cinza(): cad_bracos('estofadoC', .52, .46)
def casaco():  # moletom jogado no encosto: simulação de tecido sobre a cadeira de braços
    i = marca(); cad_bracos(); bpy.context.view_layer.update(); cad = G[grupo][i:]; del G[grupo][i:]; dup = []
    for o in cad: q = o.copy(); q.data = o.data.copy(); bpy.context.scene.collection.objects.link(q); dup.append(q); bpy.data.objects.remove(o)
    corpo = p.juntar('corpo', dup); corpo.modifiers.new('col', 'COLLISION'); corpo.collision.thickness_outer = .008; corpo.collision.cloth_friction = 40
    nu, nv = 44, 78; g = np.random.default_rng(3); Vv = [((u - .5) * (.56 + .10 * math.sin(v * 3.1)), .26 + (v - .46) * 1.0, 1.16 + .010 * math.sin(u * 19 + v * 5) + .006 * g.random()) for v in L(0, 1, nv) for u in L(0, 1, nu)]
    o = p.obj('casaco', Vv, [(j * nu + k, j * nu + k + 1, (j + 1) * nu + k + 1, (j + 1) * nu + k) for j in range(nv - 1) for k in range(nu - 1)], M['casaco'], [(u * 4, v * 7) for v in L(0, 1, nv) for u in L(0, 1, nu)])
    mm = o.modifiers.new('pano', 'CLOTH'); s = mm.settings; s.quality = 8; s.mass = .45; s.tension_stiffness = 22; s.compression_stiffness = 22; s.shear_stiffness = 9; s.bending_stiffness = .22; s.air_damping = 1.5; mm.collision_settings.use_self_collision = True; mm.collision_settings.self_distance_min = .006; mm.collision_settings.distance_min = .006; mm.collision_settings.collision_quality = 4
    sc_ = bpy.context.scene; sc_.frame_start, sc_.frame_end = 1, 75; mm.point_cache.frame_end = 75
    for f in range(1, 76): sc_.frame_set(f)
    p.aplicar(o); bpy.data.objects.remove(corpo); P = p.coords(o); p.espessura(o, .007, 0); p.subdiv(o, 1); add(o); zt = P[:, 2].max()
    for s in (-1, 1):  # mangas murchas, amarradas na frente do encosto
        Q = p.curva([(s * .19, .30, zt - .05), (s * .205, .215, zt - .085), (s * .12, .172, zt - .125), (0, .158, zt - .150), (-s * .05, .150, zt - .20), (-s * .070, .158, zt - .31 - .06 * (s > 0)), (-s * .062, .150, zt - .40 - .07 * (s > 0))], 64); t = L(0, 1, 64); o = add(p.tubo('manga', Q, np.interp(t, [0, .35, .5, .60, .93, .95, 1], [.058, .050, .026, .046, .044, .034, .034]), M['casaco'], 22, achat=.34, cima=np.tile([0, -1, .15], (64, 1)))); P = p.coords(o); P += p.normais(o) * (.0026 * np.sin(P[:, 2:] * 47 + P[:, :1] * 60 * s) + .0026 * np.sin(P[:, :1] * 83 + P[:, 2:] * 41)); p.mover(o, P)
    o = alm(.072, .062, .050, 'casaco', n=2.4, res=16); P = p.coords(o); P += p.normais(o) * .004 * np.sin(P[:, :1] * 160 + P[:, 2:] * 120); p.mover(o, P); o.location = (0, .145, zt - .150); o.rotation_euler = (rad(20), 0, rad(15))
def mochila():
    a = alm(.33, .46, .20, 'mochila', (0, 0, .225), (84, 0, 0), 3.4, 0, 30); P = p.coords(a); P += p.normais(a) * (.006 * np.sin(P[:, :1] * 31 + P[:, 1:2] * 23) + .004 * np.sin(P[:, 1:2] * 57)); p.mover(a, P); alm(.27, .26, .10, 'mochila', (0, -.095, .165), (82, 0, 0), 3.4, 0, 22); alm(.29, .10, .05, 'mochila', (0, -.02, .435), (20, 0, 0), 2.6, 0, 16)
    tb([(-.11, -.146, .262), (0, -.152, .276), (.11, -.146, .262)], .0035, 'plastG', 6, 14); tb([(-.155, -.07, .30), (-.10, -.098, .415), (0, -.104, .445), (.10, -.098, .415), (.155, -.07, .30)], .004, 'plastG', 6, 24); tb([(-.045, .06, .445), (-.035, .06, .50), (.035, .06, .50), (.045, .06, .445)], .011, 'mochila', 8, 16)
    for s in (-1, 1): add(p.tubo('alca', p.curva([(s * .07, .10, .43), (s * .11, .175, .36), (s * .135, .18, .22), (s * .145, .12, .08)], 22), .030, M['mochila'], 10, achat=.28, cima=np.tile([0, 1, .3], (22, 1)))); tb([(s * .145, .12, .08), (s * .17, .06, .012), (s * .23, .02, .006)], .006, 'mochila', 6, 8)
def lixeira():
    torno(0, 0, 0, ((.0001, 0), (.112, 0), (.118, .006), (.135, .285), (.140, .292), (.138, .298), (.130, .296), (.113, .012), (.0001, .010)), 'plastG', 40); torno(0, 0, .05, ((.0001, .12), (.118, .13), (.131, .247), (.146, .240), (.149, .19)), 'plast', 34)
def spray():
    torno(0, 0, 0, ((.0001, 0), (.029, 0), (.031, .004), (.031, .145), (.022, .172), (.0125, .180), (.0125, .192), (.0001, .192)), 'plasticoT2', 26); torno(0, 0, .002, ((.0001, 0), (.0285, 0), (.0285, .10), (.0001, .10)), 'aguaA', 22); torno(0, 0, .03, ((.0316, 0), (.0316, .085)), 'brancoP', 26); torno(0, 0, .192, ((.0001, 0), (.0135, 0), (.0135, .022), (.0105, .030), (.0105, .050), (.0001, .052)), 'brancoP', 18)
def sabonete(): torno(0, 0, 0, ((.0001, 0), (.034, 0), (.036, .005), (.034, .10), (.020, .145), (.012, .155), (.012, .165), (.0001, .165)), 'plasticoT2', 26); torno(0, 0, .003, ((.0001, 0), (.0335, 0), (.032, .085), (.0001, .085)), 'creme', 22); torno(0, 0, .165, ((.0001, 0), (.0135, 0), (.0135, .016), (.006, .020), (.006, .045), (.0001, .046)), 'plast', 18); tb([(0, 0, .206), (0, -.022, .207), (0, -.030, .200)], .0045, 'plast', 8, 8)
def cabeca_vent(): return Mx.Translation((0, -.03, 1.36)) @ Mx.Rotation(rad(14), 4, 'X')
def ventilador():  # ventilador de coluna de 60 cm, com a base em aro
    add(p.tubo('aro', [(math.cos(a) * .285, math.sin(a) * .285, .022) for a in L(0, 2 * math.pi, 61)], .0155, M['plast'], 12))
    for k in range(4): a = k * math.pi / 2 + .5; c, s = math.cos(a), math.sin(a); add(p.tubo('raio', p.curva([(c * .03, s * .03, .062), (c * .15, s * .15, .045), (c * .278, s * .278, .024)], 10), L(.036, .050, 10), M['plast'], 12, achat=.28, cima=np.tile([0, 0, 1], (10, 1))))
    torno(0, 0, .02, ((.0001, 0), (.062, 0), (.062, .03), (.036, .055), (.030, .12), (.0001, .12)), 'plast', 28); cil(0, 0, .10, .0215, .62, 'plast', 20); torno(0, 0, .70, ((.0215, 0), (.028, .004), (.028, .045), (.0215, .05)), 'plast', 20); cil(0, 0, .72, .0165, .56, 'plast', 18); tb([(.02, 0, .725), (.055, 0, .725)], .008, 'plast', 8, 3)
    H = cabeca_vent()
    def cab():
        R, N = .325, 72; cx(0, .10, -.10, .05, .06, .10, 'plast', .012); disco(0, .03, 0, .072, .12, 'plast', 'y', 32); disco(0, .15, 0, .055, .03, 'plast', 'y', 28); disco(0, .18, 0, .012, .02, 'cromo', 'y', 14)
        Vv = []; Ff = []
        for lado in (-1, 1):  # arames em zigue-zague da grade
            for k in range(N):
                for s in (-1, 1):
                    a0 = 2 * math.pi * k / N; a1 = a0 + s * math.pi / N; P = [(math.cos(a0 + (a1 - a0) * t) * r_, lado * y_ - .01, math.sin(a0 + (a1 - a0) * t) * r_) for t, r_, y_ in ((0, .072, .062), (.35, .15, .060), (.7, .245, .050), (.92, .300, .028), (1, R, .006))]; T = np.gradient(np.array(P), axis=0)
                    for q, (pt, tg) in enumerate(zip(P, T)):
                        tg = tg / np.linalg.norm(tg); n1 = np.cross(tg, [0, 1, .01]); n1 /= np.linalg.norm(n1); n2 = np.cross(tg, n1); j = len(Vv)
                        for z in range(3): an = z * 2.0944; Vv.append(np.array(pt) + (n1 * math.cos(an) + n2 * math.sin(an)) * .00115)
                        if q: Ff += [(j - 3 + z, j - 3 + (z + 1) % 3, j + (z + 1) % 3, j + z) for z in range(3)]
            for r_, y_ in ((.15, .060), (.245, .050)): add(p.tubo('an', [(math.cos(a) * r_, lado * y_ - .01, math.sin(a) * r_) for a in L(0, 2 * math.pi, 49)], .0019, M['plast'], 5))
        add(p.obj('grade', Vv, Ff, M['plast'])); add(p.tubo('borda', [(math.cos(a) * R, -.01, math.sin(a) * R) for a in L(0, 2 * math.pi, 73)], .0048, M['plast'], 8))
        disco(0, -.066, 0, .074, .014, 'brilho', '-y', 40); a = L(0, 2 * math.pi, 40, endpoint=False); add(p.obj('ad', [(0, -.0815, 0)] + [(math.cos(t) * .062, -.0815, math.sin(t) * .062) for t in a], [(0, 1 + k, 1 + (k + 1) % 40) for k in range(40)], M['adesivo'], [(.5, .5)] + [(.5 + math.cos(t) * .48, .5 + math.sin(t) * .48) for t in a], liso=False))
    i = marca(); cab(); bpy.context.view_layer.update()
    for o in G[grupo][i:]: o.matrix_basis = H @ o.matrix_world
    fio([(0, .03, 1.24), (.03, .05, 1.0), (.035, .03, .5), (.04, .05, .10), (.10, .10, .062)], 'plast', .0035)
def helice():  # sai separada, para girar
    disco(0, -.035, 0, .050, .05, 'plast', 'y', 28)
    for k in range(3):
        a = k * 2.0944; n = 14; P = []; C = []
        for t in L(0, 1, n): b = a + t * .75; r_ = .04 + t * .245; P.append((math.cos(b) * r_, -.005 * math.sin(t * 3), math.sin(b) * r_)); C.append((math.cos(b + 1.57) * .45, 1, math.sin(b + 1.57) * .45))
        add(p.tubo('pa', P, np.interp(L(0, 1, n), [0, .25, .7, .95, 1], [.030, .062, .085, .060, .030]), M['plast'], 12, achat=.045, cima=np.array(C)))
def extensao():  # rolo de cabo branco e régua de tomadas ao pé do ventilador
    novelo(0, 0, 0, .105, 9, 'brancoP', .0036, 4, .75); cx(-.19, -.09, 0, .16, .052, .034, 'brancoP', .010, 24); [disco(-.19 + k * .041, -.09 + k * .018, .034, .015, .0015, 'plastG', 'z', 18) for k in (-1, 0, 1)]; fio([(-.12, -.06, .015), (-.06, -.02, .006), (-.09, .03, .012)], 'brancoP', .0036); cx(-.19, -.09, .034, .038, .032, .034, 'plast', .006, 24); fio([(-.19, -.09, .066), (-.17, -.13, .05), (-.10, -.17, .005), (.02, -.15, .004), (.09, -.10, .012)], 'plast', .0032)
def tomada():  # tomada com o fio descendo até o chão
    cx(0, -.004, .30, .115, .008, .075, 'brancoP', .003, 0, 3); [cx(s * .026, -.0085, .315, .042, .004, .045, 'brancoF', .003) for s in (-1, 1)]; [disco(-.026 + s * .009, -.0105, .3375, .0024, .001, 'plast', '-y', 8) for s in (-1, 0, 1)]; disco(.026, -.010, .3375, .013, .024, 'brancoP', '-y', 16)
    fio([(.026, -.032, .3375), (.030, -.060, .325), (.040, -.085, .24), (.060, -.12, .12), (.095, -.17, .025), (.16, -.22, .005), (.25, -.24, .0045)], 'brancoP', .0036)
def cabos_chao(): novelo(0, 0, 0, .075, 7, 'brancoP', .0032, 8, .8); novelo(.05, .03, .006, .055, 4, 'azulC', .0028, 9, .9); fio([(.09, 0, .006), (.16, -.04, .004), (.20, .03, .004), (.27, .02, .004)], 'azulC', .0028); fio([(-.07, .02, .006), (-.13, .06, .004), (-.17, .02, .004)], 'brancoP', .0032); cx(.02, .11, 0, .12, .03, .085, 'verm', .004, 8); cx(.02, .0945, .035, .085, .002, .028, 'brancoP', .001, 8)
def notebook_(w, d, corpo, tela, ab=105, num=False):
    cx(0, 0, .0025, w, d, .0145, corpo, .0055, 0, 3); [alm(.03, .008, .004, 'plast', (s * w * .36, t * d * .38, .002), n=3, res=6) for s in (-1, 1) for t in (-1, 1)]
    u = min(w * .90 / (22.6 if num else 15), d * .50 / 6); K, kw, kh = teclas(u, .0016, 'teclas' if num else 'teclasN', num, .14); K.location = (0, d * .14, .0172); cx(0, d * .14, .0165, kw + .008, kh + .008, .0007, 'plast', 0); cx(-w * .09 if num else 0, -d * .30, .0166, w * .31, d * .31, .0006, 'plastG' if corpo != 'prata' else 'cinza', 0); disco(-w * .35, d * .455, .012, .006, w * .7, 'plast', 'x', 10)
    cx(w * .40, -d * .40, .0168, .026, .016, .0005, 'brancoP', 0); cx(-w * .40, -d * .40, .0168, .016, .016, .0005, 'azulC', 0); h = w * .645
    def t(): cx(0, .004, 0, w, .0065, h, corpo, .003, 0, 3); cx(0, -.0002, .002, w - .005, .0022, h - .004, 'plast', .001); m = .0075; plano([(-w / 2 + m, -.0016, .019), (w / 2 - m, -.0016, .019), (w / 2 - m, -.0016, h - .010), (-w / 2 + m, -.0016, h - .010)], tela); disco(0, -.0014, h - .0055, .0016, .0005, 'brilho', '-y', 10)
    bloco(t, (0, d * .465, .013), (-(ab - 90), 0, 0))
def note_cinza(): notebook_(.357, .25, 'grafite', 'telaPainel', 108, True)
def note_chao(): notebook_(.358, .242, 'carvao', 'telaOff', 100, True)
def note_prata():  # com o bonequinho de abacaxi na tampa
    notebook_(.357, .245, 'prata', 'telaPlan', 107)
    def b(): alm(.020, .018, .022, 'amarelo', (0, 0, .038), n=2.2, res=10); alm(.017, .015, .017, 'pele', (0, -.002, .022), n=2.2, res=10); alm(.014, .012, .020, 'pele', (0, 0, .008), n=2.2, res=8); [add(p.tubo('f', p.curva([(0, 0, .047), (math.cos(a) * .006, math.sin(a) * .006, .058), (math.cos(a) * .011, math.sin(a) * .011, .062)], 6), L(.003, .0006, 6), M['verdeF'], 6)) for a in L(0, 5.2, 6)]; [alm(.005, .005, .011, 'pele', (s * .008, 0, .012), (0, s * 24, 0), 2.2, res=6) for s in (-1, 1)]; [disco(s * .0032, -.0098, .024, .0011, .0004, 'plast', '-y', 8) for s in (-1, 1)]
    bloco(b, (-.13, .186, .222), (17, 0, 180))
def suporte_note():
    for s in (-1, 1): cx(s * .115, 0, 0, .030, .25, .004, 'plast', .0015); barra((s * .115, -.115, .006), (s * .115, .105, .060), .028, .004, 'plast', .0015); barra((s * .115, .10, .003), (s * .115, .102, .060), .028, .004, 'plast', .0015); cx(s * .115, -.122, .006, .028, .004, .020, 'plast', .0015)
    cx(0, .05, .040, .23, .03, .004, 'plast', .0015); cx(0, -.06, .013, .23, .03, .004, 'plast', .0015)
def note_fechado(): cx(0, 0, .002, .357, .245, .0115, 'carvao', .005, 0, 3); cx(0, 0, .0142, .357, .245, .0065, 'carvao', .003, 0, 3); disco(-.12, .118, .0125, .006, .24, 'plast', 'x', 10); cx(.17, .06, .004, .020, .012, .006, 'plast', .001); fio([(.178, .06, .007), (.205, .055, .006), (.225, .075, .004)], 'plast', .003)
def teclado_preto():  # teclado sem fio grande, de bordas curvas
    n = 26; V = []; sg = lambda v, e: math.copysign(abs(v) ** e, v)
    for dy, z in ((0, .0035), (0, .0105), (.004, .0135), (.012, .0142), (.079, .0142)): V.append([(sg(math.cos(a), 2 / 9) * (.2265 - dy), sg(math.sin(a), 2 / 7) * max(.079 - dy, .0002) - .006 * (1 - math.cos(a) ** 2) * (1 if math.sin(a) < 0 else .6) * (dy < .05), z) for a in L(0, 2 * math.pi, 2 * n, endpoint=False)])
    add(p.grade('corpo', V, M['plast'], True, 1)); cx(0, -.003, .0008, .445, .145, .004, 'brancoP', .002); K, a, b_ = teclas(.0190, .0062, 'teclas', True, .09); K.location = (0, -.001, .0138); K.scale = (1, 1.06, 1); [cx(s * .17, .06, 0, .03, .010, .006, 'plast', .002) for s in (-1, 1)]; cx(.16, .066, .0142, .05, .010, .001, 'plastG', 0)
def rato(w, d, h, m, roda='plastG'):
    n, r_ = 30, 12; V = []; sg = lambda v, e: math.copysign(abs(v) ** e, v)
    for j in range(r_ + 1): q = j / r_; e = max(math.cos(q * math.pi / 2), .0001) ** .55; V.append([(sg(math.cos(a), .85) * w / 2 * e * (1 - .10 * math.cos(a) ** 2 * math.sin(a)), sg(math.sin(a), .80) * d / 2 * e + .010 * q, .002 + h * math.sin(q * math.pi / 2) * (1 - .10 * (math.sin(a) < 0) * (1 - q))) for a in L(0, 2 * math.pi, n, endpoint=False)])
    add(p.grade('m', V, M[m], True, 1)); disco(-.003, -d * .24, h * .80, d * .075, .006, roda, 'x', 18); tb([(0, -d * .42, h * .50), (0, -d * .30, h * .86), (0, -d * .08, h * 1.03)], .0006, 'plast', 4, 8)
def mouse_branco(): rato(.062, .107, .037, 'brancoP')
def mouse_preto(): rato(.060, .098, .036, 'plastG', 'plast')
def mouse_baixo(): rato(.064, .108, .030, 'plast')
def mousepad(): cx(0, 0, 0, .235, .195, .0026, 'verm', .0012); placa_uv(-.1165, -.0965, .1165, .0965, .0028, 'mousepad')
def papeis_():
    for k, (x, y, a) in enumerate(((0, 0, 4), (.02, .012, -9), (-.03, .02, 13), (.012, -.015, 22), (0, 0, -2))): o = placa_uv(-.105, -.1485, .105, .1485, 0, 'folhaP'); o.location = (x, y, .0008 + k * .0007); o.rotation_euler = (0, 0, rad(a))
def suporte_cel():
    cx(0, .012, 0, .062, .070, .004, 'brancoP', .002, 0, 3); bloco(lambda: (cx(0, 0, 0, .060, .005, .098, 'brancoP', .0024, 0, 3), cx(0, -.0032, .022, .048, .001, .062, 'concreto', 0), cx(0, -.0038, .052, .048, .0004, .0016, 'azulC', 0), cx(.004, -.0038, .024, .0012, .0004, .058, 'plast', 0)), (0, .030, .004), (-22, 0, 0)); [cx(s * .022, -.006, .004, .013, .044, .007, 'brancoP', .003) for s in (-1, 1)]; [cx(s * .022, -.028, .004, .013, .006, .016, 'brancoP', .0025) for s in (-1, 1)]
def garrafa_agua():  # garrafinha deitada, como na foto
    def f():
        pr = [(.0001, .004), (.018, .002), (.029, .002), (.0315, .008)] + [(.0315 - .0022 * (k % 2), .016 + k * .0058) for k in range(13)] + [(.0318, .095), (.0318, .145), (.030, .150), (.0312, .156), (.026, .176), (.0145, .194), (.0125, .198), (.0125, .204)]; torno(0, 0, 0, pr, 'plasticoT', 34); a = L(0, 2 * math.pi, 35); add(p.obj('rot', [(math.cos(t) * .0323, math.sin(t) * .0323, z) for z in (.096, .144) for t in a], [(k, k + 1, k + 36, k + 35) for k in range(34)], M['rotulo'], [(k / 34, v) for v in (0, 1) for k in range(35)])); torno(0, 0, .199, ((.0001, 0), (.0150, 0), (.0150, .013), (.0135, .0150), (.0001, .0152)), 'tampaA', 26)
    bloco(f, (-.105, 0, .0326), (0, 90, 0))
def garrafa_termica():
    torno(0, 0, 0, ((.0001, 0), (.034, 0), (.0365, .003), (.0365, .150), (.034, .165), (.029, .176), (.0001, .176)), 'brancoP', 34); torno(0, 0, .045, ((.0368, 0), (.0368, .075)), 'cinza', 34); torno(0, 0, .174, ((.0300, 0), (.0325, .003), (.0325, .024), (.030, .028), (.0001, .028)), 'cinza', 30); torno(0, 0, .202, ((.0001, 0), (.021, 0), (.021, .020), (.018, .024), (.0001, .024)), 'brancoP', 26); tb([(.024, 0, .200), (.040, 0, .208), (.046, 0, .222), (.036, 0, .228), (.020, 0, .222)], .003, 'cinza', 8, 16)
def celular(): cx(0, 0, 0, .0745, .160, .0085, 'plast', .0035, 0, 4); cx(0, 0, .0083, .071, .1565, .0005, 'telaOff', 0)
def fones(): alm(.060, .046, .0215, 'brancoP', (0, 0, .0108), n=3.2, res=20); tb([(-.028, -.0215, .0135), (0, -.0232, .0135), (.028, -.0215, .0135)], .0003, 'cinza', 4, 8); disco(0, -.0228, .0085, .0012, .0006, 'verdeF', '-y', 8)
def fonte():  # carregador com etiqueta amarela e cabos embolados
    cx(0, 0, 0, .050, .115, .030, 'plast', .006, 12, 3); cx(.001, -.010, .0301, .030, .034, .0004, 'amarelo', 0, 12)
    for k in range(4): novelo(.07 + .02 * k, .045 + .012 * k, .002 + .004 * k, .052 + .008 * k, 2, 'plast', .0026, 20 + k, .65)
    fio([(.012, .056, .014), (.02, .09, .012), (.06, .11, .006), (.12, .10, .010), (.16, .14, .004), (.20, .13, .003)], 'plast', .0028); fio([(-.012, -.056, .014), (-.02, -.085, .010), (-.05, -.09, .004), (-.06, -.04, .004), (-.05, .03, .004), (0, .08, .006)], 'plast', .0028); fio([(.10, .0, .008), (.13, -.03, .004), (.17, -.02, .004), (.19, .03, .004)], 'plast', .0024)
HOJE = dict(mesa_madeira=mesa_madeira, cad_simples=cad_simples, cad_bracos=cad_bracos, cad_cinza=cad_cinza, casaco=casaco, mochila=mochila, lixeira=lixeira, spray=spray, sabonete=sabonete, ventilador=ventilador, extensao=extensao, tomada=tomada, cabos_chao=cabos_chao, note_cinza=note_cinza, note_prata=note_prata, note_chao=note_chao, suporte_note=suporte_note, note_fechado=note_fechado, teclado_preto=teclado_preto,
    mouse_branco=mouse_branco, mouse_preto=mouse_preto, mouse_baixo=mouse_baixo, mousepad=mousepad, papeis=papeis_, suporte_cel=suporte_cel, garrafa_agua=garrafa_agua, garrafa_termica=garrafa_termica, celular=celular, fones=fones, fonte=fonte)
exec(open('arte3d/reuniao_opcoes.py', encoding='utf8').read()); exec(open('arte3d/reuniao_mais.py', encoding='utf8').read()); exec(open('arte3d/reuniao_saida.py', encoding='utf8').read())
