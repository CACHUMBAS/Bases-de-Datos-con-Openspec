# Tasks

## 1. Estructura HTML y estilos base

- [ ] 1.1 Estructurar `index.html` con cabecera (título, resumen de pendientes y botón `"Simular sincronización"`), formulario de alta (`mesa`, `plato`) y contenedor del listado de comandas, verificando que los IDs y atributos `aria`/`required` permiten operar el formulario y el listado sin errores en consola.
- [ ] 1.2 Diseñar `styles.css` con layout limpio y responsive, diferenciación visual por estado (`Pendiente`, `En preparación`, `Servida`) y estilo destacado para la etiqueta `"Pendiente de sincronizar"`, verificando visualmente en escritorio y móvil que no haya desbordamientos ni solapamientos.

## 2. Capa de persistencia local-first y semilla inicial

- [ ] 2.1 Implementar en `app.js` la lectura y escritura síncrona en `localStorage` bajo la clave dedicada (con validación segura de JSON), verificando que guardar y recargar recupera exactamente las comandas almacenadas.
- [ ] 2.2 Implementar la carga inicial desde `data/comandas.json` ejecutada únicamente cuando `localStorage.getItem(...) === null` (incluyendo manejo de error si falla `fetch`), verificando que en la primera carga aparecen las comandas mock y en recargas posteriores no se sobrescriben los cambios locales.

## 3. Gestión de comandas, estados y sincronización en UI

- [ ] 3.1 Implementar el renderizado seguro del listado de comandas (`textContent`), el selector libre de estado (`Pendiente`, `En preparación`, `Servida`) y la etiqueta `"Pendiente de sincronizar"` para registros con `sincronizado === false`, verificando que cambiar el estado actualiza inmediatamente el DOM, `localStorage` y muestra la etiqueta.
- [ ] 3.2 Implementar el alta de nuevas comandas desde el formulario (validando `mesa` y `plato` tras `trim()`, asignando `id` único, estado `"Pendiente"` y `sincronizado: false`), verificando que la comanda aparece al instante con su etiqueta pendiente y el formulario se reinicia.
- [ ] 3.3 Implementar la acción del botón `"Simular sincronización"` para marcar todas las comandas como `sincronizado: true`, persistir en `localStorage` y actualizar la vista, verificando que desaparecen todas las etiquetas `"Pendiente de sincronizar"` y persiste tras recargar.

## 4. Verificación integral de extremo a extremo

- [ ] 4.1 Servir `comandas-local-first/` mediante servidor HTTP local y comprobar todos los escenarios de `specs/`: primera carga desde `data/comandas.json`, recarga desde `localStorage`, creación con validación, cambio libre de los 3 estados (incluyendo retroceso) y `"Simular sincronización"`.
