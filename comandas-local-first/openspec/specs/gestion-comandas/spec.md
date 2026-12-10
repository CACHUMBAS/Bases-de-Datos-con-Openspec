# gestion-comandas Specification

## Purpose

Permite al personal del restaurante visualizar las comandas registradas, añadir nuevas comandas, cambiar su estado libremente entre los tres estados del ciclo y reconocer visualmente las pendientes de sincronizar.

## Requirements

### Requirement: Visualización de comandas registradas
The system SHALL display every stored order showing its table (`mesa`), dish (`plato`), current state (`estado`), and synchronization status.

#### Scenario: Listado inicial con comandas cargadas
- **WHEN** la aplicación termina de inicializar sus datos
- **THEN** muestra todas las comandas con su mesa, plato, selector de estado actual e indicador visual solo en las no sincronizadas

### Requirement: Alta de nuevas comandas
The system SHALL provide a form to create a new order with `mesa` and `plato`, assigning initial state `"Pendiente"` and `sincronizado: false`.

#### Scenario: Creación válida de una nueva comanda
- **WHEN** el usuario introduce valores no vacíos para `mesa` y `plato` y envía el formulario
- **THEN** la nueva comanda aparece inmediatamente en el listado con estado `"Pendiente"`, muestra la etiqueta `"Pendiente de sincronizar"` y el formulario se limpia

#### Scenario: Intento de envío con campos vacíos
- **WHEN** el usuario intenta enviar el formulario con `mesa` o `plato` vacíos o solo espacios
- **THEN** el sistema impide crear la comanda y muestra una validación al usuario

### Requirement: Selector libre de estado de comanda
The system SHALL allow changing any order's state freely among `"Pendiente"`, `"En preparación"`, and `"Servida"`, marking the modified order as pending synchronization.

#### Scenario: Cambio de estado a otro valor válido
- **WHEN** el usuario selecciona un estado distinto en el selector libre de una comanda
- **THEN** la comanda actualiza inmediatamente su estado visible, pasa a `sincronizado: false` y muestra la etiqueta `"Pendiente de sincronizar"`

#### Scenario: Corrección o retroceso de estado
- **WHEN** el usuario cambia una comanda desde `"Servida"` a `"En preparación"` o `"Pendiente"`
- **THEN** el sistema acepta la transición sin restricciones y marca la comanda como `"Pendiente de sincronizar"`

### Requirement: Etiqueta visual de cambio local pendiente
The system SHALL display a clear visual badge labeled `"Pendiente de sincronizar"` on every order whose `sincronizado` property is `false`.

#### Scenario: Comanda sincronizada vs pendiente de sincronizar
- **WHEN** una comanda tiene `sincronizado: true`
- **THEN** no muestra la etiqueta `"Pendiente de sincronizar"`, mientras que toda comanda con `sincronizado: false` sí la muestra de forma destacada
