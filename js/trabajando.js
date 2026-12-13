/* PANEL "TRABAJANDO" DE HOME
   Muestra la tarea que esta En proceso (la que se empezo con el boton Empezar de la seccion Tareas)
   Si no hay ninguna en proceso muestra una frase segun lo que haya en la lista de tareas
   Se dibuja con renderTrabajando(), igual que el calendario con renderCalendario() */

const contenidoTrabajando = document.querySelector("#contenidoTrabajando");

/* Devuelve el HTML del mensaje que se ve cuando no hay ninguna tarea en proceso */
function mensajeSinTarea(pendientes, total) {

    /* Hay tareas por empezar: se invita a iniciar una */
    if (pendientes > 0) {
        const texto = pendientes === 1
            ? "Tienes 1 tarea pendiente. Pulsa Empezar en la tarjeta para verla aquí."
            : "Tienes " + pendientes + " tareas pendientes. Pulsa Empezar en una de ellas para verla aquí.";

        return `
            <div class="trabajando-vacio">
              <i class="bi bi-play-circle"></i>
              <h3 class="trabajando-vacio-titulo">No estás trabajando en nada ahora</h3>
              <p class="trabajando-vacio-texto">${texto}</p>
              <button type="button" class="btn btn-limpiar btn-ir-tareas" id="btnIrTareas">
                Ir a Tareas <i class="bi bi-arrow-right"></i>
              </button>
            </div>`;
    }

    /* Hay tareas pero todas estan completadas */
    const texto = total > 0
        ? "Completaste todas tus tareas."
        : "No hay nada pendiente por ahora.";

    return `
        <div class="trabajando-vacio">
          <i class="bi bi-check2-circle"></i>
          <h3 class="trabajando-vacio-titulo">¡Estás al día!</h3>
          <p class="trabajando-vacio-texto">${texto}</p>
        </div>`;
}

/* Devuelve el HTML de la tarea en proceso con la pregunta y el boton para finalizarla */
function tareaEnCurso(tarea, otras) {

    /* Si hay mas tareas en proceso se avisa que siguen despues de esta */
    let texto = "Márcala como finalizada para pasar a la siguiente.";

    if (otras === 1) {
        texto = "Después sigue 1 tarea más en proceso.";
    } else if (otras > 1) {
        texto = "Después siguen " + otras + " tareas más en proceso.";
    }

    return `
        <div class="row g-4 flex-grow-1 align-items-center">
          <div class="col-6">
            <article class="card tarjeta-tarea">
              <div class="card-body">
                <div class="encabezado-tarjeta">
                  <span class="badge rounded-pill estado-tarea ${ESTADOS.ENPROCESO.clase}">${ESTADOS.ENPROCESO.texto}</span>
                  <small class="fecha-tarea">Entrega: ${formatDate(tarea.dueDate)}</small>
                </div>
                <h3 class="card-title">${escapeHtml(tarea.name)}</h3>
                <p class="card-text">${escapeHtml(tarea.description)}</p>
              </div>
            </article>
          </div>

          <div class="col-6">
            <div class="columna-terminar">
              <div>
                <h3 class="pregunta-terminar">¿Terminaste la tarea?</h3>
                <p class="texto-terminar">${texto}</p>
              </div>
              <button class="btn btn-agregar w-100" id="btnFinalizarTarea" type="button" data-task-id="${tarea.id}">
                <i class="bi bi-check-lg"></i> Finalizar tarea
              </button>
            </div>
          </div>
        </div>`;
}

/* Dibuja el panel: la primera tarea En proceso de la lista, o el mensaje si no hay ninguna */
function renderTrabajando() {

    const enProceso = [];
    let pendientes = 0;

    for (let task of taskManager.tasks) {
        if (task.status === "ENPROCESO") {
            enProceso.push(task);
        } else if (task.status === "PORHACER") {
            pendientes++;
        }
    }

    if (enProceso.length === 0) {
        contenidoTrabajando.innerHTML = mensajeSinTarea(pendientes, taskManager.tasks.length);
    } else {
        contenidoTrabajando.innerHTML = tareaEnCurso(enProceso[0], enProceso.length - 1);
    }
}
