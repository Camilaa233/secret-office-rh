// O que se mexe no RH: o trenzinho em volta da árvore e os ponteiros do relógio, com a hora de verdade.
import * as THREE from 'three';

const P = (x, y, z = 0) => new THREE.Vector3(x, z, -y);
export function darVida(sala) {
  const g = sala.grupo, tinta = new THREE.MeshBasicMaterial({ color: '#3a1e0b' });
  const ponteiro = (comp, larg) => { const p = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(larg, comp, .003), tinta); m.position.y = comp * .4; p.add(m); p.position.copy(P(2.59, 8.169, 2.02)); g.add(p); return p; };
  const hora = ponteiro(.085, .011), minuto = ponteiro(.125, .007);
  g.add(new THREE.HemisphereLight('#ffffff', '#d9c2a6', 1.6)); const sol = new THREE.DirectionalLight('#fff8ee', 1.7); sol.position.set(3, 4, -1); g.add(sol); // só o trenzinho usa estas lâmpadas

  const peca = (n) => { const p = new THREE.Group(), o = sala.trem.getObjectByName(n); p.add(o); g.add(p); return p; }; peca('trem_trilho');
  const trem = [['trem_loco', 0], ['trem_vagao1', .195], ['trem_vagao2', .365]].map(([n, atras]) => ({ o: peca(n), atras }));
  const C = [.80, 2.95], RX = .70, RY = .66, sg = (v) => Math.sign(v) * Math.abs(v) ** .8, N = 400, volta = [], marcos = [0];
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2; volta.push(P(C[0] + sg(Math.cos(a)) * RX, C[1] + sg(Math.sin(a)) * RY, .0215)); if (i) marcos.push(marcos[i - 1] + volta[i].distanceTo(volta[i - 1])); }
  const L = marcos[N], noTrilho = (s) => { s = ((s % L) + L) % L; let a = 0, b = N; while (b - a > 1) { const m = (a + b) >> 1; if (marcos[m] <= s) a = m; else b = m; } return volta[a].clone().lerp(volta[b], (s - marcos[a]) / (marcos[b] - marcos[a] || 1)); };
  let s = 0;
  return (dt, calmo) => {
    const d = new Date(), m = d.getMinutes() + d.getSeconds() / 60; minuto.rotation.z = -m / 30 * Math.PI; hora.rotation.z = -(d.getHours() % 12 + m / 60) / 6 * Math.PI;
    if (!calmo) s += dt * .16;
    for (const v of trem) { const a = noTrilho(s - v.atras + .05), b = noTrilho(s - v.atras - .05); v.o.position.copy(a).add(b).multiplyScalar(.5); v.o.rotation.y = Math.atan2(-(a.z - b.z), a.x - b.x); }
  };
}
