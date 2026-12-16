# Conferência, luz calculada, sombras de contato, miniaturas e exportação. Executado dentro de reuniao.py.
import time, json
sc = bpy.context.scene; w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; FUNDO_W = next(n for n in w_.node_tree.nodes if n.type == 'BACKGROUND'); FUNDO_W.inputs[1].default_value = 0
def area(loc, rot, sx, sy, pot, cor): l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = pot; l.color = cor; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o
sc.cycles.max_bounces = 6; sc.cycles.diffuse_bounces = 4
TETO_ = 'pend_cone pend_globo pend_trio pend_papel pend_vime lustre_sputnik lustre_cristal lustre_aro trilho plafon vent_teto mobile_avioes planta_pendente'.split()  # penduradas no forro
PAREDE_Z = dict(arandela=1.45, neon_cafe=1.45, neon_coracao=1.45, neon_raio=1.45, varal_luzes=2.0, quadro_abstrato=1.3, quadro_montanha=1.35, quadro_cidade=1.35, quadro_folhas=1.3, quadro_deola=1.3, quadro_poster=1.3, quadro_trio=1.4, cortica=1.2, calendario=1.4, espelho=1.2, lousa_limpa=1.05, lousa_negra=1.05, cesta_basquete=1.7, bandeirinhas=1.95, prateleira=1.35, prancha_skate=1.0, tomada=0, tv=1.05, ar_split=2.08, quadro_cafe=1.35, quadro_trigo=1.35, lousa=1.05, relogio=1.75)
DE_MESA = 'spray sabonete note_cinza note_prata note_chao suporte_note note_fechado teclado_preto mouse_branco mouse_preto mouse_baixo mousepad papeis suporte_cel garrafa_agua garrafa_termica celular fones fonte monitor24 monitor_ultra monitor_duplo planta_mesa luminaria_mesa teclado_branco headset caneca porta_lapis livros_mesa tudo_em_um note_gamer note_fino tablet monitor_vertical impressora caixas_som microfone telefone mesa_digital teclado_rgb abajur lava globo_terra toca_discos cubo_magico trofeu robo cafeteira aquario cacto urso foguete livros_aparador'.split()
import sys; REFAZER = [k for k in os.environ.get('REFAZER', '').split(',') if k]
def juntar_(nome, objs):
    for a in objs:
        if a.data.users > 1: a.data = a.data.copy()
        uv = a.data.uv_layers
        if not uv: uv.new(name='UVMap')
        while len(uv) > 1: uv.remove(uv[-1])
        uv[0].name = 'UVMap'
        for m in list(a.modifiers): bpy.context.view_layer.objects.active = a; bpy.ops.object.modifier_apply(modifier=m.name)
    o = p.juntar(nome, objs); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def selecionar(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
def mapa_luz(objs, peso, margem):
    for o in objs: o.data.uv_layers.active = o.data.uv_layers.new(name='Luz')
    selecionar(objs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=rad(66), island_margin=.0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        lay = o.data.uv_layers['Luz'].data; u = np.empty(len(lay) * 2, np.float32); lay.foreach_get('uv', u); lay.foreach_set('uv', (u * peso(o.name)).astype(np.float32))
    selecionar(objs); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=False, margin_method='FRACTION', margin=margem); bpy.ops.object.mode_set(mode='OBJECT')
def alvo(mats, im):
    for m in mats: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; n.name = 'ALVO'; m.node_tree.nodes.active = n
def sem_alvo(mats):
    for m in mats:
        while 'ALVO' in m.node_tree.nodes: m.node_tree.nodes.remove(m.node_tree.nodes['ALVO'])
def assar(objs, am, limpar=True): selecionar(objs); sc.cycles.samples = am; sc.render.bake.use_clear = limpar; bpy.ops.object.bake(type='DIFFUSE', use_clear=limpar)
def novaimg(n, t): im = bpy.data.images.new(n, t, t, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Linear Rec.709'; return im
def pix(im): a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); return a.reshape(im.size[1], im.size[0], 4)
def preparar_bake(): sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = False; b = sc.render.bake; b.use_pass_direct = b.use_pass_indirect = True; b.use_pass_color = False; b.margin = 5
SAI = PASTA + '/web'; os.makedirs(SAI + '/mini', exist_ok=True); src = open('arte3d/assar.py', encoding='utf8').read(); exec(src[src.index('def denoise'):src.index('cena.camera(*CAM)')])
def luzes(): area((1.35, 1.25, ALT - .02), (0, 0, 0), .58, .58, 37, (1, .975, .94)); area((LARG / 2, .16, 2.0), (rad(62), 0, 0), 1.2, .5, 3, (1, .97, .94))
MX, MY, TT = 1.26, 2.205, .760  # centro e altura da mesa
ARRUMACAO = (('mesa_madeira', MX, MY, 0, 0), ('cad_cinza', .48, 2.20, 0, 92), ('cad_simples', 1.07, 1.42, 0, 158), ('cad_bracos', 2.00, 2.02, 0, -62), ('casaco', 2.00, 2.02, 0, -62), ('mochila', 2.31, 2.42, 0, -25), ('lixeira', .98, .20, 0, 0), ('note_chao', .99, .19, .299, 180), ('ventilador', .42, .62, 0, 40), ('extensao', .44, .58, .03, 20), ('spray', .10, .28, 0, 0), ('sabonete', .10, .40, 0, 60), ('tomada', 0, 1.25, 0, 90), ('cabos_chao', 1.52, 2.52, 0, 20),
    ('suporte_note', MX + .175, MY + .12, TT, 94), ('note_cinza', MX + .165, MY + .12, TT + .045, 94), ('note_prata', MX - .235, MY + .20, TT, -84), ('teclado_preto', MX + .345, MY - .03, TT, 84), ('mousepad', MX + .34, MY + .345, TT, 90), ('mouse_baixo', MX + .34, MY + .34, TT + .003, 95), ('mousepad', MX - .345, MY - .06, TT, -90), ('mouse_branco', MX - .35, MY - .07, TT + .003, -80), ('papeis', MX - .17, MY - .22, TT, -60), ('note_fechado', MX - .02, MY - .29, TT + .004, 14), ('suporte_cel', MX + .02, MY - .28, TT + .025, 10), ('garrafa_agua', MX + .13, MY - .115, TT, -28), ('celular', MX + .265, MY - .30, TT, 60), ('mouse_preto', MX + .20, MY - .41, TT, 20), ('fones', MX - .09, MY, TT, 20), ('fonte', MX - .03, MY - .05, TT, 60), ('garrafa_termica', MX, MY + .42, TT, 40))  # como nas fotos: [peça, x, y, z, giro]
CAMV = [((2.45, .20, 1.62), (.9, 2.2, .72), 15), ((2.45, .35, 1.6), (.3, 1.2, .9), 15), ((.3, 2.4, 1.6), (2.1, .3, 1.0), 16), ((1.36, 1.15, 1.45), (1.36, 2.4, .72), 24)]
if PARTE == 'casca':
    casca(); luzes(); W, D = LARG, FUNDO
    if FAZER == 'ver':
        for k, x, y, z, g in ARRUMACAO: na(x, y, g, HOJE[k], z)
        bpy.context.view_layer.update(); print('TRI', sum(len(f.vertices) - 2 for l in G.values() for o in l for f in o.data.polygons))
        for i in ([int(a) for a in SO] if SO else range(4)): cena.camera(*CAMV[i]); cena.render(f'{PASTA}/sala2/r{i}.png', 1100, 825, 40)
    else:
        objs = [juntar_('casca_' + k, v) for k, v in CASCA.items()]; mapa_luz(objs, lambda n: 1, .004); im = novaimg('luz', 1024); mats = {m for o in objs for m in o.data.materials}; alvo(mats, im); cena.camera(*CAMV[0]); preparar_bake(); F0, F1 = [next(o for o in objs if o.name == k) for k in ('casca_folha', 'casca_folhaA')]; fora = p.obj('fora', [(W + .18, -.2, 0), (W + .18, 1.2, 0), (W + .18, 1.2, 2.3), (W + .18, -.2, 2.3)], [(0, 1, 2, 3)], M['brancoF'], liso=False); F0.hide_render = F1.hide_render = True; assar([o for o in objs if o not in (F0, F1)], 192); fora.hide_render = True; F0.hide_render = False; assar([F0], 192, False); F0.hide_render = True; F1.hide_render = False; assar([F1], 192, False); sem_alvo(mats); a = pix(im); r_ = a[..., :3]; print('LUZ média', r_[r_.sum(2) > 0].mean().round(3)); a[..., :3] = np.clip(r_ * .5, 0, 1); im.pixels.foreach_set(a.ravel()); im.update(); denoise(im, f'{SAI}/luz_reuniao.jpg')
        F0.hide_render = False; F1.hide_render = True; c = bpy.data.cameras.new('pano'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; k = bpy.data.objects.new('pano', c); sc.collection.objects.link(k); k.location = (LX / 2, LY / 2, 1.25); k.rotation_euler = (rad(90), 0, rad(-90)); sc.camera = k; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.cycles.samples = 96; sc.render.filepath = f'{SAI}/reflexo_reuniao.jpg'; bpy.ops.render.render(write_still=True)
        for o in objs: o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True
        F1.hide_render = False; selecionar(objs); bpy.ops.export_scene.gltf(filepath=f'{PASTA}/sala_reuniao_bruto.glb', use_selection=True, export_format='GLB', export_texcoords=True, export_yup=True, export_animations=False); print('PRONTO casca')
else:
    LISTA = {k: f for k, f in dict(hoje=HOJE, opcoes=OPCOES, mais=MAIS, luzes=LUZES, arte=ARTE)[PARTE].items() if not SO or k in SO}; PECAS = {}; casca(); sala_ = G.pop('moveis')
    for k, f in LISTA.items(): G.clear(); grupo = 'moveis'; G['moveis'] = []; f(); bpy.context.view_layer.update(); PECAS[k] = [o for l in G.values() for o in l]; print('peça', k, sum(len(g.vertices) - 2 for o in PECAS[k] for g in o.data.polygons), flush=True)
    G.clear(); extra = {}
    EIXO = dict(ventilador=(helice, cabeca_vent()), vent_teto=(pas_vent_teto, Mx.Translation((0, 0, -.275))))  # partes que giram saem separadas
    for k in [k for k in EIXO if k in LISTA]: G['moveis'] = []; EIXO[k][0](); bpy.context.view_layer.update(); h = juntar_(k + '__pas', G.pop('moveis')); h.matrix_world = EIXO[k][1]; extra[k] = h
    if FAZER == 'ver':  # cada peça sozinha em fundo claro
        for o in sala_: o.hide_render = True
        FUNDO_W.inputs[0].default_value = (.9, .9, .9, 1); FUNDO_W.inputs[1].default_value = .55; area((-1.5, -1.5, 3), (rad(30), rad(-25), 0), 1.5, 1.5, 110, (1, .98, .95)); ch = p.obj('chao', [(-9, -9, 0), (9, -9, 0), (9, 9, 0), (-9, 9, 0)], [(0, 1, 2, 3)], mat('Chao', '#c9c4bc', .8)); todas = [o for l in PECAS.values() for o in l] + list(extra.values())
        for k, l in PECAS.items():
            l = l + ([extra[k]] if k in extra else [])
            for o in todas: o.hide_render = o not in l
            P = np.array([o.matrix_world @ Vector(c) for o in l for c in o.bound_box]); a, b_ = P.min(0), P.max(0); c = (a + b_) / 2; R = np.linalg.norm(b_ - a) / 2; ch.location.z = a[2] - .0005; d = np.array((.62, -1.0, -.12 if k in TETO_ else .25 if k in PAREDE_Z else .62)); d /= np.linalg.norm(d); cena.camera(tuple(c + d * R * 4.6), tuple(c), 62); cena.render(f'{PASTA}/sala2/p_{k}.png', 420, 420, 24)
    else:
        W, D = LARG, FUNDO; luzes(); CX, CY = 1.40, 1.45; objs = [juntar_(k, l) for k, l in PECAS.items()]
        todos = objs + list(extra.values()); ESP = dict(arvore_natal=.45, planta_piso=.7, ventilador=.75, ventilador__pas=.75, fonte=1.3, extensao=.9, cabos_chao=.9, papeis=1.2, mousepad=1.4); T_ = 2048
        mapa_luz(todos, lambda n: ESP.get(n, 2.2 if n in DE_MESA else 1.0), .0011); im = novaimg('luz', T_); cena.camera((1, 1, 1), (2, 2, 1), 20); preparar_bake(); t0 = time.time(); meta = {}; som = 256; col = 8; lin = math.ceil(len(objs) / col); ATL = np.ones((lin * som, col * som, 3), np.float32)
        mr = mat('Receptor', '#e9e2d8', .95); madeira_ = mat('ReceptorM', '#c98f52', .8); sim = novaimg('sombra', 128)
        for o in todos: o.hide_render = True
        for i, o in enumerate(objs):
            if REFAZER and o.name not in REFAZER: continue  # REFAZER=peca1,peca2: calcula só a luz delas (depois junta-se ao mapa antigo)
            k = o.name; parede_ = k in PAREDE_Z; mesa_ = k in DE_MESA; teto_ = k in TETO_; h = extra.get(k); P = p.coords(o); a, b_ = P.min(0), P.max(0); z0 = PAREDE_Z.get(k, .76 if mesa_ else 0); base = Mx.Translation((.70, 1.95, ALT - .0005)) if teto_ else Mx.Translation((1.40, D - .0005, z0)) if parede_ else Mx.Translation((CX, CY, z0 + .0006)); o.matrix_world = base
            if h: h.matrix_world = base @ EIXO[k][1]; h.hide_render = False
            if teto_:  # sem sombra no forro: só a luz da peça
                o.hide_render = False; bpy.context.view_layer.update(); ms = [m for m in {*o.data.materials, *(h.data.materials if h else ())} if m]; alvo(ms, im); assar([o] + ([h] if h else []), 56, False); sem_alvo(ms); o.hide_render = True
                if h: h.hide_render = True
                meta[k] = dict(caixa=[[round(float(v), 3) for v in a], [round(float(v), 3) for v in b_]]); print(f'{i + 1}/{len(objs)}', k, flush=True); continue
            f = .30 if parede_ else .07 if mesa_ else .38; f = min(f, .9 * max(b_[0] - a[0], (b_[2] - a[2]) if parede_ else b_[1] - a[1], .03) + .02); rr = [float(a[0] - f), float((a[2] if parede_ else a[1]) - f), float(b_[0] + f), float((b_[2] if parede_ else b_[1]) + f)]
            if parede_: rr[1] = max(rr[1], -z0 + .001); rr[3] = min(rr[3], ALT - z0 - .001)
            q = [(rr[0], rr[1]), (rr[2], rr[1]), (rr[2], rr[3]), (rr[0], rr[3])]; rec = p.obj('rec', [(1.40 + x, D - .0004, z0 + y) for x, y in q] if parede_ else [(CX + x, CY + y, z0 + .0003) for x, y in q], [(0, 1, 2, 3)], madeira_ if mesa_ else mr, [(0, 0), (1, 0), (1, 1), (0, 1)], liso=False); calco = None
            if mesa_: calco = p.obj('mesa', [(CX + x * .5, CY + y * .5, z0) for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], M['nogueira'], liso=False)
            o.hide_render = False; bpy.context.view_layer.update(); ms = [m for m in {*o.data.materials, *(h.data.materials if h else ())} if m]; alvo(ms, im); assar([o] + ([h] if h else []), 56, False); sem_alvo(ms); mt = rec.data.materials[0]
            alvo([mt], sim); assar([rec], 192); com = pix(sim)[..., :3].copy(); o.hide_render = True
            if h: h.hide_render = True
            assar([rec], 128); sem_ = pix(sim)[..., :3].copy(); sem_alvo([mt]); bpy.data.objects.remove(rec)
            if calco: bpy.data.objects.remove(calco)
            raz = np.clip(com.mean(2) / np.maximum(sem_.mean(2), 1e-4), 0, 1)
            if not mesa_:
                for _ in range(2): raz = (raz + np.roll(raz, 1, 0) + np.roll(raz, -1, 0) + np.roll(raz, 1, 1) + np.roll(raz, -1, 1)) / 5
            n = 128; y, x = np.mgrid[0:n, 0:n]; bd = np.minimum(np.minimum(x, n - 1 - x), np.minimum(y, n - 1 - y)) / (n * .10); raz = 1 - (1 - raz) * np.clip(bd, 0, 1) ** .8; raz = np.kron(raz, np.ones((2, 2))); raz = (raz + np.roll(raz, 1, 0) + np.roll(raz, 1, 1) + np.roll(np.roll(raz, 1, 0), 1, 1)) / 4
            c_, l_ = i % col, i // col; ATL[(lin - 1 - l_) * som:(lin - l_) * som, c_ * som:(c_ + 1) * som] = raz[..., None]; meta[k] = dict(sombra=[round(v, 3) for v in rr], celula=[c_, l_], caixa=[[round(float(v), 3) for v in a], [round(float(v), 3) for v in b_]]); print(f'{i + 1}/{len(objs)}', k, round(time.time() - t0), 's', flush=True)
        ims = bpy.data.images.new('sombras', col * som, lin * som); ims.pixels.foreach_set(np.concatenate([ATL ** (1 / 2.2), np.ones((*ATL.shape[:2], 1), np.float32)], 2).astype(np.float32).ravel()); ims.filepath_raw = f'{PASTA}/sombras_{PARTE}.png'; ims.file_format = 'PNG'; ims.save()
        json.dump(dict(grade=[col, lin], pecas=meta), open(f'{PASTA}/pecas_{PARTE}.json', 'w'))
        a = pix(im); r_ = a[..., :3]; print('LUZ média', r_[r_.sum(2) > 0].mean().round(3)); a[..., :3] = np.clip(r_ * .5, 0, 1); im.pixels.foreach_set(a.ravel()); im.update()
        for o in todos: o.matrix_world = EIXO[o.name[:-5]][1] if '__' in o.name else Mx.Identity(4); o.hide_render = False; o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True
        bpy.context.view_layer.update(); selecionar(todos); bpy.ops.export_scene.gltf(filepath=f'{PASTA}/pecas_{PARTE}_bruto.glb', use_selection=True, export_format='GLB', export_texcoords=True, export_yup=True, export_animations=False)
        denoise(im, f'{SAI}/luz_pecas_{PARTE}.jpg')
        for o in todos + sala_: o.hide_render = True
        if REFAZER: sys.exit()
        # miniaturas do catálogo
        FUNDO_W.inputs[0].default_value = (1, .98, .95, 1); FUNDO_W.inputs[1].default_value = .75; area((-1.5, -2, 3.2), (rad(35), rad(-22), 0), 1.6, 1.6, 120, (1, .98, .95)); sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.render.use_compositing = False
        for o in objs:
            l = [o] + ([extra[o.name]] if o.name in extra else [])
            for q in l: q.hide_render = False
            P = p.coords(o); a, b_ = P.min(0), P.max(0); c = (a + b_) / 2; R = np.linalg.norm(b_ - a) / 2; d = np.array((.60, -1.0, .30 if o.name in PAREDE_Z else -.10 if o.name in TETO_ else .62)); d /= np.linalg.norm(d); cena.camera(tuple(c + d * R * 4.3), tuple(c), 66); sc.cycles.samples = 48; sc.cycles.use_denoising = True; sc.render.resolution_x = sc.render.resolution_y = 256; sc.render.filepath = f'{SAI}/mini/{o.name}.png'; bpy.ops.render.render(write_still=True)
            for q in l: q.hide_render = True
        print('PRONTO', PARTE, len(objs), round(time.time() - t0), 's')
