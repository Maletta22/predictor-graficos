// strategies.js — estrategias simples para compararse con ellas.
//
// La moneda (50 %) no es el único punto de comparación: en bolsa, el precio
// sube más veces de las que baja, así que "apostar siempre a que sube" ya
// acierta más del 50 %. Si tu % de acierto no supera a estas estrategias
// tontas, tu análisis no está aportando nada.

import { loadJson } from "./data.js";

// Velas hacia atrás que mira la estrategia de la tendencia
export const TREND_LOOKBACK = 20;

// Las estrategias, en el orden en que se muestran
//   guess(round): "up" o "down", mirando solo lo que tú veías al decidir
export const STRATEGIES = [
  {
    key: "alwaysUp",
    name: "Apostar siempre a que sube",
    short: "Siempre sube", // nombre corto para la franja del resultado
    icon: "▲",
    guess: () => "up",
  },
  {
    key: "trend",
    name: `Seguir la tendencia (últimas ${TREND_LOOKBACK} velas)`,
    short: "Seguir la tendencia",
    icon: "📈",
    // Si la última vela cerró más arriba que hace 20 velas, apuesta a que
    // sigue subiendo; si no, a que sigue bajando
    guess: (round) => {
      const closes = round.visible.map((candle) => candle.c);
      const last = closes[closes.length - 1];
      const before = closes[closes.length - 1 - TREND_LOOKBACK];
      return last >= before ? "up" : "down";
    },
  },
];

// % histórico de veces que subió el precio (data/base_rates.json, lo
// calcula scripts/compute_base_rates.py). Se carga una sola vez.
let baseRates = null;

export async function loadBaseRates() {
  if (baseRates === null) {
    baseRates = await loadJson("data/base_rates.json");
  }
  return baseRates;
}

// % de veces que subió el precio en ese mercado, temporalidad y plazo,
// o null si no hay dato (o aún no se ha cargado)
export function baseRate(timeframe, market, horizon) {
  return baseRates?.[timeframe]?.[market]?.[String(horizon)] ?? null;
}
