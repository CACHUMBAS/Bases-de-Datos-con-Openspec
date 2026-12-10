# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Semilla inicial única desde archivo JSON`
- TO: `### Requirement: Semilla inicial única desde servidor remoto`

## MODIFIED Requirements

### Requirement: Semilla inicial única desde servidor remoto
The system SHALL load initial order records via HTTP `GET` from `API_URL` and persist them in `localStorage` only when no persisted orders key exists yet in `localStorage`.

#### Scenario: Primera visita sin datos en localStorage
- **WHEN** el usuario abre la aplicación por primera vez y no existe clave previa en `localStorage`
- **THEN** el sistema realiza `GET` a `API_URL`, guarda los registros obtenidos en `localStorage` y renderiza esas comandas manteniendo su propiedad `sincronizado`

#### Scenario: Visitas posteriores con datos ya guardados
- **WHEN** el usuario recarga o abre la aplicación existiendo ya datos en `localStorage`
- **THEN** el sistema lee directamente desde `localStorage` sin volver a sobrescribir los datos con `API_URL`

#### Scenario: Error al cargar la semilla inicial
- **WHEN** no existen datos en `localStorage` y la petición `GET` a `API_URL` falla por error de red o respuesta HTTP no exitosa
- **THEN** el sistema muestra un aviso claro indicando que no se pudieron cargar los datos remotos iniciales e inicia en modo local sin bloquear la creación de nuevas comandas

## REMOVED Requirements

### Requirement: Seguimiento de cambios pendientes y simulación de sincronización
**Reason**: Se reemplaza la simulación en memoria por sincronización HTTP real (`POST`/`PUT`) contra `API_URL` (MockAPI.io).
**Migration**: Usar el nuevo requisito `Seguimiento de cambios pendientes y sincronización HTTP` y el botón `"Sincronizar"`.

## ADDED Requirements

### Requirement: Seguimiento de cambios pendientes y sincronización HTTP
The system SHALL mark any locally created or modified order with `sincronizado: false`, track whether its pending remote operation is creation (`POST`) or update (`PUT`), and synchronize pending orders via HTTP when requested.

#### Scenario: Comanda creada localmente y sincronizada con POST
- **WHEN** existe una comanda creada localmente (`sincronizado: false`, pendiente de creación) y el usuario pulsa "Sincronizar"
- **THEN** el sistema envía la comanda mediante `POST` a `API_URL` con `sincronizado: true`, actualiza en `localStorage` el `id` devuelto por el servidor junto con `sincronizado: true` y elimina la etiqueta "Pendiente de sincronizar"

#### Scenario: Comanda modificada localmente y sincronizada con PUT
- **WHEN** una comanda ya existente en el servidor cambia de estado localmente (`sincronizado: false`, pendiente de actualización) y el usuario pulsa "Sincronizar"
- **THEN** el sistema envía una petición `PUT` a `API_URL/:id` con `sincronizado: true`, guarda `sincronizado: true` en `localStorage` y elimina la etiqueta "Pendiente de sincronizar"

#### Scenario: Comanda creada en local y modificada antes de sincronizar
- **WHEN** el usuario crea una comanda localmente y cambia su estado antes de haberla sincronizado
- **THEN** la comanda mantiene la operación pendiente `POST` (y no `PUT`) para crearla correctamente en el servidor al pulsar "Sincronizar"

#### Scenario: Error de red o fallo HTTP durante la sincronización
- **WHEN** el usuario pulsa "Sincronizar" sin conexión o el servidor responde con error durante el envío de una comanda pendiente
- **THEN** el sistema conserva `sincronizado: false` y la operación pendiente en las comandas no enviadas, mantiene en `localStorage` las que sí se sincronizaron con éxito y muestra un mensaje de error claro en la interfaz
