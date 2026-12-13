const NOMBRES_MES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const hoy = new Date();
let anioMostrado = hoy.getFullYear();
let mesMostrado = hoy.getMonth();

const tituloCalendario = document.querySelector("#tituloCalendario");
const diasCalendario = document.querySelector("#diasCalendario");

let tareasCalendario = [];

function renderCalendario(tareas) {
    tareasCalendario = tareas;
    dibujarMes();
}

function dibujarMes() {
    tituloCalendario.textContent = NOMBRES_MES[mesMostrado] + " " + anioMostrado;

    const primerDia = new Date(anioMostrado, mesMostrado, 1);
    const desfase = (primerDia.getDay() + 6) % 7;

    const tareasPorFecha = {};

    for (let task of tareasCalendario) {
        if (!tareasPorFecha[task.dueDate]) {
            tareasPorFecha[task.dueDate] = [];
        }
        tareasPorFecha[task.dueDate].push(task);
    }

    const claveHoy = fechaClave(hoy);
    let html = "";

    const diasDelMes = new Date(anioMostrado, mesMostrado + 1, 0).getDate();
    const filas = Math.ceil((desfase + diasDelMes) / 7);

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

document.querySelector("#btnMesAnterior").addEventListener("click", function () {
    mesMostrado--;

    if (mesMostrado < 0) {
        mesMostrado = 11;
        anioMostrado--;
    }

    dibujarMes();
});

document.querySelector("#btnMesSiguiente").addEventListener("click", function () {
    mesMostrado++;

    if (mesMostrado > 11) {
        mesMostrado = 0;
        anioMostrado++;
    }

    dibujarMes();
});

document.querySelector("#btnHoy").addEventListener("click", function () {
    anioMostrado = hoy.getFullYear();
    mesMostrado = hoy.getMonth();

    dibujarMes();
});
