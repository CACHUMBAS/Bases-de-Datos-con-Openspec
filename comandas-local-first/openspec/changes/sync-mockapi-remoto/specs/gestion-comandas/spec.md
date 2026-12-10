# Spec Delta

## ADDED Requirements

### Requirement: Acción y retroalimentación de sincronización en interfaz
The system SHALL display a `"Sincronizar"` button that triggers HTTP synchronization of pending orders, prevents duplicate submissions while syncing, and reports success or error feedback in the UI.

#### Scenario: Envío en curso bloquea clics duplicados
- **WHEN** el usuario pulsa `"Sincronizar"` y existen comandas pendientes por enviar
- **THEN** el botón se deshabilita temporalmente indicando estado de sincronización hasta finalizar las peticiones HTTP

#### Scenario: Sincronización sin cambios pendientes
- **WHEN** el usuario pulsa `"Sincronizar"` y todas las comandas ya tienen `sincronizado: true`
- **THEN** el sistema no realiza peticiones HTTP innecesarias y muestra un aviso informativo indicando que todo está sincronizado

#### Scenario: Resultado visible tras sincronizar o fallar
- **WHEN** finaliza el intento de sincronización
- **THEN** el botón recupera su estado habilitado y el sistema muestra el resumen de comandas sincronizadas o el detalle de error si alguna falló
