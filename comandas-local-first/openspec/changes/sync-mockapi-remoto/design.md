# Design

## Context

La aplicación ya cuenta con una base local-first funcional en `index.html`, `styles.css` y `app.js` que lee/escribe síncronamente en `localStorage` (`STORAGE_KEY = 'comandas_local_first_v1'`) y utiliza actualmente `SEED_URL = 'data/comandas.json'` con un botón `"Simular sincronización"`. Ahora se conecta al endpoint remoto en MockAPI.io (`https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas`) manteniendo el comportamiento local-first. Véase `proposal.md` para el alcance.

## Goals / Non-Goals

**Goals:**
- Sustituir la semilla estática por `API_URL = 'https://6b1ace229db001fe3a89ecc9.mockapi.io/comandas'`.
- Mantener la respuesta instantánea de la UI leyendo y escribiendo siempre en `localStorage`.
- Soportar IDs tipo string generados por MockAPI.io y conciliar el `id` temporal local al completar un `POST`.
- Manejar de forma resiliente desconexiones de red o respuestas HTTP `>= 400` sin perder cambios locales.

**Non-Goals:**
- Descarga automática en segundo plano (polling/websockets) o resolución de conflictos concurrentes multi-usuario (`GET` solo siembra cuando `localStorage === null`).
- Eliminación (`DELETE`) o edición de `mesa`/`plato` en remoto.
- Autenticación, tokens o colas complejas fuera de `localStorage`.

## Decisions

### 1. Identificadores compatibles con MockAPI (`string`) y IDs temporales
- **Decisión**: Tratar `id` como `String` en toda la aplicación (`String(raw.id)`). Las comandas creadas offline reciben un `id` temporal con prefijo `local-${Date.now()}-${contador}` (o similar único) que se reemplaza por el `id` devuelto por MockAPI en la respuesta del `POST`.
- **Alternativas consideradas**: Mantener IDs numéricos con `Number()`, descartado porque MockAPI devuelve `id` como string (`"1"`, `"2"`, etc.) y un ID numérico local podría colisionar o fallar al compararse con `===`.

### 2. Campo explícito de operación pendiente (`pendienteAccion`)
- **Decisión**: Añadir al modelo almacenado en `localStorage` un campo interno `pendienteAccion`: `'POST' | 'PUT' | null`.
  - Registros sembrados desde `API_URL`: `pendienteAccion = null` (si llegan con `sincronizado: true`).
  - Nueva comanda creada localmente: `sincronizado: false`, `pendienteAccion: 'POST'`.
  - Cambio de estado en una comanda: `sincronizado: false`; si `pendienteAccion === 'POST'`, permanece `'POST'`, en otro caso pasa a `'PUT'`.
  - Al enviar al servidor (`POST` o `PUT`), enviar solo los campos del esquema remoto (`mesa`, `plato`, `estado`, `sincronizado: true`) sin filtrar campos internos del cliente.
- **Alternativas consideradas**: Inferir `POST` vs `PUT` únicamente mirando si el `id` empieza por `local-`, descartado como único mecanismo porque el campo explícito hace el estado más legible y extensible para futuras operaciones.

### 3. Sincronización secuencial por ítem con guardado incremental
- **Decisión**: En `handleSincronizar()`, recorrer en orden las comandas con `sincronizado === false`, ejecutar `POST API_URL` o `PUT API_URL/${id}` para cada una y guardar en `localStorage` inmediatamente tras cada éxito (`sincronizado: true`, `pendienteAccion: null`, `id` conciliado en `POST`). Si alguna petición falla (error de red o `!response.ok`), registrar el fallo, conservar intactas las restantes como pendientes y mostrar un aviso detallado al usuario.
- **Alternativas consideradas**: `Promise.all` sin guardado parcial, descartado porque si falla una petición intermedia resulta más difícil evitar re-crear comandas ya enviadas por `POST` en el mismo lote.

### 4. Protección contra doble envío y feedback de red
- **Decisión**: Deshabilitar `#sync-btn` mientras dura la sincronización (`"Sincronizando..."`) y restaurar `"Sincronizar"` en bloque `finally`. En `loadInitialComandas()`, si falla `GET API_URL` (por ejemplo sin conexión en la primera visita), mostrar aviso en `#status-banner` y devolver `[]` sin sobrescribir `localStorage` hasta que el usuario cree su primera comanda.

## Risks / Trade-offs

- **Límite o estado compartido del recurso público en MockAPI.io** → Cualquier prueba contra el endpoint real modifica los registros del proyecto en MockAPI; las pruebas automatizadas deben limpiar los registros de prueba creados o dejar un estado consistente.
- **Primera visita completamente sin red (`localStorage === null`)** → La app arranca vacía con aviso claro de error de red y permite seguir creando comandas locales que se subirán por `POST` cuando vuelva la conexión.
- **Migración de registros previos en `localStorage`** → `normalizeComanda` asignará `pendienteAccion: item.sincronizado ? null : (String(item.id).startsWith('local-') ? 'POST' : 'PUT')` para compatibilidad con datos ya guardados en el navegador del usuario.
