const VIDEO_YOUTUBE = "rZjBLC8e2Es";

const VOLUMEN_INICIAL = 70;

const panelMusica = document.querySelector("#panelMusica");
const infoMusica = document.querySelector("#infoMusica");
const textoEstado = document.querySelector("#textoEstado");
const tituloCancion = document.querySelector("#tituloCancion");
const autorCancion = document.querySelector("#autorCancion");
const btnPlay = document.querySelector("#btnPlay");
const btnVolumen = document.querySelector("#btnVolumen");
const rangoVolumen = document.querySelector("#rangoVolumen");
const rangoProgreso = document.querySelector("#rangoProgreso");
const tiempoActual = document.querySelector("#tiempoActual");
const tiempoTotal = document.querySelector("#tiempoTotal");

let reproductor = null;
let temporizador = null;
let arrastrandoProgreso = false;

let listo = false;
let estadoActual = -1;
let hayError = false;

let silenciadoPorAutoplay = false;
let intentosAutoplay = 0;

let fundido = null;

let silenciado = false;

function ponerSilencio(valor) {
    silenciado = valor;

    if (valor) {
        reproductor.mute();
    } else {
        reproductor.unMute();
    }

    actualizarIconoVolumen();
}

function formatTiempo(segundos) {
    const total = Math.floor(segundos || 0);
    const horas = Math.floor(total / 3600);
    const minutos = Math.floor((total % 3600) / 60);
    const seg = String(total % 60).padStart(2, "0");

    if (horas > 0) {
        return horas + ":" + String(minutos).padStart(2, "0") + ":" + seg;
    }

    return minutos + ":" + seg;
}

function pintarRango(rango) {
    const max = Number(rango.max) || 1;
    const porcentaje = (Number(rango.value) / max) * 100;

    rango.style.setProperty("--relleno", porcentaje + "%");
}

function mostrarMensajeMusica(titulo, autor) {
    tituloCancion.textContent = titulo;
    tituloCancion.title = titulo;
    autorCancion.textContent = autor || "";
}

function actualizarEstadoMusica() {
    const sonando = listo && estadoActual === YT.PlayerState.PLAYING;
    let texto = "Cargando";

    if (hayError) {
        texto = "No se pudo reproducir";
    } else if (listo && sonando) {
        texto = silenciadoPorAutoplay ? "Toca para activar el sonido" : "Sonando ahora";
    } else if (listo && estadoActual === YT.PlayerState.PAUSED) {
        texto = "En pausa";
    } else if (listo && estadoActual !== YT.PlayerState.BUFFERING && estadoActual !== -1) {
        texto = "Listo para reproducir";
    }

    textoEstado.textContent = texto;

    panelMusica.classList.toggle("sonando", sonando && !hayError);
    panelMusica.classList.toggle("sin-sonido", silenciadoPorAutoplay && !hayError);
    panelMusica.classList.toggle("cargando", texto === "Cargando");
    infoMusica.classList.toggle("con-error", hayError);

    btnVolumen.classList.toggle("aviso", silenciadoPorAutoplay);
}

function actualizarIconoVolumen() {
    const icono = btnVolumen.querySelector("i");
    const sinSonido = silenciado || Number(rangoVolumen.value) === 0;

    let clase = "bi-volume-up-fill";

    if (sinSonido) {
        clase = "bi-volume-mute-fill";
    } else if (Number(rangoVolumen.value) < 50) {
        clase = "bi-volume-down-fill";
    }

    icono.className = "bi " + clase;
    btnVolumen.setAttribute("aria-label", sinSonido ? "Quitar silencio" : "Silenciar");
}

function subirVolumenSuave(objetivo, duracion) {
    clearInterval(fundido);

    if (objetivo <= 0) {
        return;
    }

    const pasos = 20;
    let paso = 0;

    reproductor.setVolume(0);

    fundido = setInterval(function () {
        paso++;
        reproductor.setVolume(Math.round(objetivo * paso / pasos));

        if (paso >= pasos) {
            clearInterval(fundido);
        }
    }, duracion / pasos);
}

function actualizarInfoCancion() {
    const datos = reproductor.getVideoData();

    if (datos && datos.title) {
        mostrarMensajeMusica(datos.title, datos.author);
    }
}

function actualizarProgreso() {
    const duracion = reproductor.getDuration();
    const actual = reproductor.getCurrentTime();

    if (arrastrandoProgreso) {
        return;
    }

    rangoProgreso.max = duracion || 0;
    rangoProgreso.value = actual || 0;
    pintarRango(rangoProgreso);

    tiempoActual.textContent = formatTiempo(actual);
    tiempoTotal.textContent = formatTiempo(duracion);

    rangoProgreso.setAttribute("aria-valuetext", formatTiempo(actual) + " de " + formatTiempo(duracion));
}

function iniciarSilenciada() {
    if (silenciadoPorAutoplay) {
        return;
    }

    silenciadoPorAutoplay = true;
    ponerSilencio(true);
    reproductor.playVideo();
    actualizarEstadoMusica();
}

function comprobarAutoplay() {
    const estado = reproductor.getPlayerState();

    if (estado === YT.PlayerState.PLAYING) {
        return;
    }

    if (estado === YT.PlayerState.BUFFERING && intentosAutoplay < 3) {
        intentosAutoplay++;
        setTimeout(comprobarAutoplay, 2000);
        return;
    }

    if (estado === YT.PlayerState.PAUSED) {
        return;
    }

    iniciarSilenciada();
}

function quitarSilencioAutoplay() {
    if (!silenciadoPorAutoplay) {
        return;
    }

    silenciadoPorAutoplay = false;
    reproductor.setVolume(0);
    ponerSilencio(false);
    subirVolumenSuave(Number(rangoVolumen.value), 1200);
    actualizarEstadoMusica();
}

function alListo() {
    let volumen = VOLUMEN_INICIAL;

    try {
        const guardado = localStorage.getItem("volumenMusica");

        if (guardado !== null) {
            volumen = Number(guardado);
        }
    } catch (error) {
        console.warn("No se pudo leer el volumen: " + error.message);
    }

    rangoVolumen.value = volumen;
    rangoVolumen.setAttribute("aria-valuetext", volumen + " %");
    pintarRango(rangoVolumen);
    reproductor.setVolume(volumen);
    silenciado = reproductor.isMuted();
    actualizarIconoVolumen();

    btnPlay.disabled = false;
    btnVolumen.disabled = false;
    rangoVolumen.disabled = false;
    rangoProgreso.disabled = false;

    listo = true;
    actualizarEstadoMusica();

    reproductor.playVideo();
    setTimeout(comprobarAutoplay, 2000);
}

function alCambiarEstado(event) {
    const icono = btnPlay.querySelector("i");
    const sonando = event.data === YT.PlayerState.PLAYING;
    const anterior = estadoActual;

    estadoActual = event.data;

    icono.className = sonando ? "bi bi-pause-fill" : "bi bi-play-fill";
    btnPlay.setAttribute("aria-label", sonando ? "Pausar" : "Reproducir");

    clearInterval(temporizador);

    if (sonando) {
        temporizador = setInterval(actualizarProgreso, 500);

        hayError = false;

        const veniaDeDetenida = anterior !== YT.PlayerState.BUFFERING && anterior !== YT.PlayerState.PLAYING;

        if (veniaDeDetenida && !silenciado) {
            subirVolumenSuave(Number(rangoVolumen.value), anterior === YT.PlayerState.PAUSED ? 500 : 1200);
        }
    }

    if (event.data === YT.PlayerState.CUED || sonando) {
        actualizarInfoCancion();
    }

    actualizarProgreso();
    actualizarEstadoMusica();
}

function alError(event) {
    let mensaje = "No se pudo reproducir el video (error " + event.data + ")";
    let ayuda = "Recarga la pagina para intentarlo de nuevo";

    if (event.data === 101 || event.data === 150) {
        mensaje = "El dueno del video no permite reproducirlo aqui";
    } else if (event.data === 100) {
        mensaje = "El video no existe o es privado";
    } else if (event.data === 153) {
        mensaje = "YouTube no pudo cargar el video desde esta direccion";
        ayuda = "Prueba abriendo la pagina con Live Server o desde GitHub Pages";
    }

    hayError = true;
    mostrarMensajeMusica(mensaje, ayuda);
    actualizarEstadoMusica();
}

function crearReproductor() {
    reproductor = new YT.Player("reproductorYT", {
        width: "100%",
        height: "100%",
        videoId: VIDEO_YOUTUBE,
        playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            loop: 1,
            playlist: VIDEO_YOUTUBE,
            modestbranding: 1,
            rel: 0,
            iv_load_policy: 3,
            playsinline: 1
        },
        events: {
            onReady: alListo,
            onStateChange: alCambiarEstado,
            onError: alError,
            onAutoplayBlocked: iniciarSilenciada
        }
    });
}

btnPlay.addEventListener("click", function () {
    if (reproductor.getPlayerState() === YT.PlayerState.PLAYING) {
        reproductor.pauseVideo();
    } else {
        reproductor.playVideo();
    }
});

rangoProgreso.addEventListener("input", function () {
    arrastrandoProgreso = true;
    pintarRango(rangoProgreso);
    tiempoActual.textContent = formatTiempo(rangoProgreso.value);
});

rangoProgreso.addEventListener("change", function () {
    reproductor.seekTo(Number(rangoProgreso.value), true);
    arrastrandoProgreso = false;
});

rangoVolumen.addEventListener("input", function () {
    const volumen = Number(rangoVolumen.value);

    clearInterval(fundido);
    silenciadoPorAutoplay = false;

    reproductor.setVolume(volumen);

    if (volumen > 0 && silenciado) {
        ponerSilencio(false);
    }

    pintarRango(rangoVolumen);
    rangoVolumen.setAttribute("aria-valuetext", volumen + " %");
    actualizarIconoVolumen();
    actualizarEstadoMusica();

    try {
        localStorage.setItem("volumenMusica", String(volumen));
    } catch (error) {
        console.warn("No se pudo guardar el volumen: " + error.message);
    }
});

btnVolumen.addEventListener("click", function () {
    clearInterval(fundido);
    silenciadoPorAutoplay = false;

    if (silenciado) {
        ponerSilencio(false);
        reproductor.setVolume(Number(rangoVolumen.value));
    } else {
        ponerSilencio(true);
    }

    actualizarEstadoMusica();
});

document.addEventListener("click", quitarSilencioAutoplay);
document.addEventListener("keydown", quitarSilencioAutoplay);

if (location.protocol === "file:") {
    hayError = true;
    textoEstado.textContent = "No disponible";
    infoMusica.classList.add("con-error");
    mostrarMensajeMusica("Abre la pagina con Live Server o GitHub Pages", "YouTube no reproduce desde un archivo local");
} else {
    panelMusica.classList.add("cargando");
    mostrarMensajeMusica("Cargando musica...", "");

    window.onYouTubeIframeAPIReady = crearReproductor;

    const scriptYouTube = document.createElement("script");
    scriptYouTube.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(scriptYouTube);
}
