# Mini-reto: Restaurantes de Euskadi

**Proyecto:** restaurantes01 — Mesa Euskadi  
**Módulo:** Desarrollo de Interfaces · 2.º DAM  
**Alumno/a:** Hajar Nassit  
**Compañero/a:** ____________________ (completar antes de entregar)

## Objetivo

Crear una aplicación Angular en castellano para consultar el directorio de establecimientos de restauración de Euskadi con los datos aportados en el reto. El usuario puede buscar por municipio, consultar una tabla paginada, aplicar filtros encadenados, acceder a la ficha de cada establecimiento y descubrir uno al azar.

## Paso 0. Crear el proyecto

El proyecto sigue la estructura que genera Angular CLI con componentes standalone, CSS, sin SSR. Se utiliza Angular 20.3, Bootstrap 5.3.8 y la detección de cambios zoneless. Los estilos de Bootstrap se importan desde npm en `angular.json`.

```typescript
// app.config.ts
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(),
    provideRouter(routes, withInMemoryScrolling({
      scrollPositionRestoration: 'enabled'
    }))
  ]
};
```

## Paso 1. Comprobar JSON Server

Se copió el fichero entregado como `public/restaurantes.json` sin modificar contenido. Se ejecuta:

```bash
npm run api
# equivale a: json-server public/restaurantes.json
```

La ruta `http://localhost:3000/locations` devuelve un array de **712 restaurantes** con un `id` de tipo string generado por json-server.

**Pregunta:** ¿Qué cambió en el archivo?

El fichero preparado contiene un objeto raíz con una propiedad `locations` cuyo valor es la lista de restaurantes:

```json
{
  "locations": [
    { "documentName": "Agorregi", "municipality": "Donostia / San Sebastián" }
  ]
}
```

JSON Server necesita un objeto cuyas claves identifiquen los recursos: la clave `locations` crea el endpoint `/locations`. Si la descarga original fuera únicamente un array, habría que envolverlo así. No se ha descargado nuevamente el catálogo original, por lo que no se afirma qué otros cambios pudo hacer el profesor.

**Diferencia con el enunciado:** el PDF esperaba 711 registros, pero este archivo contiene 712. No se eliminaron registros artificialmente para igualar la cifra. Asimismo, los territorios en el fichero actual son:

| Territorio normalizado | Registros |
|---|---:|
| Araba/Álava | 164 |
| Bizkaia | 208 (207 Bizkaia + 1 BIZKAIA) |
| Gipuzkoa | 339 (338 Gipuzkoa + 1 GIPUZKOA) |
| Sin territorio | 1 |
| Total | 712 |

El PDF indicaba 163, 212 y 335, respectivamente. El select muestra exclusivamente los tres territorios válidos; el registro sin territorio se muestra en «Toda Euskadi».

Se fijó json-server 1.0.0-beta.15. Durante las pruebas, beta.3 asignaba ids de cuatro caracteres y producía colisiones con este volumen de datos; beta.15 genera identificadores más largos. Se comprobó que los 712 ids eran distintos en la ejecución de prueba.

## Paso 2. Comprobar la carpeta public

Con `npm start`, se comprobó que `http://localhost:4200/restaurantes.json` devuelve el objeto original. El código de la aplicación **no lee directamente esta URL**: usa exclusivamente HttpClient contra json-server.

**Pregunta:** ¿Qué problema tiene public?

El archivo pesa 1.377.655 bytes (aprox. 1,38 MB o 1,31 MiB). Angular copia el contenido de `public/` al directorio del build (`dist/restaurantes01/browser/`), incluso si no lo usa el frontend. Esto aumenta el tamaño desplegado y permite acceder al JSON completo mediante una URL. Para un entorno real, debería mantenerse fuera de los archivos públicos si se usa una API.

## Paso 3. Modelo de datos

Se generó `src/app/restaurante.ts` con Quicktype (su motor local, utilizando la respuesta de json-server). Se desactivó la inferencia de mapas, enums y conversión de cadenas numéricas/booleanas para reflejar los campos reales, no interpretaciones.

Ejemplo de campos (el archivo del proyecto contiene todos):

```typescript
export interface Restaurante {
    documentName: string;
    documentDescription: string;
    locality: string;
    municipality: string;
    territory: string;
    phone?: string;
    address?: string;
    web: string;
    restorationType: string;
    latwgs84: string;
    lonwgs84: string;
    id: string;
    // Resto de campos en restaurante.ts
}
```

**Pregunta:** ¿Todos los registros tienen todos los campos?

No. En el fichero actual, 13 no tienen la propiedad `phone` y 7 no tienen `address`. Son opcionales y se representan con `?`. Otros campos existen, pero pueden contener una cadena vacía; eso no los hace opcionales. Las coordenadas y los códigos son strings, incluida la cadena vacía de los datos ausentes. El id se añade en la API y no existe en el fichero original.

## Paso 4. Servicio y consola

El servicio `Restaurantes` centraliza las peticiones HTTP. Los dos métodos devuelven un Observable tipado. El componente se suscribe y guarda la respuesta en un signal.

```typescript
@Injectable({ providedIn: 'root' })
export class Restaurantes {
  private http = inject(HttpClient);
  private url = 'http://localhost:3000/locations';

  todos(): Observable<Restaurante[]> {
    return this.http.get<Restaurante[]>(this.url);
  }

  uno(id: string): Observable<Restaurante> {
    return this.http.get<Restaurante>(
      this.url + '/' + encodeURIComponent(id)
    );
  }
}
```

En `RestauranteLista.cargar()`:

```typescript
this.servicio.todos().subscribe({
  next: lista => {
    this.restaurantes.set(lista);
    console.log('Restaurantes cargados:', lista.length);
    console.log(lista);
    // Validación de filtros guardados y estado de carga.
  },
  error: () => {
    this.error.set('No se pudo conectar con json-server. Comprueba que está activo en el puerto 3000.');
    this.cargando.set(false);
  }
});
```

## Paso 5. Lista, filtro y contador

`restaurantes = signal<Restaurante[]>([])` guarda la respuesta; los filtros también son signals. Un `computed` devuelve el array filtrado cuando cambian sus dependencias. Se muestra `filtrados().length`. La tabla Bootstrap añade nombre, municipio, territorio, tipo y un enlace «Detalles».

```typescript
export function normalizar(texto: string): string {
  return texto.trim().toLocaleLowerCase('es')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function municipio(r: Restaurante): string {
  return (r.municipality || r.locality || '').trim();
}
```

**Pregunta:** ¿locality o municipality?

Se utiliza `municipality` como municipio administrativo. `locality` está vacío en 173 registros y en algunos contiene un barrio (p. ej. Igeldo). `municipality` solo queda vacío en un registro; cuando falta, se emplea `locality` como respaldo. La búsqueda funciona sin distinguir mayúsculas ni tildes y «getxo» encuentra 19 restaurantes.

## Paso 6. Detalle y rutas

La ruta `detalle/:id` utiliza `ActivatedRoute.paramMap`. El detalle consulta la API por el id actual, de modo que funciona al pulsar F5 mientras se mantiene la misma ejecución de JSON Server. Se contempla el error 404 tras reiniciar la API.

```typescript
export const routes: Routes = [
  { path: '', component: RestauranteLista, title: 'Explorar | Mesa Euskadi' },
  { path: 'detalle/:id',
    loadComponent: () => import('./restaurante-detalle/restaurante-detalle')
      .then(m => m.RestauranteDetalle),
    title: 'Detalle | Mesa Euskadi' },
  { path: '**', redirectTo: '' }
];
```

En la plantilla:

```html
<a [routerLink]="['/detalle', r.id]">Detalles</a>
```

Y en el detalle:

```typescript
this.ruta.paramMap.pipe(
  switchMap(parametros => {
    const id = parametros.get('id') || '';
    return this.servicio.uno(id);
  })
).subscribe(r => this.restaurante.set(r));
```

El código real incluye manejo de errores, estado de carga y cancelación con `takeUntilDestroyed`. Se presentan nombre, descripción, municipio, dirección y teléfono. Si falta un dato de contacto, se muestra «No disponible». El logo y el enlace de regreso llevan al inicio.

## Paso 7. Paginación

Se importó `NgxPaginationModule` y se aplica el pipe sobre los resultados filtrados, no sobre el array original:

```html
@for (r of filtrados() | paginate: {
    itemsPerPage: porPagina, currentPage: pagina()
  }; track r.id) {
  <!-- fila de la tabla -->
}
<pagination-controls
  (pageChange)="cambiarPagina($event)"
  previousLabel="Anterior" nextLabel="Siguiente">
</pagination-controls>
```

`pagina = signal(1)`. Cada cambio de filtro llama a `reiniciarPagina()`, que fija la página a 1. Se muestran 10 resultados por página.

## Pasos 8 y 9. Selects dependientes

Se eliminan duplicados según el texto normalizado y se ordenan con `localeCompare`. Se normalizan variantes de los territorios; no aparecen duplicados correspondientes a mayúsculas.

```typescript
export function territorio(r: Restaurante): string {
  const valor = normalizar(r.territory || '');
  if (valor.includes('bizkaia')) return 'Bizkaia';
  if (valor.includes('gipuzkoa')) return 'Gipuzkoa';
  if (valor.includes('araba') || valor.includes('alava')) return 'Araba/Álava';
  return '';
}

export function opciones(valores: string[]): string[] {
  const unicos = new Map<string, string>();
  for (const valor of valores) {
    if (valor && !unicos.has(normalizar(valor))) {
      unicos.set(normalizar(valor), valor);
    }
  }
  return [...unicos.values()].sort((a, b) => a.localeCompare(b, 'es'));
}
```

Primero se genera la lista por territorio y, desde ella, se obtienen los posibles municipios. Al cambiar de territorio, se vacía la selección de municipio.

```typescript
readonly porTerritorio = computed(() => {
  const seleccionado = this.territorioElegido();
  return this.restaurantes().filter(
    r => !seleccionado || territorio(r) === seleccionado
  );
});
readonly municipios = computed(
  () => opciones(this.porTerritorio().map(municipio))
);

cambiarTerritorio(valor: string): void {
  this.territorioElegido.set(valor);
  this.municipioElegido.set('');
  this.reiniciarPagina();
}
```

## Paso 10. Web del restaurante

Se valida la URL (solo HTTP/HTTPS) y se muestra el enlace en una pestaña nueva únicamente si existe una web válida. `rel="noopener noreferrer"` evita que la página externa tenga acceso a la ventana original.

```html
@if (urlWeb(r)) {
  <a [href]="urlWeb(r)" target="_blank" rel="noopener noreferrer">
    Visitar web
  </a>
}
```

## Paso 11. Google Maps

Se utilizan `latwgs84` y `lonwgs84`. Si falta alguno, o no tiene un valor numérico dentro del rango válido, no se muestra el enlace.

```typescript
export function urlMapa(r: Restaurante): string {
  if (!r.latwgs84?.trim() || !r.lonwgs84?.trim()) return '';
  const lat = Number(r.latwgs84);
  const lon = Number(r.lonwgs84);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)
      || Math.abs(lat) > 90 || Math.abs(lon) > 180) return '';
  return 'https://www.google.com/maps/search/?api=1&query='
    + encodeURIComponent(lat + ',' + lon);
}
```

El botón usa `target="_blank"`. No se necesita una clave de Google Maps.

## Paso 12. Restaurante al azar

Se toma el array filtrado solo por territorio, independientemente de los filtros de municipio y tipo, como solicita el enunciado. Si no existen candidatos, se desactiva el botón.

```typescript
aleatorio(): void {
  const candidatos = this.porTerritorio();
  if (candidatos.length === 0) return;
  const indice = Math.floor(Math.random() * candidatos.length);
  this.guardarFiltros();
  this.router.navigate(['/detalle', candidatos[indice].id]);
}
```

## Aportaciones personales

- Filtro por tipo de establecimiento, incluyendo sidrerías, asadores y bodegas.
- Orden por nombre ascendente y descendente.
- Conservación de filtros y página al volver de un detalle, mediante localStorage. **No se guarda ningún id**.
- Estado de carga, error con opción de reintentar y ausencia de resultados.
- Interfaz adaptable: en móvil, la tabla adopta un formato de fichas sin desbordar la página.
- Accesibilidad de formularios, navegación por teclado, estados de foco y movimiento reducido.
- Pruebas automáticas de navegación y filtros con Playwright.
- Diseño propio Mesa Euskadi, con una fotografía ilustrativa generada por IA.

## Inicio y comprobación

Consultar el README y el documento de pruebas. Los cambios se organizaron en commits lógicos por bloques de funcionalidad; el historial está disponible en el bundle Git incluido. Son commits de revisión de la implementación, no una prueba de tiempos individuales de trabajo.

## Limitaciones

Los datos se muestran tal como llegaron, con sus descripciones a veces abreviadas. No se certifica que los restaurantes sigan abiertos ni que las distinciones o enlaces externos estén actualizados. Se verificaron los atributos de los enlaces, no la disponibilidad comercial de cada web. Si se reinicia json-server, hay que navegar desde la lista para recuperar los ids nuevos.
