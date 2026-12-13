/* REPRODUCTOR DE MUSICA (panel Musica de Home)
   Usa la API de reproductor de YouTube (IFrame Player API): el video de YouTube esta escondido
   (solo se usa su sonido) y los controles son propios, con el diseno del organizador:
   pausa/play, barra de duracion y volumen
   La musica empieza sola al entrar al sitio */

/* Video que suena (lo que va despues de v= en el enlace de YouTube) */
const VIDEO_YOUTUBE = "rZjBLC8e2Es";

const VOLUMEN_INICIAL = 70;

/* Elementos del panel */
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

/* reproductor es el objeto de YouTube, temporizador actualiza la barra mientras suena */
let reproductor = null;
let temporizador = null;
let arrastrandoProgreso = false;

/* Estado del reproductor, para mostrar la linea de estado (Cargando, Sonando ahora, En pausa...) */
let listo = false;
let estadoActual = -1;
let hayError = false;

/* Los navegadores no dejan que una pagina ponga musica con sonido sin que la persona haya hecho clic antes
   Si pasa eso, la musica empieza en silencio y se activa el sonido con el primer clic o tecla */
let silenciadoPorAutoplay = false;
let intentosAutoplay = 0;

/* Temporizador del fundido de volumen */
let fundido = null;

/* Si el sonido esta silenciado. Se guarda aqui porque reproductor.isMuted() se actualiza con retraso
   (YouTube responde despues) y justo despues de mute() o unMute() todavia devuelve el valor anterior */
let silenciado = false;

/* Silencia o quita el silencio y actualiza el icono al instante */
function ponerSilencio(valor) {
    silenciado = valor;

    if (valor) {
        reproductor.mute();
    } else {
        reproductor.unMute();
    }

    actualizarIconoVolumen();
}

/* Convierte segundos en 3:07 (o 1:03:07 si dura mas de una hora) */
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

/* Pinta de amarillo la parte recorrida de una barra (el CSS usa la variable --relleno) */
function pintarRango(rango) {
    const max = Number(rango.max) || 1;
    const porcentaje = (Number(rango.value) / max) * 100;

    rango.style.setProperty("--relleno", porcentaje + "%");
}

/* Muestra un mensaje en el lugar del titulo (cargando, errores)
   El title deja ver el texto completo al pasar el mouse si esta recortado */
function mostrarMensajeMusica(titulo, autor) {
    tituloCancion.textContent = titulo;
    tituloCancion.title = titulo;
    autorCancion.textContent = autor || "";
}

/* LINEA DE ESTADO: dice que esta pasando y activa el ecualizador y los avisos del CSS con clases en el panel */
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

    /* El boton de volumen pulsa mientras haya que tocar para activar el sonido */
    btnVolumen.classList.toggle("aviso", silenciadoPorAutoplay);
}

/* Cambia el icono del volumen segun el nivel */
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

/* FUNDIDO: el volumen sube poco a poco desde 0 para que nunca "golpee" */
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

/* Pone el titulo y el canal del video que esta sonando */
function actualizarInfoCancion() {
    const datos = reproductor.getVideoData();

    if (datos && datos.title) {
        mostrarMensajeMusica(datos.title, datos.author);
    }
}

/* Mueve la barra y los tiempos (se ejecuta cada medio segundo mientras suena) */
function actualizarProgreso() {
    const duracion = reproductor.getDuration();
    const actual = reproductor.getCurrentTime();

    /* Si la persona esta arrastrando la barra no la movemos */
    if (arrastrandoProgreso) {
        return;
    }

    rangoProgreso.max = duracion || 0;
    rangoProgreso.value = actual || 0;
    pintarRango(rangoProgreso);

    tiempoActual.textContent = formatTiempo(actual);
    tiempoTotal.textContent = formatTiempo(duracion);

    /* Texto para lectores de pantalla: "0:35 de 1:02:05" */
    rangoProgreso.setAttribute("aria-valuetext", formatTiempo(actual) + " de " + formatTiempo(duracion));
}

/* AUTOPLAY: primero se intenta con sonido, si el navegador no deja se empieza en silencio */
function iniciarSilenciada() {
    if (silenciadoPorAutoplay) {
        return;
    }

    silenciadoPorAutoplay = true;
    ponerSilencio(true);
    reproductor.playVideo();
    actualizarEstadoMusica();
}

/* Se revisa un par de segundos despues de intentar: si no esta sonando (ni cargando) es que el navegador lo bloqueo */
function comprobarAutoplay() {
    const estado = reproductor.getPlayerState();

    if (estado === YT.PlayerState.PLAYING) {
        return;
    }

    /* Todavia cargando: esperamos otro poco (maximo 3 veces) */
    if (estado === YT.PlayerState.BUFFERING && intentosAutoplay < 3) {
        intentosAutoplay++;
        setTimeout(comprobarAutoplay, 2000);
        return;
    }

    /* Si la persona ya pauso la musica no la volvemos a iniciar */
    if (estado === YT.PlayerState.PAUSED) {
        return;
    }

    iniciarSilenciada();
}

/* Al primer clic o tecla en cualquier parte de la pagina se quita el silencio del autoplay (con fundido) */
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

/* Cuando el reproductor esta listo activamos los controles y empezamos a reproducir */
function alListo() {
    /* El volumen que se dejo la ultima vez (si no hay, el inicial) */
    let volumen = VOLUMEN_INICIAL;

    try {
        const guardado = localStorage.getItem("volumenMusica");

        if (guardado !== null) {
            volumen = Number(guardado);
        }
    } catch (error) {
        console.log("No se pudo leer el volumen: " + error.message);
    }

    rangoVolumen.value = volumen;
    rangoVolumen.setAttribute("aria-valuetext", volumen + " %");
    pintarRango(rangoVolumen);
    reproductor.setVolume(volumen);
    silenciado = reproductor.isMuted();
    actualizarIconoVolumen();

    /* Los controles empiezan desactivados en el HTML y se activan cuando YouTube esta listo */
    btnPlay.disabled = false;
    btnVolumen.disabled = false;
    rangoVolumen.disabled = false;
    rangoProgreso.disabled = false;

    listo = true;
    actualizarEstadoMusica();

    /* Intentamos reproducir con sonido y comprobamos si el navegador lo dejo */
    reproductor.playVideo();
    setTimeout(comprobarAutoplay, 2000);
}

/* Cambia el icono de play/pausa y arranca o detiene el temporizador de la barra */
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

        /* Si funciona, se acabo cualquier error anterior */
        hayError = false;

        /* Al empezar o reanudar con sonido, el volumen sube con fundido (al saltar en la barra no, ahi solo carga) */
        const veniaDeDetenida = anterior !== YT.PlayerState.BUFFERING && anterior !== YT.PlayerState.PLAYING;

        if (veniaDeDetenida && !silenciado) {
            subirVolumenSuave(Number(rangoVolumen.value), anterior === YT.PlayerState.PAUSED ? 500 : 1200);
        }
    }

    /* El titulo y la duracion ya estan disponibles al cargar o empezar */
    if (event.data === YT.PlayerState.CUED || sonando) {
        actualizarInfoCancion();
    }

    actualizarProgreso();
    actualizarEstadoMusica();
}

/* Errores de YouTube: los mas comunes con un mensaje que se entienda */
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

/* La API de YouTube llama a esta funcion cuando termina de cargar */
function crearReproductor() {
    reproductor = new YT.Player("reproductorYT", {
        width: "100%",
        height: "100%",
        videoId: VIDEO_YOUTUBE,
        playerVars: {
            autoplay: 1,
            controls: 0,        // sin los controles de YouTube, usamos los nuestros
            disablekb: 1,
            fs: 0,
            loop: 1,            // al terminar vuelve a empezar (loop necesita playlist con el mismo id)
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

/* BOTONES */

btnPlay.addEventListener("click", function () {
    if (reproductor.getPlayerState() === YT.PlayerState.PLAYING) {
        reproductor.pauseVideo();
    } else {
        reproductor.playVideo();
    }
});

/* BARRA DE DURACION: mientras se arrastra solo mostramos el tiempo, al soltar saltamos a ese momento */
rangoProgreso.addEventListener("input", function () {
    arrastrandoProgreso = true;
    pintarRango(rangoProgreso);
    tiempoActual.textContent = formatTiempo(rangoProgreso.value);
});

rangoProgreso.addEventListener("change", function () {
    reproductor.seekTo(Number(rangoProgreso.value), true);
    arrastrandoProgreso = false;
});

/* VOLUMEN */
rangoVolumen.addEventListener("input", function () {
    const volumen = Number(rangoVolumen.value);

    /* Si la persona toca el volumen, ya decidio ella: se cancela el fundido y no se quita el silencio sola */
    clearInterval(fundido);
    silenciadoPorAutoplay = false;

    reproductor.setVolume(volumen);

    /* Si estaba en silencio y se sube el volumen, se quita el silencio */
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
        console.log("No se pudo guardar el volumen: " + error.message);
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

/* Primer clic o tecla en la pagina: quita el silencio si la musica empezo en silencio
   (va en el document y se ejecuta despues de los botones, por eso los botones ya apagaron la bandera si les tocaba) */
document.addEventListener("click", quitarSilencioAutoplay);
document.addEventListener("keydown", quitarSilencioAutoplay);

/* CARGAR LA API DE YOUTUBE */

/* Abierta con doble clic (file://) YouTube no deja cargar el video porque no hay una direccion web de origen
   Con Live Server (http://127.0.0.1) o GitHub Pages (https) si funciona */
if (location.protocol === "file:") {
    hayError = true;
    textoEstado.textContent = "No disponible";
    infoMusica.classList.add("con-error");
    mostrarMensajeMusica("Abre la pagina con Live Server o GitHub Pages", "YouTube no reproduce desde un archivo local");
} else {
    panelMusica.classList.add("cargando");
    mostrarMensajeMusica("Cargando musica...", "");

    /* La API llama a onYouTubeIframeAPIReady cuando esta lista, por eso se define antes de cargar el script */
    window.onYouTubeIframeAPIReady = crearReproductor;

    const scriptYouTube = document.createElement("script");
    scriptYouTube.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(scriptYouTube);
}
