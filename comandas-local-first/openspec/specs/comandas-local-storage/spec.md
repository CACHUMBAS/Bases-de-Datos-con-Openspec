# comandas-local-storage Specification

## Purpose

Gestiona la persistencia local-first de las comandas en el navegador mediante `localStorage`, asegurando carga inicial única desde `data/comandas.json`, respuesta instantánea en operaciones locales y control del estado de sincronización.

## Requirements

### Requirement: Semilla inicial única desde archivo JSON
The system SHALL load initial order records from `data/comandas.json` and persist them in `localStorage` only when no persisted orders key exists yet in `localStorage`.

#### Scenario: Primera visita sin datos en localStorage
- **WHEN** el usuario abre la aplicación por primera vez y no existe clave previa en `localStorage`
- **THEN** el sistema solicita `data/comandas.json`, guarda los registros obtenidos en `localStorage` y renderiza esas comandas manteniendo su propiedad `sincronizado`

#### Scenario: Visitas posteriores con datos ya guardados
- **WHEN** el usuario recarga o abre la aplicación existiendo ya datos en `localStorage`
- **THEN** el sistema lee directamente desde `localStorage` sin volver a sobrescribir los datos con `data/comandas.json`

#### Scenario: Error al cargar la semilla inicial
- **WHEN** no existen datos en `localStorage` y la lectura de `data/comandas.json` falla
- **THEN** el sistema muestra un aviso claro indicando que no se pudieron cargar los datos iniciales y permite seguir operando en modo local

### Requirement: Lectura y escritura instantánea en almacenamiento local
The system SHALL read from and write to `localStorage` synchronously on every order creation, state update, or sync simulation so the UI reflects changes immediately.

#### Scenario: Persistencia tras crear o modificar una comanda
- **WHEN** el usuario añade una comanda o cambia el estado de una existente
- **THEN** el sistema guarda la lista actualizada en `localStorage` de forma inmediata y los cambios permanecen tras recargar la página

### Requirement: Seguimiento de cambios pendientes y simulación de sincronización
The system SHALL mark any locally created or modified order with `sincronizado: false` and provide a synchronization simulation that marks all orders as `sincronizado: true`.

#### Scenario: Simulación de sincronización global
- **WHEN** existen comandas con `sincronizado: false` y el usuario pulsa el botón "Simular sincronización"
- **THEN** el sistema actualiza todas las comandas a `sincronizado: true`, persiste el cambio en `localStorage` y elimina el indicador de pendiente de sincronizar
