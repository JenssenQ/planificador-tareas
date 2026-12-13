/* CALENDARIO DE HOME
   Muestra un mes completo, se puede cambiar de mes y marca el dia de hoy
   y los dias que tienen tareas con fecha de entrega (se leen del taskManager) */

const NOMBRES_MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

/* Mes que se esta mostrando (empieza en el mes actual) */
const hoy = new Date();
let anioMostrado = hoy.getFullYear();
let mesMostrado = hoy.getMonth();

const tituloCalendario = document.querySelector("#tituloCalendario");
const diasCalendario = document.querySelector("#diasCalendario");

/* Arma la fecha en el mismo formato que guarda el input de las tareas: 2026-11-08 */
function fechaClave(fecha) {
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");

    return fecha.getFullYear() + "-" + mes + "-" + dia;
}

/* Dibuja el mes que se esta mostrando */
function renderCalendario() {

    tituloCalendario.textContent = NOMBRES_MES[mesMostrado] + " " + anioMostrado;

    /* La semana empieza en lunes: getDay() da 0 para domingo, asi que lo movemos
       para que lunes sea 0 y domingo 6 */
    const primerDia = new Date(anioMostrado, mesMostrado, 1);
    const desfase = (primerDia.getDay() + 6) % 7;

    /* Agrupamos las tareas por fecha de entrega: { "2026-11-08": [tarea, tarea] } */
    const tareasPorFecha = {};

    for (let task of taskManager.tasks) {
        if (!tareasPorFecha[task.dueDate]) {
            tareasPorFecha[task.dueDate] = [];
        }
        tareasPorFecha[task.dueDate].push(task);
    }

    const claveHoy = fechaClave(hoy);
    let html = "";

    /* Solo dibujamos las semanas que tiene el mes (5, o 6 si el mes empieza muy tarde en la semana)
       Los dias que sobran en la ultima fila son del mes siguiente y los del inicio del mes anterior,
       se ven mas apagados */
    const diasDelMes = new Date(anioMostrado, mesMostrado + 1, 0).getDate();
    const filas = Math.ceil((desfase + diasDelMes) / 7);

    /* El CSS reparte el alto del panel entre las filas, asi con 5 filas las casillas quedan mas grandes */
    diasCalendario.style.setProperty("--filas", filas);

    for (let i = 0; i < filas * 7; i++) {

        const fecha = new Date(anioMostrado, mesMostrado, 1 - desfase + i);
        const clave = fechaClave(fecha);
        const tareas = tareasPorFecha[clave] || [];

        let clases = "calendario-dia";
        let titulo = "";
        let punto = "";

        if (fecha.getMonth() !== mesMostrado) {
            clases += " dia-otro-mes";
        }

        if (clave === claveHoy) {
            clases += " dia-hoy";
        }

        if (tareas.length > 0) {
            /* El punto es verde si todas las tareas del dia estan completadas y naranja (como la etiqueta Pendiente) si falta alguna */
            let pendientes = 0;
            let nombres = [];

            for (let task of tareas) {
                nombres.push(task.name);
                if (task.status !== "DONE") {
                    pendientes++;
                }
            }

            punto = '<span class="punto-tarea' + (pendientes === 0 ? " punto-completada" : "") + '"></span>';
            titulo = ' title="' + escapeHtml(tareas.length + (tareas.length === 1 ? " tarea: " : " tareas: ") + nombres.join(", ")) + '"';
        }

        html += '<div class="' + clases + '"' + titulo + '>' + fecha.getDate() + punto + '</div>';
    }

    diasCalendario.innerHTML = html;
}

/* Botones para cambiar de mes y volver al mes de hoy */
document.querySelector("#btnMesAnterior").addEventListener("click", function () {
    mesMostrado--;

    /* Si pasamos de enero, volvemos a diciembre del año anterior */
    if (mesMostrado < 0) {
        mesMostrado = 11;
        anioMostrado--;
    }

    renderCalendario();
});

document.querySelector("#btnMesSiguiente").addEventListener("click", function () {
    mesMostrado++;

    if (mesMostrado > 11) {
        mesMostrado = 0;
        anioMostrado++;
    }

    renderCalendario();
});

document.querySelector("#btnHoy").addEventListener("click", function () {
    anioMostrado = hoy.getFullYear();
    mesMostrado = hoy.getMonth();

    renderCalendario();
});
