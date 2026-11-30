"""
Calcula, con todos los datos de data/, cuántas veces SUBIÓ el precio en el
pasado para cada mercado, temporalidad y plazo. Lo usa la web para decir,
tras cada ronda, cosas como: «en las acciones, a 20 velas vista, el precio
subió el 56 % de las veces». Así se ve que apostar siempre a que sube no es
lo mismo que lanzar una moneda.

Se ejecuta solo al final de download_data.py, o a mano:
    .venv\\Scripts\\python.exe scripts\\compute_base_rates.py

Guarda data/base_rates.json:
    { "1d": { "acciones": { "10": 54.1, "20": 55.6, ... }, ... },
      "1w": { ... } }
(porcentaje de veces que subió, sin contar los empates)
"""

import json
from datetime import date, timedelta
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent.parent / "data"

VISIBLE_CANDLES = 60          # como en el juego (js/data.js)
HORIZONS = [10, 20, 30, 50]   # velas reveladas posibles (js/settings.js)
TIE_THRESHOLD = 0.001         # menos de un 0,1 % = empate (js/main.js)


def load_closes(path):
    """Lista de (fecha, cierre) de un archivo de datos (formato compacto)."""
    saved = json.loads(path.read_text(encoding="utf-8"))
    closes = []
    for candle in saved["candles"]:
        if isinstance(candle, list):      # formato compacto [t, o, h, l, c]
            closes.append((candle[0], candle[4]))
        else:                             # formato antiguo {"t": ..., "c": ...}
            closes.append((candle["t"], candle["c"]))
    return saved["market"], closes


def weekly_closes(daily):
    """Cierre de cada semana (lunes a domingo): el del último día de la
    semana, igual que toWeekly en js/data.js."""
    weeks = []
    current_monday = None
    for day, close in daily:
        d = date.fromisoformat(day)
        monday = d - timedelta(days=d.weekday())  # weekday(): lunes = 0
        if monday != current_monday:
            weeks.append(close)
            current_monday = monday
        else:
            weeks[-1] = close  # misma semana: el cierre pasa a ser el de hoy
    return weeks


def up_rate(closes, horizon):
    """% de veces que, desde la última vela visible de un fragmento, el precio
    estaba más arriba "horizon" velas después. Recorre todos los fragmentos
    posibles (cada vela puede ser la del momento de decidir)."""
    ups = 0
    downs = 0
    for i in range(VISIBLE_CANDLES - 1, len(closes) - horizon):
        change = closes[i + horizon] / closes[i] - 1
        if abs(change) < TIE_THRESHOLD:
            continue  # empate: no cuenta, como en el juego
        if change > 0:
            ups += 1
        else:
            downs += 1
    if ups + downs == 0:
        return None
    return ups / (ups + downs) * 100


def main():
    # Primero el % de cada activo; luego la media de los activos de cada
    # mercado (cada activo pesa lo mismo, como al sortear en el juego).
    by_market = {"1d": {}, "1w": {}}
    # Los activos del juego, según data/index.json (lo crea download_data.py)
    assets = json.loads((DATA_DIR / "index.json").read_text(encoding="utf-8"))
    for asset in assets:
        market, daily = load_closes(DATA_DIR / asset["file"])
        series = {"1d": [c for _, c in daily], "1w": weekly_closes(daily)}
        for timeframe, closes in series.items():
            for horizon in HORIZONS:
                rate = up_rate(closes, horizon)
                if rate is None:
                    continue
                market_rates = by_market[timeframe].setdefault(market, {})
                market_rates.setdefault(str(horizon), []).append(rate)

    result = {}
    for timeframe, markets in by_market.items():
        result[timeframe] = {}
        for market, horizons in markets.items():
            result[timeframe][market] = {
                horizon: round(sum(rates) / len(rates), 1)
                for horizon, rates in horizons.items()
            }

    path = DATA_DIR / "base_rates.json"
    path.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Tasas históricas de subida (% de veces que subió):")
    for timeframe, markets in result.items():
        for market, horizons in markets.items():
            print(f"  {timeframe} {market:9} {horizons}")


if __name__ == "__main__":
    main()
