// Palco 3D compartilhado: renderizador, câmera com movimentos suaves, luz ambiente e laço de animação.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export const facil = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const prefs = {
  get reduzido() { try { return localStorage.getItem('so_reduzir') === '1' || (localStorage.getItem('so_reduzir') === null && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch { return false; } },
  set reduzido(v) { try { localStorage.setItem('so_reduzir', v ? '1' : '0'); } catch { /* sem armazenamento */ } },
};

export function criarPalco(canvas) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); }
  catch { return null; }
  const movel = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
  const gl = renderer.getContext(), placa = (() => { try { const e = gl.getExtension('WEBGL_debug_renderer_info'); return String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch { return ''; } })();
  const integrada = /Intel(?!.*Arc)|SwiftShader|Basic Render|Vega \d+ |Radeon\(TM\) Graphics/i.test(placa); // vídeo integrado: usa os modelos leves
  const fraco = movel || integrada || (navigator.hardwareConcurrency || 4) <= 4;
  let escala = Math.min(devicePixelRatio || 1, movel ? 1.5 : fraco ? 1 : 2);
  renderer.setPixelRatio(escala);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.45;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.05, 60), fovDe = (olhar) => olhar.fov || 24; // cada vista leva a própria abertura de lente em olhar.fov
  const alvo = new THREE.Vector3();
  let voo = null;
  const quadros = new Set();
  let antes = performance.now();
  let tempo = 0, lentos = 0, parado = false, impar = false;

  function ajustar() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', ajustar); ajustar();

  function quadro() {
    if (parado) return;
    requestAnimationFrame(quadro);
    const agora = performance.now(), dt = Math.min((agora - antes) / 1000, 0.1); antes = agora; tempo += dt;
    if (voo) {
      voo.t += dt / voo.dur; const k = facil(Math.min(1, voo.t));
      camera.position.lerpVectors(voo.p0, voo.p1, k); alvo.lerpVectors(voo.a0, voo.a1, k); camera.fov = voo.f0 + (voo.f1 - voo.f0) * k; camera.updateProjectionMatrix();
      if (voo.t >= 1) { const fim = voo.fim; voo = null; fim?.(); }
    }
    camera.lookAt(alvo);
    for (const f of quadros) f(tempo, dt);
    if (fraco) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = impar = !impar; } // aparelho simples: sombra em quadros alternados
    renderer.render(scene, camera);
    // Resolução adaptativa: se o aparelho não acompanha, diminui a nitidez em vez de travar.
    if (dt > 0.045) { if (++lentos > 40 && escala > 0.75) { escala = Math.max(0.75, escala - 0.25); renderer.setPixelRatio(escala); ajustar(); lentos = 0; } } else lentos = Math.max(0, lentos - 1);
  }
  requestAnimationFrame(quadro);

  const api = {
    sala: scene.environment, // reflexos neutros para as cenas especiais
    renderer, scene, camera, alvo, movel, fraco,
    aoQuadro(f) { quadros.add(f); return () => quadros.delete(f); },
    /** Leva a câmera até uma posição olhando para um ponto. Devolve uma promessa que termina na chegada. */
    voar(pos, olhar, dur = 1.4) {
      return new Promise((ok) => {
        if (prefs.reduzido || dur <= 0) { api.posicionar(pos, olhar); return ok(); }
        voo = { p0: camera.position.clone(), p1: pos.clone(), a0: alvo.clone(), a1: olhar.clone(), f0: camera.fov, f1: fovDe(olhar), t: 0, dur, fim: ok };
      });
    },
    posicionar(pos, olhar) { camera.position.copy(pos); alvo.copy(olhar); camera.lookAt(alvo); camera.fov = fovDe(olhar); camera.updateProjectionMatrix(); voo = null; },
    ajustar,
    foto() { renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera); return canvas.toDataURL('image/png'); },
    parar() { parado = true; },
  };
  return api;
}
