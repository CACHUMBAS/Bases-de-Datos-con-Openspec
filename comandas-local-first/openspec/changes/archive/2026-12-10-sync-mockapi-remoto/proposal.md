# Proposal

## Why

La aplicación actual solo simula la sincronización en memoria y lee la semilla desde el archivo estático `data/comandas.json`. Evolucionarla para conectarse a un servidor REST gratuito en MockAPI.io mediante `API_URL` permite inicializar las comandas desde la nube en la primera visita y sincronizar por HTTP (`POST`/`PUT`) los cambios realizados localmente, manteniendo la respuesta instantánea desde `localStorage` y tolerancia a fallos de red.

## What Changes

- **BREAKING**: Reemplazar la fuente inicial estática `data/comandas.json` por `const API_URL = 'https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas'` mediante petición `GET` cuando `localStorage` no esté inicializado.
- Mantener la lectura y escritura síncrona e inmediata en `localStorage` en todas las operaciones locales (alta de comandas y cambio de estado).
- Soportar identificadores tipo string devueltos por MockAPI.io y rastrear si cada comanda pendiente requiere `POST` (creada localmente) o `PUT` (modificada localmente sobre un registro ya existente en servidor).
- Reemplazar el botón `"Simular sincronización"` por `"Sincronizar"`, enviando por HTTP (`POST` / `PUT`) únicamente las comandas con `sincronizado: false`, conciliando el `id` devuelto por el servidor en los `POST` y guardando cada avance en `localStorage`.
- Añadir manejo de errores de red o HTTP no exitoso tanto en la carga inicial (`GET`) como durante la sincronización (`POST`/`PUT`), conservando los cambios pendientes sin pérdida de datos y mostrando avisos claros en la UI.

## Capabilities

### New Capabilities
<!-- Sin capacidades nuevas; evolucionan las existentes -->

### Modified Capabilities
- `comandas-local-storage`: Carga inicial vía `GET API_URL`, soporte de IDs remotos, rastreo de operación pendiente (`POST`/`PUT`) y sincronización HTTP real con manejo de errores de red.
- `gestion-comandas`: Actualización del botón a `"Sincronizar"`, estado de envío en curso y visualización de errores/resultados de sincronización en la interfaz.

## Impact

- `app.js`: Sustitución de `SEED_URL` por `API_URL`, normalización compatible con IDs string, campo de operación pendiente, peticiones `fetch` (`GET`, `POST`, `PUT`) y manejo de errores de red.
- `index.html`: Actualización del texto del botón `#sync-btn` a `"Sincronizar"`.
- `styles.css`: Ajustes menores si se requiere estado visual de botón deshabilitado/sincronizando (ya contemplado en `.btn:disabled`).
- Servidor externo: MockAPI.io (`https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas`) con esquema `id`, `mesa`, `plato`, `estado`, `sincronizado`.
