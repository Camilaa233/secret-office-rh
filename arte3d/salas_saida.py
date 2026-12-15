# Luz, conferência e assado de uma sala.
import time
sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = 0
def area(loc, rot, sx, sy, pot, cor): l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = pot; l.color = cor; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o
pot = 4.1 * LX * LY / max(1, len(lamp)) * (1.25 if LX * LY < 20 else 1.0)
for x, y, w_, d in lamp: area((x, y, ALT - .075), (0, 0, 0), w_ * .95, d * .95, pot, (1, .925, .82))
for a, c, z0, z1 in JANELAS: area(((a + c) / 2, LY - .02, (z0 + z1) / 2), (math.radians(-90), 0, 0), c - a, z1 - z0, 16, (1, .95, .86))
if SALA == 'recepcao': area((LX - .06, 3.7, 1.7), (0, math.radians(90), 0), 1.3, 5.2, 13, (1, .95, .87))
area((LX / 2, .14, 2.2), (math.radians(55), 0, 0), LX * .6, .5, 6, (1, .94, .87))
for L_ in G.values():
    for o in L_:
        if o.data.materials and o.data.materials[0] == M['fora']: o.visible_shadow = False; o.visible_diffuse = False
sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 5; print('OBJ', sum(len(v) for v in G.values()), 'ACHADO', ACHADO)
if MODO == 'ver':
    for i, (a, b_, l) in enumerate(CAMV): cena.camera(a, b_, l); cena.render(f'{S}/s_{SALA}_{i}.png', 960, 600, 20)
else:
    SAI = S + '/web'; os.makedirs(SAI, exist_ok=True); src = open('arte3d/assar.py', encoding='utf8').read(); exec(src[src.index('def denoise'):src.index('cena.camera(*CAM)')])
    ach = G.pop('achado'); bpy.ops.object.select_all(action='DESELECT'); T_ = 2048
    for q_ in ach: q_.hide_render = True
    todos = [a for v in G.values() for a in v]
    for a in todos:
        if a.data.users > 1: a.data = a.data.copy()
        uv = a.data.uv_layers
        if not uv: uv.new(name='UVMap')
        while len(uv) > 1: uv.remove(uv[-1])
        uv[0].name = 'UVMap'
        for m in list(a.modifiers): bpy.context.view_layer.objects.active = a; bpy.ops.object.modifier_apply(modifier=m.name)
    o = p.juntar('sala_' + SALA, todos); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); n = o.data.uv_layers.new(name='Luz'); o.data.uv_layers.active = n; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
    # paredes e teto são grandes e lisos, e as agulhas são miúdas: ocupam menos do mapa do que a área pede
    lay = o.data.uv_layers['Luz'].data; nomes = [m.name for m in o.data.materials]; nl = len(o.data.loops); u_ = np.empty(nl * 2, np.float32); lay.foreach_get('uv', u_); u_ = u_.reshape(-1, 2); npol = len(o.data.polygons); mi = np.empty(npol, np.int32); o.data.polygons.foreach_get('material_index', mi); tot = np.empty(npol, np.int32); o.data.polygons.foreach_get('loop_total', tot)
    de = lambda *ks: np.repeat(np.isin(mi, [i for i, k in enumerate(nomes) if k in ks]), tot)
    u_[de('Parede', 'Teto', 'LaranjaP')] *= .55; u_[de('Agulha', 'AgulhaClara')] *= .45; lay.foreach_set('uv', u_.ravel())
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(rotate=False, margin_method='FRACTION', margin=.0011); bpy.ops.object.mode_set(mode='OBJECT'); print('TRI', sum(len(f.vertices) - 2 for f in o.data.polygons), flush=True)
    cena.camera(*CAMV[0]); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; sc.render.bake.margin = 5; t0 = time.time()
    im = bpy.data.images.new('luz', T_, T_, float_buffer=True, alpha=False); im.colorspace_settings.name = 'Linear Rec.709'
    for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n; n.name = 'ALVO'
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.uv_layers.active = o.data.uv_layers['Luz']; sc.cycles.samples = 64; sc.cycles.use_denoising = False; bpy.ops.object.bake(type='DIFFUSE')
    for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['ALVO'])
    a = np.empty(T_ ** 2 * 4, np.float32); im.pixels.foreach_get(a); r_ = a.reshape(-1, 4)[:, :3]; print('LUZ', SALA, round(time.time() - t0), 's média', r_[r_.sum(1) > 0].mean().round(3), flush=True); a.reshape(-1, 4)[:, :3] = np.clip(r_ * .5, 0, 1); im.pixels.foreach_set(a); im.update(); denoise(im, f'{SAI}/luz_{SALA}.jpg')
    c = bpy.data.cameras.new('pano'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; k = bpy.data.objects.new('pano', c); sc.collection.objects.link(k); k.location = (LX / 2, LY / 2, 1.25); k.rotation_euler = (math.radians(90), 0, math.radians(-90)); sc.camera = k; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.cycles.samples = 64; sc.render.filepath = f'{SAI}/reflexo_{SALA}.jpg'; bpy.ops.render.render(write_still=True)
    o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True; j = p.juntar('achado', ach); j.hide_render = False
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); j.select_set(True); bpy.ops.export_scene.gltf(filepath=f'{S}/sala_{SALA}_bruto.glb', use_selection=True, export_format='GLB', export_texcoords=True, export_yup=True, export_apply=False, export_animations=False, export_image_format='AUTO')
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'../entrega/sala-{SALA}.blend')); print('PRONTO', SALA, LX, LY, os.path.getsize(f'{S}/sala_{SALA}_bruto.glb'))
