// Palco 3D: renderizador, câmera na altura dos olhos e laço de animação com nitidez adaptativa.
import * as THREE from 'three';

export const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function criarPalco(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' }); } catch { return null; }
  const movel = matchMedia('(max-width: 820px), (pointer: coarse)').matches, gl = renderer.getContext();
  const placa = (() => { try { const e = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { return ''; } })();
  const integrada = /Intel(?!.*Arc)|SwiftShader|Basic Render|Vega \d+ |Radeon\(TM\) Graphics/i.test(placa), fraco = movel || integrada || (navigator.hardwareConcurrency || 4) <= 4;
  let escala = Math.min(devicePixelRatio || 1, movel ? 1.5 : fraco ? 1 : 2);
  renderer.setPixelRatio(escala); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.LinearToneMapping;
  renderer.localClippingEnabled = true;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#2a1a10'); scene.environmentIntensity = .75;
  const camera = new THREE.PerspectiveCamera(60, 1, .04, 40); camera.rotation.order = 'YXZ';
  const quadros = new Set(); let antes = performance.now(), lentos = 0;

  function ajustar() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = w >= h ? 60 : 76; camera.updateProjectionMatrix(); // em pé, a lente abre mais
  }
  addEventListener('resize', ajustar); ajustar();
  renderer.setAnimationLoop(() => {
    const agora = performance.now(), dt = Math.min((agora - antes) / 1000, .1); antes = agora;
    for (const f of quadros) f(dt, agora / 1000);
    renderer.render(scene, camera);
    // se o aparelho não acompanha, diminui a nitidez em vez de travar
    if (dt > .045) { if (++lentos > 40 && escala > .75) { escala = Math.max(.75, escala - .25); renderer.setPixelRatio(escala); ajustar(); lentos = 0; } } else lentos = Math.max(0, lentos - 1);
  });
  return { renderer, scene, camera, movel, fraco, aoQuadro: (f) => quadros.add(f) };
}
