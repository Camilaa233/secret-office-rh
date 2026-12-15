def luzes():
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[1].default_value = 0
    def area(loc, rot, sx, sy, pot, cor): l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = sx, sy; l.energy = pot; l.color = cor; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = rot; sc.collection.objects.link(o); return o
    for x, y, w_, d in lamp: area((x, y, ALT - .075), (0, 0, 0), w_ * .95, d * .95, 30 if w_ < 1.22 else 21, (1, .925, .82))
    for a, c in JAN: area(((a + c) / 2, LY - .02, 1.8), (math.radians(90), 0, 0), c - a, 1.35, 10, (1, .95, .86)) # dia entrando pelas persianas
    s = bpy.data.lights.new('sol', 'SUN'); s.energy = 14; s.angle = .012; s.color = (1, .80, .52); o = bpy.data.objects.new('sol', s); sc.collection.objects.link(o); d = Vector((-.22, -1, -.86)); o.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler() # sol da tarde no corredor
    for o in G['fundo']:
        if o.data.materials[0] == M['fora']: o.visible_shadow = False; o.visible_diffuse = False
    o = area((2.7, -1.2, 2.3), (math.radians(62), 0, 0), 2.6, .8, 11, (1, .94, .87))
luzes()
sc = bpy.context.scene; sc.cycles.max_bounces = 8; sc.cycles.diffuse_bounces = 5
CAM = ((2.92, -.72, 1.74), (2.78, 8.0, .28), 23)
def por_camila(x, y, ang, esc=1.08):
    antes = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=S + '/camila_bruta.glb'); n = [o for o in bpy.data.objects if o not in antes]; arm = next(o for o in n if o.type == 'ARMATURE')
    for o in n:
        if o.parent is None: o.rotation_mode = 'XYZ'; o.scale = [v * esc for v in o.scale]; o.location = (x, y, 0); o.rotation_euler = (0, 0, math.radians(ang))
    if arm.animation_data:
        for t in arm.animation_data.nla_tracks: t.mute = 'parado' not in t.name; print('NLA', t.name, t.mute)
        arm.animation_data.action = None
    for o in n:
        if o.type == 'MESH' and o.data.shape_keys:
            if o.data.shape_keys.animation_data: o.data.shape_keys.animation_data_clear()
            for k in o.data.shape_keys.key_blocks[1:]: k.value = 0
    sc.frame_set(10)
if MODO in ('rapido', 'final'): por_camila(3.22, 3.35, 4); cena.camera(*CAM); cena.render(S + ('/e1.png' if MODO == 'rapido' else '/hero.png'), *((1280, 712, 40) if MODO == 'rapido' else (1920, 1068, 160)))
if MODO == 'ver':
    cena.camera((2.6, .6, 1.5), (.9, 3.2, .75), 30); cena.render(S + '/e4.png', 900, 800, 24); cena.camera((2.9, -.1, 1.5), (3.0, 1.5, .78), 32); cena.render(S + '/e5.png', 900, 560, 24)
    cena.camera(*CAM); cena.render(S + '/e1.png', 1400, 780, 48)
if MODO in ('assar', 'exportar', 'casca'): exec(open('arte3d/assar.py', encoding='utf8').read())
