# Proposal

## Why

Un restaurante necesita gestionar comandas de mesas con respuesta inmediata en el navegador incluso sin conexión o servidor backend activo. Implementar una arquitectura local-first permite trabajar de forma instantánea sobre `localStorage`, inicializar los datos de demostración una sola vez desde `data/comandas.json` y distinguir visualmente qué cambios locales están pendientes de sincronizar.

## What Changes

- Carga inicial única desde `data/comandas.json` cuando `localStorage` aún no contiene comandas registradas.
- Persistencia y lectura continua desde `localStorage` para garantizar respuesta instantánea ante creación y cambios de estado.
- Formulario para crear nuevas comandas (`mesa` y `plato`), inicializándolas en estado `"Pendiente"` y con `sincronizado: false`.
- Listado de comandas con selector libre de estado entre `"Pendiente"`, `"En preparación"` y `"Servida"`, marcando la comanda modificada como `sincronizado: false`.
- Etiqueta visual `"Pendiente de sincronizar"` en toda comanda creada o modificada localmente (`sincronizado === false`).
- Botón `"Simular sincronización"` que actualiza todas las comandas a `sincronizado: true`, persiste el resultado en `localStorage` y actualiza la interfaz.

## Capabilities

### New Capabilities
- `comandas-local-storage`: Semilla inicial única desde `data/comandas.json`, lectura/escritura directa en `localStorage`, control del flag `sincronizado` y simulación de sincronización global.
- `gestion-comandas`: Interfaz para visualizar comandas, añadir nuevas comandas, cambiar su estado mediante selector libre (`Pendiente`, `En preparación`, `Servida`) y mostrar la etiqueta visual de pendiente de sincronizar.

### Modified Capabilities
<!-- Sin capacidades existentes modificadas -->

## Impact

- [index.html](file:///c:/Users/ffran/OneDrive/Datos%20adjuntos/Desktop/Bases%20de%20Datos%20con%20OpenSpec/comandas-local-first/index.html): Estructura semántica de la aplicación (cabecera con botón de sincronización, formulario de alta y listado de comandas).
- [styles.css](file:///c:/Users/ffran/OneDrive/Datos%20adjuntos/Desktop/Bases%20de%20Datos%20con%20OpenSpec/comandas-local-first/styles.css): Estilos responsive para tarjetas/filas, estados de comanda y etiqueta `"Pendiente de sincronizar"`.
- [app.js](file:///c:/Users/ffran/OneDrive/Datos%20adjuntos/Desktop/Bases%20de%20Datos%20con%20OpenSpec/comandas-local-first/app.js): Lógica de inicialización local-first, gestión de estado en `localStorage`, eventos de UI y simulación de sincronización.
- [data/comandas.json](file:///c:/Users/ffran/OneDrive/Datos%20adjuntos/Desktop/Bases%20de%20Datos%20con%20OpenSpec/comandas-local-first/data/comandas.json): Fuente de solo lectura usada únicamente en la primera carga (requiere servir la app por HTTP para `fetch`).
