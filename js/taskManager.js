/* SPRINT 2 · TAREA 4 y 5: CLASE TASKMANAGER */

/* Esta clase administra las tareas de la aplicacion:
   guarda el array de tareas y se encarga de registrar las nuevas */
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
}
