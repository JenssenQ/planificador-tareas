/* ZOOM DEL NAVEGADOR
   El organizador se escala solo para caber en la pantalla (ver --escala en styles.css),
   pero eso cancelaba el zoom del navegador: al acercar, la pantalla "se hacia mas chica"
   y el organizador se achicaba igual, solo cambiaba el fondo
   Aqui calculamos cuanto zoom hay y se lo pasamos al CSS en la variable --zoom */

/* Niveles de zoom que tiene Chrome (25%, 50%, 75%, 100%, 125%...) */
const NIVELES_ZOOM = [0.25, 0.33, 0.5, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

/* Dice si una razon entre dos densidades de pixeles corresponde a un nivel de zoom */
function esNivelDeZoom(razon) {
    return NIVELES_ZOOM.some(function (nivel) {
        return Math.abs(razon - nivel) / nivel < 0.03;
    });
}

/* El navegador no dice directamente el zoom, pero cuando se cambia el zoom cambia devicePixelRatio
   Por eso guardamos el devicePixelRatio de cuando el zoom estaba al 100% (dprBase)
   y el zoom es devicePixelRatio / dprBase */
let dprBase = 0;

try {
    dprBase = Number(localStorage.getItem("dprBase"));
} catch (error) {
    dprBase = 0;
}

/* Si no hay un valor guardado, o la pantalla cambio (otro monitor, otra escala de Windows),
   tomamos el devicePixelRatio actual como el 100% */
if (!dprBase || !esNivelDeZoom(window.devicePixelRatio / dprBase)) {
    dprBase = window.devicePixelRatio;

    try {
        localStorage.setItem("dprBase", String(dprBase));
    } catch (error) {
        console.log("No se pudo guardar el zoom base: " + error.message);
    }
}

/* Calcula el zoom actual y se lo pasa al CSS */
function ajustarZoom() {
    const zoom = window.devicePixelRatio / dprBase;
    document.documentElement.style.setProperty("--zoom", zoom);
}

ajustarZoom();

/* Al cambiar el zoom el navegador dispara resize */
window.addEventListener("resize", ajustarZoom);
