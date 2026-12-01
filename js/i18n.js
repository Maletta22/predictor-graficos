// i18n.js — idiomas de la web ("i18n" es la abreviatura habitual de
// "internationalization": una i, 18 letras y una n).
//
// Cómo funciona:
//   - El texto en ESPAÑOL es la "clave". En el código se escribe
//     t("Siguiente gráfico"): en español devuelve lo mismo y en inglés lo
//     busca en el diccionario js/lang/en.js.
//   - Las partes que cambian van entre llaves:
//       t("Con {correct} de {played}", { correct: 34, played: 60 })
//   - En el HTML, los elementos con el atributo data-i18n se traducen solos
//     al cargar la página (ver translatePage).
//
// El idioma se elige así: ?lang=en en la dirección > el que eligió el usuario
// la última vez > el idioma del navegador (español si empieza por "es"; si
// no, inglés).

import EN from "./lang/en.js";

const STORAGE_KEY = "updown-lang";
const SUPPORTED = ["es", "en"];
const DICTIONARIES = { en: EN };

// Formato de números y fechas de cada idioma: "1.234,56" / "1,234.56"
const LOCALES = { es: "es-ES", en: "en-US" };

function detectLanguage() {
  const fromUrl = new URLSearchParams(location.search).get("lang");
  if (SUPPORTED.includes(fromUrl)) {
    saveLanguage(fromUrl); // se recuerda para la próxima visita
    return fromUrl;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (SUPPORTED.includes(saved)) {
      return saved;
    }
  } catch {
    // Sin localStorage (p. ej. modo privado): seguimos con el del navegador
  }
  return (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
}

function saveLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    // Sin localStorage no se recuerda, pero la web funciona igual
  }
}

export const LANG = detectLanguage();
export const LOCALE = LOCALES[LANG];

// Textos sin traducción encontrados (para revisarlos desde la consola:
// window.missingTranslations)
const missing = new Set();
window.missingTranslations = missing;

// Traduce un texto en español al idioma actual y rellena las {variables}
export function t(text, vars = {}) {
  let result = text;
  if (LANG !== "es") {
    const translated = DICTIONARIES[LANG][text];
    if (translated === undefined) {
      if (!missing.has(text)) {
        console.warn(`Falta traducción (${LANG}):`, text);
        missing.add(text);
      }
    } else {
      result = translated;
    }
  }
  // "{n}" → el valor de vars.n
  return result.replace(/\{(\w+)\}/g, (match, name) => (name in vars ? vars[name] : match));
}

// Nombres propios (activos, mercados): si no hay traducción se dejan igual,
// sin avisar ("Apple" es "Apple" en los dos idiomas)
export function tName(name) {
  if (LANG === "es") {
    return name;
  }
  return DICTIONARIES[LANG][name] ?? name;
}

// Cambia de idioma: lo guarda y recarga la página con ?lang=
export function setLanguage(lang) {
  saveLanguage(lang);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  location.href = url.toString();
}

// Texto de un elemento con los espacios y saltos de línea juntados en uno
// (en el HTML los textos largos ocupan varias líneas)
function normalize(text) {
  return text.replace(/\s+/g, " ").trim();
}

// Traduce los elementos del HTML marcados con:
//   data-i18n          → su texto
//   data-i18n="html"   → su contenido con etiquetas (p. ej. con <kbd> o <a>)
//   data-i18n-attr="title aria-label" → esos atributos
export function translatePage() {
  document.documentElement.lang = LANG;
  document.title = t("UpDown · ¿Sube o baja?");
  const description = document.querySelector('meta[name="description"]');
  description.content = t(description.content);

  if (LANG === "es") {
    return; // el HTML ya está en español
  }
  for (const el of document.querySelectorAll("[data-i18n]")) {
    if (el.dataset.i18n === "html") {
      el.innerHTML = t(normalize(el.innerHTML));
    } else {
      el.textContent = t(normalize(el.textContent));
    }
  }
  for (const el of document.querySelectorAll("[data-i18n-attr]")) {
    for (const attribute of el.dataset.i18nAttr.split(" ")) {
      el.setAttribute(attribute, t(el.getAttribute(attribute)));
    }
  }
}

// Formatos que dependen del idioma ---------------------------------------

// Porcentaje: "3,25 %" en español, "3.25%" en inglés
export function formatPercent(value, options = { maximumFractionDigits: 2 }) {
  const number = value.toLocaleString(LOCALE, options);
  return LANG === "es" ? `${number} %` : `${number}%`;
}

// "2021-03-01" → "1 de marzo de 2021" / "March 1, 2021"
export function formatLongDate(isoDate) {
  return new Date(isoDate).toLocaleDateString(LOCALE, {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC", // las fechas son días, sin hora: evitar desfases de zona horaria
  });
}

// Lista con "y" / "and": ["A", "B", "C"] → "A, B y C"
export function formatList(items) {
  return new Intl.ListFormat(LOCALE, { style: "long", type: "conjunction" }).format(items);
}
