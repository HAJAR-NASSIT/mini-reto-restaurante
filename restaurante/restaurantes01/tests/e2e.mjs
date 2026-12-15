import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const root = resolve('dist/restaurantes01/browser');
const api = spawn(process.execPath, ['node_modules/json-server/lib/bin.js', 'public/restaurantes.json', '--host', '127.0.0.1'], { stdio: 'inherit' });
const server = createServer(async (req, res) => {
  try {
    let path = resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname));
    if (path !== root && !path.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if (!extname(path)) path = resolve(root, 'index.html');
    const mime = { '.js':'text/javascript', '.css':'text/css', '.html':'text/html', '.json':'application/json', '.webp':'image/webp' };
    res.setHeader('content-type', mime[extname(path)] || 'application/octet-stream');
    res.end(await readFile(path));
  } catch { res.writeHead(404).end(); }
});
const waitApi = async () => {
  for (let i=0;i<50;i++) {
    try { const r = await fetch('http://127.0.0.1:3000/locations'); if(r.ok) return r.json(); } catch {}
    await new Promise(r=>setTimeout(r,200));
  }
  throw Error('API no disponible');
};

let browser;
try {
  await new Promise(r=>server.listen(4200, '127.0.0.1', r));
  const data = await waitApi();
  assert.equal(data.length, 712);
  assert.equal(new Set(data.map(r=>r.id)).size,712);
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true, args:['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const base = 'http://127.0.0.1:4200';
  const count = async n => { await page.getByRole('status').filter({hasText: n+' restaurantes encontrados'}).waitFor(); };
  await page.goto(base);
  await count(712);
  assert.equal(await page.locator('tbody tr').count(),10);
  assert.equal(await page.locator('#territorio option').count(),4);
  const publicJson = await page.request.get(base+'/restaurantes.json');
  assert.equal((await publicJson.json()).locations.length,712);
  await page.screenshot({path:'tests/inicio.png', fullPage:true});
  console.log('OK: API, JSON público, 712 resultados, 10 por página y 3 territorios.');
  await page.locator('.ngx-pagination .pagination-next a').click();
  await page.getByText('Página 2 de 72', {exact:true}).waitFor();
  await page.locator('#busqueda').fill('GETXO');
  await count(19);
  await page.getByText('Página 1 de 2', {exact:true}).waitFor();
  assert.equal(await page.locator('tbody tr').count(),10);
  await page.locator('#busqueda').fill('getxo');
  await count(19);
  await page.getByRole('button',{name:'Limpiar filtros'}).click();
  await count(712);
  await page.locator('#territorio').selectOption('Bizkaia');
  await count(208);
  assert.equal(await page.locator('#municipio option').filter({hasText:'Getxo'}).count(),1);
  assert.equal(await page.locator('#municipio option').filter({hasText:'Donostia / San Sebastián'}).count(),0);
  await page.locator('#municipio').selectOption('Getxo');
  await count(19);
  await page.locator('#territorio').selectOption('Gipuzkoa');
  await count(339);
  assert.equal(await page.locator('#municipio').inputValue(),'');
  console.log('OK: búsqueda sin mayúsculas, paginación, selects dependientes y reset.');
  await page.locator('#tipo').selectOption('Sidrería');
  assert.ok(await page.locator('tbody tr').count()>0);
  await page.locator('#orden').selectOption('az');
  await page.locator('tbody tr a').first().click();
  await page.waitForURL('**/detalle/**');
  const nombre = await page.locator('.detail-title h1').innerText();
  await page.reload();
  await page.locator('.detail-title h1').waitFor();
  assert.equal(await page.locator('.detail-title h1').innerText(),nombre);
  await page.screenshot({path:'tests/detalle.png',fullPage:true});
  await page.getByRole('link',{name:'Volver a los restaurantes'}).click();
  await page.locator('tbody tr').first().waitFor();
  assert.equal(await page.locator('#territorio').inputValue(),'Gipuzkoa');
  assert.equal(await page.locator('#tipo').inputValue(),'Sidrería');
  assert.equal(await page.locator('#orden').inputValue(),'az');
  await page.getByRole('button',{name:'Sorpréndeme'}).click();
  await page.locator('.detail-title').waitFor();
  assert.match(await page.locator('.detail-title').innerText(),/Gipuzkoa/);
  const r = data.find(x=>x.web && x.latwgs84 && x.lonwgs84);
  await page.goto(base+'/detalle/'+r.id);
  await page.locator('.detail-title').waitFor();
  assert.equal(await page.getByRole('link',{name:'Visitar web'}).getAttribute('target'),'_blank');
  assert.equal(await page.getByRole('link',{name:'Ver en Google Maps'}).getAttribute('target'),'_blank');
  assert.match(await page.getByRole('link',{name:'Ver en Google Maps'}).getAttribute('href'),/google\.com\/maps\/search/);
  const missing = data.find(x=>!x.web && !x.latwgs84 && !x.lonwgs84);
  assert.ok(missing);
  await page.goto(base+'/detalle/'+missing.id);
  await page.locator('.detail-title').waitFor();
  assert.equal(await page.getByRole('link',{name:'Visitar web'}).count(),0);
  assert.equal(await page.getByRole('link',{name:'Ver en Google Maps'}).count(),0);
  await page.goto(base+'/detalle/id-que-no-existe');
  await page.getByRole('heading',{name:'Restaurante no disponible'}).waitFor();
  console.log('OK: tipo, orden, F5, filtros guardados, azar, enlaces y datos ausentes.');
  await page.goto(base);
  await page.locator('#busqueda').waitFor();
  await page.getByRole('button',{name:'Limpiar filtros'}).click();
  await count(712);
  await page.locator('#busqueda').fill('no-existe-123456');
  await count(0);
  await page.getByRole('heading',{name:'No hay coincidencias'}).waitFor();
  await page.getByRole('button',{name:'Ver todos'}).click();
  await count(712);
  for (const width of [375,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth), 'Desbordamiento a '+width);
    if(width === 375) await page.screenshot({path:'tests/movil.png',fullPage:true});
  }
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('OK: estado vacío, adaptación móvil/tablet/escritorio y sin errores de ejecución.');
} finally {
  if(browser) await browser.close();
  api.kill();
  server.close();
}
