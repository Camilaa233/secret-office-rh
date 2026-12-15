# Assa a luz do Cycles em texturas (2º mapa UV) e exporta o escritório para o site.
import time
SAI = S + '/web'; os.makedirs(SAI, exist_ok=True)
G['piso'] = [piso]; G['sala'].remove(piso); G['casca'] = G.pop('sala') + G.pop('teto') + G.pop('paredes'); TAM = dict(piso=2048, casca=2048, fundo=2048, esquerda=2048, direita=2048, entrada=2048, plantas=1024, natal=2048); J = {}
for g, L_ in G.items():
    for o in L_:
        if o.data.users > 1: o.data = o.data.copy()
        uv = o.data.uv_layers
        if not uv: uv.new(name='UVMap')
        while len(uv) > 1: uv.remove(uv[-1])
        uv[0].name = 'UVMap'
        for m in list(o.modifiers): bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier=m.name)
    o = J[g] = p.juntar('esc_' + g, L_); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    n = o.data.uv_layers.new(name='Luz'); o.data.uv_layers.active = n; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=.0, area_weight=0, correct_aspect=False, scale_to_bounds=False); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(rotate=False, margin_method='FRACTION', margin=.0012 if g != 'piso' else .002); bpy.ops.object.mode_set(mode='OBJECT')
    print('GRUPO', g, sum(len(f.vertices) - 2 for f in o.data.polygons), 'tri', flush=True)
def denoise(im, arq):  # mesmo redutor de ruído do Cycles, aplicado ao mapa
    ng = bpy.data.node_groups.new('dn', 'CompositorNodeTree'); ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); a = ng.nodes.new('CompositorNodeImage'); a.image = im; d = ng.nodes.new('CompositorNodeDenoise'); s_ = ng.nodes.new('NodeGroupOutput'); ng.links.new(a.outputs[0], d.inputs[0]); ng.links.new(d.outputs[0], s_.inputs[0])
    sc.compositing_node_group = ng; sc.render.use_compositing = True; sc.render.resolution_x, sc.render.resolution_y = im.size; sc.cycles.samples = 1; sc.view_settings.view_transform = 'Standard'; sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90; sc.render.filepath = arq
    cam = sc.camera; oc = [o for o in sc.objects if not o.hide_render]
    for o in oc: o.hide_render = True
    bpy.ops.render.render(write_still=True)
    for o in oc: o.hide_render = False
    sc.compositing_node_group = None
cena.camera(*CAM); sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
if MODO in ('assar', 'casca'):
    sc.render.bake.use_pass_direct = sc.render.bake.use_pass_indirect = True; sc.render.bake.use_pass_color = False; sc.render.bake.margin = 6; am = 128
    for g, o in J.items():
        if MODO == 'casca' and g != 'casca': continue
        t0 = time.time(); im = bpy.data.images.new('luz_' + g, TAM[g], TAM[g], float_buffer=True, alpha=False); im.colorspace_settings.name = 'Linear Rec.709'
        for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n; n.name = 'ALVO'
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; o.data.uv_layers.active = o.data.uv_layers['Luz']; sc.cycles.samples = am; sc.cycles.use_denoising = False; bpy.ops.object.bake(type='DIFFUSE')
        for m in o.data.materials: m.node_tree.nodes.remove(m.node_tree.nodes['ALVO'])
        a = np.empty(TAM[g] ** 2 * 4, np.float32); im.pixels.foreach_get(a); r_ = a.reshape(-1, 4)[:, :3]; print('LUZ', g, round(time.time() - t0), 's média', r_[r_.sum(1) > 0].mean().round(3), 'p99', np.percentile(r_, 99).round(2), flush=True)
        a.reshape(-1, 4)[:, :3] = np.clip(r_ * .5, 0, 1); im.pixels.foreach_set(a); im.update(); np.save(f'{S}/luz_{g}.npy', a.astype(np.float16)); denoise(im, f'{SAI}/luz_{g}.jpg')
    if MODO == 'assar': c = bpy.data.cameras.new('pano'); c.type = 'PANO'; c.panorama_type = 'EQUIRECTANGULAR'; k = bpy.data.objects.new('pano', c); sc.collection.objects.link(k); k.location = (3.2, 3.9, 1.25); k.rotation_euler = (math.radians(90), 0, math.radians(-90)); sc.camera = k; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = 2048, 1024; sc.cycles.samples = 96; sc.render.filepath = SAI + '/reflexo.jpg'; bpy.ops.render.render(write_still=True)
for o in J.values(): o.data.uv_layers.active_index = 0; o.data.uv_layers[0].active_render = True
bpy.ops.object.select_all(action='DESELECT')
for o in J.values(): o.select_set(True)
bpy.ops.export_scene.gltf(filepath=S + '/escritorio_bruto.glb', use_selection=True, export_format='GLB', export_texcoords=True, export_yup=True, export_apply=False, export_animations=False, export_image_format='AUTO')
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('../entrega/escritorio.blend')); print('PRONTO', os.path.getsize(S + '/escritorio_bruto.glb'))
