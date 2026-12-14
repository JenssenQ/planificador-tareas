# Planificador de Tareas

Aplicación web para organizar y dar seguimiento a tareas personales. Es el proyecto individual del Bootcamp Full Stack Java (Generation Colombia) y crece sprint a sprint: primero la interfaz (HTML, CSS, Bootstrap y JavaScript) y después el backend (Java, Spring Boot y base de datos SQL).

## Enlaces del proyecto

| Recurso | Enlace |
| --- | --- |
| Trello (tablero Scrum) | [Proyecto individual: organizador de tareas](https://trello.com/invite/b/6aeca13d129ea1da1e08ebc4/ATTIbe077bd77ff350a3c3e15b3b45f6b245E0977C13/proyecto-individual-orgnizador-de-tareas) |
| Figma (wireframe) | [Organizador de tareas](https://www.figma.com/design/S4VfCThJia2d1BGTuqfjke/Organizador-tareas?node-id=0-1&p=f&t=9TsPhoDBRdOpsq1r-0) |
| Demo (GitHub Pages) | [Planificador de Tareas](https://jenssenq.github.io/planificador-tareas/) |

## Tecnologías

- HTML5
- CSS3
- Bootstrap 5
- JavaScript (clases, arrays, eventos y localStorage)

## Estructura del proyecto

```
planificador-tareas/
├── index.html
├── css/
│   └── styles.css
├── js/
│   ├── calendario.js
│   ├── frases.js
│   ├── index.js
│   ├── musica.js
│   ├── taskManager.js
│   └── zoom.js
├── img/
│   ├── backgroundOrganizadorTareas.jpg
│   ├── firma.png
│   ├── frase-espada.png
│   ├── frase-luciernaga.png
│   ├── frase-omega.png
│   └── frase-sombrero.png
└── README.md
```

## Cómo funciona

- Las tareas las administra la clase `TaskManager` (`js/taskManager.js`): agregar, eliminar, cambiar de estado, dibujar la lista y el panel Trabajando, y guardar. Ese archivo también tiene las utilidades compartidas (`escapeHtml`, `formatDate`, `fechaClave`). `js/index.js` conecta el formulario, los botones y los filtros con el `TaskManager` y vuelve a dibujar todo cada vez que cambia algo.
- Una tarea nueva empieza como **Pendiente**; con **Empezar** pasa a **En proceso** y con **Completar** a **Completada**.
- **Eliminar** quita la tarjeta de la lista y del almacenamiento.
- Los botones **Todas, Pendiente, En proceso y Completada** filtran la lista por estado (el filtro no se guarda: al recargar vuelve a Todas). Al agregar una tarea nueva se vuelve a Todas para que se vea.
- El calendario de **Home** (`js/calendario.js`) muestra el mes, se cambia con las flechas, el botón **Hoy** vuelve al mes actual y marca con un punto los días con tareas (naranja, como la etiqueta Pendiente, si falta alguna; verde si todas están completadas).
- El panel **Trabajando** de **Home** (método `renderWorking()` de `TaskManager`) muestra la tarea que está En proceso (la primera de la lista si hay varias). **Finalizar tarea** la pasa a Completada y el panel pasa a la siguiente en proceso. Si no hay ninguna, invita a empezar una (si hay pendientes) o dice que estás al día.
- El reproductor de **Home** (`js/musica.js`) usa la API de reproductor de YouTube con controles propios: pausa/play, barra de duración con tiempo y volumen (se recuerda). La música empieza sola al entrar; si el navegador no deja iniciar con sonido, empieza en silencio y el sonido se activa con el primer clic. Una línea de estado (Cargando, Sonando ahora, En pausa) con un ecualizador animado muestra qué pasa, el volumen sube con un fundido suave y los errores se muestran con el estilo de las alertas. El video se cambia en `VIDEO_YOUTUBE`. YouTube no reproduce desde un archivo local, hay que abrir el proyecto con Live Server o desde GitHub Pages.
- La **frase motivacional** de **Home** (`js/frases.js`) es un carrusel: cada frase tiene texto, autor (el personaje que la dijo) y una imagen con el mismo estilo de trazo que `firma.png`. Cambia sola cada 9 segundos con un fundido, se puede cambiar con los puntitos de abajo y se detiene mientras el mouse o el teclado están sobre el panel. Para agregar una frase se añade un objeto a la lista `FRASES` con `texto`, `autor`, `imagen` y `descripcion` (texto alternativo de la imagen); un `\n` dentro del texto hace un salto de línea.
- Todo se guarda en el `localStorage` del navegador, por eso las tareas siguen ahí al recargar la página. Al cargar se descartan las entradas guardadas que no sean tareas válidas.

## Pendiente

- **Editar tareas:** todavía no existe (el ciclo actual es crear, ver, empezar, completar y eliminar).
- Funcionalidades de los siguientes sprints (consumo de APIs, backend e integración).

## Metodología

El trabajo se organiza con Scrum en un tablero de Trello. Cada sprint tiene un objetivo claro, y el progreso se registra con commits pequeños y frecuentes.

## Progreso

- [ ] **Sprint 1:** interfaz con Bootstrap, tarjetas de tarea y validación del formulario.
  - [x] Fase 1: repositorio, tablero de Trello y wireframe en Figma
  - [x] Tarea 1: wireframe con Bootstrap
  - [x] Tarea 2: tarjeta de tarea y lista de tareas
  - [x] Tarea 3: validación del formulario, README y GitHub Pages
- [x] **Sprint 2:** gestión de tareas con JavaScript.
  - [x] Tarea 4: clase `TaskManager` y botón para completar tareas
  - [x] Tarea 5: agregar tareas desde el formulario con `addTask()`
  - [x] Tarea 6: eliminar tareas y conservarlas con localStorage
- [x] **Sprint 3:** actualizar tareas y persistencia.
  - [x] Tarea 7: marcar una tarea como hecha (`DONE`) con `getTaskById()`
  - [x] Tarea 8: persistir las tareas y el `currentId` en localStorage con `save()` y `load()`
- [ ] **Sprint 4 en adelante:** consumo de APIs, backend e integración.
