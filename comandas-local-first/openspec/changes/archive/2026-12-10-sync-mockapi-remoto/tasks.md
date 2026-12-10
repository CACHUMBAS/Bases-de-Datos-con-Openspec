# Tasks

## 1. Interfaz y botón de sincronización

- [x] 1.1 Actualizar el texto del botón `#sync-btn` en `index.html` de `"Simular sincronización"` a `"Sincronizar"`, verificando que mantiene su accesibilidad y estilos deshabilitados de `styles.css`.

## 2. Modelo local, semilla remota y seguimiento POST/PUT en `app.js`

- [x] 2.1 Reemplazar `SEED_URL` por `const API_URL = 'https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas'` y actualizar `loadInitialComandas()` para realizar `GET API_URL` únicamente cuando `localStorage.getItem(...) === null` (mostrando aviso de error e iniciando en `[]` local si falla la red), verificando en primera carga y recarga posterior que no sobrescribe `localStorage`.
- [x] 2.2 Adaptar `normalizeComanda()`, la generación de IDs locales (`local-...`) y el manejo de `pendienteAccion` (`'POST'` al crear, `'PUT'` al modificar registros ya sincronizados conservando `'POST'` si aún no subieron), verificando que los IDs string de MockAPI y las transiciones locales persisten correctamente en `localStorage`.

## 3. Sincronización HTTP (`POST`/`PUT`) y manejo de errores

- [x] 3.1 Implementar en `app.js` la sincronización real al pulsar `"Sincronizar"` enviando cada comanda con `sincronizado === false` mediante `POST API_URL` o `PUT API_URL/:id`, conciliando el `id` devuelto por MockAPI en los `POST` y guardando en `localStorage` tras cada éxito, verificando que las comandas suben al servidor y desaparecen sus etiquetas pendientes.
- [x] 3.2 Implementar bloqueo del botón mientras sincroniza (`"Sincronizando..."`) y manejo de errores de red o HTTP `>= 400`, verificando sin red o con fallo simulado que las comandas no enviadas conservan `sincronizado: false` y `pendienteAccion`, y la UI muestra un error claro.

## 4. Verificación integral con MockAPI.io

- [x] 4.1 Probar de extremo a extremo en navegador sobre servidor HTTP local contra `API_URL`: primera carga desde MockAPI, alta offline + cambio de estado (`POST`), modificación de registro existente (`PUT`), recarga desde `localStorage`, fallo de red y recuperación al sincronizar, dejando los datos de prueba limpios en MockAPI.
