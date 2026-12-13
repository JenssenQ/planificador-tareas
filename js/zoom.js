const NIVELES_ZOOM = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

function esNivelDeZoom(razon) {
    return NIVELES_ZOOM.some(function (nivel) {
        return Math.abs(razon - nivel) / nivel < 0.03;
    });
}

let dprBase = 0;

try {
    dprBase = Number(localStorage.getItem("dprBase"));
} catch {
    dprBase = 0;
}

if (!dprBase || !esNivelDeZoom(window.devicePixelRatio / dprBase)) {
    dprBase = window.devicePixelRatio;

    try {
        localStorage.setItem("dprBase", String(dprBase));
    } catch {
        console.warn("No se pudo guardar el zoom base");
    }
}

function ajustarZoom() {
    const zoom = window.devicePixelRatio / dprBase;
    document.documentElement.style.setProperty("--zoom", zoom);
}

ajustarZoom();

window.addEventListener("resize", ajustarZoom);
