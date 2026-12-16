# Mais opções da sala de reunião, em três pacotes: 'mais' (mesas, cadeiras, computadores), 'luzes' e 'arte' (quadros, lousas e criativos). Executado dentro de reuniao.py.
# Peça de teto: origem no forro, pendurada para baixo (z negativo).
for k, c, r, me, t, e_ in (('tampoC', '#f3f2ef', .4, 0, 0, 0), ('mesaC', '#f3f2ef', .45, 0, 0, 0), ('carbono', '#191b1f', .55, .1, 0, 0), ('estofadoN', '#b5652c', .94, 0, 0, 0), ('velour', '#2e5b46', .95, 0, 0, 0), ('puffC', '#e0a23a', .95, 0, 0, 0), ('palito', '#e0742c', .45, 0, 0, 0), ('bolaC', '#5d8a76', .45, 0, 0, 0), ('couroB', '#7a4325', .42, 0, 0, 0), ('noteC', '#c9a08f', .34, .45, 0, 0), ('latao', '#c99a46', .28, .9, 0, 0), ('abajurC', '#e0742c', .5, 0, 0, 0), ('molduraC', '#2a2420', .5, 0, 0, 0), ('vime', '#c08d52', .8, 0, 0, 0), ('negro', '#20392f', .92, 0, 0, 0), ('espelhoM', '#dfe6ea', .03, 1, 0, 0), ('terracota', '#b9633c', .85, 0, 0, 0), ('violaoM', '#c07a36', .25, 0, 0, 0), ('areia', '#e6cf9c', .95, 0, 0, 0), ('pelucia', '#a8703f', 1, 0, 0, 0), ('peluciaC', '#dcb68a', 1, 0, 0, 0), ('cestaR', '#f07d32', .5, .2, 0, 0), ('brancoB', '#f6f5f2', .4, 0, 0, 0), ('cacto', '#4d7f4a', .8, 0, 0, 0), ('flor', '#e4577a', .7, 0, 0, 0), ('robo', '#4aa3b8', .4, .1, 0, 0), ('verdeB', '#2e5b46', .9, 0, 0, 0),
    ('cubR', '#c22a2a', .35, 0, 0, 0), ('cubB', '#2456b0', .35, 0, 0, 0), ('cubG', '#2c9a55', .35, 0, 0, 0), ('cubY', '#f0c832', .35, 0, 0, 0), ('cubO', '#ef7a22', .35, 0, 0, 0),
    ('qAbs', '#ffffff', .6, 0, 'q_abstrato.jpg', 0), ('qMont', '#ffffff', .6, 0, 'q_montanha.jpg', 0), ('qCid', '#ffffff', .6, 0, 'q_cidade.jpg', 0), ('qFol', '#ffffff', .6, 0, 'q_folhas.jpg', 0), ('qDeo', '#ffffff', .6, 0, 'q_deola.jpg', 0), ('qCaf', '#ffffff', .6, 0, 'q_cafe.jpg', 0), ('corticaT', '#ffffff', .9, 0, 'cortica.jpg', 0), ('calend', '#ffffff', .8, 0, 'calendario.jpg', 0), ('globoT', '#ffffff', .4, 0, 'globo.jpg', 0), ('vinilD', '#ffffff', .3, 0, 'vinil_disco.jpg', 0), ('telaCod', '#050505', .2, 0, 'tela_codigo.jpg', .9), ('telaJogo', '#050505', .2, 0, 'tela_jogo.jpg', .9), ('telaFolhas', '#050505', .2, 0, 'q_folhas.jpg', .8)): nova(k, c, r, me, t or None, e_)
def brilha(k, cor, f, rug=.4):
    M[k] = mat(k[0].upper() + k[1:], cor, rug); b = bsdf(M[k]); b.inputs['Emission Color'].default_value = (*[((int(cor[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)], 1); b.inputs['Emission Strength'].default_value = f
for k, c, f in (('lampada', '#ffe2b0', 2.2), ('cupula', '#ffdcae', .55), ('neonL', '#ff8a3c', 1.8), ('neonR', '#ff5a8a', 1.8), ('neonA', '#59c8ff', 1.8), ('neonY', '#ffd84a', 1.8), ('rgbA', '#39b8ff', 1.5), ('rgbR', '#d04dff', 1.5), ('lavaM', '#ff6a3c', 1.2)): brilha(k, c, f)
M['vidroT'] = mat('VidroT', '#cfe6de', .05, Alpha=.32); M['vidroC'] = mat('VidroC', '#fff4df', .04, Alpha=.45); M['aguaT'] = mat('AguaT', '#8fd0e6', .05, Alpha=.40)
def volta_(n): return L(0, 2 * math.pi, n, endpoint=False)
def forma(P, z, h, m, r=.004):  # placa com contorno livre
    n = len(P); o = p.obj('f', [(x, y, z) for x, y in P] + [(x, y, z + h) for x, y in P], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(k, (k + 1) % n, (k + 1) % n + n, k + n) for k in range(n)], M[m], [(x / 1.1 + .5, y / 1.1 + .5) for x, y in P] * 2)
    if r: b = o.modifiers.new('b', 'BEVEL'); b.width = r; b.segments = 2; b.limit_method = 'ANGLE'; b.angle_limit = rad(40); p.aplicar(o)
    s = o.modifiers.new('wn', 'WEIGHTED_NORMAL'); s.keep_sharp = True; return add(o)
def oval(a, b, n=64, e=2.0): return [(math.copysign(abs(math.cos(t)) ** (2 / e), math.cos(t)) * a, math.copysign(abs(math.sin(t)) ** (2 / e), math.sin(t)) * b) for t in volta_(n)]
def esf(x, y, z, r, m, n=24, k=14): return torno(x, y, z, [(max(.0001, r * math.sin(a)), -r * math.cos(a)) for a in L(0, math.pi, k)], m, n)
def esfera_uv(x, y, z, r, m, n=48, k=24): return add(p.obj('e', [(x + r * math.sin(b) * math.cos(a), y + r * math.sin(b) * math.sin(a), z - r * math.cos(b)) for b in L(0, math.pi, k) for a in L(0, 2 * math.pi, n + 1)], [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(k - 1) for j in range(n)], M[m], [(j / n, i / (k - 1)) for i in range(k) for j in range(n + 1)]))
def arco(c, r, a0, a1, rt, m, eixo='xz', n=24): return add(p.tubo('a', [(c[0] + math.cos(t) * r, c[1], c[2] + math.sin(t) * r) if eixo == 'xz' else (c[0] + math.cos(t) * r, c[1] + math.sin(t) * r, c[2]) for t in L(rad(a0), rad(a1), n)], rt, M[m], 10))
def levar(f, T):  # constrói e aplica uma matriz
    i = marca(); f(); bpy.context.view_layer.update()
    for o in G[grupo][i:]: o.matrix_basis = T @ o.matrix_world
    bpy.context.view_layer.update()
# ---------- mesas ----------
def mesa_vidro():
    cx(0, 0, .742, 1.30, .75, .018, 'vidroT', .006, 0, 3)
    for s in (-1, 1): barra((s * .55, -.31, 0), (s * .55, .31, .73), .035, .035, 'cromo'); barra((s * .55, .31, 0), (s * .55, -.31, .73), .035, .035, 'cromo'); [disco(s * .55, t * .31, .730, .022, .012, 'cromo') for t in (-1, 1)]
    barra((-.55, 0, .365), (.55, 0, .365), .03, .03, 'cromo')
def mesa_cavalete():
    deitado(1.40, .70, .030, .730, 'carvalho', .005, 1.1)
    for s in (-1, 1):
        cx(s * .48, 0, .690, .05, .62, .04, 'pau', .004)
        for q in (-1, 1): cx(s * .48 + q * .105, 0, .24, .02, .52, .035, 'pau', .003); [barra((s * .48 + q * .16, t * .27, 0), (s * .48 + q * .015, t * .24, .70), .04, .028, 'pau') for t in (-1, 1)]
def mesa_oval():
    forma(oval(.75, .43, 72, 2.5), .728, .032, 'nogueira', .008)
    for s in (-1, 1): cx(s * .36, 0, 0, .09, .56, .022, 'aco', .006); cx(s * .36, 0, .02, .05, .20, .69, 'aco', .006); cx(s * .36, 0, .706, .07, .52, .022, 'aco', .004)
    cx(0, 0, .40, .68, .025, .06, 'aco', .003); disco(0, 0, .7595, .045, .002, 'aco')
def mesa_gavetas():
    cx(0, 0, .735, 1.25, .60, .025, 'mesaC', .004); cx(-.605, 0, 0, .025, .56, .735, 'mesaC', .003); cx(.41, .01, .08, .41, .54, .655, 'mesaC', .003); cx(-.10, .26, .42, .99, .018, .315, 'mesaC', .003); cx(.41, .02, 0, .37, .46, .08, 'aco', .002)
    for k in range(3): cx(.41, -.268, .095 + k * .213, .395, .018, .203, 'mesaC', .004); cx(.41, -.286, .225 + k * .213, .14, .018, .010, 'latao', .003)
def mesa_gamer():
    C = [(-.66, .33), (-.66, -.28), (-.60, -.33), (-.34, -.33), (-.26, -.27), (.26, -.27), (.34, -.33), (.60, -.33), (.66, -.28), (.66, .33)]; forma(C, .730, .030, 'carbono', .006); [tb([(*a, .745), (*b, .745)], .0055, 'rgbA', 6, 3) for a, b in zip(C, C[1:])]
    for s in (-1, 1): cx(s * .50, 0, 0, .07, .62, .035, 'carbono', .008); barra((s * .50, -.22, .03), (s * .50, .10, .40), .06, .05, 'carbono'); barra((s * .50, .10, .38), (s * .50, -.18, .73), .06, .05, 'carbono'); cx(s * .50, 0, .700, .07, .58, .03, 'carbono', .004)
    cx(0, .18, .64, .96, .05, .05, 'carbono', .006); barra((.64, .10, .715), (.70, .10, .715), .02, .01, 'plast', .002); torno(.715, .10, .64, ((.050, .08), (.046, 0), (.040, 0), (.044, .08)), 'plast', 24)
def mesa_bistro():
    torno(0, 0, 1.025, ((.0001, 0), (.295, 0), (.305, .010), (.300, .026), (.0001, .026)), 'tampoC', 60); cil(0, 0, .02, .030, 1.0, 'cromo', 24); torno(0, 0, 0, ((.0001, 0), (.22, 0), (.222, .006), (.10, .022), (.032, .05), (.0001, .05)), 'cromo', 44); arco((0, 0, .30), .16, 0, 360, .009, 'cromo', 'xy', 49)
    for a in (0, 2.09, 4.19): barra((0, 0, .30), (math.cos(a) * .16, math.sin(a) * .16, .30), .010, .010, 'cromo', .002)
def mesa_lateral():
    torno(0, 0, .48, ((.0001, 0), (.215, 0), (.222, .006), (.222, .030), (.212, .030), (.210, .012), (.0001, .012)), 'tampoC', 48)
    for a in (.5, 2.6, 4.7): barra((math.cos(a) * .18, math.sin(a) * .18, 0), (math.cos(a) * .12, math.sin(a) * .12, .48), .022, .022, 'pau')
def mesa_rustica():  # prancha de borda viva com pés de grampo
    xs = L(-.74, .74, 46); bo = lambda f: .36 + .020 * np.sin(xs * 5 + f) + .012 * np.sin(xs * 13 + f * 2); forma([(x, -y) for x, y in zip(xs, bo(1))] + [(x, y) for x, y in zip(xs[::-1], bo(3)[::-1])], .715, .045, 'nogueira', .009)
    for s in (-1, 1):
        for t in (-1, 1): [barra((s * .60 + .03 * q, t * .25, 0), (s * .60 + .06 * q, t * .22, .716), .011, .011, 'plast', .003) for q in (-1, 1)]; cx(s * .60, t * .225, .708, .16, .10, .008, 'plast', .002); cx(s * .60, t * .25, 0, .075, .012, .011, 'plast', .003)
# ---------- cadeiras ----------
def cad_banqueta():
    torno(0, 0, .655, ((.0001, 0), (.165, 0), (.180, .015), (.182, .045), (.165, .065), (.0001, .070)), 'estofadoN', 44); torno(0, 0, .64, ((.0001, 0), (.155, 0), (.155, .02), (.0001, .02)), 'plast', 36)
    for k in range(4): a = k * math.pi / 2 + .785; barra((math.cos(a) * .22, math.sin(a) * .22, 0), (math.cos(a) * .12, math.sin(a) * .12, .65), .020, .020, 'latao')
    arco((0, 0, .24), .183, 0, 360, .008, 'latao', 'xy', 49)
def cad_poltrona():
    alm(.62, .60, .16, 'velour', (0, -.01, .36), n=4.5, res=24); alm(.58, .56, .12, 'velour', (0, -.03, .455), n=3.6, res=22); alm(.62, .50, .16, 'velour', (0, .285, .66), (78, 0, 0), 3.4, .05, 24); alm(.40, .26, .11, 'creme', (.02, .13, .62), (68, 0, 6), 3.0, 0, 18)
    for s in (-1, 1): alm(.14, .62, .30, 'velour', (s * .335, -.005, .46), n=3.2, res=20); [barra((s * .30, t * .25, 0), (s * .26, t * .22, .30), .035, .035, 'pau', .006) for t in (-1, 1)]
def cad_puff():
    V = [[(math.cos(a) * q * (1 - .022 * (abs(math.sin(a * 8)) < .22)), math.sin(a) * q * (1 - .022 * (abs(math.sin(a * 8)) < .22)), z) for a in volta_(64)] for q, z in ((.0001, 0), (.22, 0), (.245, .02), (.262, .10), (.262, .30), (.245, .385), (.20, .415), (.10, .425), (.0001, .42))]
    add(p.subdiv(p.grade('puff', V, M['puffC'], True, 1), 1)); disco(0, 0, .420, .020, .010, 'puffC')
def cad_palito():  # quatro pés palito e encosto de ripas, colorida
    alm(.42, .41, .035, 'palito', (0, 0, .445), n=3.0, res=24); tp = lambda t: (t * .20, .245 - .045 * t * t, .86)
    for s in (-1, 1): barra((s * .165, -.155, .20), (s * .165, .155, .20), .016, .016, 'palito', .006); [barra((s * .19, t * .18, 0), (s * .14, t * .13, .435), .028, .028, 'palito', .010) for t in (-1, 1)]
    barra((-.165, 0, .20), (.165, 0, .20), .016, .016, 'palito', .006); tb([tp(t) for t in L(-1, 1, 9)], .020, 'palito', 10, 26); [tb([(t * .155, .165 - .03 * t * t, .455), (t * .18, .215 - .04 * t * t, .66), tp(t * .93)], .0075, 'palito', 8, 10) for t in L(-1, 1, 7)]
def cad_visita():  # trenó cromado em balanço, couro
    for s in (-1, 1): tb([(s * .235, .23, .84), (s * .235, .20, .62), (s * .235, .17, .47), (s * .235, .05, .445), (s * .235, -.20, .45), (s * .235, -.245, .41), (s * .235, -.235, .10), (s * .235, -.20, .014), (s * .235, .0, .0125), (s * .235, .22, .0125)], .0125, 'cromo', 12, 60)
    tb([(-.235, .22, .0125), (0, .235, .0125), (.235, .22, .0125)], .0125, 'cromo', 10, 12); alm(.44, .42, .045, 'couroB', (0, -.02, .468), n=5, res=22); alm(.44, .34, .04, 'couroB', (0, .205, .70), (82, 0, 0), 5, .015, 22)
def cad_bola(): esf(0, 0, .275, .275, 'bolaC', 56, 36); [arco((0, 0, .275 + z), math.sqrt(.2765 ** 2 - z * z), 0, 360, .0032, 'bolaC', 'xy', 57) for z in L(-.16, .16, 7)]; torno(0, 0, 0, ((.17, .0), (.19, .0), (.195, .03), (.17, .045), (.16, .02)), 'plast', 44)
def cad_sofa():
    alm(1.26, .64, .17, 'estofadoN', (0, 0, .24), n=7, res=26); alm(1.28, .50, .12, 'estofadoN', (0, .325, .48), (84, 0, 0), 8, 0, 22); alm(.36, .36, .12, 'creme', (-.46, .06, .60), (66, 0, 14), 3, 0, 18); alm(.34, .34, .12, 'laranja', (.47, .05, .60), (66, 0, -16), 3, 0, 18)
    for s in (-1, 1): alm(.56, .56, .15, 'estofadoN', (s * .285, -.03, .385), n=5, res=24); alm(.56, .44, .16, 'estofadoN', (s * .285, .235, .62), (76, 0, 0), 4.0, .02, 24); alm(.13, .70, .46, 'estofadoN', (s * .615, 0, .37), n=5, res=22); [barra((s * .58, t * .27, 0), (s * .56, t * .25, .16), .035, .035, 'pau', .006) for t in (-1, 1)]
# ---------- computadores ----------
def roda_yz(y, z, r, rt, m, x): return add(p.tubo('r', [(x, y + math.cos(a) * r, z + math.sin(a) * r) for a in L(0, 2 * math.pi, 37)], rt, M[m], 6))
def pc_torre():
    cx(0, 0, .012, .21, .43, .44, 'carbono', .006); cx(-.1045, -.01, .035, .004, .37, .39, 'brilho', .002); cx(0, -.2145, .03, .185, .004, .40, 'brilho', .003); cx(-.1080, -.02, .17, .002, .24, .010, 'rgbA', 0); roda_yz(.08, .33, .05, .003, 'rgbR', -.1085); disco(.06, -.17, .451, .006, .003, 'cromo')
    for z in (.11, .235, .36): arco((0, -.2185, z), .052, 0, 360, .0035, 'rgbA' if z != .235 else 'rgbR', 'xz', 41); [tb([(0, -.2180, z), (math.cos(a) * .022, -.2182, z + math.sin(a) * .022), (math.cos(a + .5) * .046, -.2180, z + math.sin(a + .5) * .046)], .0022, 'plastG', 4, 6) for a in volta_(7)]
    for s in (-1, 1): [cx(s * .07, t * .17, 0, .03, .05, .014, 'plast', .004) for t in (-1, 1)]
def tudo_em_um():
    cx(0, .06, 0, .20, .17, .008, 'prata', .004, 0, 3); bloco(lambda: cx(0, 0, 0, .12, .010, .26, 'prata', .004), (0, .095, .004), (-6, 0, 0))
    def t(): cx(0, .006, 0, .545, .014, .40, 'prata', .005, 0, 3); cx(0, -.0018, .078, .541, .002, .318, 'plast', .001); plano([(-.262, -.0032, .088), (.262, -.0032, .088), (.262, -.0032, .386), (-.262, -.0032, .386)], 'telaFundo'); disco(0, -.0015, .038, .012, .001, 'plastG', '-y', 20)
    bloco(t, (0, .035, .115), (-4, 0, 0))
def note_gamer(): notebook_(.36, .26, 'carbono', 'telaJogo', 108, True); cx(0, -.1305, .006, .30, .002, .003, 'rgbA', 0); [cx(s * .181, 0, .006, .002, .20, .003, 'rgbR', 0) for s in (-1, 1)]
def note_fino(): notebook_(.31, .215, 'noteC', 'telaCod', 110)
def tablet():
    def t(): cx(0, .004, 0, .25, .007, .178, 'noteC', .003, 0, 3); plano([(-.117, -.0006, .009), (.117, -.0006, .009), (.117, -.0006, .169), (-.117, -.0006, .169)], 'telaFundo')
    bloco(t, (0, -.02, .004), (-18, 0, 0)); bloco(lambda: cx(0, 0, 0, .16, .004, .13, 'plast', .001), (0, .085, .002), (26, 0, 0)); cx(0, .02, 0, .17, .12, .003, 'plast', .001); tb([(.140, -.05, .0045), (.155, .09, .0045)], .0042, 'brancoP', 8, 6)
def monitor_vertical():
    base_tela(.42)
    def t(): cx(0, .010, 0, .335, .020, .575, 'plast', .004, 0, 3); cx(0, .028, .16, .12, .03, .26, 'plast', .012); plano([(-.160, -.0012, .010), (.160, -.0012, .010), (.160, -.0012, .566), (-.160, -.0012, .566)], 'telaFolhas')
    bloco(t, (0, 0, .055), (-3, 0, 0))
def impressora():
    cx(0, 0, .0, .42, .34, .16, 'brancoP', .020, 0, 5); cx(0, .0, .158, .41, .33, .022, 'plastG', .008, 0, 3); cx(0, -.168, .035, .30, .02, .045, 'plast', .004); disco(-.16, -.170, .12, .009, .004, 'verdeF', '-y', 18)
    bloco(lambda: cx(0, -.06, 0, .25, .12, .004, 'plastG', .002), (0, -.165, .038), (-8, 0, 0)); bloco(lambda: placa_uv(-.095, -.07, .095, .07, .006, 'folhaP'), (0, -.225, .042), (-8, 0, 0)); bloco(lambda: cx(0, 0, 0, .24, .006, .13, 'plastG', .002), (0, .145, .17), (-16, 0, 0)); bloco(lambda: plano([(-.09, -.005, .02), (.09, -.005, .02), (.09, -.005, .16), (-.09, -.005, .16)], 'brancoF'), (0, .145, .17), (-16, 0, 0))
    bloco(lambda: (cx(0, 0, 0, .12, .006, .035, 'brilho', .002), cx(-.03, -.0035, .010, .04, .001, .014, 'rgbA', 0)), (.12, -.170, .112), (-12, 0, 0))
def caixas_som():
    def c():
        cx(0, 0, 0, .125, .14, .215, 'nogueira', .006); cx(0, -.071, .006, .113, .004, .203, 'plast', .003)
        for r, z in ((.042, .065), (.020, .155)): disco(0, -.073, z, r + .005, .003, 'cinza', '-y', 32); disco(0, -.0762, z, r, .001, 'plast', '-y', 32); disco(0, -.077, z, r * .35, .004, 'plastG', '-y', 20)
    for s in (-1, 1): bloco(c, (s * .13, 0, 0), (0, 0, -s * 10))
def microfone():
    torno(0, 0, 0, ((.0001, 0), (.055, 0), (.056, .006), (.045, .014), (.010, .020), (.0001, .020)), 'plast', 36); cil(0, 0, .016, .006, .09, 'plast', 14); arco((0, 0, .165), .052, -180, 0, .0045, 'plast')
    torno(0, 0, .115, ((.0001, 0), (.026, 0), (.030, .008), (.030, .055), (.0001, .055)), 'plast', 30); torno(0, 0, .170, ((.030, 0), (.031, .004), (.031, .040), (.027, .058), (.014, .068), (.0001, .070)), 'cinza', 30); [arco((0, 0, .172 + k * .009), .0313, 0, 360, .0009, 'plastG', 'xy', 25) for k in range(5)]; disco(0, -.0295, .145, .005, .003, 'rgbR', '-y', 12); fio([(0, .05, .006), (.02, .10, .003), (.07, .12, .003)], 'plast', .0025)
def telefone():
    def b(): cx(0, 0, 0, .18, .20, .030, 'plast', .008, 0, 3); cx(.035, .060, .0295, .09, .045, .002, 'rgbA', .001); [cx(.008 + i * .027, .012 - j * .024, .030, .020, .016, .004, 'plastG', .002) for i in range(3) for j in range(4)]
    bloco(b, (0, 0, .022), (9, 0, 0)); cx(0, .05, 0, .15, .08, .030, 'plast', .004); tb([(-.062, -.085, .050), (-.062, -.04, .068), (-.062, .04, .082), (-.062, .085, .076)], .014, 'plast', 10, 16, achat=.7); [alm(.044, .050, .026, 'plast', (-.062, y, z), (9, 0, 0), 2.8, 0, 12) for y, z in ((-.080, .046), (.080, .070))]
    tb([(-.062 - .012 * math.cos(k * .9), -.105 - .0035 * k, .003 + .010 * (1 + math.sin(k * .9))) for k in range(26)], .0016, 'plast', 5, 130)
def mesa_digital(): cx(0, 0, 0, .34, .21, .007, 'plast', .004, 0, 3); cx(.02, 0, .0068, .26, .17, .0006, 'plastG', 0); [cx(-.145, .05 - k * .028, .007, .016, .018, .0015, 'plastG', .0005) for k in range(5)]; tb([(.10, -.06, .0115), (.02, .05, .0125)], .0046, 'plast', 10, 4); tb([(.02, .05, .0125), (.005, .0705, .0118)], L(.0044, .001, 4), 'plastG', 8, 4)
def teclado_rgb(): cx(0, 0, 0, .44, .135, .020, 'carbono', .006, 0, 3); cx(0, 0, .0195, .425, .118, .0012, 'rgbR', 0); K, a, b_ = teclas(.0186, .0085, 'teclas', True, .16); K.location = (0, 0, .0215); cx(0, -.0680, .006, .42, .0015, .004, 'rgbA', 0)
MAIS = {f.__name__: f for f in (mesa_vidro, mesa_cavalete, mesa_oval, mesa_gavetas, mesa_gamer, mesa_bistro, mesa_lateral, mesa_rustica, cad_banqueta, cad_poltrona, cad_puff, cad_palito, cad_visita, cad_bola, cad_sofa, pc_torre, tudo_em_um, note_gamer, note_fino, tablet, monitor_vertical, impressora, caixas_som, microfone, telefone, mesa_digital, teclado_rgb)}
# ---------- luzes ----------
def canopla(r=.05): torno(0, 0, -.022, ((.0001, 0), (r * .7, 0), (r, .012), (r, .022), (.0001, .022)), 'plast', 30)
def bulbo(x, y, z, r=.030): torno(x, y, z, [(max(.0001, r * math.sin(a)), -r * math.cos(a)) for a in L(0, 2.6, 12)] + [(.012, r * 1.25), (.0001, r * 1.25)], 'lampada', 22)
def pend_cone(): canopla(); cil(0, 0, -.62, .003, .60, 'plast', 8); torno(0, 0, -.80, ((.170, 0), (.165, .010), (.085, .115), (.036, .165), (.030, .200), (.0001, .202)), 'abajurC', 52); torno(0, 0, -.80, ((.0001, .155), (.032, .155), (.080, .108), (.160, .006), (.170, 0)), 'brancoP', 52); bulbo(0, 0, -.725, .034)
def pend_globo(): canopla(); cil(0, 0, -.50, .003, .48, 'plast', 8); torno(0, 0, -.545, ((.0001, 0), (.028, 0), (.028, .045), (.010, .055), (.0001, .055)), 'latao', 26); esf(0, 0, -.655, .120, 'lampada', 44, 26)
def pend_trio():
    cx(0, 0, -.025, .62, .07, .025, 'plast', .006, 0, 3)
    for x, h in ((-.22, .50), (0, .68), (.22, .42)): cil(x, 0, -h, .0025, h - .02, 'plast', 8); torno(x, 0, -h - .05, ((.0001, 0), (.018, 0), (.020, .010), (.018, .055), (.0001, .058)), 'latao', 22); esf(x, 0, -h - .105, .052, 'vidroC', 28, 16); tb([(x - .012, 0, -h - .06), (x - .014, 0, -h - .115), (x, 0, -h - .085), (x + .014, 0, -h - .115), (x + .012, 0, -h - .06)], .0035, 'lampada', 6, 30)
def pend_papel(): canopla(); cil(0, 0, -.44, .0025, .42, 'plast', 8); add(p.grade('pp', [[(math.cos(a) * r, math.sin(a) * r, -.62 + .19 * c) for a in volta_(48)] for r, c in [((.20 * math.sqrt(1 - c * c) + .025) * (1 + .03 * (i % 2)), c) for i, c in enumerate(np.sin(L(-1.45, 1.45, 36)))]], M['cupula'], True, 1)); arco((0, 0, -.432), .05, 0, 360, .003, 'plast', 'xy', 25)
def pend_vime():
    canopla(); cil(0, 0, -.46, .003, .44, 'plast', 8); pr = p.curva([(.045, -.45, 0), (.12, -.49, 0), (.20, -.58, 0), (.235, -.70, 0), (.205, -.80, 0)], 22)[:, :2]
    for k in range(26):
        for s in (-1, 1): a = k * 2 * math.pi / 26; add(p.tubo('v', [(math.cos(a + s * t * .9) * r, math.sin(a + s * t * .9) * r, z) for t, (r, z) in zip(L(0, 1, 22), pr)], .0028, M['vime'], 4))
    [arco((0, 0, pr[i][1]), pr[i][0], 0, 360, .0055, 'vime', 'xy', 41) for i in (0, 11, 21)]; bulbo(0, 0, -.60, .042); cil(0, 0, -.555, .016, .10, 'plast', 14)
def lustre_sputnik():
    canopla(.06); cil(0, 0, -.40, .007, .39, 'latao', 12); esf(0, 0, -.44, .050, 'latao', 28, 16); g = 1.618; c = np.array([0, 0, -.44])
    for k, v in enumerate(((0, 1, g), (0, -1, g), (0, 1, -g), (0, -1, -g), (1, g, 0), (-1, g, 0), (1, -g, 0), (-1, -g, 0), (g, 0, 1), (g, 0, -1), (-g, 0, 1), (-g, 0, -1))): v = np.array(v, float) / math.hypot(1, g); f = .24 + .05 * (k % 2); tb([tuple(c), tuple(c + v * f)], .0042, 'latao', 8, 4); tb([tuple(c + v * (f - .02)), tuple(c + v * (f + .018))], .011, 'latao', 10, 4); esf(*(c + v * (f + .040)), .030, 'lampada', 20, 12)
def lustre_cristal():
    canopla(.06); tb([(0, 0, -.02), (0, 0, -.20)], .004, 'latao', 8, 4); torno(0, 0, -.52, ((.0001, 0), (.018, .010), (.036, .045), (.018, .085), (.012, .13), (.030, .17), (.014, .21), (.010, .32), (.0001, .325)), 'latao', 28); torno(0, 0, -.585, ((.0001, 0), (.020, .020), (.024, .035), (.012, .055), (.0001, .065)), 'vidroC', 8)
    for k in range(6):
        a = k * math.pi / 3; c, s = math.cos(a), math.sin(a); X, Y = c * .235, s * .235; tb([(c * .015, s * .015, -.44), (c * .10, s * .10, -.50), (c * .20, s * .20, -.475), (X, Y, -.415)], .0055, 'latao', 8, 26); torno(X, Y, -.42, ((.0001, 0), (.020, .004), (.030, .016), (.026, .018), (.0001, .012)), 'latao', 20); cil(X, Y, -.408, .0085, .060, 'brancoP', 12); torno(X, Y, -.348, ((.0001, 0), (.009, .008), (.011, .018), (.006, .036), (.0001, .048)), 'lampada', 14)
        for r, z, q in ((.235, -.455, .016), (.15, -.515, .014), (.03, -.565, .011)): torno(c * r, s * r, z - .022, ((.0001, 0), (q * .7, .010), (q * .45, .030), (.0001, .040)), 'vidroC', 6)
        for t in L(.08, .92, 9): q = .225 - .03 * math.sin(math.pi * t); b = a + t * math.pi / 3; esf(math.cos(b) * q, math.sin(b) * q, -.44 - .065 * math.sin(math.pi * t), .0075, 'vidroC', 8, 6)
def lustre_aro():
    canopla(.06); [tb([(math.cos(a) * .02, math.sin(a) * .02, -.02), (math.cos(a) * .285, math.sin(a) * .285, -.52)], .0012, 'cromo', 5, 4) for a in (.3, 2.4, 4.5)]; [tb([(math.cos(a) * .17, math.sin(a) * .17, -.60), (math.cos(a) * .285, math.sin(a) * .285, -.51)], .0012, 'cromo', 5, 4) for a in (1.3, 3.4, 5.5)]
    for r, z in ((.29, -.53), (.17, -.62)): torno(0, 0, z, ((r - .012, 0), (r - .012, .026), (r + .012, .026), (r + .012, 0), (r - .012, 0)), 'latao', 72); add(p.tubo('l', [(math.cos(a) * r, math.sin(a) * r, z) for a in L(0, 2 * math.pi, 73)], .009, M['lampada'], 8, achat=.35, cima=np.tile([0, 0, 1], (73, 1))))
def trilho():
    cx(0, 0, -.022, 1.10, .035, .022, 'plast', .003)
    def s(): torno(0, 0, -.11, ((.034, 0), (.036, .006), (.036, .085), (.028, .105), (.0001, .107)), 'plast', 28); disco(0, 0, -.106, .032, .003, 'lampada', 'z', 26)
    for x, rz, inc in ((-.42, 25, 38), (-.14, -15, 30), (.14, 20, 34), (.42, -30, 40)): cil(x, 0, -.085, .006, .065, 'plast', 10); bloco(s, (x, 0, -.065), (-inc, 0, rz))
def plafon(): torno(0, 0, -.055, ((.0001, 0), (.15, .004), (.185, .020), (.190, .042)), 'lampada', 56); torno(0, 0, -.020, ((.188, 0), (.205, .002), (.205, .020), (.0001, .020)), 'latao', 56)
def vent_teto(): canopla(.065); cil(0, 0, -.22, .012, .20, 'plast', 14); torno(0, 0, -.34, ((.0001, 0), (.085, 0), (.100, .020), (.100, .075), (.070, .110), (.020, .130), (.0001, .130)), 'plast', 40); torno(0, 0, -.395, ((.0001, 0), (.060, .006), (.082, .030), (.085, .055)), 'lampada', 36)
def pas_vent_teto():
    for k in range(4): a = k * math.pi / 2; c, s = math.cos(a), math.sin(a); barra((c * .09, s * .09, 0), (c * .18, s * .18, 0), .022, .008, 'plast', .002); bloco(lambda: forma([(0, -.045), (.33, -.062), (.36, -.045), (.36, .045), (.33, .062), (0, .045)], -.003, .006, 'nogueira', .002), (c * .15, s * .15, .004), (9, 0, math.degrees(a)))
def abajur(): torno(0, 0, 0, ((.0001, 0), (.055, 0), (.060, .008), (.075, .06), (.060, .13), (.022, .175), (.016, .19), (.0001, .19)), 'abajurC', 40); cil(0, 0, .185, .006, .07, 'latao', 12); torno(0, 0, .225, ((.130, 0), (.090, .170)), 'cupula', 48); torno(0, 0, .225, ((.088, .170), (.128, 0)), 'cupula', 48); bulbo(0, 0, .30, .028)
def arandela(): disco(0, 0, .12, .050, .016, 'latao', '-y', 36); tb([(0, -.014, .12), (0, -.07, .105), (0, -.115, .13), (0, -.115, .165)], .007, 'latao', 10, 20); torno(0, -.115, .160, ((.030, 0), (.034, .006), (.075, .115), (.072, .115), (.030, .010)), 'cupula', 36); bulbo(0, -.115, .205, .024)
def base_neon(w, h): cx(0, -.008, 0, w, .006, h, 'vidroT', .002); [disco(s * (w / 2 - .02), -.020, z, .007, .020, 'cromo', 'y', 12) for s in (-1, 1) for z in (.02, h - .02)]
def tubo_neon(P, m, n=9): add(p.tubo('n', p.curva([(x, -.022, z) for x, z in P], len(P) * n), .0065, M[m], 8))
def neon_cafe(): base_neon(.44, .40); tubo_neon([(-.13, .23), (-.125, .12), (-.09, .075), (.05, .075), (.085, .12), (.09, .23), (-.02, .232), (-.13, .23)], 'neonL'); tubo_neon([(.09, .21), (.135, .205), (.145, .16), (.12, .13), (.085, .13)], 'neonL'); tubo_neon([(-.17, .050), (0, .042), (.13, .050)], 'neonY'); [tubo_neon([(x, .265), (x + .018, .295), (x - .012, .325), (x + .008, .36)], 'neonA') for x in (-.08, -.02, .04)]
def neon_coracao(): base_neon(.42, .38); tubo_neon([(.0105 * 16 * math.sin(t) ** 3, .205 + .0105 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) for t in L(0, 2 * math.pi, 40)], 'neonR', 3)
def neon_raio(): base_neon(.30, .44); P = [(.05, .40), (-.09, .20), (-.005, .20), (-.05, .04), (.09, .25), (.005, .25), (.05, .40)]; [(tb([(a[0], -.022, a[1]), (b[0], -.022, b[1])], .0065, 'neonY', 8, 3), esf(a[0], -.022, a[1], .0065, 'neonY', 8, 6)) for a, b in zip(P, P[1:])]
def varal_luzes():
    f = lambda t: (t * .75, -.018, .17 - .10 * 4 * (abs(t) % 1) * (1 - abs(t) % 1)); tb([f(t) for t in L(-.999, .999, 61)], .0022, 'plast', 5, 120); [disco(s * .75, 0, .17, .006, .022, 'cromo', '-y', 10) for s in (-1, 0, 1)]
    for k in range(13): x, y, z = f(-.92 + k * .1533); cil(x, y, z - .026, .008, .024, 'plast', 12); esf(x, y, z - .044, .021, 'lampada', 18, 12)
def luz_anel():
    [barra((0, 0, .34), (math.cos(a) * .25, math.sin(a) * .25, .008), .014, .014, 'plast', .003) for a in (.5, 2.6, 4.7)]; cil(0, 0, .30, .010, .98, 'plast', 14); cil(0, 0, .30, .014, .10, 'plast', 14); U = np.tile([0, 1, 0], (65, 1)); A = L(0, 2 * math.pi, 65)
    def a_(): add(p.tubo('a', [(math.cos(a) * .165, 0, math.sin(a) * .165) for a in A], .026, M['plast'], 12, achat=.5, cima=U)); add(p.tubo('a', [(math.cos(a) * .165, -.008, math.sin(a) * .165) for a in A], .021, M['lampada'], 12, achat=.5, cima=U)); cx(0, 0, -.06, .072, .010, .145, 'plast', .004); cil(0, 0, -.17, .008, .12, 'plast', 10)
    bloco(a_, (0, 0, 1.44), (-6, 0, 0))
def lava(): torno(0, 0, 0, ((.0001, 0), (.050, 0), (.052, .006), (.034, .060), (.036, .085), (.0001, .085)), 'latao', 34); torno(0, 0, .085, ((.034, 0), (.047, .05), (.040, .15), (.024, .235)), 'vidroC', 34); torno(0, 0, .320, ((.025, 0), (.022, .030), (.012, .052), (.0001, .054)), 'latao', 30); [alm(w, w * .9, h, 'lavaM', (x, y, z), n=2.2, res=12) for x, y, z, w, h in ((0, 0, .105, .060, .045), (.008, 0, .160, .036, .046), (-.008, .004, .215, .030, .034), (.004, -.002, .262, .020, .022))]
LUZES = {f.__name__: f for f in (pend_cone, pend_globo, pend_trio, pend_papel, pend_vime, lustre_sputnik, lustre_cristal, lustre_aro, trilho, plafon, vent_teto, abajur, arandela, neon_cafe, neon_coracao, neon_raio, varal_luzes, luz_anel, lava)}
# ---------- quadros e lousas ----------
def aro_ret(w, h, b, prof, m): [cx(x, -prof / 2, z, W_, prof, H_, m, .003) for x, z, W_, H_ in ((0, 0, w, b), (0, h - b, w, b), (-w / 2 + b / 2, b - .002, b, h - 2 * b + .004), (w / 2 - b / 2, b - .002, b, h - 2 * b + .004))]
def q_(m, w, h, passe=.035, b=.018): cx(0, -.003, 0, w, .006, h, 'plast', 0); aro_ret(w, h, b, .026, 'molduraC'); cx(0, -.0075, b * .8, w - b * 1.6, .003, h - b * 1.6, 'brancoF', 0); e = b + passe; plano([(-w / 2 + e, -.0095, e), (w / 2 - e, -.0095, e), (w / 2 - e, -.0095, h - e), (-w / 2 + e, -.0095, h - e)], m)
def quadro_abstrato(): q_('qAbs', .48, .62)
def quadro_montanha(): q_('qMont', .76, .53)
def quadro_cidade(): q_('qCid', .76, .53, 0)
def quadro_folhas(): q_('qFol', .48, .62)
def quadro_deola(): q_('qDeo', .48, .64, 0)
def quadro_poster(): q_('qCaf', .48, .64, 0)
def quadro_trio(): [levar(lambda: q_(m, .34, .44, .03, .014), Mx.Translation((x, 0, 0))) for x, m in ((-.39, 'qFol'), (0, 'qAbs'), (.39, 'qDeo'))]
def cortica(): w, h = .90, .60; cx(0, -.005, 0, w, .010, h, 'pau', 0); aro_ret(w, h, .022, .022, 'molduraC'); plano([(-w / 2 + .02, -.0108, .02), (w / 2 - .02, -.0108, .02), (w / 2 - .02, -.0108, h - .02), (-w / 2 + .02, -.0108, h - .02)], 'corticaT')
def calendario(): cx(0, -.003, 0, .30, .005, .39, 'brancoF', .001); plano([(-.15, -.0060, 0), (.15, -.0060, 0), (.15, -.0060, .386), (-.15, -.0060, .386)], 'calend'); [arco((-.13 + k * .02, -.004, .388), .006, 0, 360, .0012, 'cromo', 'xz', 11) for k in range(14)]; tb([(-.03, -.004, .394), (0, -.004, .415), (.03, -.004, .394)], .0015, 'cromo', 5, 12)
def espelho(): disco(0, 0, .28, .28, .016, 'molduraC', '-y', 72); disco(0, -.0158, .28, .262, .002, 'espelhoM', '-y', 72)
def lousa_limpa():  # igual à outra, sem nada escrito
    w, h = 1.10, .75; cx(0, -.006, 0, w, .012, h, 'vidroB', .002); [cx(0, -.009, z, w + .02, .020, .018, 'lousaA', .003) for z in (-.004, h - .014)]; [cx(s * (w / 2), -.009, -.004, .018, .020, h + .008, 'lousaA', .003) for s in (-1, 1)]; cx(0, -.040, -.022, .50, .060, .010, 'lousaA', .003); [disco(-.16 + k * .15, -.040 - .006 * (k % 2), -.003, .0085, .12, m, 'x', 14) for k, m in enumerate(('verm', 'azulC', 'plast'))]; cx(.20, -.040, -.012, .09, .04, .026, 'plastG', .004)
def lousa_negra(): w, h = 1.10, .75; cx(0, -.006, 0, w, .012, h, 'negro', 0); [cx(x, -.012, z, W_, .024, H_, 'pau', .004) for x, z, W_, H_ in ((0, -.015, w + .05, .035), (0, h - .02, w + .05, .035), (-w / 2 - .0075, .018, .035, h - .036), (w / 2 + .0075, .018, .035, h - .036))]; cx(0, -.045, -.022, .60, .065, .012, 'pau', .003); [disco(-.15 + k * .09, -.045, -.004, .006, .055, m, 'x', 12) for k, m in enumerate(('brancoP', 'amarelo', 'flor'))]; cx(.19, -.045, -.010, .10, .045, .030, 'pau', .004)
def flipchart():
    def q(): cx(0, .008, 0, .68, .016, .95, 'brancoB', .003); cx(0, -.006, .012, .62, .012, .90, 'brancoF', .001); cx(0, -.012, .905, .64, .020, .035, 'lousaA', .004); cx(0, -.030, -.012, .50, .050, .010, 'lousaA', .003); [disco(-.10 + k * .12, -.030, .004, .0085, .10, m, 'x', 12) for k, m in enumerate(('verm', 'azulC'))]
    bloco(q, (0, -.02, .78), (-8, 0, 0)); [barra((s * .34, -.16, 0), (s * .15, .15, 1.66), .022, .022, 'lousaA', .003) for s in (-1, 1)]; barra((0, .46, 0), (0, .17, 1.60), .022, .022, 'lousaA', .003)
# ---------- criativos ----------
def globo_terra():
    torno(0, 0, 0, ((.0001, 0), (.085, 0), (.088, .008), (.060, .020), (.014, .030), (.010, .075), (.0001, .075)), 'nogueira', 40)
    def g(): esfera_uv(0, 0, 0, .125, 'globoT'); arco((0, 0, 0), .138, -90, 90, .0045, 'latao', 'xz', 34); [cil(0, 0, z, .004, .016, 'latao', 10) for z in (-.140, .124)]
    bloco(g, (0, 0, .215), (0, 23, 0))
def toca_discos():
    cx(0, 0, .012, .42, .34, .085, 'nogueira', .008, 0, 3); [torno(s * .17, t * .13, 0, ((.0001, 0), (.020, 0), (.020, .014), (.0001, .014)), 'plast', 18) for s in (-1, 1) for t in (-1, 1)]; cx(0, 0, .0965, .405, .325, .003, 'plast', .001); torno(-.045, 0, .099, ((.0001, 0), (.146, 0), (.146, .012), (.0001, .012)), 'cinza', 60); a = volta_(64)
    add(p.obj('lp', [(-.045 + math.cos(t) * .143, math.sin(t) * .143, .1125) for t in a], [tuple(range(64))], M['vinilD'], [(.5 + math.cos(t) * .48, .5 + math.sin(t) * .48) for t in a], liso=False)); cil(-.045, 0, .112, .003, .012, 'cromo', 10)
    torno(.155, .11, .099, ((.0001, 0), (.026, 0), (.024, .022), (.0001, .024)), 'cinza', 26); tb([(.155, .125, .135), (.155, .06, .137), (.145, -.04, .130), (.085, -.082, .122)], .0042, 'cromo', 8, 24); cx(.078, -.086, .114, .018, .026, .010, 'plast', .002, 40); disco(.16, -.12, .099, .013, .010, 'cromo'); bloco(lambda: cx(0, 0, 0, .41, .006, .30, 'vidroT', .003), (0, .168, .098), (-14, 0, 0))
def violao():  # apoiado no suporte
    def v():
        c = p.curva([(x, 0, z) for x, z in ((.012, 0), (.10, .006), (.170, .045), (.192, .115), (.172, .185), (.125, .240), (.118, .275), (.138, .330), (.140, .385), (.100, .440), (.030, .460))], 34); C = [(x, z) for x, _, z in c] + [(-x, z) for x, _, z in c[::-1]]; levar(lambda: forma(C, 0, .095, 'violaoM', .006), Mx.Translation((0, .095, 0)) @ Mx.Rotation(rad(90), 4, 'X'))
        disco(0, 0, .285, .050, .0012, 'plast', '-y', 36); [arco((0, -.001, .285), r, 0, 360, .0016, 'creme', 'xz', 41) for r in (.054, .060)]; cx(0, -.004, .105, .15, .010, .022, 'nogueira', .003); cx(0, -.006, .30, .052, .018, .47, 'nogueira', .004); cx(0, .012, .44, .048, .030, .34, 'violaoM', .010); [cx(0, -.0156, .42 + k * .0245 * (1 - k * .012), .051, .0016, .0016, 'cromo', 0) for k in range(14)]; bloco(lambda: cx(0, 0, 0, .070, .016, .16, 'nogueira', .005), (0, .002, .765), (-12, 0, 0))
        [tb([(-.018 + k * .0072, -.012, .118), (-.018 + k * .0072, -.0185, .765)], .0007, 'cromo', 4, 3) for k in range(6)]; [disco(x, .020, z, .0065, .018, 'brancoP', 'x', 10) for x in (-.052, .034) for z in (.80, .845, .89)]
    bloco(v, (0, -.06, .075), (-13, 0, 0)); [tb([(s * .10, -.13, .085), (s * .10, -.12, .055), (s * .10, .03, .055), (s * .14, .20, .008)], .007, 'plast', 8, 18) for s in (-1, 1)]; tb([(-.17, -.16, .008), (-.10, .0, .055), (.10, .0, .055), (.17, -.16, .008)], .007, 'plast', 8, 24); tb([(0, .03, .055), (0, .17, .30), (0, .205, .46)], .007, 'plast', 8, 14); tb([(-.05, .165, .46), (0, .205, .46), (.05, .165, .46)], .007, 'plast', 8, 14)
def cesta_basquete():
    cx(0, -.010, 0, .62, .016, .42, 'brancoB', .004); [cx(x, -.0188, z, W_, .002, H_, 'cestaR', 0) for x, z, W_, H_ in ((0, .012, .60, .010), (0, .398, .60, .010), (-.295, .022, .010, .376), (.295, .022, .010, .376), (0, .10, .24, .009), (0, .265, .24, .009), (-.1155, .109, .009, .156), (.1155, .109, .009, .156))]; cx(0, -.035, .085, .09, .045, .035, 'cestaR', .004); C = (0, -.165, .105); arco(C, .115, 0, 360, .0065, 'cestaR', 'xy', 49)
    for k in range(12):
        for s in (-1, 1): a = k * math.pi / 6; add(p.tubo('r', [(math.cos(a + s * t * .55) * r, C[1] + math.sin(a + s * t * .55) * r, C[2] - t * .17) for t, r in zip(L(0, 1, 9), (.113, .104, .094, .084, .076, .070, .066, .065, .067))], .0021, M['brancoP'], 5))
def cubo_magico():
    u, g, co = .019, np.random.default_rng(3), ['cubR', 'cubB', 'cubG', 'cubY', 'cubO', 'brancoP']; cx(0, 0, 0, u * 3, u * 3, u * 3, 'plast', .002); e = u * .86; c = lambda: co[g.integers(6)]
    for i in range(3):
        for j in range(3): a, b, z = (i - 1) * u, (j - 1) * u, (j + .07) * u; cx(a, b, u * 3 - .0004, e, e, .0012, c(), .0005); [(cx(a, s * u * 1.5, z, e, .0014, e, c(), .0005), cx(s * u * 1.5, a, z, .0014, e, e, c(), .0005)) for s in (-1, 1)]
def bola_futebol():
    o = esf(0, 0, 0, .11, 'brancoP', 132, 88); o.data.materials.append(M['plast']); P = p.coords(o); g = 1.618; V = [np.array(q) / math.hypot(1, g) for a in (-1, 1) for b in (-g, g) for q in ((0, a, b), (a, b, 0), (b, 0, a))]
    for f in o.data.polygons: c = P[list(f.vertices)].mean(0); c /= np.linalg.norm(c); f.material_index = 1 if max(float(c @ v) for v in V) > .935 else 0
    o.location = (0, 0, .11)
def trofeu(): cx(0, 0, 0, .10, .10, .045, 'plast', .004); cx(0, -.0505, .012, .06, .001, .020, 'latao', 0); torno(0, 0, .045, ((.0001, 0), (.036, 0), (.030, .010), (.010, .025), (.009, .060), (.022, .072), (.050, .105), (.062, .160), (.064, .185), (.058, .185), (.045, .115), (.0001, .085)), 'latao', 44); [tb([(s * .060, 0, .215), (s * .098, 0, .205), (s * .096, 0, .165), (s * .050, 0, .140)], .0052, 'latao', 8, 22) for s in (-1, 1)]
def robo():
    cx(0, 0, .045, .105, .075, .105, 'robo', .014, 0, 4); cx(0, 0, .165, .125, .085, .085, 'robo', .018, 0, 4); cil(0, 0, .148, .014, .02, 'plast', 14); cx(0, -.0405, .180, .100, .006, .054, 'plast', .002); [disco(s * .024, -.0432, .207, .0105, .002, 'rgbA', '-y', 20) for s in (-1, 1)]; cil(0, 0, .248, .0025, .035, 'cromo', 8); esf(0, 0, .288, .010, 'neonR', 16, 10)
    for s in (-1, 1): disco(s * .058 - .006, 0, .125, .015, .012, 'plast', 'x', 18); tb([(s * .066, 0, .125), (s * .085, -.01, .095), (s * .080, -.035, .070)], .0075, 'plast', 8, 14); esf(s * .080, -.040, .066, .012, 'robo', 14, 10); cil(s * .030, 0, .018, .011, .03, 'plast', 12); cx(s * .030, -.010, 0, .045, .070, .022, 'robo', .008, 0, 3)
    cx(0, -.0385, .080, .055, .002, .035, 'brancoP', .001); [disco(-.016 + k * .016, -.0398, .104, .0042, .001, m, '-y', 12) for k, m in enumerate(('cubR', 'cubY', 'cubG'))]
def mobile_avioes():
    disco(0, 0, -.004, .012, .004, 'cromo'); cil(0, 0, -.22, .0008, .218, 'plast', 5); tb([(-.24, 0, -.18), (0, 0, -.165), (.24, 0, -.18)], .004, 'pau', 8, 14); tb([(0, -.20, -.235), (0, 0, -.22), (0, .20, -.235)], .004, 'pau', 8, 14)
    for x, y, z, g, m in ((-.24, 0, -.46, 20, 'brancoB'), (.24, 0, -.52, 140, 'laranja'), (0, -.20, -.60, 260, 'cubY'), (0, .20, -.50, 70, 'robo')): cil(x, y, z, .0007, (-.18 if x else -.235) - z, 'plast', 5); bloco(lambda: add(p.espessura(p.obj('av', [(0, -.085, 0), (-.060, .060, .012), (-.008, .060, .010), (0, .060, -.026), (.008, .060, .010), (.060, .060, .012)], [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5)], M[m], liso=False), .0012, 0)), (x, y, z), (-6, 8, g))
def bandeirinhas():
    f = lambda t: (t * .8, -.012, .20 - .12 * (1 - t * t)); tb([f(t) for t in L(-1, 1, 30)], .002, 'brancoP', 5, 60)
    for k in range(13): t = -.92 + k * .1535; x, y, z = f(t); a = .27 * t; add(p.espessura(p.obj('b', [(x - .045, y - .002, z - .045 * a), (x + .045, y - .002, z + .045 * a), (x + a * .05, y - .006, z - .125)], [(0, 1, 2)], M[('laranja', 'creme', 'verdeB', 'cubY', 'robo')[k % 5]], liso=False), .0012, 0))
def planta_pendente():
    g = np.random.default_rng(6); disco(0, 0, -.006, .014, .006, 'latao'); [tb([(0, 0, -.006), (math.cos(a) * .088, math.sin(a) * .088, -.46)], .0013, 'creme', 5, 4) for a in (.4, 2.5, 4.6)]; torno(0, 0, -.60, ((.0001, 0), (.055, .004), (.085, .04), (.098, .10), (.095, .145), (.088, .145), (.086, .12), (.0001, .115)), 'terracota', 40)
    for k in range(17):
        a = g.uniform(0, 6.28); c, s = math.cos(a), math.sin(a); q = g.uniform(.08, .45); P = p.curva([(c * .03, s * .03, -.48), (c * .09, s * .09, -.425), (c * .125, s * .125, -.48), (c * .14, s * .14, -.48 - q * .6), (c * .13, s * .13, -.48 - q)], 18); add(p.tubo('c', P, .0016, M['folhaE'], 4))
        for j in range(2, 18):
            d = g.uniform(0, 6.28); e = g.uniform(.026, .042); u = np.array([math.cos(d), math.sin(d), -.5]); u /= np.linalg.norm(u); v = np.cross(u, [0, 0, 1]); v /= np.linalg.norm(v); w = np.cross(v, u) * e * .12; t = P[j]
            add(p.espessura(p.obj('fl', [t, t + u * e * .45 + v * e * .45 + w, t + u * e * 1.15, t + u * e * .45 - v * e * .45 + w, t + u * e * .5], [(0, 4, 1), (1, 4, 2), (2, 4, 3), (3, 4, 0)], M['folhaE' if j % 3 else 'folhaC']), .0008, 0))
def prateleira(): levar(lambda: deitado(.80, .20, .025, 0, 'carvalho', .004, 1.0), Mx.Translation((0, -.102, 0))); [(cx(s * .28, -.004, -.10, .025, .008, .10, 'plast', .002), barra((s * .28, -.008, -.092), (s * .28, -.165, -.004), .018, .008, 'plast', .002), cx(s * .28, -.09, -.006, .025, .17, .006, 'plast', .001)) for s in (-1, 1)]
def cafeteira():
    cx(0, .02, 0, .20, .28, .030, 'plast', .008, 0, 3); cx(0, .10, .028, .19, .12, .24, 'verm', .018, 0, 4); cx(0, .0, .250, .20, .30, .075, 'verm', .020, 0, 4); cx(0, -.06, .0295, .13, .11, .006, 'cromo', .002); [cx(0, -.10 + k * .016, .0350, .12, .004, .002, 'plast', 0) for k in range(6)]; torno(0, -.065, .212, ((.0001, 0), (.016, 0), (.026, .014), (.026, .040), (.0001, .040)), 'cromo', 26); levar(lambda: caneca(0, 0, 0, 'brancoP'), Mx.Translation((0, -.065, .037)) @ Mx.Scale(.85, 4))
    [disco(x, -.1505, .288, .011, .004, 'cromo', '-y', 20) for x in (-.05, 0, .05)]; disco(.075, -.1505, .288, .004, .002, 'rgbA', '-y', 12); cx(0, .085, .325, .13, .09, .012, 'plast', .004)
def aquario():
    w, d, h = .42, .24, .28; g = np.random.default_rng(9); cx(0, 0, 0, w + .01, d + .01, .012, 'plast', .003); cx(0, 0, .012, w - .012, d - .012, .035, 'areia', .004); [cx(x, y, .012, W_, D_, h, 'vidroT', .001) for x, y, W_, D_ in ((0, -d / 2 + .002, w, .004), (-w / 2 + .002, 0, .004, d), (w / 2 - .002, 0, .004, d))]; cx(0, d / 2 - .002, .012, w, .003, h, 'rgbF', 0); cx(0, 0, .252, w - .010, d - .010, .001, 'aguaT', 0); cx(0, .02, h + .012, w + .01, d * .75, .018, 'plast', .004); cx(0, .02, h + .009, w * .8, .05, .003, 'rgbA', 0)
    [alm(g.uniform(.03, .06), g.uniform(.03, .06), .03, 'concreto', (x, y, .055), n=2.4, res=8) for x, y in ((-.14, .03), (-.10, .05), (.05, -.04), (.15, .05))]
    for k, (x, y, hh, q) in enumerate(((-.16, .07, .17, 1), (-.145, .06, .13, -1), (-.17, .05, .15, -1), (.16, .07, .18, 1), (.145, .08, .14, -1), (.02, .08, .12, 1), (.17, .055, .12, 1))): tb([(x, y, .045), (x + .012 * q, y, .045 + hh * .33), (x - .010 * q, y + .004, .045 + hh * .66), (x + .012 * q, y, .045 + hh)], L(.006, .0015, 14), 'folhaE' if k % 2 else 'folhaC', 5, 14, achat=.4)
    def peixe(m): alm(.048, .016, .026, m, n=2.1, res=14); add(p.espessura(p.obj('r', [(.020, 0, 0), (.042, 0, .014), (.036, 0, 0), (.042, 0, -.014)], [(0, 1, 2), (0, 2, 3)], M[m], liso=False), .0015, 0)); [disco(-.015, s * .0062, .003, .0022, .0012, 'plast', 'y' if s > 0 else '-y', 8) for s in (-1, 1)]
    for x, y, z, r, m in ((-.05, -.02, .15, 20, 'laranja'), (.07, .02, .19, 160, 'cubY'), (.10, -.04, .11, -20, 'laranja'), (-.11, -.05, .20, 190, 'cubR')): bloco(lambda: peixe(m), (x, y, z), (0, 0, r))
brilha('rgbF', '#2f86b8', .35)
def cacto():
    torno(0, 0, 0, ((.0001, 0), (.038, 0), (.052, .065), (.057, .068), (.057, .082), (.050, .082), (.048, .070), (.0001, .068)), 'terracota', 34)
    def gomo(P, R_): C = p.curva(P, 26); t = np.clip((L(0, 1, 26) - .72) / .28, 0, 1); V = [[tuple(c + r * (1 + .10 * math.cos(a * 8)) * np.array([math.cos(a), math.sin(a), 0])) for a in volta_(40)] for c, r in zip(C, np.maximum(.001, R_ * np.sqrt(1 - t ** 2)))]; add(p.grade('g', V, M['cacto'], True, 1))
    def braco(P, R_): add(p.tubo('b', p.curva(P, 24), R_ * np.sqrt(np.maximum(.01, 1 - np.clip((L(0, 1, 24) - .8) / .2, 0, 1) ** 2)), M['cacto'], 16))
    gomo([(0, 0, .065), (0, 0, .14), (.003, 0, .24)], .030); braco([(.020, 0, .135), (.055, 0, .140), (.064, 0, .165), (.064, 0, .205)], .014); braco([(-.020, 0, .105), (-.050, 0, .108), (-.060, 0, .13), (-.060, 0, .165)], .013); [alm(.010, .010, .016, 'flor', (.003 + math.cos(a) * .007, math.sin(a) * .007, .244), (0, 0, 0), 2, 0, 8) for a in volta_(5)]
def urso():
    alm(.17, .15, .19, 'pelucia', (0, .01, .105), n=2.2, res=22); alm(.10, .03, .12, 'peluciaC', (0, -.058, .105), n=2.1, res=16); alm(.155, .14, .135, 'pelucia', (0, -.005, .245), n=2.2, res=22); alm(.065, .050, .048, 'peluciaC', (0, -.072, .228), n=2.2, res=14); alm(.024, .014, .016, 'plast', (0, -.097, .240), n=2.2, res=10); esf(0, -.078, .180, .009, 'verm', 12, 8)
    for s in (-1, 1): esf(s * .030, -.066, .262, .0075, 'brilho', 12, 8); alm(.055, .030, .052, 'pelucia', (s * .058, .0, .312), n=2.2, res=14); alm(.034, .012, .032, 'peluciaC', (s * .058, -.012, .311), n=2.2, res=10); alm(.055, .055, .12, 'pelucia', (s * .098, -.025, .145), (25, -s * 28, 0), 2.3, 0, 14); alm(.072, .13, .070, 'pelucia', (s * .062, -.085, .036), (0, 0, s * 14), 2.4, 0, 16); alm(.046, .012, .046, 'peluciaC', (s * .077, -.148, .038), n=2.2, res=10); alm(.045, .014, .030, 'verm', (s * .026, -.076, .180), (0, s * 14, 0), 2.4, 0, 12)
def foguete():
    torno(0, 0, .055, ((.0001, 0), (.030, 0), (.045, .05), (.050, .12), (.042, .19)), 'brancoP', 40); torno(0, 0, .245, ((.042, 0), (.028, .045), (.010, .080), (.0001, .092)), 'verm', 40); torno(0, 0, .035, ((.0001, 0), (.030, 0), (.022, .022), (.0001, .022)), 'cinza', 30); disco(0, -.047, .185, .017, .006, 'cromo', '-y', 26); disco(0, -.0525, .185, .013, .0015, 'rgbA', '-y', 26)
    for k in range(3): a = k * 120 - 30; bloco(lambda: add(p.espessura(p.obj('al', [(.038, 0, .13), (.085, 0, .055), (.092, 0, 0), (.030, 0, .060)], [(0, 1, 2, 3)], M['verm'], liso=False), .006, 0)), (0, 0, 0), (0, 0, a))
def livros_aparador():
    livros_(-.02, 0, 0, .26, 0, .2); [(cx(s * .155 - .02, 0, 0, .010, .15, .19, 'latao', .002), cx(s * .195 - .02, 0, 0, .08, .15, .004, 'latao', .001)) for s in (-1, 1)]
def prancha_skate():  # skate pendurado
    C = [(math.cos(a) * .10, .28 + math.sin(a) * .11) for a in L(0, math.pi, 20)] + [(math.cos(a) * .10, -.28 + math.sin(a) * .11) for a in L(math.pi, 2 * math.pi, 20)]
    levar(lambda: (forma(C, 0, .012, 'palito', .003), forma([(x * .93, y * .985) for x, y in C], -.0008, .0012, 'nogueira', 0)), Mx.Translation((0, -.016, .40)) @ Mx.Rotation(rad(90), 4, 'X'))
    for z in (.20, .60): cx(0, -.036, z - .03, .05, .020, .06, 'cromo', .003); disco(-.075, -.055, z, .006, .15, 'cromo', 'x', 12); cx(0, -.050, z - .012, .04, .020, .024, 'cromo', .003); [disco(s * .068 - .014, -.055, z, .026, .028, 'creme', 'x', 24) for s in (-1, 1)]; cx(0, -.008, z - .02, .02, .016, .04, 'plast', .002)
ARTE = {f.__name__: f for f in (quadro_abstrato, quadro_montanha, quadro_cidade, quadro_folhas, quadro_deola, quadro_poster, quadro_trio, cortica, calendario, espelho, lousa_limpa, lousa_negra, flipchart, globo_terra, toca_discos, violao, cesta_basquete, cubo_magico, bola_futebol, trofeu, robo, mobile_avioes, bandeirinhas, planta_pendente, prateleira, cafeteira, aquario, cacto, urso, foguete, livros_aparador, prancha_skate)}
