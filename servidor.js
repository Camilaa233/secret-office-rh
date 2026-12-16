// Servidor do escritório: entrega a página e os arquivos 3D. Não usa banco de dados.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = dirname(fileURLToPath(import.meta.url)), PORTA = Number(process.env.PORT || 3000), VERSAO = Date.now().toString(36);
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.wasm': 'application/wasm' };
const PASTAS = [['/vendor/three/', join(RAIZ, 'node_modules/three/')], ['/', join(RAIZ, 'public/')]];
const INDEX = readFileSync(join(RAIZ, 'public/index.html'), 'utf8').replaceAll('__V__', VERSAO);

const servidor = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Referrer-Policy', 'same-origin');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD' }); return res.end(); }
  let caminho; try { caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch { res.writeHead(400); return res.end(); }
  if (caminho === '/saude') return res.end('ok');
  if (caminho === '/' || caminho === '/index.html') {
    const nonce = randomBytes(12).toString('base64');
    res.writeHead(200, { 'Content-Type': TIPOS['.html'], 'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'self'; script-src 'self' 'nonce-${nonce}' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' data: blob:; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'` });
    return res.end(INDEX.replaceAll('__NONCE__', nonce));
  }
  for (const [prefixo, pasta] of PASTAS) {
    if (!caminho.startsWith(prefixo)) continue;
    const alvo = normalize(join(pasta, caminho.slice(prefixo.length))); if (!alvo.startsWith(pasta)) break;
    try {
      const s = await stat(alvo); if (!s.isFile()) break;
      const longo = prefixo !== '/' || /\.(glb|jpg|png|woff2)$/.test(alvo);
      res.writeHead(200, { 'Content-Type': TIPOS[extname(alvo)] || 'application/octet-stream', 'Content-Length': s.size, 'Cache-Control': longo ? 'public, max-age=604800' : 'no-cache' });
      return res.end(req.method === 'HEAD' ? undefined : await readFile(alvo));
    } catch { break; }
  }
  if (!extname(caminho)) { res.writeHead(302, { Location: '/' }); return res.end(); } // endereços antigos voltam para o começo
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Não encontrado');
});
servidor.listen(PORTA, () => console.log(`Escritório no ar na porta ${PORTA}`));
