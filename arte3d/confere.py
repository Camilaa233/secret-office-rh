# Conferência só da cabeça, no mesmo enquadramento da referência: frente, três quartos e perfil.
visivel = [f.index for f in pele.data.polygons if min(Q[v][2] for v in f.vertices) > 1.02]; exec(open('arte3d/pelefinal.py', encoding='utf8').read()); corpo_ref.hide_render = True
cena.estudio((1, .95, .90)); bpy.context.scene.view_settings.exposure = .25; z = 1.265; AM = 14
for k, pos in enumerate(((0, -4.6, z), (-2.3, -4.0, z), (4.6, 0, z))): cena.camera(pos, (0, 0 if k < 2 else -.02, z - .01), 275); cena.render(f'{S}/r_{QUEM}_{k + 1}.png', 480, 480, AM)
if os.environ.get('PERTO'): cena.camera((-.9, -4.2, 1.27), (0, 0, 1.225), 330); cena.render(f'{S}/perto_{QUEM}.png', 900, 1000, 24)
