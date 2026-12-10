# Design

## Context

La aplicación parte de una estructura estática vacía (`index.html`, `styles.css`, `app.js`) y un archivo semilla `data/comandas.json` con comandas mock (`id`, `mesa`, `plato`, `estado`, `sincronizado`). No existe backend ni dependencias externas; toda la ejecución ocurre en el navegador con HTML, CSS y JavaScript vanilla. Véase `proposal.md` para la motivación y el alcance.

## Goals / Non-Goals

**Goals:**
- Garantizar arranque inmediato leyendo siempre desde `localStorage` tras la primera carga.
- Evitar duplicados o pérdidas de cambios locales usando `localStorage.getItem(STORAGE_KEY) === null` como único criterio de semilla inicial.
- Permitir crear comandas y cambiar libremente entre `"Pendiente"`, `"En preparación"` y `"Servida"` con actualización instantánea del DOM.
- Hacer visible de un vistazo qué comandas tienen cambios locales sin sincronizar (`sincronizado: false`).

**Non-Goals:**
- Sincronización real contra un servidor HTTP o resolución de conflictos multi-dispositivo.
- Edición de texto de `mesa`/`plato` o eliminación de comandas.
- Uso de frameworks, bundlers o bases de datos externas (IndexedDB queda fuera para mantener simplicidad).

## Decisions

### 1. Clave única y criterio de inicialización en `localStorage`
- **Decisión**: Guardar el arreglo completo bajo una clave dedicada (por ejemplo `comandas_local_first_v1`) y comprobar `localStorage.getItem(STORAGE_KEY) === null` para decidir si se hace `fetch('data/comandas.json')`.
- **Alternativas consideradas**: Comprobar si el arreglo parseado está vacío (`length === 0`), descartado porque impediría distinguir una lista vacía intencional de una primera visita.
- **Manejo de errores**: Envolver `JSON.parse` y `fetch` en `try/catch`; si `fetch` falla (por ejemplo al abrir con `file://`), mostrar un mensaje informativo en la UI e iniciar en memoria/local con `[]` sin bloquear la creación de nuevas comandas.

### 2. Generación de identificadores locales
- **Decisión**: Calcular nuevos `id` numéricos usando `Date.now()` (o `Math.max(0, ...ids) + 1`) para no colisionar con los identificadores mock `1` y `2`.
- **Alternativas consideradas**: `crypto.randomUUID()`, descartado parcialmente para mantener coherencia de tipo numérico con los `id` existentes en `data/comandas.json`, aunque `Math.max(...) + 1` conserva IDs simples y legibles.

### 3. Selector libre de estados y detección de cambio real
- **Decisión**: Renderizar en cada comanda un `<select>` con las opciones `"Pendiente"`, `"En preparación"` y `"Servida"`. Solo si el nuevo valor difiere del estado actual, actualizar `estado` y establecer `sincronizado = false`.
- **Alternativas consideradas**: Botón único de avance secuencial (`Pendiente` -> `En preparación` -> `Servida`), descartado porque el usuario eligió selector libre para poder corregir estados en cualquier dirección.

### 4. Renderizado declarativo simple y delegación/re-renderizado
- **Decisión**: Mantener un estado en memoria sincronizado con `localStorage`, re-renderizando la lista de comandas tras cada mutación usando creación segura de nodos DOM (`textContent`, sin interpolar entradas de usuario con `innerHTML`) para prevenir inyección XSS y mantener código claro.

### 5. Simulación de sincronización
- **Decisión**: El botón `"Simular sincronización"` recorre las comandas, establece `sincronizado: true` en todas, guarda en `localStorage`, re-renderiza la UI y muestra una confirmación visual breve (por ejemplo contador de pendientes a `0` o mensaje de estado).

## Risks / Trade-offs

- **Apertura directa por `file://` bloquea `fetch('data/comandas.json')` por CORS** → Mostrar aviso claro en pantalla sugiriendo servidor local (Live Server) y permitir usar la app añadiendo comandas en `localStorage`.
- **Datos corruptos en `localStorage`** → Validar con `Array.isArray` tras `JSON.parse` y recuperarse de forma segura sin romper la interfaz.
- **Pérdida de cambios si el usuario limpia los datos del navegador** → Aceptable dentro del alcance de demo local-first sin backend.
