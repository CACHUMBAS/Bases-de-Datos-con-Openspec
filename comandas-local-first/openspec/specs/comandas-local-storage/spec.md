# comandas-local-storage Specification

## Purpose

Gestiona la persistencia local-first de las comandas en el navegador mediante `localStorage`, asegurando carga inicial única desde `data/comandas.json`, respuesta instantánea en operaciones locales y control del estado de sincronización.

## Requirements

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

### Requirement: Lectura y escritura instantánea en almacenamiento local
The system SHALL read from and write to `localStorage` synchronously on every order creation, state update, or sync simulation so the UI reflects changes immediately.

#### Scenario: Persistencia tras crear o modificar una comanda
- **WHEN** el usuario añade una comanda o cambia el estado de una existente
- **THEN** el sistema guarda la lista actualizada en `localStorage` de forma inmediata y los cambios permanecen tras recargar la página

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
