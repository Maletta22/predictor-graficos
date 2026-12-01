// mascots.js — el toro (mercado alcista) y el oso (mercado bajista) a los
// lados de la página, muy tenues, como parte del fondo.
//
// ¿Por qué toro y oso? En la jerga de la bolsa, un mercado "bull" (toro) es
// el que sube: el toro ataca levantando los cuernos. Un mercado "bear" (oso)
// es el que baja: el oso ataca de arriba abajo con las garras.
//
// Son siluetas propias dibujadas con SVG (no imágenes de internet, que
// tendrían derechos de autor). Cada una es un único trazo ("path"): una
// lista de puntos unidos con rectas (L) y curvas (C, Q).

const SVG_NS = "http://www.w3.org/2000/svg";

// Toro embistiendo hacia la derecha, con la cabeza baja y los cuernos al frente
const BULL_PATH =
  "M30,62 C46,40 92,34 132,38 C150,22 172,22 186,36 " + // lomo y joroba
  "C194,44 200,52 206,62 L214,56 C222,48 232,44 242,44 " + // cuello y cuerno
  "C234,50 226,58 222,66 L230,80 C232,88 226,92 218,90 " + // cuerno, frente y hocico
  "L204,86 C196,92 186,96 178,98 " + // mandíbula y papada
  "L182,120 L196,146 L184,148 L168,122 L160,102 " + // pata delantera
  "C140,106 112,106 92,104 " + // barriga
  "L84,124 L94,148 L82,150 L68,124 L66,100 " + // pata trasera
  "C50,96 38,86 34,74 " + // anca
  "C26,80 20,92 18,108 L13,106 C14,88 20,72 30,62 Z"; // cola

// Oso caminando hacia la izquierda, con la joroba de los hombros
const BEAR_PATH =
  "M228,84 C232,60 218,40 192,36 C170,32 146,30 124,30 " + // grupa y lomo
  "C104,28 86,32 72,42 L62,40 C56,36 50,38 50,44 " + // joroba y oreja
  "C42,46 32,52 24,58 C18,62 18,68 24,70 " + // cabeza y hocico
  "L40,72 C48,74 56,78 62,84 " + // mandíbula y cuello
  "L60,120 C60,128 64,132 72,132 L84,132 L86,98 " + // pata delantera
  "C110,104 150,104 176,98 " + // barriga
  "L180,128 C180,132 184,134 190,134 L202,134 L206,104 " + // pata trasera
  "C220,100 226,94 228,84 Z";

function mascot(className, path, viewBox) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", `mascot ${className}`);
  svg.setAttribute("viewBox", viewBox);
  svg.setAttribute("aria-hidden", "true"); // decoración: los lectores de pantalla la ignoran
  const shape = document.createElementNS(SVG_NS, "path");
  shape.setAttribute("d", path);
  svg.appendChild(shape);
  return svg;
}

// Añade el toro (izquierda) y el oso (derecha) al contenedor del fondo
export function drawMascots(container) {
  container.appendChild(mascot("mascot-bull", BULL_PATH, "0 0 250 160"));
  container.appendChild(mascot("mascot-bear", BEAR_PATH, "0 0 250 160"));
}
