# Mesa Euskadi · restaurantes01

Mini-reto de Desarrollo de Interfaces (2.º DAM) — directorio gastronómico de Euskadi.

## Arranque

**Requisito:** Node.js 22.12 o superior (probado con Node 24.24.0). No es necesario instalar Angular CLI globalmente.

1. Descomprimir el ZIP y abrir la carpeta `restaurantes01` con VS Code.
2. En la terminal, dentro de esa carpeta:

```bash
npm ci
```

3. Terminal 1 (mantener abierta):

```bash
npm run api
```

   Comprobar [http://localhost:3000/locations](http://localhost:3000/locations).
4. Terminal 2:

```bash
npm start
```

   Abrir [http://localhost:4200](http://localhost:4200).
   
   El JSON también se sirve en [http://localhost:4200/restaurantes.json](http://localhost:4200/restaurantes.json), pero **la aplicación consume la API del puerto 3000**.

## Incluye

- Angular 20.3, CSS, Bootstrap 5.3, HttpClient, Signals sin Zone.js, routing y ngx-pagination.
- 712 registros del JSON suministrado, sin añadir ni eliminar ninguno.
- Tabla paginada, búsqueda por municipio, selects encadenados y detalle.
- Selección al azar por territorio, filtro de tipo, orden alfabético y recuperación de filtros.
- Diseño en castellano adaptado a móvil, tablet y escritorio.

## Documentación

- [Memoria del reto](documentacion/Memoria.md) — pasos 0–12, respuestas, código y decisiones.
- [Resumen para el examen](documentacion/Resumen_examen.md) — patrones reutilizables.
- [Pruebas](documentacion/Pruebas.md) — resultados y diferencias respecto al enunciado.
- [Sistema de diseño UI UX Pro Max](design-system/mesa-euskadi/MASTER.md) y [adaptación](documentacion/Diseno.md).

## Compilar y comprobar

```bash
npm run build
```

Pruebas automáticas opcionales (con los puertos 3000 y 4200 libres):

```bash
npx playwright install chromium
npm test
```

El test arranca automáticamente json-server y sirve el build. No hace falta mantener `npm start` ni `npm run api` activos para el test. Si ya hay un Chromium local, se puede indicar su ruta mediante `CHROMIUM_PATH`.

**Importante:** no guardar los IDs en localStorage. Son temporales y cambian si se reinicia la API. Si se recarga un detalle después de reiniciar json-server, puede ser necesario volver a la lista para obtener la nueva URL.

## Estructura

```text
restaurantes01/
├── public/restaurantes.json
├── public/images/pintxos.webp
├── src/app/
│   ├── restaurante.ts
│   ├── restaurantes.ts
│   ├── datos.ts
│   ├── restaurante-lista/
│   ├── restaurante-detalle/
│   ├── app.ts, app.html
│   ├── app.config.ts
│   └── app.routes.ts
├── documentacion/
├── design-system/
├── tests/
├── package.json
└── package-lock.json
```

**Origen de los datos:** Open Data Euskadi (archivo entregado por el profesor). La fotografía es generada con IA y representa la gastronomía vasca de forma ilustrativa, no un restaurante concreto.

## Historial y capturas

En `documentacion/historial-restaurantes01.bundle` se incluye el historial de commits de la implementación (organizados por bloques). Se puede abrir en otra carpeta mediante:

```bash
git clone documentacion/historial-restaurantes01.bundle restaurantes01-historial
```

Las capturas de la aplicación están en `documentacion/capturas/`.
