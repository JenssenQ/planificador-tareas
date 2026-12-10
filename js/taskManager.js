/* SPRINT 2 y 3 · TAREAS 4, 5, 6 y 7: CLASE TASKMANAGER */

/* Para cada estado guardado en la tarea: el texto del badge y su clase de color */
const ESTADOS = {
    PORHACER: { texto: "Pendiente", clase: "estado-pendiente" },
    ENPROCESO: { texto: "En proceso", clase: "estado-en-proceso" },
    DONE: { texto: "Completada", clase: "estado-completada" }
};

/* Nombres cortos de los meses para mostrar la fecha de entrega */
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/* Cambia los caracteres especiales del texto para que lo que escribe el usuario
   se vea como texto y nunca se ejecute como HTML */
function escapeHtml(texto) {
    return String(texto)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/* Convierte una fecha 2026-11-08 en 08 nov (si no es de este año tambien muestra el año) */
function formatDate(fecha) {
    const partes = String(fecha).split("-");

    /* Si la fecha no viene con el formato esperado la mostramos tal cual */
    if (partes.length !== 3 || MESES[Number(partes[1]) - 1] === undefined) {
        return escapeHtml(fecha);
    }

    let texto = partes[2] + " " + MESES[Number(partes[1]) - 1];

    if (Number(partes[0]) !== new Date().getFullYear()) {
        texto += " " + partes[0];
    }

    return texto;
}

/* Devuelve el HTML de la tarjeta de una tarea
   El article lleva data-task-id (el id de la tarea) para saber de que tarea es cada boton */
function createTaskHtml(id, name, description, dueDate, status) {

    const estado = ESTADOS[status] || ESTADOS.PORHACER;
    const completada = status === "DONE";

    /* Si esta completada el boton ofrece volver atras, si no, ofrece completarla */
    const botonCompletar = completada
        ? '<i class="bi bi-arrow-counterclockwise"></i> Volver a pendiente'
        : '<i class="bi bi-check-circle"></i> Completar';

    /* Solo una tarea pendiente se puede empezar */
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

/* Esta clase administra las tareas de la aplicacion:
   las guarda en un array, las agrega, las elimina, las dibuja y las conserva en localStorage */
class TaskManager {

    /* currentId empieza en 0 si al crear el TaskManager no le pasamos otro valor */
    constructor(currentId = 0) {

        /* Aqui se guardan las tareas, empieza como un array vacio */
        this.tasks = [];

        /* Contador para darle un id diferente a cada tarea */
        this.currentId = currentId;
    }

    /* Crea una tarea nueva y la guarda en el array tasks
       Si no le pasamos estado, la tarea empieza como PORHACER */
    addTask(name, description, dueDate, status = "PORHACER") {

        /* Primero subimos el contador para que el id nunca se repita */
        this.currentId++;

        /* Despues agregamos la tarea al final del array */
        this.tasks.push({
            id: this.currentId,
            name: name,
            description: description,
            dueDate: dueDate,
            status: status
        });
    }

    /* Elimina la tarea que tenga ese id
       Armamos un array nuevo con todas las tareas menos la que se quiere borrar */
    deleteTask(taskId) {

        const newTasks = [];

        for (let task of this.tasks) {

            /* Solo pasan las tareas con un id diferente al que queremos eliminar */
            if (task.id !== taskId) {
                newTasks.push(task);
            }
        }

        this.tasks = newTasks;
    }

    /* Busca una tarea por su id y la devuelve (si no existe devuelve undefined) */
    getTaskById(taskId) {

        let foundTask;

        for (let task of this.tasks) {
            if (task.id === taskId) {
                foundTask = task;
            }
        }

        return foundTask;
    }

    /* Dibuja en la lista las tarjetas de todas las tareas que hay en this.tasks */
    render() {

        const lista = document.querySelector("#listaTareas");

        /* Si no hay tareas mostramos un mensaje en lugar de dejar la lista vacia */
        if (this.tasks.length === 0) {
            lista.innerHTML = '<div class="col-12"><p class="lista-vacia">Aún no tienes tareas. Crea la primera con el formulario.</p></div>';
            return;
        }

        let html = "";

        for (let task of this.tasks) {
            html += createTaskHtml(task.id, task.name, task.description, task.dueDate, task.status);
        }

        lista.innerHTML = html;
    }

    /* Guarda las tareas y el contador en localStorage (solo guarda texto, por eso JSON.stringify) */
    save() {
        try {
            localStorage.setItem("tasks", JSON.stringify(this.tasks));
            localStorage.setItem("currentId", String(this.currentId));
        } catch (error) {
            console.log("No se pudo guardar en localStorage: " + error.message);
        }
    }

    /* Recupera lo guardado en localStorage
       Devuelve true si habia tareas guardadas y false si es la primera vez */
    load() {
        try {
            const tareasGuardadas = localStorage.getItem("tasks");

            if (tareasGuardadas === null) {
                return false;
            }

            const tareas = JSON.parse(tareasGuardadas);

            /* Si lo guardado no es una lista de tareas lo ignoramos */
            if (!Array.isArray(tareas)) {
                return false;
            }

            this.tasks = tareas;

            /* Las tareas guardadas antes de la Tarea 7 usaban COMPLETADA, ahora el estado se llama DONE */
            for (let task of this.tasks) {
                if (task.status === "COMPLETADA") {
                    task.status = "DONE";
                }
            }

            this.currentId = Number(localStorage.getItem("currentId")) || 0;

            /* El contador nunca puede quedar por debajo del id mas alto, asi no se repite ninguno */
            for (let task of this.tasks) {
                if (task.id > this.currentId) {
                    this.currentId = task.id;
                }
            }

            return true;

        } catch (error) {
            console.log("No se pudo leer localStorage: " + error.message);
            return false;
        }
    }
}
