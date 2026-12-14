const FRASES = [
    {
        texto: "Una espada no tiene fuerza a menos que la mano que la sostiene tenga coraje.",
        autor: "Sombra del Héroe",
        imagen: "img/frase-espada.png",
        descripcion: "Una espada de empuñadura trenzada y hoja agrietada en blanco sobre fondo oscuro"
    },
    {
        texto: "No importa lo que hayas hecho antes; siempre puedes elegir ser mejor.",
        autor: "Arthur Morgan",
        imagen: "img/frase-sombrero.png",
        descripcion: "Un sombrero de cuero de ala ancha con una cuerda trenzada en blanco sobre fondo oscuro"
    },
    {
        texto: "La grandeza nace de\npequeños comienzos",
        autor: "Sic Parvis Magna",
        imagen: "img/frase-luciernaga.png",
        descripcion: "Un símbolo en forma de insecto con alas abiertas y un círculo en el centro, en blanco sobre fondo oscuro"
    },
    {
        texto: "Hoy... Seremos mejores",
        autor: "Kratos",
        imagen: "img/frase-omega.png",
        descripcion: "Un anillo abierto con trazos de pintura rota en blanco sobre fondo oscuro"
    }
];

const INTERVALO_FRASES = 9000;

const contenedorFrases = document.querySelector("#frases");
const puntosFrases = document.querySelector("#puntosFrases");
const panelFrases = document.querySelector(".panel-frase");

let fraseActual = 0;
let temporizadorFrases = null;

function renderFrases() {
    let slides = "";
    let puntos = "";

    for (let i = 0; i < FRASES.length; i++) {
        const frase = FRASES[i];

        slides += `
            <div class="frase-slide" aria-hidden="true">
              <div class="frase-texto">
                <blockquote class="frase">${frase.texto.replace(/\n/g, "<br>")}</blockquote>
                <p class="autor">— ${frase.autor}</p>
              </div>
              <img class="frase-imagen" src="${frase.imagen}" alt="${frase.descripcion}">
            </div>`;

        puntos += `<button type="button" class="frase-punto" data-indice="${i}" aria-label="Ver la frase ${i + 1} de ${FRASES.length}"></button>`;
    }

    contenedorFrases.innerHTML = slides;
    puntosFrases.innerHTML = FRASES.length > 1 ? puntos : "";
}

function mostrarFrase(indice) {
    const slides = contenedorFrases.children;
    const puntos = puntosFrases.children;

    fraseActual = indice;

    for (let i = 0; i < slides.length; i++) {
        const activa = i === indice;

        slides[i].classList.toggle("activa", activa);
        slides[i].setAttribute("aria-hidden", String(!activa));

        if (puntos[i]) {
            puntos[i].classList.toggle("activo", activa);
            puntos[i].setAttribute("aria-current", String(activa));
        }
    }
}

function detenerFrases() {
    clearInterval(temporizadorFrases);
    temporizadorFrases = null;
}

function iniciarRotacionFrases() {
    detenerFrases();

    if (FRASES.length < 2) {
        return;
    }

    temporizadorFrases = setInterval(function () {
        if (!document.hidden) {
            mostrarFrase((fraseActual + 1) % FRASES.length);
        }
    }, INTERVALO_FRASES);
}

function iniciarFrases() {
    renderFrases();
    mostrarFrase(0);
    iniciarRotacionFrases();
}

puntosFrases.addEventListener("click", function (event) {
    const punto = event.target.closest(".frase-punto");

    if (!punto) {
        return;
    }

    mostrarFrase(Number(punto.dataset.indice));
    iniciarRotacionFrases();
});

panelFrases.addEventListener("mouseenter", detenerFrases);
panelFrases.addEventListener("mouseleave", iniciarRotacionFrases);
panelFrases.addEventListener("focusin", detenerFrases);
panelFrases.addEventListener("focusout", iniciarRotacionFrases);

iniciarFrases();
