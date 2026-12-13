const ESTADOS = {
    PORHACER: { texto: "Pendiente", clase: "estado-pendiente" },
    ENPROCESO: { texto: "En proceso", clase: "estado-en-proceso" },
    DONE: { texto: "Completada", clase: "estado-completada" }
};

const MENSAJES_FILTRO = {
    PORHACER: "No tienes tareas pendientes.",
    ENPROCESO: "No tienes tareas en proceso.",
    DONE: "Aún no has completado ninguna tarea."
};

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function fechaClave(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return fecha.getFullYear() + "-" + mes + "-" + dia;
}

function formatDate(fecha) {
    const partes = String(fecha).split("-");

    if (partes.length !== 3 || MESES[Number(partes[1]) - 1] === undefined) {
        return escapeHtml(fecha);
    }

    let texto = partes[2] + " " + MESES[Number(partes[1]) - 1];

    if (Number(partes[0]) !== new Date().getFullYear()) {
        texto += " " + partes[0];
    }

    return texto;
}

function isValidTask(task) {
    return Boolean(task)
        && typeof task === "object"
        && Number.isFinite(task.id)
        && typeof task.name === "string"
        && typeof task.description === "string"
        && typeof task.dueDate === "string";
}

function createTaskHtml(id, name, description, dueDate, status) {
    const estado = ESTADOS[status] || ESTADOS.PORHACER;
    const completada = status === "DONE";

    const botonCompletar = completada
        ? '<i class="bi bi-arrow-counterclockwise"></i> Volver a pendiente'
        : '<i class="bi bi-check-circle"></i> Completar';

    const ocultarEmpezar = status === "PORHACER" ? "" : " hidden";

    return `
        <div class="col">
          <article class="card tarjeta-tarea${completada ? " tarjeta-completada" : ""}" data-task-id="${id}">
            <div class="card-body">
              <div class="encabezado-tarjeta">
                <span class="badge rounded-pill estado-tarea ${estado.clase}">${estado.texto}</span>
                <small class="fecha-tarea">Entrega: ${formatDate(dueDate)}</small>
              </div>
              <h3 class="card-title">${escapeHtml(name)}</h3>
              <p class="card-text">${escapeHtml(description)}</p>
              <div class="acciones-tarjeta">
                <button type="button" class="btn btn-empezar-tarea"${ocultarEmpezar}><i class="bi bi-play-fill"></i> Empezar</button>
                <button type="button" class="done-button btn btn-toggle-tarea">${botonCompletar}</button>
                <button type="button" class="delete-button btn btn-eliminar-tarea"><i class="bi bi-trash3"></i> Eliminar</button>
              </div>
            </div>
          </article>
        </div>`;
}

function workingEmptyHtml(pendientes, total) {
    if (pendientes > 0) {
        const texto = pendientes === 1
            ? "Tienes 1 tarea pendiente. Pulsa Empezar en la tarjeta para verla aquí."
            : "Tienes " + pendientes + " tareas pendientes. Pulsa Empezar en una de ellas para verla aquí.";

        return `
            <div class="trabajando-vacio">
              <i class="bi bi-book"></i>
              <h3 class="trabajando-vacio-titulo">No estás trabajando en nada ahora</h3>
              <p class="trabajando-vacio-texto">${texto}</p>
              <button type="button" class="btn btn-limpiar btn-ir-tareas" id="btnIrTareas">
                Ir a Tareas <i class="bi bi-arrow-right"></i>
              </button>
            </div>`;
    }

    const texto = total > 0
        ? "Completaste todas tus tareas."
        : "No hay nada pendiente por ahora.";

    return `
        <div class="trabajando-vacio">
          <i class="bi bi-book"></i>
          <h3 class="trabajando-vacio-titulo">¡Estás al día!</h3>
          <p class="trabajando-vacio-texto">${texto}</p>
        </div>`;
}

function workingTaskHtml(task, otras) {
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
                  <small class="fecha-tarea">Entrega: ${formatDate(task.dueDate)}</small>
                </div>
                <h3 class="card-title">${escapeHtml(task.name)}</h3>
                <p class="card-text">${escapeHtml(task.description)}</p>
              </div>
            </article>
          </div>

          <div class="col-6">
            <div class="columna-terminar">
              <div>
                <h3 class="pregunta-terminar">¿Terminaste la tarea?</h3>
                <p class="texto-terminar">${texto}</p>
              </div>
              <button class="btn btn-agregar w-100" id="btnFinalizarTarea" type="button" data-task-id="${task.id}">
                <i class="bi bi-check-lg"></i> Finalizar tarea
              </button>
            </div>
          </div>
        </div>`;
}

class TaskManager {
    constructor(currentId = 0) {
        this.tasks = [];
        this.currentId = currentId;
        this.filter = "TODAS";
    }

    addTask(name, description, dueDate, status = "PORHACER") {
        this.currentId++;

        this.tasks.push({
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            status: status
        });
    }

    deleteTask(taskId) {
        const newTasks = [];

        for (let task of this.tasks) {
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    getTaskById(taskId) {
        let foundTask;

        for (let task of this.tasks) {
            if (task.id === taskId) {
                foundTask = task;
            }
        }

        return foundTask;
    }

    render() {
        const lista = document.querySelector("#listaTareas");

        if (this.tasks.length === 0) {
            lista.innerHTML = '<div class="col-12"><p class="lista-vacia">Aún no tienes tareas. Crea la primera con el formulario.</p></div>';
            return;
        }

        let html = "";

        for (let task of this.tasks) {
            if (this.filter === "TODAS" || task.status === this.filter) {
                html += createTaskHtml(task.id, task.name, task.description, task.dueDate, task.status);
            }
        }

        if (html === "") {
            html = '<div class="col-12"><p class="lista-vacia">' + MENSAJES_FILTRO[this.filter] + '</p></div>';
        }

        lista.innerHTML = html;
    }

    renderWorking() {
        const contenedor = document.querySelector("#contenidoTrabajando");
        const enProceso = [];
        let pendientes = 0;

        for (let task of this.tasks) {
            if (task.status === "ENPROCESO") {
                enProceso.push(task);
            } else if (task.status === "PORHACER") {
                pendientes++;
            }
        }

        if (enProceso.length === 0) {
            contenedor.innerHTML = workingEmptyHtml(pendientes, this.tasks.length);
        } else {
            contenedor.innerHTML = workingTaskHtml(enProceso[0], enProceso.length - 1);
        }
    }

    save() {
        try {
            localStorage.setItem("tasks", JSON.stringify(this.tasks));
            localStorage.setItem("currentId", String(this.currentId));
        } catch (error) {
            console.warn("No se pudo guardar en localStorage: " + error.message);
        }
    }

    load() {
        try {
            const tasksJson = localStorage.getItem("tasks");

            if (!tasksJson) {
                return false;
            }

            const tareas = JSON.parse(tasksJson);

            if (!Array.isArray(tareas)) {
                return false;
            }

            this.tasks = [];

            for (let task of tareas) {
                if (!isValidTask(task)) {
                    continue;
                }

                if (task.status === "COMPLETADA") {
                    task.status = "DONE";
                } else if (!ESTADOS[task.status]) {
                    task.status = "PORHACER";
                }

                this.tasks.push(task);
            }

            this.currentId = Number(localStorage.getItem("currentId")) || 0;

            for (let task of this.tasks) {
                if (task.id > this.currentId) {
                    this.currentId = task.id;
                }
            }

            return true;
        } catch (error) {
            console.warn("No se pudo leer localStorage: " + error.message);
            return false;
        }
    }
}
