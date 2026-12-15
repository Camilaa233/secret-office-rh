# Utilidades: materiais, luz de estúdio e renderização de conferência.
import bpy, math
from mathutils import Vector
def mat(nome, cor, rug=.5, metal=0, sub=0, **k):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    if isinstance(cor, str):
        h = cor.lstrip('#'); cor = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]; cor = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in cor]
    b.inputs['Base Color'].default_value = (*cor[:3], 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal
    if sub: b.inputs['Subsurface Weight'].default_value = sub; b.inputs['Subsurface Radius'].default_value = (.02, .008, .004); b.inputs['Subsurface Scale'].default_value = 1
    for n, v in k.items(): b.inputs[n.replace('_', ' ')].default_value = v
    return m
def bsdf(m): return next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
def estudio(cor=(.80, .72, .66)):
    sc = bpy.context.scene; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (*cor, 1); bg.inputs[1].default_value = .55
    def area(loc, pot, tam, c, alvo=(0, 0, 1.0)):
        l = bpy.data.lights.new('l', 'AREA'); l.energy = pot; l.size = tam; l.color = c; o = bpy.data.objects.new('l', l); o.location = loc; o.rotation_euler = (Vector(alvo) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    area((-1.8, -2.6, 2.6), 75, 1.6, (1, .92, .82)); area((2.4, -1.8, 1.6), 28, 2, (1, .86, .74)); area((1.0, 2.2, 2.4), 70, 1.2, (1, .93, .85))
def camera(pos, alvo, lente=70):
    sc = bpy.context.scene; c = bpy.data.cameras.new('c'); c.lens = lente; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); o.location = pos; o.rotation_euler = (Vector(alvo) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o; return o
def render(arq, rx=700, ry=900, am=40):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = am; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'; sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = rx; sc.render.resolution_y = ry; sc.render.filepath = arq; bpy.ops.render.render(write_still=True)
