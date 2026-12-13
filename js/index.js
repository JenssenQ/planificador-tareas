const taskManager = new TaskManager();

const formTarea = document.querySelector("#formTarea");
const nombreTarea = document.querySelector("#nombreTarea");
const descripcionTarea = document.querySelector("#descripcionTarea");
const fechaEntrega = document.querySelector("#fechaEntrega");
const alertaError = document.querySelector("#alertaError");
const listaTareas = document.querySelector("#listaTareas");
const contenidoTrabajando = document.querySelector("#contenidoTrabajando");
const botonesFiltro = document.querySelectorAll(".btn-filtro");

function renderVistas() {
    taskManager.render();
    taskManager.renderWorking();
    renderCalendario(taskManager.tasks);
}

function guardarYRenderizar() {
    taskManager.save();
    renderVistas();
}

function marcarFiltro(estado) {
    taskManager.filter = estado;

    for (let boton of botonesFiltro) {
        const activo = boton.dataset.filtro === estado;

        boton.classList.toggle("active", activo);
        boton.setAttribute("aria-pressed", String(activo));
    }
}

function validFormFieldInput(data) {
    const errores = [];

    if (data.nombre.trim() === "") {
        errores.push("Nombre");
    }

    if (data.descripcion.trim() === "") {
        errores.push("Descripción");
    }

    if (data.fecha === "") {
        errores.push("Fecha de entrega");
    }

    return errores;
}

function mostrarAlerta(errores) {
    if (errores.length === 3) {
        alertaError.textContent = "Completa todos los campos para agregar la tarea.";
    } else {
        alertaError.textContent = "Falta completar: " + errores.join(", ") + ".";
    }

    alertaError.classList.remove("d-none");
}

function ocultarAlerta() {
    alertaError.classList.add("d-none");
}

formTarea.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = {
        nombre: nombreTarea.value,
        descripcion: descripcionTarea.value,
        fecha: fechaEntrega.value
    };

    const errores = validFormFieldInput(data);

    if (errores.length > 0) {
        mostrarAlerta(errores);
        return;
    }

    ocultarAlerta();

    taskManager.addTask(
        data.nombre.trim(),
        data.descripcion.trim(),
        data.fecha,
        "PORHACER"
    );

    marcarFiltro("TODAS");
    guardarYRenderizar();

    listaTareas.lastElementChild.scrollIntoView({ behavior: "smooth", block: "nearest" });

    formTarea.reset();
});

formTarea.addEventListener("reset", ocultarAlerta);

for (let boton of botonesFiltro) {
    boton.addEventListener("click", function () {
        marcarFiltro(boton.dataset.filtro);
        taskManager.render();
    });
}

listaTareas.addEventListener("click", function (event) {
    const boton = event.target.closest("button");
    const tarjeta = event.target.closest(".tarjeta-tarea");

    if (!boton || !tarjeta) {
        return;
    }

    const taskId = Number(tarjeta.dataset.taskId);
    const task = taskManager.getTaskById(taskId);

    if (!task) {
        return;
    }

    if (boton.classList.contains("btn-empezar-tarea")) {
        task.status = "ENPROCESO";
    } else if (boton.classList.contains("done-button")) {
        task.status = task.status === "DONE" ? "PORHACER" : "DONE";
    } else if (boton.classList.contains("delete-button")) {
        taskManager.deleteTask(taskId);
    } else {
        return;
    }

    guardarYRenderizar();
});

contenidoTrabajando.addEventListener("click", function (event) {
    const boton = event.target.closest("button");

    if (!boton) {
        return;
    }

    if (boton.id === "btnFinalizarTarea") {
        const task = taskManager.getTaskById(Number(boton.dataset.taskId));

        if (task) {
            task.status = "DONE";
            guardarYRenderizar();
        }
    } else if (boton.id === "btnIrTareas") {
        bootstrap.Tab.getOrCreateInstance(document.querySelector("#tabTareas")).show();
    }
});

taskManager.load();

renderVistas();
