/* SPRINT 2 · TAREA 4 (PARTE 1): PROBAMOS LA CLASE TASKMANAGER */

/* Creamos una instancia de TaskManager (la clase esta en taskManager.js)
   y mostramos su propiedad tasks en la consola, deberia salir un array vacio [] */
const taskManager = new TaskManager();
console.log(taskManager.tasks);

/* SPRINT 1 · TAREA 3: VALIDACION DEL FORMULARIO */

/* Seleccionamos el formulario y cada campo por su id */
const formTarea = document.querySelector("#formTarea");
const nombreTarea = document.querySelector("#nombreTarea");
const descripcionTarea = document.querySelector("#descripcionTarea");
const fechaEntrega = document.querySelector("#fechaEntrega");

/* Seleccionamos la alerta de error (en el html empieza oculta con d-none) */
const alertaError = document.querySelector("#alertaError");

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

        /* Dejamos el formulario limpio para una nueva tarea */
        formTarea.reset();
    }
});

/* Si el usuario limpia el formulario tambien ocultamos la alerta */
formTarea.addEventListener("reset", ocultarAlerta);


/* SPRINT 2 · TAREA 4 (PARTE 2): MARCAR Y DESMARCAR UNA TAREA COMO COMPLETADA
   Tambien el boton Empezar, que pasa una tarea de Pendiente a En proceso */

/* Seleccionamos la lista donde estan las tarjetas */
const listaTareas = document.querySelector("#listaTareas");

/* Funcion que cambia una tarjeta entre Pendiente y Completada (como un interruptor)
   Recibe la tarjeta completa y solo toca su apariencia, sin recargar la pagina */
function alternarCompletada(tarjeta) {

    /* Buscamos el badge de estado y el boton dentro de la tarjeta */
    const badge = tarjeta.querySelector(".estado-tarea");
    const boton = tarjeta.querySelector(".btn-toggle-tarea");
    const botonEmpezar = tarjeta.querySelector(".btn-empezar-tarea");

    /* toggle agrega la clase si no la tiene y la quita si ya la tiene
       Devuelve true cuando la tarjeta quedo completada */
    const completada = tarjeta.classList.toggle("tarjeta-completada");

    /* Quitamos el color de estado que tenia el badge */
    badge.classList.remove("estado-pendiente", "estado-en-proceso", "estado-completada");

    if (completada) {

        /* Quedo completada: badge verde y el boton ofrece volver atras */
        badge.classList.add("estado-completada");
        badge.textContent = "Completada";
        boton.innerHTML = '<i class="bi bi-arrow-counterclockwise"></i> Volver a pendiente';

        /* Una tarea completada ya no se puede empezar */
        botonEmpezar.hidden = true;

    } else {

        /* Volvio a pendiente: badge naranja y el boton ofrece completarla */
        badge.classList.add("estado-pendiente");
        badge.textContent = "Pendiente";
        boton.innerHTML = '<i class="bi bi-check-circle"></i> Marcar como completada';

        /* Como esta pendiente, otra vez se puede empezar */
        botonEmpezar.hidden = false;
    }
}

/* Funcion que pasa una tarjeta de Pendiente a En proceso */
function empezarTarea(tarjeta) {

    const badge = tarjeta.querySelector(".estado-tarea");
    const botonEmpezar = tarjeta.querySelector(".btn-empezar-tarea");

    /* Badge azul con el texto En proceso */
    badge.classList.remove("estado-pendiente", "estado-en-proceso", "estado-completada");
    badge.classList.add("estado-en-proceso");
    badge.textContent = "En proceso";

    /* Ya empezo, entonces escondemos el boton Empezar
       (el boton de completar sigue ahi para cuando termine) */
    botonEmpezar.hidden = true;
}

/* Escuchamos los clics en toda la lista (asi tambien funciona con tarjetas
   que se agreguen despues) y miramos si el clic fue en el boton de empezar o en el de completar */
listaTareas.addEventListener("click", function (event) {

    const botonEmpezar = event.target.closest(".btn-empezar-tarea");
    const botonCompletar = event.target.closest(".btn-toggle-tarea");

    if (botonEmpezar !== null) {
        empezarTarea(botonEmpezar.closest(".tarjeta-tarea"));
    } else if (botonCompletar !== null) {
        alternarCompletada(botonCompletar.closest(".tarjeta-tarea"));
    }
});
