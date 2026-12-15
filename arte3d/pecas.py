# Construtores de malha usados nas roupas, no cabelo e nos acessórios.
import bpy, bmesh, math, numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
def obj(nome, V, F, material=None, uv=None, cor=None, liso=True):
    me = bpy.data.meshes.new(nome); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); o = bpy.data.objects.new(nome, me); bpy.context.scene.collection.objects.link(o)
    if material: me.materials.append(material)
    if uv is not None:
        l = me.uv_layers.new(name='UVMap'); uv = np.asarray(uv); ix = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', ix); l.data.foreach_set('uv', uv[ix].astype(np.float32).ravel())
    if cor is not None: pintar(o, cor)
    me.polygons.foreach_set('use_smooth', [liso] * len(me.polygons)); me.update(); return o
def pintar(o, cor):
    c = o.data.color_attributes.get('Cor') or o.data.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT'); cor = np.asarray(cor, np.float32)
    if cor.ndim == 1: cor = np.tile(cor, (len(o.data.vertices), 1))
    if cor.shape[1] == 3: cor = np.hstack([cor, np.ones((len(cor), 1), np.float32)])
    c.data.foreach_set('color', cor.ravel()); o.data.color_attributes.active_color = c
def coords(o): P = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('co', P); return P.reshape(-1, 3).astype(float)
def mover(o, P): o.data.vertices.foreach_set('co', np.asarray(P, np.float32).ravel()); o.data.update()
def aplicar(o):
    dg = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); v = o.data; o.modifiers.clear(); o.data = m; m.name = o.name
    for p in m.polygons: p.use_smooth = True
    return o
def subdiv(o, n=1): m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = n; return aplicar(o)
def espessura(o, e, desl=-1): m = o.modifiers.new('e', 'SOLIDIFY'); m.thickness = e; m.offset = desl; return aplicar(o)
def bvh(objs):
    V = []; F = []
    for o in objs: n = len(V); V += [o.matrix_world @ v.co for v in o.data.vertices]; F += [[n + i for i in p.vertices] for p in o.data.polygons]
    return BVHTree.FromPolygons(V, F)
def grade(nome, P, material, fechar_u=False, uv_esc=None, inverter=False):  # P[v][u] pontos -> malha de quadriláteros
    P = np.asarray(P, float); nv, nu = P.shape[:2]; F = []
    for v in range(nv - 1):
        for u in range(nu if fechar_u else nu - 1): f = (v * nu + u, v * nu + (u + 1) % nu, (v + 1) * nu + (u + 1) % nu, (v + 1) * nu + u); F.append(f[::-1] if inverter else f)
    du = np.concatenate([np.zeros((nv, 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1).mean(0); dv = np.concatenate([np.zeros((1, nu)), np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=2), 0)], 0).mean(1)
    e = uv_esc or 8; uv = np.stack(np.broadcast_arrays(du[None] * e, dv[:, None] * e), 2).reshape(-1, 2); return obj(nome, P.reshape(-1, 3), F, material, uv)
def curva(P, n, fechada=False):  # reamostra com Catmull-Rom
    P = np.asarray(P, float); m = len(P); out = []
    for t in np.linspace(0, m if fechada else m - 1, n, endpoint=not fechada):
        i = int(t); 
        if not fechada: i = min(i, m - 2)
        f = t - i; q = [P[(i + k) % m] if fechada else P[min(max(i + k, 0), m - 1)] for k in (-1, 0, 1, 2)]
        out.append(.5 * (2 * q[1] + (q[2] - q[0]) * f + (2 * q[0] - 5 * q[1] + 4 * q[2] - q[3]) * f * f + (-q[0] + 3 * q[1] - 3 * q[2] + q[3]) * f ** 3))
    return np.array(out)
def tubo(nome, P, raio, material, lados=10, fechado=False, achat=1.0, cima=None, cor=None, uvu=1, uvv=4):
    """Tubo ao longo de P; raio pode variar; achat = espessura/largura; cima = direção da espessura em cada ponto."""
    P = np.asarray(P, float); n = len(P); raio = np.broadcast_to(np.asarray(raio, float), n); T = np.gradient(P, axis=0)
    if fechado: T = np.roll(P, -1, 0) - np.roll(P, 1, 0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-9
    if cima is None:
        N = np.zeros_like(P); a = np.array([0, 0, 1.]) if abs(T[0][2]) < .9 else np.array([1., 0, 0]); N[0] = a
        for i in range(n): a = N[i - 1] if i else a; a = a - T[i] * (a @ T[i]); N[i] = a / (np.linalg.norm(a) + 1e-9)
    else: N = np.asarray(cima, float); N = N - T * (N * T).sum(1, keepdims=True); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-9
    B = np.cross(T, N); V = []; uv = []; C = []; L = lados if fechado or True else lados
    for i in range(n):
        for k in range(L + 1):
            a = 2 * math.pi * k / L; V.append(P[i] + B[i] * math.cos(a) * raio[i] + N[i] * math.sin(a) * raio[i] * achat); uv.append((k / L * uvu, i / (n - 1) * uvv))
            if cor is not None: C.append(cor[i])
    F = []
    for i in range(n if fechado else n - 1):
        for k in range(L): j = (i + 1) % n; F.append((i * (L + 1) + k, i * (L + 1) + k + 1, j * (L + 1) + k + 1, j * (L + 1) + k))
    if not fechado: F.append(tuple(range(L))[::-1]); F.append(tuple((n - 1) * (L + 1) + k for k in range(L)))
    o = obj(nome, V, F, material, uv, C if cor is not None else None)
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
def recorte(nome, o, faces, material):  # copia um conjunto de faces como nova malha
    usados = sorted({v for f in faces for v in o.data.polygons[f].vertices}); ix = {v: i for i, v in enumerate(usados)}
    return obj(nome, [o.data.vertices[v].co.copy() for v in usados], [[ix[v] for v in o.data.polygons[f].vertices] for f in faces], material), usados
def normais(o): N = np.empty(len(o.data.vertices) * 3, np.float32); o.data.vertices.foreach_get('normal', N); return N.reshape(-1, 3).astype(float)
def alisar(o, it, f=.5, borda=False):
    P = coords(o); n = len(P); E = np.array([e.vertices[:] for e in o.data.edges]); cont = np.zeros(n)
    import collections; c = collections.Counter(k for p in o.data.polygons for k in p.edge_keys); b = {v for k, q in c.items() if q == 1 for v in k}
    np.add.at(cont, E[:, 0], 1); np.add.at(cont, E[:, 1], 1); liv = np.array([borda or i not in b for i in range(n)])
    for _ in range(it): M = np.zeros_like(P); np.add.at(M, E[:, 0], P[E[:, 1]]); np.add.at(M, E[:, 1], P[E[:, 0]]); M /= cont[:, None]; P += (M - P) * (f * liv)[:, None]
    mover(o, P)
def uv_cilindro(o, esc=8, eixo=None):  # tecido sem esticar: mapeia pela superfície em metros
    me = o.data; l = me.uv_layers.get('UVMap') or me.uv_layers.new(name='UVMap'); N = normais(o); P = coords(o)
    for p in me.polygons:
        n = p.normal; k = 0 if abs(n.x) > max(abs(n.y), .0) else 1
        for li in p.loop_indices: v = P[me.loops[li].vertex_index]; l.data[li].uv = ((v[1] if k == 0 else v[0]) * esc, v[2] * esc)
def juntar(nome, objs):
    objs = [o for o in objs if o]; bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    objs[0].name = nome; objs[0].data.name = nome; return objs[0]
