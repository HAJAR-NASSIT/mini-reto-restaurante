# Diseño de Mesa Euskadi · UI UX Pro Max

## Workflow ejecutado

Se utilizó la skill UI UX Pro Max con la herramienta real de búsqueda y generación de sistema de diseño:
```bash
python scripts/search.py "restaurant gourmet discovery directory" --design-system --persist --tokens css -p "Mesa Euskadi" --output-dir "<proyecto>"
python scripts/search.py "table filter pagination accessibility" --domain ux
python scripts/search.py "signals routing http list components" --stack angular
```

Los resultados iniciales sirvieron de referencia; la implementación final utiliza CSS convencional y variables CSS en `src/styles.css`. La categoría validada fue Directory / Listing Site, estilo Flat Design, con búsqueda visible y contraste de colores, y recomendaciones de Angular: Signals, inject() y track por id.

## Adaptación al proyecto

- Sistema original: verdes, ámbar y una combinación tipográfica editorial. Se adaptó a verde bosque (#153D32), crema (#F7F6F0), ámbar (#E8AD58) y texto oscuro. Se decidió usar Georgia de sistema como equivalente editorial y system-ui/Karla para evitar depender de una descarga de fuentes.
- Foto editorial para el hero, generada con la herramienta de imagen de ChatGPT. Prompt: fotografía editorial panorámica de pintxos vascos, platos cerámicos, luz natural cálida, sombras verdes, sin personas, texto ni logotipos. Archivo optimizado: `public/images/pintxos.webp`. En el detalle se etiqueta «Imagen ilustrativa» porque el fichero no contiene fotos de cada restaurante.
- Una estructura visual común: cabecera, hero, filtros y resultados. El usuario puede comprobar desde cualquier tamaño el número de resultados y llegar al detalle; no se añadieron menús sin función.
- Acciones con contraste, etiquetas visibles, focus, estados de carga/error, navegación accesible e interacción táctil sin gestos obligatorios.
- En móvil la tabla se transforma visualmente en filas tipo ficha, sin eliminar los datos. Se verificó que el documento no desborda horizontalmente en anchos de 375, 768, 1024 y 1440 px.
- La paleta exacta y el acabado son decisiones de diseño adaptadas al producto, no una copia literal del sistema sugerido.
