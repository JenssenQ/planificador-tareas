/* SPRINT 2 · TAREA 4 (PARTE 1): CREAMOS EL TASKMANAGER */

/* Creamos una instancia de TaskManager (la clase esta en taskManager.js) */
const taskManager = new TaskManager();

/* SPRINT 3 · TAREA 8: RECUPERAMOS LAS TAREAS Y EL currentId GUARDADOS EN LOCALSTORAGE
   load() va antes de render() para que la lista muestre lo persistido
   Si es la primera vez que se abre la aplicacion no hay nada guardado y la lista empieza vacia */
taskManager.load();

/* Mostramos las tareas en consola y las dibujamos en la lista */
console.log(taskManager.tasks);
taskManager.render();

/* El calendario y el panel Trabajando de Home (js/calendario.js y js/trabajando.js) dependen
   de la lista de tareas, por eso se dibujan cada vez que esta cambia */
renderCalendario();
renderTrabajando();

/* SPRINT 1 · TAREA 3: VALIDACION DEL FORMULARIO */

/* Seleccionamos el formulario y cada campo por su id */
const formTarea = document.querySelector("#formTarea");
const nombreTarea = document.querySelector("#nombreTarea");
const descripcionTarea = document.querySelector("#descripcionTarea");
const fechaEntrega = document.querySelector("#fechaEntrega");

/* Seleccionamos la alerta de error (en el html empieza oculta con d-none) */
const alertaError = document.querySelector("#alertaError");

/* Seleccionamos la lista donde estan las tarjetas */
const listaTareas = document.querySelector("#listaTareas");

/* Funcion que revisa los datos del formulario
   Devuelve una lista con los campos que fallaron, si la lista esta vacia todo es valido */
function validFormFieldInput(data) {

    /* Aqui guardamos el nombre de cada campo con error */
    const errores = [];

    /* Nombre: no puede estar vacio (trim quita los espacios de los lados) */
    if (data.nombre.trim() === "") {
        errores.push("Nombre");
    }

    /* Descripcion: no puede estar vacia */
    if (data.descripcion.trim() === "") {
        errores.push("Descripción");
    }

    /* Fecha de entrega: tiene que traer una fecha */
    if (data.fecha === "") {
        errores.push("Fecha de entrega");
    }

    return errores;
}

/* Funcion para mostrar la alerta con el mensaje segun los errores */
function mostrarAlerta(errores) {

    /* Si fallaron los 3 campos el formulario esta vacio */
    if (errores.length === 3) {
        alertaError.textContent = "Completa todos los campos para agregar la tarea.";
    } else {
        alertaError.textContent = "Falta completar: " + errores.join(", ") + ".";
    }

    /* Mostramos la alerta */
    alertaError.classList.remove("d-none");
}

/* Funcion para ocultar la alerta */
function ocultarAlerta() {
    alertaError.classList.add("d-none");
}

/* Detectamos cuando se envia el formulario */
formTarea.addEventListener("submit", function (event) {

    /* Evitamos que la pagina se recargue */
    event.preventDefault();

    /* Recuperamos lo que escribio el usuario */
    const data = {
        nombre: nombreTarea.value,
        descripcion: descripcionTarea.value,
        fecha: fechaEntrega.value
    };

    /* Comprobamos en consola que los datos llegan bien */
    console.log("nombre: " + data.nombre);
    console.log("descripcion: " + data.descripcion);
    console.log("fecha: " + data.fecha);

    /* Validamos los datos */
    const errores = validFormFieldInput(data);

    if (errores.length > 0) {

        /* Hay errores, mostramos la alerta */
        mostrarAlerta(errores);

    } else {

        /* Todo bien, ocultamos la alerta */
        ocultarAlerta();
        console.log("Formulario valido");

        /* Registramos la tarea en el TaskManager (sin espacios de mas en el texto)
           Toda tarea nueva empieza como PORHACER (pendiente) */
        taskManager.addTask(
            data.nombre.trim(),
            data.descripcion.trim(),
            data.fecha,
            "PORHACER"
        );

        /* Comprobamos en consola que la tarea quedo guardada */
        console.log(taskManager.tasks);

        /* Guardamos en localStorage y volvemos a dibujar la lista con la tarea nueva */
        taskManager.save();
        taskManager.render();
        renderCalendario();
        renderTrabajando();

        /* La tarea nueva queda al final de la lista, nos aseguramos de que se vea */
        listaTareas.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });

        /* Dejamos el formulario limpio para una nueva tarea */
        formTarea.reset();
    }
});

/* Si el usuario limpia el formulario tambien ocultamos la alerta */
formTarea.addEventListener("reset", ocultarAlerta);


/* SPRINT 2 Y 3 · TAREAS 4, 6 Y 7: BOTONES DE LAS TARJETAS (EMPEZAR, MARK AS DONE Y ELIMINAR) */

/* Un solo EventListener para toda la lista (asi tambien funciona con las tarjetas que
   se dibujan de nuevo): miramos con event.target en cual boton se hizo clic
   Cada accion cambia el TaskManager, lo guarda en localStorage y dibuja la lista otra vez */
listaTareas.addEventListener("click", function (event) {

    /* Boton Empezar: la tarea pasa a En proceso */
    if (event.target.closest(".btn-empezar-tarea")) {

        const parentTask = event.target.closest(".tarjeta-tarea");
        const taskId = Number(parentTask.dataset.taskId);

        const task = taskManager.getTaskById(taskId);
        task.status = "ENPROCESO";

        taskManager.save();
        taskManager.render();
        renderCalendario();
        renderTrabajando();
    }

    /* Boton Mark As Done (SPRINT 3 · TAREA 7): marca la tarea como DONE
       Si ya estaba en DONE, el mismo boton la devuelve a pendiente (como un interruptor) */
    if (event.target.closest(".done-button")) {

        /* La tarjeta es el elemento que tiene el data-task-id
           closest sube desde el boton hasta encontrarla */
        const parentTask = event.target.closest(".tarjeta-tarea");

        /* El data-task-id llega como texto, lo pasamos a numero porque los id de las tareas son numeros */
        const taskId = Number(parentTask.dataset.taskId);

        /* Recuperamos del TaskManager la tarea exacta sobre la que se hizo clic */
        const task = taskManager.getTaskById(taskId);

        if (task.status === "DONE") {
            task.status = "PORHACER";
        } else {
            task.status = "DONE";
        }

        taskManager.save();
        taskManager.render();
        renderCalendario();
        renderTrabajando();
    }

    /* Boton Eliminar (SPRINT 2 · TAREA 6) */
    if (event.target.closest(".delete-button")) {

        const parentTask = event.target.closest(".tarjeta-tarea");
        const taskId = Number(parentTask.dataset.taskId);

        taskManager.deleteTask(taskId);
        taskManager.save();
        taskManager.render();
        renderCalendario();
        renderTrabajando();
    }
});


/* PANEL TRABAJANDO DE HOME: BOTONES DE FINALIZAR TAREA E IR A TAREAS */

/* El panel se dibuja de nuevo cada vez que cambia, por eso un solo EventListener en el contenedor */
contenidoTrabajando.addEventListener("click", function (event) {

    /* Finalizar tarea: la tarea en proceso pasa a DONE (Completada en la seccion Tareas)
       y el panel se limpia o pasa a la siguiente tarea en proceso */
    if (event.target.closest("#btnFinalizarTarea")) {

        const taskId = Number(event.target.closest("#btnFinalizarTarea").dataset.taskId);
        const task = taskManager.getTaskById(taskId);

        task.status = "DONE";

        taskManager.save();
        taskManager.render();
        renderCalendario();
        renderTrabajando();
    }

    /* Ir a Tareas: abre la pestaña Tareas para que la persona empiece una */
    if (event.target.closest("#btnIrTareas")) {
        bootstrap.Tab.getOrCreateInstance(document.querySelector("#tabTareas")).show();
    }
});
