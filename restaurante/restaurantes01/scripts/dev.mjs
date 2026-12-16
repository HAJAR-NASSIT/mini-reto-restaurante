import { spawn } from 'node:child_process';

// Arrancar los dos servidores usando las dependencias locales del proyecto.
const servidores = [
  spawn(process.execPath, ['node_modules/json-server/lib/bin.js', 'public/restaurantes.json'], { stdio: 'inherit' }),
  spawn(process.execPath, ['node_modules/@angular/cli/bin/ng.js', 'serve'], { stdio: 'inherit' })
];

let cerrando = false;
function cerrar(codigo = 0) {
  if (cerrando) return;
  cerrando = true;
  for (const servidor of servidores) {
    if (servidor.exitCode === null && servidor.signalCode === null) servidor.kill();
  }
  process.exitCode = codigo;
}
for (const servidor of servidores) {
  servidor.on('error', error => { console.error(error.message); cerrar(1); });
  servidor.on('exit', codigo => cerrar(codigo ?? 0));
}
process.on('SIGINT', () => cerrar());
process.on('SIGTERM', () => cerrar());
