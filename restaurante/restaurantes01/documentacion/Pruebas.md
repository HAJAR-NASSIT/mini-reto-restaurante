# Pruebas y verificación

Fecha: 15/12/2026. Angular 20.3.36, Node 24.24.0, json-server 1.0.0-beta.15.

## Resultado

| Comprobación | Resultado |
|---|---|
| Compilación de Angular | Correcta |
| API /locations | 712 objetos e ids distintos en la ejecución |
| /restaurantes.json público | 712 registros |
| Primera página | 10 filas, contador 712 |
| Búsqueda GETXO/getxo | 19 resultados |
| Pasar a página 2 y aplicar búsqueda | Vuelve a página 1 |
| Select de territorios | 3 territorios + opción toda Euskadi |
| Bizkaia | 208 restaurantes (cifra real del fichero) |
| Municipios dependientes | Getxo en Bizkaia, Donostia no |
| Cambiar de Bizkaia a Gipuzkoa | 339 resultados y municipio reseteado |
| Tipo de restaurante | Filtra |
| Orden alfabético | Se mantiene al regresar del detalle |
| Acceso al detalle y recargar (F5) | Correcto con la API activa |
| Volver a la lista | Conserva filtros |
| Restaurante al azar en Gipuzkoa | Respeta el territorio |
| URL web y Google Maps | href válido, target _blank |
| Web/coords ausentes | Enlaces correspondientes ocultos |
| id inexistente | Mensaje controlado de error |
| Búsqueda sin coincidencias | Estado vacío y restauración de resultados |
| Ventanas de 375/768/1024/1440 px | Sin desbordamiento horizontal |
| Errores JS en recorrido de prueba | Ninguno |

El script `tests/e2e.mjs` permite repetir la comprobación con el build. Se inspeccionaron las capturas visuales de inicio, detalle y móvil. No se comprobó la vigencia de cada enlace externo porque depende de la web real; el test valida las URLs y la apertura en nueva pestaña mediante sus atributos HTML. La visualización de contraste y navegación no sustituye una auditoría WCAG completa.

**Aviso:** los valores 711 y 212 del enunciado difieren del archivo suministrado; el test usa los datos reales, sin alterarlos.
