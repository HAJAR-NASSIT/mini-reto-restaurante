import { Restaurante } from './restaurante';

// Funciones reutilizadas en la lista y el detalle.
export function normalizar(texto: string): string {
  return texto.trim().toLocaleLowerCase('es').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function territorio(r: Restaurante): string {
  const valor = normalizar(r.territory || '');
  if (valor.includes('bizkaia')) return 'Bizkaia';
  if (valor.includes('gipuzkoa')) return 'Gipuzkoa';
  if (valor.includes('araba') || valor.includes('alava')) return 'Araba/Álava';
  return '';
}

export function municipio(r: Restaurante): string {
  // municipality identifica el municipio administrativo; locality puede ser un barrio.
  return (r.municipality || r.locality || '').trim();
}

export function tipo(r: Restaurante): string {
  const valor = (r.restorationType || '').trim();
  return normalizar(valor) === 'sidreria' ? 'Sidrería' : valor;
}

export function opciones(valores: string[]): string[] {
  const unicos = new Map<string, string>();
  for (const valor of valores) {
    if (valor && !unicos.has(normalizar(valor))) unicos.set(normalizar(valor), valor);
  }
  return [...unicos.values()].sort((a, b) => a.localeCompare(b, 'es'));
}

export function urlWeb(r: Restaurante): string {
  const valor = (r.web || '').trim();
  if (!valor) return '';
  try {
    const url = new URL(/^www\./i.test(valor) ? 'https://' + valor : valor);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* No se crea un enlace inválido. */ }
  return '';
}

export function urlMapa(r: Restaurante): string {
  if (!r.latwgs84?.trim() || !r.lonwgs84?.trim()) return '';
  const lat = Number(r.latwgs84);
  const lon = Number(r.lonwgs84);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return '';
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lat + ',' + lon);
}
