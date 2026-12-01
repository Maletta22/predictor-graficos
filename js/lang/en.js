// en.js — diccionario español → inglés (ver js/i18n.js).
//
// La clave es el texto en español EXACTAMENTE como está en el código o en el
// HTML (con los espacios juntados en uno). Las {llaves} se rellenan después:
// hay que dejarlas igual en la traducción, aunque cambien de sitio.
//
// Si falta una traducción, la web muestra el texto en español y lo apunta en
// la consola (window.missingTranslations).

export default {
  // ---------------------------------------------------------------- página
  "UpDown · ¿Sube o baja?": "UpDown · Up or down?",
  "Juego educativo: adivina si un gráfico real de bolsa, FOREX o crypto sube o baja, y compárate con lanzar una moneda.":
    "Educational game: guess whether a real stock, FOREX or crypto chart goes up or down, and compare yourself with a coin toss.",
  "Idioma": "Language",
  "Activar o silenciar los sonidos": "Turn sounds on or off",
  "Silenciar sonidos": "Mute sounds",
  "Activar sonidos": "Turn on sounds",
  "Un gráfico real, un activo y unas fechas secretas. ¿Lo harás mejor que una moneda lanzada al aire?":
    "A real chart, a secret asset and secret dates. Can you beat a coin toss?",
  "Juego educativo · Datos reales de bolsa, divisas, crypto y materias primas":
    "Educational game · Real data from stocks, currencies, crypto and commodities",
  "¿Cómo se juega?": "How to play",

  // ---------------------------------------------------------------- ajustes
  "Velas": "Candles",
  "Diarias": "Daily",
  "Cada vela es un día": "Each candle is one day",
  "Semanales": "Weekly",
  "Cada vela es una semana: se ven tendencias más largas": "Each candle is one week: you see longer trends",
  "A revelar": "To reveal",
  "Corto plazo": "Short term",
  "Largo plazo": "Long term",
  "Fechas": "Dates",
  "Desde el año": "From year",
  "Desde el inicio": "From the start",
  "Hasta el año": "To year",
  "Hasta hoy": "To today",
  "Desde {year}": "From {year}",
  "Hasta {year}": "To {year}",
  "Activos": "Assets",
  "Elegir": "Choose",
  "🎲 Todos": "🎲 All",
  "Todos ({n})": "All ({n})",
  "{n} más": "{n} more",
  "Pulsa un mercado o un activo para añadirlo o quitarlo. Puedes combinar varios.":
    "Tap a market or an asset to add or remove it. You can combine several.",
  "Sin datos en esas fechas (los hay de {from} a {to})": "No data for those dates (available from {from} to {to})",
  "Datos desde {year}": "Data since {year}",
  "Se aplicará en el siguiente gráfico.": "It will apply from the next chart.",
  "⚠️ El año «desde» es posterior al año «hasta».": "⚠️ The “from” year is after the “to” year.",
  "⚠️ No hay datos de {asset} en esas fechas: tiene datos de {from} a {to}. Cambia el activo o las fechas.":
    "⚠️ There is no data for {asset} in those dates: it has data from {from} to {to}. Change the asset or the dates.",
  "⚠️ Ningún activo tiene datos suficientes en esas fechas. Cambia el activo o las fechas.":
    "⚠️ No asset has enough data in those dates. Change the asset or the dates.",
  "ℹ️ En esas fechas hay datos de {available} de {total} activos. Sin datos: {missing}.":
    "ℹ️ In those dates there is data for {available} of {total} assets. No data: {missing}.",

  // ---------------------------------------------------------------- mercados
  "Índices bursátiles": "Stock indices",
  "Acciones de empresas": "Company stocks",
  "Materias primas": "Commodities",
  "los índices bursátiles": "stock indices",
  "las acciones de empresas": "company stocks",
  "el FOREX": "FOREX",
  "las crypto": "crypto",
  "las materias primas": "commodities",
  "Bolsa (rondas antiguas)": "Stock market (old rounds)",

  // ---------------------------------------------------------------- activos
  // Solo los que cambian en inglés (el resto se queda igual)
  "DAX (Alemania)": "DAX (Germany)",
  "Nikkei 225 (Japón)": "Nikkei 225 (Japan)",
  "Bovespa (Brasil)": "Bovespa (Brazil)",
  "IPC (México)": "IPC (Mexico)",
  "KOSPI (Corea del Sur)": "KOSPI (South Korea)",
  "Shanghái Compuesto (China)": "Shanghai Composite (China)",
  "ASML (Países Bajos)": "ASML (Netherlands)",
  "LVMH (Francia)": "LVMH (France)",
  "TSMC (Taiwán)": "TSMC (Taiwan)",
  "Toyota (Japón)": "Toyota (Japan)",
  "Euro / Dólar": "Euro / Dollar",
  "Libra / Dólar": "Pound / Dollar",
  "Dólar / Yen": "Dollar / Yen",
  "Dólar / Franco suizo": "Dollar / Swiss franc",
  "Dólar australiano / Dólar": "Australian dollar / Dollar",
  "Euro / Libra": "Euro / Pound",
  "Oro (fondo GLD)": "Gold (GLD fund)",
  "Plata (fondo SLV)": "Silver (SLV fund)",
  "Petróleo Brent": "Brent crude oil",
  "{asset} · desde {year}": "{asset} · since {year}",

  // ---------------------------------------------------------------- visita guiada
  "Paso {n} de {total}": "Step {n} of {total}",
  "Saltar": "Skip",
  "Siguiente →": "Next →",
  "¡A jugar!": "Let's play!",
  "Un gráfico real, sin pistas": "A real chart, no clues",
  "Ves 60 velas de un activo real (bolsa, divisas, crypto o materias primas) de unas fechas elegidas al azar. El activo y las fechas están ocultos, y el precio está convertido para que la última vela valga 100. Los huecos en el gráfico son cierres excepcionales del mercado, como tras el 11-S.":
    "You see 60 candles of a real asset (stocks, currencies, crypto or commodities) from randomly chosen dates. The asset and the dates are hidden, and the price is rescaled so that the last candle is worth 100. Gaps in the chart are exceptional market closures, like after 9/11.",
  "¿Sube o baja?": "Up or down?",
  "Decide si unas velas después (20 si no cambias nada) el precio estará más arriba o más abajo que ahora. Pulsa ▲ Sube o ▼ Baja, o las flechas del teclado. Si se mueve menos de un 0,1 %, es empate y la ronda no cuenta.":
    "Decide whether a few candles later (20 unless you change it) the price will be higher or lower than now. Press ▲ Up or ▼ Down, or the arrow keys. If it moves less than 0.1%, it's a tie and the round doesn't count.",
  "Compárate con una moneda": "Compare yourself with a coin",
  "Se revela la continuación, con el activo, las fechas y qué pasaba entonces. Tus estadísticas te dicen si lo haces mejor que lanzar una moneda al aire. Arriba puedes cambiar el tipo de velas, cuántas se revelan, los activos y las fechas.":
    "The rest of the chart is revealed, with the asset, the dates and what was happening at the time. Your stats tell you whether you do better than tossing a coin. At the top you can change the candle type, how many are revealed, the assets and the dates.",

  // ---------------------------------------------------------------- juego
  "¿Qué hará el precio en las próximas velas?": "What will the price do over the next candles?",
  "¿Qué hará el precio en las próximas {n} {unit}?": "What will the price do over the next {n} {unit}?",
  "velas": "candles",
  "semanas": "weeks",
  "Diaria": "Daily",
  "Semanal": "Weekly",
  "Día": "Day",
  "Semana": "Week",
  "▲ Sube": "▲ Up",
  "▼ Baja": "▼ Down",
  "Atajos: <kbd>↑</kbd> sube · <kbd>↓</kbd> baja": "Shortcuts: <kbd>↑</kbd> up · <kbd>↓</kbd> down",
  "Atajo: <kbd>Enter</kbd>": "Shortcut: <kbd>Enter</kbd>",
  "Ajusta los filtros de arriba para poder jugar.": "Adjust the filters above to be able to play.",
  "Error al cargar los datos: {error}": "Error loading the data: {error}",
  "Revelando…": "Revealing…",
  "Tu decisión": "Your decision",
  "+ Mostrar {n} velas anteriores": "+ Show {n} earlier candles",
  "− Ocultar velas anteriores": "− Hide earlier candles",
  "Añade a la izquierda las velas anteriores al fragmento. Puedes activarlo y desactivarlo cuando quieras.":
    "Adds the candles before the fragment on the left. You can turn it on and off whenever you like.",

  // ---------------------------------------------------------------- resultado
  "✅ ¡Acierto!": "✅ Correct!",
  "❌ Fallo": "❌ Wrong",
  "➖ Empate: esta ronda no cuenta": "➖ Tie: this round doesn't count",
  "En las {n} {unit} siguientes el precio subió un {pct}.": "Over the next {n} {unit} the price rose {pct}.",
  "En las {n} {unit} siguientes el precio bajó un {pct}.": "Over the next {n} {unit} the price fell {pct}.",
  "(Menos de un {pct} se considera empate.)": "(Less than {pct} counts as a tie.)",
  "Activo": "Asset",
  "Del {from} al {to}": "From {from} to {to}",
  "Precio al decidir": "Price when you decided",
  "Precio al final": "Final price",
  "Precio {n} {unit} después": "Price {n} {unit} later",
  "Siguiente gráfico": "Next chart",
  "🔥 ¡{n} seguidas!": "🔥 {n} in a row!",
  "🏆 ¡Nueva mejor racha!": "🏆 New best streak!",
  "🎯 ¡{n} rondas jugadas!": "🎯 {n} rounds played!",
  "⚡ Movimiento brusco: más del {pct}": "⚡ Sharp move: more than {pct}",

  // ---------------------------------------------------------------- estrategias
  "¿Y una estrategia simple?": "And a simple strategy?",
  "Apostar siempre a que sube": "Always bet on up",
  "Siempre sube": "Always up",
  "Seguir la tendencia (últimas 20 velas)": "Follow the trend (last 20 candles)",
  "Seguir la tendencia": "Follow the trend",
  "✅ acierta": "✅ right",
  "❌ falla": "❌ wrong",
  "apuesta {arrow}, {verdict}": "bets {arrow}, {verdict}",
  "📊 Históricamente subió el {pct} de las veces": "📊 Historically it rose {pct} of the time",
  "En {market}, a {n} {unit} vista, el precio subió el {pct} de las veces en todos nuestros datos.":
    "In {market}, over {n} {unit}, the price rose {pct} of the time across all our data.",
  "Tú contra estrategias simples": "You vs simple strategies",
  "Quién": "Who",
  "🧑 Tú": "🧑 You",
  "🪙 Lanzar una moneda": "🪙 Tossing a coin",
  "{pct} (de media)": "{pct} (on average)",
  "Juega unas rondas y verás si lo haces mejor que estas estrategias tan simples.":
    "Play a few rounds and you'll see whether you beat these very simple strategies.",
  "De momento ganas a todas las estrategias simples.": "So far you beat every simple strategy.",
  "De momento empatas con la mejor estrategia simple.": "So far you tie with the best simple strategy.",
  "De momento, una estrategia simple lo hace mejor que tú.": "So far, a simple strategy does better than you.",
  "Sobre tus mismas {n} rondas.": "On your same {n} rounds.",
  "Con pocas rondas las diferencias son sobre todo suerte.": "With few rounds, differences are mostly luck.",
  "¿Por qué «siempre sube» acierta más del 50 %? A largo plazo, la bolsa tiende a subir (las empresas crecen y hay inflación), así que una moneda no es el único listón: si no ganas a «siempre sube», tu análisis no está aportando nada. Ojo: en las acciones el dato está inflado, porque elegimos empresas que hoy son grandes (las que quebraron no están: es el «sesgo de supervivencia»).":
    "Why is “always up” right more than 50% of the time? In the long run the stock market tends to rise (companies grow and there is inflation), so a coin is not the only benchmark: if you can't beat “always up”, your analysis isn't adding anything. Note: for stocks the figure is inflated, because we chose companies that are big today (the ones that went bust aren't here: that's “survivorship bias”).",

  // ---------------------------------------------------------------- contexto
  "¿Qué pasaba en ese periodo?": "What was happening at the time?",
  "de la FED": "Fed",
  "del BCE": "ECB",
  "Aún no existían los tipos del BCE (el euro y el BCE empezaron en 1999).":
    "ECB rates didn't exist yet (the euro and the ECB started in 1999).",
  "No hay datos de tipos {bank} para estas fechas.": "There is no {bank} interest rate data for these dates.",
  "Tipos de interés {bank}: {start} al inicio del gráfico y {end} al final ({trend}).":
    "{bank} interest rates: {start} at the start of the chart and {end} at the end ({trend}).",
  "subieron": "they rose",
  "bajaron": "they fell",
  "se mantuvieron estables": "they stayed stable",
  "Ver eventos y noticias de esas fechas": "See events and news from those dates",
  "Ver noticias de esas fechas": "See news from those dates",
  "Ver 1 gran evento y noticias de esas fechas": "See 1 major event and news from those dates",
  "Ver {n} grandes eventos y noticias de esas fechas": "See {n} major events and news from those dates",
  "No hay grandes eventos registrados en estas fechas. Aun así el precio se movió: el día a día del mercado también mueve los precios.":
    "There are no major events recorded for these dates. Even so, the price moved: day-to-day market activity also moves prices.",
  "tras tu decisión": "after your decision",
  "{asset} noticias {date}": "{asset} news {date}",
  "Buscar en Google: «{text}» ↗": "Search on Google: “{text}” ↗",
  "Buscar noticias de ese día ↗": "Search news from that day ↗",
  "Ojo: que un evento coincida con un movimiento no demuestra que lo causara. Los precios reaccionan a muchas cosas a la vez, y a menudo se anticipan a las noticias.":
    "Careful: an event coinciding with a move doesn't prove it caused it. Prices react to many things at once, and often anticipate the news.",

  // ---------------------------------------------------------------- estadísticas
  "Tus estadísticas": "Your stats",
  "rondas": "rounds",
  "aciertos": "correct",
  "de acierto": "hit rate",
  "racha actual": "current streak",
  "mejor racha": "best streak",
  "Juega unas rondas y te comparo con una moneda lanzada al aire.":
    "Play a few rounds and I'll compare you with a coin toss.",
  "🪙 Con {correct} de {played}, una moneda lo haría igual de bien o mejor {howOften} de las veces.":
    "🪙 With {correct} out of {played}, a coin would do as well or better {howOften} of the time.",
  "menos del {pct}": "less than {pct}",
  "el {pct}": "{pct}",
  "🧠 Con tantas rondas, ya es difícil atribuirlo solo a la suerte.":
    "🧠 With this many rounds, it's hard to put it down to luck alone.",
  "🙃 Vas peor que la moneda: ¿y si apostaras justo lo contrario?":
    "🙃 You're doing worse than the coin: what if you bet the exact opposite?",
  "Ver más: tú contra estrategias simples y aciertos por mercado, plazo…":
    "See more: you vs simple strategies and hits by market, horizon…",
  "Aciertos": "Correct",
  "% acierto": "Hit rate",
  "Detalle por": "Breakdown by",
  "Mercado": "Market",
  "Plazo": "Horizon",
  "Temporalidad": "Timeframe",
  "Rondas": "Rounds",
  "Moneda*": "Coin*",
  "Probabilidad de que una moneda lo haga igual de bien o mejor con las mismas rondas":
    "Probability that a coin does as well or better with the same rounds",
  "* Probabilidad de que una moneda lo haga igual de bien o mejor con esas mismas rondas. Con pocas rondas por grupo, los porcentajes cambian mucho: no saques conclusiones con menos de unas 30.":
    "* Probability that a coin does as well or better over those same rounds. With few rounds per group, percentages swing a lot: don't draw conclusions with fewer than about 30.",
  "10 velas (corto plazo)": "10 candles (short term)",
  "50 velas (largo plazo)": "50 candles (long term)",
  "{n} velas": "{n} candles",
  "Aún no hay rondas apuntadas por activo.": "No rounds recorded by asset yet.",
  "Empates (no cuentan): {n}": "Ties (don't count): {n}",
  "Borrar estadísticas": "Reset stats",
  "¿Seguro que quieres borrar todas tus estadísticas?": "Are you sure you want to delete all your stats?",

  // ---------------------------------------------------------------- ranking
  "Actualizar": "Refresh",
  "Elige un apodo para aparecer en el ranking. No hace falta email ni contraseña.":
    "Choose a nickname to appear in the leaderboard. No email or password needed.",
  "Tu apodo": "Your nickname",
  "Unirme": "Join",
  "Tu cuenta queda guardada en este navegador: si borras sus datos o cambias de dispositivo, no podrás recuperarla.":
    "Your account is saved in this browser: if you clear its data or switch devices, you won't be able to recover it.",
  "Ver el ranking (los 20 primeros)": "See the leaderboard (top 20)",
  "Apodo": "Nickname",
  "* Ordenado por la probabilidad de que una moneda lo haga igual de bien o mejor: cuanto menor, más difícil es atribuirlo a la suerte. Así cuentan a la vez el % de acierto y el número de rondas. Hacen falta 30 rondas para aparecer.":
    "* Sorted by the probability that a coin does as well or better: the lower it is, the harder it is to put down to luck. This way both the hit rate and the number of rounds count. You need 30 rounds to appear.",
  "Juegas como {nickname}. Te faltan {n} rondas para aparecer en el ranking.":
    "You're playing as {nickname}. You need {n} more rounds to appear in the leaderboard.",
  "Juegas como {nickname}: vas en la posición {position}.": "You're playing as {nickname}: you're in position {position}.",
  "Aún nadie ha llegado a {n} rondas. ¡Sé el primero!": "Nobody has reached {n} rounds yet. Be the first!",
  "No se pudo cargar el ranking. Prueba a actualizarlo en un rato.":
    "The leaderboard couldn't be loaded. Try refreshing it in a while.",
  "No se pudo crear la cuenta. Inténtalo de nuevo.": "The account couldn't be created. Please try again.",
  "El apodo debe tener entre 3 y 20 caracteres.": "The nickname must be 3 to 20 characters long.",
  "Usa solo letras, números, _ o - (sin espacios).": "Use only letters, numbers, _ or - (no spaces).",
  "Ese apodo ya está en uso. Prueba con otro.": "That nickname is already taken. Try another one.",

  // ---------------------------------------------------------------- pie
  "Datos diarios de Binance (crypto) y Yahoo Finance (bolsa y FOREX), con fines educativos. Esto no es asesoramiento financiero.":
    "Daily data from Binance (crypto) and Yahoo Finance (stocks and FOREX), for educational purposes. This is not financial advice.",
  'Gráficos con <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts</a> de TradingView · <a href="https://github.com/Maletta22/predictor-graficos">Código en GitHub</a>':
    'Charts by <a href="https://www.tradingview.com/lightweight-charts/">Lightweight Charts</a> from TradingView · <a href="https://github.com/Maletta22/predictor-graficos">Code on GitHub</a>',
};
