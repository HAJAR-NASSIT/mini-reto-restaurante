# Resumen para el examen · Angular

## 1. Modelo + servicio

- Interfaz TypeScript: cada propiedad del JSON con su tipo; `phone?: string` si puede faltar.
- `provideHttpClient()` en app.config.ts.
- `inject(HttpClient)` en el servicio.
- `http.get<T>(url)` devuelve Observable<T>, no directamente T.

```typescript
todos(): Observable<Restaurante[]> {
  return this.http.get<Restaurante[]>(this.url);
}
uno(id: string): Observable<Restaurante> {
  return this.http.get<Restaurante>(this.url + '/' + encodeURIComponent(id));
}
```

**Verificar:** abrir la API en el navegador; si no responde, arrancar json-server.

## 2. Signal + subscribe + computed

```typescript
datos = signal<Restaurante[]>([]);
texto = signal('');
pagina = signal(1);
filtrados = computed(() => {
  const buscar = this.texto().toLowerCase();
  return this.datos().filter(r =>
    r.municipality.toLowerCase().includes(buscar)
  );
});

cargar(): void {
  this.servicio.todos().subscribe(lista => {
    this.datos.set(lista);
  });
}
```

- Leer signal: `datos()`. Modificar: `datos.set(valor)`.
- `computed` deriva el resultado sin modificar los datos originales.
- Contador de resultados: `{{ filtrados().length }}`.
- Al cambiar cualquier filtro: `pagina.set(1)`.

## 3. Select encadenado

1. Crear la lista de territorios sin repetir.
2. Filtrar datos por territorio.
3. Obtener los municipios de ese subconjunto.
4. Si cambia territorio, vaciar el municipio y volver a página 1.
5. Normalizar mayúsculas/variantes antes de comparar.

```typescript
const municipios = [...new Set(lista.map(r => r.municipality))];
municipios.sort((a, b) => a.localeCompare(b, 'es'));
```

Este ejemplo corto funciona con nombres ya normalizados; si hay variantes Bilbao/BILBAO, usar Map con clave normalizada como en `datos.ts`.

## 4. Formularios y tabla

Importar FormsModule y NgxPaginationModule en el componente standalone.

```html
<input [ngModel]="texto()" (ngModelChange)="cambiarBusqueda($event)">
<select [ngModel]="territorioElegido()" (ngModelChange)="cambiarTerritorio($event)">
  <option value="">Todos</option>
  @for (t of territorios(); track t) {
    <option [value]="t">{{ t }}</option>
  }
</select>

@for (r of filtrados() | paginate: {
  itemsPerPage: 10, currentPage: pagina()
}; track r.id) {
  <tr><td>{{ r.documentName }}</td>
    <td><a [routerLink]="['/detalle', r.id]">Detalles</a></td></tr>
}
<pagination-controls (pageChange)="pagina.set($event)"></pagination-controls>
```

## 5. Detalle

```typescript
{ path: 'detalle/:id', component: RestauranteDetalle }
```

```typescript
const id = this.ruta.snapshot.paramMap.get('id') || '';
this.servicio.uno(id).subscribe(r => this.restaurante.set(r));
```

Esta versión sencilla funciona en una entrada de ruta. En el proyecto se usa `paramMap` + `switchMap` para responder también a cambios del parámetro y cancelar la petición anterior.

Para un dato vacío: `{{ r.phone || 'No disponible' }}`. Para abrir nueva pestaña: `target="_blank" rel="noopener noreferrer"`. Mostrar el botón web/mapa solo con @if y URL válida.

## 6. Azar

```typescript
const lista = this.porTerritorio();
if (lista.length === 0) return;
const indice = Math.floor(Math.random() * lista.length);
this.router.navigate(['/detalle', lista[indice].id]);
```

## 7. Errores habituales

| Error | Solución |
|---|---|
| Signal no se actualiza | Usar .set() y leer con () |
| La página queda vacía tras filtrar | Volver a página 1 |
| Municipio incorrecto después de cambiar territorio | Resetear el municipio |
| Bizkaia aparece dos veces | Normalizar al comparar |
| F5 no encuentra un detalle | Leer id de la URL y consultar API; si reinició la API, navegar otra vez |
| El detalle muestra datos vacíos | @if y valor alternativo |
| HttpClient falla | provideHttpClient() y confirmar URL/JSON Server |
| Guardar IDs temporales | Guardar solo filtros, nunca id |

## 8. Antes de entregar

npm run build; verificar consola, contador, select, F5 y pestañas nuevas. Comprobar en móvil. Excluir node_modules del ZIP. Recordar que los 712 registros de este fichero no coinciden con los 711 citados en el PDF.
