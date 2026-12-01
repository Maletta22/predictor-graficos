// main.js — flujo del juego:
//   1. Se muestra un fragmento aleatorio (60 velas).
//   2. El usuario pulsa "Sube" o "Baja".
//   3. Se revelan las velas siguientes (10, 20, 30 o 50, según los ajustes)
//      y se dice si acertó.
//   4. "Siguiente gráfico" vuelve al paso 1.

import {
  pickRandomRound, loadAssetList, rangeFromYears, assetsForChoice, isAssetAvailable,
  VISIBLE_CANDLES, TIMEFRAMES, EXTRA_BEFORE,
} from "./data.js";
import { createCandleChart, drawCandles, revealCandles, setTimeframe, setDivider } from "./chart.js";
import { loadStats, recordResult, resetStats, coinProbabilityAtLeast } from "./stats.js";
import {
  loadContext, describeRates, isEcbRelevant, eventsInRange, newsSearchUrl, searchName,
} from "./context.js";
import { loadSettings, saveSettings, REVEAL_OPTIONS } from "./settings.js";
import { createLogo } from "./logos.js";
import { drawBackdrop } from "./backdrop.js";
import { drawMascots } from "./mascots.js";
import { launchConfetti } from "./confetti.js";
import { playSound, setSoundEnabled } from "./sounds.js";
import { fillTicker } from "./ticker.js";
import { initTour } from "./tour.js";
import { STRATEGIES, loadBaseRates, baseRate } from "./strategies.js";
import {
  t, tName, LANG, LOCALE, setLanguage, translatePage, formatPercent, formatLongDate, formatList,
} from "./i18n.js";
import {
  isOnlineConfigured, initOnline, currentPlayer, nicknameError, joinRanking,
  syncStats, fetchRanking, fetchMyPosition, RANKING_MIN_ROUNDS,
} from "./online.js";

// Racha a partir de la cual aparece el fuego 🔥
const FIRE_STREAK = 5;

// Mejor racha mínima para celebrar un récord (🏆 y confeti). Con menos, el
// récord saldría en casi todas las primeras rondas.
const NEW_RECORD_MIN = 3;

// Número de rondas que merecen una insignia 🎯
const ROUND_MILESTONES = [10, 25, 50, 100, 250, 500, 1000];

// Variación (en %) a partir de la cual el movimiento se considera brusco ⚡
const BIG_MOVE_PCT = 10;

// Variación mínima para que la ronda cuente (CLAUDE.md, apartado 3)
const TIE_THRESHOLD_PCT = 0.1;

// Nombres de los mercados para mostrarlos al usuario (traducidos con t)
const MARKET_NAMES = {
  indices: t("Índices bursátiles"),
  acciones: t("Acciones de empresas"),
  forex: "FOREX",
  crypto: "Crypto",
  materias: t("Materias primas"),
};
// Para frases como «en las acciones de empresas, el precio subió…»
const MARKET_IN_SENTENCE = {
  indices: t("los índices bursátiles"),
  acciones: t("las acciones de empresas"),
  forex: t("el FOREX"),
  crypto: t("las crypto"),
  materias: t("las materias primas"),
};
// Antes, índices y acciones iban juntos en "bolsa". Las rondas jugadas
// entonces siguen guardadas con esa clave y se muestran en su propia fila.
const OLD_MARKET_NAMES = { bolsa: t("Bolsa (rondas antiguas)") };

// "velas" / "semanas" en el idioma actual (TIMEFRAMES está en data.js)
function unitOf(timeframe) {
  return t(TIMEFRAMES[timeframe].unit);
}

// Elementos de la página que vamos a usar
const message = document.getElementById("message");
const choiceBox = document.getElementById("choice");
const question = document.getElementById("question");
const upButton = document.getElementById("guess-up");
const downButton = document.getElementById("guess-down");
const resultBox = document.getElementById("result");
const resultTitle = document.getElementById("result-title");
const resultChange = document.getElementById("result-change");
const resultAsset = document.getElementById("result-asset");
const resultDates = document.getElementById("result-dates");
const resultPriceStart = document.getElementById("result-price-start");
const resultPriceEnd = document.getElementById("result-price-end");
const resultPriceEndLabel = document.getElementById("result-price-end-label");
const resultBadges = document.getElementById("result-badges");
const strategiesStrip = document.getElementById("strategies");
const nextButton = document.getElementById("next-round");

// Elementos de los ajustes
const revealOptions = document.getElementById("reveal-options");
const timeframeOptions = document.getElementById("timeframe-options");
const assetPicker = document.getElementById("asset-picker");
const assetSummary = document.getElementById("asset-summary");
const assetTable = document.getElementById("asset-table");
const assetAllButton = document.getElementById("asset-all");
const fromYearSelect = document.getElementById("from-year");
const toYearSelect = document.getElementById("to-year");
const settingsWarning = document.getElementById("settings-warning");

// Lista de activos (data/index.json), para los filtros. La rellena fillAssetPicker().
let assetList = [];

// ¿Están los filtros impidiendo jugar? (activo sin datos en esas fechas...)
let blockedByFilters = false;
const settingsNote = document.getElementById("settings-note");
const soundToggle = document.getElementById("sound-toggle");
const tickerTrack = document.getElementById("ticker-track");

// Elementos del ranking
const rankingBox = document.getElementById("ranking");
const rankingJoin = document.getElementById("ranking-join");
const joinForm = document.getElementById("join-form");
const nicknameInput = document.getElementById("nickname-input");
const joinError = document.getElementById("join-error");
const rankingMe = document.getElementById("ranking-me");
const rankingBody = document.getElementById("ranking-body");
const rankingRefresh = document.getElementById("ranking-refresh");

// ¿Está conectado Supabase? (si no, el ranking queda oculto)
let onlineReady = false;

// Elementos de las estadísticas
const statPlayed = document.getElementById("stat-played");
const statCorrect = document.getElementById("stat-correct");
const statPct = document.getElementById("stat-pct");
const statStreak = document.getElementById("stat-streak");
const statBest = document.getElementById("stat-best");
const statChance = document.getElementById("stat-chance");
const vsStrategiesBody = document.getElementById("vs-strategies");
const vsStrategiesNote = document.getElementById("vs-strategies-note");
const breakdownTabs = document.getElementById("breakdown-tabs");
const breakdownColumn = document.getElementById("breakdown-column");
const statBreakdown = document.getElementById("stat-breakdown");
const statTies = document.getElementById("stat-ties");
const resetButton = document.getElementById("reset-stats");

// Elementos del contexto del periodo
const contextBox = document.getElementById("context");
const contextFed = document.getElementById("context-fed");
const contextEvents = document.getElementById("context-events");
const contextNews = document.getElementById("context-news");

// La ronda que se está jugando ahora mismo (null = ya respondida)
let currentRound = null;

// La ronda que se ve en el gráfico (también después de responder) y si ya
// se reveló. Hace falta para redibujarla con o sin las velas anteriores.
let chartRound = null;
let chartRevealed = false;
const beforeToggle = document.getElementById("before-toggle");

// ¿Se han cargado los datos de contexto (FED y eventos)?
let contextReady = false;

// Estadísticas y ajustes guardados en el navegador
let stats = loadStats();

// Cómo se agrupa la tabla de detalle: "byMarket", "byHorizon" o "byAsset"
let breakdownGroup = "byMarket";

// Nombre de cada activo por su ticker ("GOLD" → "Oro (fondo GLD)"),
// para la tabla por activo. Lo rellena fillAssetPicker().
const assetNames = {};
const settings = loadSettings();

// Traducir los textos del HTML antes de nada (en español no cambia nada)
translatePage();

createCandleChart(document.getElementById("chart"));
drawBackdrop(document.getElementById("backdrop"));
drawMascots(document.getElementById("mascots"));

// ---------------------------------------------------------------------------
// Lógica del juego (sin tocar la página)
// ---------------------------------------------------------------------------

// Decide el resultado de una ronda.
//   guess: "up" (sube) o "down" (baja)
// Devuelve { outcome: "correct" | "wrong" | "tie", changePct }
function evaluateGuess(round, guess) {
  const lastVisibleClose = round.visible[round.visible.length - 1].c; // = 100
  const lastRevealedClose = round.hidden[round.hidden.length - 1].c;
  const changePct = ((lastRevealedClose - lastVisibleClose) / lastVisibleClose) * 100;

  if (Math.abs(changePct) < TIE_THRESHOLD_PCT) {
    return { outcome: "tie", changePct };
  }
  const wentUp = changePct > 0;
  const guessedUp = guess === "up";
  return { outcome: wentUp === guessedUp ? "correct" : "wrong", changePct };
}

// ---------------------------------------------------------------------------
// Formatos (dependen del idioma: ver i18n.js)
// ---------------------------------------------------------------------------

// 3.2549 → "3,25 %" (español) / "3.25%" (inglés)
function formatPct(value) {
  return formatPercent(value);
}

// Precio real con los separadores del idioma. Los precios pequeños (divisas
// como EUR/USD ≈ 1,08) necesitan 4 decimales; el resto, 2.
// 8169.87 → "8.169,87" / "8,169.87"
function formatPrice(value) {
  const decimals = value < 10 ? 4 : 2;
  return value.toLocaleString(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// "2021-03-01" → "1 de marzo de 2021" / "March 1, 2021"
function formatDate(isoDate) {
  return formatLongDate(isoDate);
}

// ---------------------------------------------------------------------------
// Pasos del juego (actualizan la página)
// ---------------------------------------------------------------------------

// Paso 1: nueva ronda
async function newRound() {
  message.textContent = "";
  settingsNote.textContent = ""; // los ajustes nuevos ya se aplican en esta ronda
  resultBox.classList.add("hidden");
  contextBox.classList.add("hidden");
  strategiesStrip.classList.add("hidden");
  choiceBox.classList.remove("hidden");
  upButton.disabled = true; // desactivados hasta que el gráfico esté listo
  downButton.disabled = true;

  // Si los filtros no dejan ningún activo con datos, no se puede jugar:
  // el aviso de los ajustes explica por qué
  const problem = filterProblem();
  blockedByFilters = problem !== null && problem.blocking;
  if (blockedByFilters) {
    currentRound = null;
    question.textContent = t("Ajusta los filtros de arriba para poder jugar.");
    return;
  }

  try {
    currentRound = await pickRandomRound(
      settings.revealCount, settings.tickers, currentRange(), settings.timeframe);
    question.textContent = t("¿Qué hará el precio en las próximas {n} {unit}?", {
      n: currentRound.hidden.length,
      unit: unitOf(currentRound.timeframe), // "velas" o "semanas"
    });
    setTimeframe(currentRound.timeframe); // etiquetas "Día" o "Semana" del eje
    chartRound = currentRound;
    chartRevealed = false;
    drawCandles(shownCandles(currentRound));
    upButton.disabled = false;
    downButton.disabled = false;
  } catch (error) {
    message.textContent = t("Error al cargar los datos: {error}", { error: error.message });
    console.error(error);
  }
}

// Pasos 2 y 3: el usuario responde y se revela el resultado.
// Es "async" porque espera (await) a que termine la animación de las velas.
async function answer(guess) {
  const round = currentRound;
  if (round === null) {
    return; // ya respondida: evita apuntarla dos veces
  }
  currentRound = null;

  const { outcome, changePct } = evaluateGuess(round, guess);
  // Qué habría apostado cada estrategia simple en este mismo gráfico
  const strategyResults = STRATEGIES.map((strategy) => {
    const strategyGuess = strategy.guess(round);
    return { ...strategy, strategyGuess, outcome: evaluateGuess(round, strategyGuess).outcome };
  });
  const strategiesCorrect = {};
  for (const result of strategyResults) {
    strategiesCorrect[result.key] = result.outcome === "correct";
  }
  const previousBest = stats.bestStreak; // para detectar un récord nuevo
  // Se guarda ya (por si se cierra la página), pero NO se muestra hasta el
  // final de la animación: las estadísticas destriparían el resultado.
  recordResult(stats, round, outcome, strategiesCorrect);

  // Suspense: las velas aparecen una a una mientras los botones esperan
  upButton.disabled = true;
  downButton.disabled = true;
  question.textContent = t("Revelando…");
  chartRevealed = true;
  await revealCandles(shownCandles(round), round.hidden, round.decisionPrice);

  renderStats();
  renderBadges(outcome, changePct, previousBest);
  syncAndRenderRanking(); // sube las estadísticas al ranking (si te has unido)
  playSound(outcome);
  if (stats.bestStreak > previousBest && stats.bestStreak >= NEW_RECORD_MIN) {
    launchConfetti(); // 🎉 nueva mejor racha
  }

  if (outcome === "correct") {
    resultTitle.textContent = t("✅ ¡Acierto!");
  } else if (outcome === "wrong") {
    resultTitle.textContent = t("❌ Fallo");
  } else {
    resultTitle.textContent = t("➖ Empate: esta ronda no cuenta");
  }
  resultTitle.className = `result-title ${outcome}`;
  resultBox.className = `card panel ${outcome}`; // franja de color arriba

  const revealed = round.hidden.length;
  const unit = unitOf(round.timeframe); // "velas" o "semanas"
  const changeText = changePct > 0
    ? "En las {n} {unit} siguientes el precio subió un {pct}."
    : "En las {n} {unit} siguientes el precio bajó un {pct}.";
  resultChange.textContent =
    t(changeText, { n: revealed, unit, pct: formatPct(Math.abs(changePct)) }) +
    (outcome === "tie" ? " " + t("(Menos de un {pct} se considera empate.)", { pct: formatPct(TIE_THRESHOLD_PCT) }) : "");

  const firstDate = round.visible[0].t;
  const decisionDate = round.visible[round.visible.length - 1].t;
  const lastDate = round.hidden[round.hidden.length - 1].t;
  // Emblema del activo + nombre y mercado
  resultAsset.innerHTML = "";
  resultAsset.className = "with-logo";
  resultAsset.appendChild(createLogo(round.ticker, round.name, "large"));
  resultAsset.appendChild(element("span", "", `${tName(round.name)} (${MARKET_NAMES[round.market]})`));
  resultDates.textContent = t("Del {from} al {to}", { from: formatDate(firstDate), to: formatDate(lastDate) });
  resultPriceStart.textContent = `${formatPrice(round.decisionPrice)} (${formatDate(decisionDate)})`;
  resultPriceEndLabel.textContent = t("Precio {n} {unit} después", { n: revealed, unit });
  resultPriceEnd.textContent = `${formatPrice(round.finalPrice)} (${formatDate(lastDate)})`;

  renderRoundStrategies(round, strategyResults, outcome);

  choiceBox.classList.add("hidden");
  resultBox.classList.remove("hidden");
  renderContext(round);
}

// ---------------------------------------------------------------------------
// Botón "Mostrar velas anteriores": se puede activar y desactivar en
// cualquier momento (antes o después de responder) y se aplica al momento,
// porque no cambia la ronda: solo añade contexto por la izquierda.
// ---------------------------------------------------------------------------

// ¿Pantalla de móvil? (el mismo ancho que usa styles.css para el móvil).
// En el móvil no se ofrecen las velas anteriores: no caben y el gráfico
// se vuelve incómodo de mirar.
const mobileScreen = window.matchMedia("(max-width: 760px)");

// Las velas que se dibujan antes de revelar: las visibles y, si el usuario
// lo ha pedido (y no es un móvil), también las anteriores (round.before)
function shownCandles(round) {
  const withBefore = settings.showBefore && !mobileScreen.matches;
  // Línea discontinua donde empiezan las 60 velas normales (0 = sin línea)
  setDivider(withBefore ? round.before.length : 0);
  return withBefore ? [...round.before, ...round.visible] : round.visible;
}

// Vuelve a dibujar el gráfico actual tal como estaba (sin revelar o revelado)
function redrawChart() {
  if (chartRound === null) {
    return; // aún no hay gráfico
  }
  if (chartRevealed) {
    revealCandles(shownCandles(chartRound), chartRound.hidden, chartRound.decisionPrice, false);
  } else {
    drawCandles(shownCandles(chartRound));
  }
}

// Texto y estado del botón
function renderBeforeToggle() {
  beforeToggle.textContent = settings.showBefore
    ? t("− Ocultar velas anteriores")
    : t("+ Mostrar {n} velas anteriores", { n: EXTRA_BEFORE });
  beforeToggle.setAttribute("aria-pressed", settings.showBefore);
  beforeToggle.classList.toggle("active", settings.showBefore);
}

function onBeforeToggle() {
  settings.showBefore = !settings.showBefore;
  saveSettings(settings);
  renderBeforeToggle();
  redrawChart();
}

// Si se cruza el ancho de móvil (girar una tablet, cambiar el tamaño de la
// ventana), redibujar con o sin las velas anteriores
mobileScreen.addEventListener("change", redrawChart);

// ---------------------------------------------------------------------------
// Estrategias simples (js/strategies.js)
// ---------------------------------------------------------------------------

// Bajo el juego, en una franja horizontal: qué habrían hecho las estrategias
// simples en este gráfico y cuántas veces subió el precio en la historia de
// ese mercado
function renderRoundStrategies(round, strategyResults, outcome) {
  strategiesStrip.innerHTML = "";
  strategiesStrip.appendChild(element("span", "strip-title", t("¿Y una estrategia simple?")));

  if (outcome !== "tie") {
    for (const result of strategyResults) {
      const arrow = result.strategyGuess === "up" ? "▲" : "▼";
      const verdict = result.outcome === "correct" ? t("✅ acierta") : t("❌ falla");
      const item = element("span", `strip-item ${result.outcome}`, "");
      item.title = t(result.name); // nombre completo al pasar el ratón
      item.appendChild(document.createTextNode(`${result.icon} ${t(result.short)}: `));
      // La estrategia de siempre subir no necesita decir qué apuesta
      const detail = result.key === "alwaysUp"
        ? verdict
        : t("apuesta {arrow}, {verdict}", { arrow, verdict });
      item.appendChild(element("span", "strip-verdict", detail));
      strategiesStrip.appendChild(item);
    }
  }

  // % histórico de subidas en ese mercado, temporalidad y plazo
  const horizon = round.hidden.length;
  const rate = baseRate(round.timeframe, round.market, horizon);
  if (rate !== null) {
    const unit = unitOf(round.timeframe);
    const item = element("span", "strip-item strip-base",
      t("📊 Históricamente subió el {pct} de las veces", { pct: formatPct(rate) }));
    item.title = t(
      "En {market}, a {n} {unit} vista, el precio subió el {pct} de las veces en todos nuestros datos.",
      { market: MARKET_IN_SENTENCE[round.market], n: horizon, unit, pct: formatPct(rate) });
    strategiesStrip.appendChild(item);
  }
  strategiesStrip.classList.remove("hidden");
}

// En las estadísticas: tú contra las estrategias, en las mismas rondas
function renderVsStrategies() {
  const vs = stats.vsStrategies;
  vsStrategiesBody.innerHTML = "";
  const rows = [[t("🧑 Tú"), vs.correct.you]];
  for (const strategy of STRATEGIES) {
    rows.push([`${strategy.icon} ${t(strategy.name)}`, vs.correct[strategy.key] || 0]);
  }
  for (const [label, correct] of rows) {
    const row = document.createElement("tr");
    row.appendChild(element("td", "", label));
    row.appendChild(element("td", "", vs.played === 0 ? "–" : correct));
    row.appendChild(element("td", "", hitRate(correct, vs.played)));
    vsStrategiesBody.appendChild(row);
  }
  // La moneda, como referencia: no se juega, se sabe que acierta la mitad
  const coinRow = document.createElement("tr");
  coinRow.className = "reference";
  coinRow.appendChild(element("td", "", t("🪙 Lanzar una moneda")));
  coinRow.appendChild(element("td", "", "–"));
  coinRow.appendChild(element("td", "", t("{pct} (de media)", { pct: formatPct(50) })));
  vsStrategiesBody.appendChild(coinRow);

  if (vs.played === 0) {
    vsStrategiesNote.textContent =
      t("Juega unas rondas y verás si lo haces mejor que estas estrategias tan simples.");
    return;
  }
  const best = Math.max(...STRATEGIES.map((s) => vs.correct[s.key] || 0));
  let verdict;
  if (vs.correct.you > best) {
    verdict = t("De momento ganas a todas las estrategias simples.");
  } else if (vs.correct.you === best) {
    verdict = t("De momento empatas con la mejor estrategia simple.");
  } else {
    verdict = t("De momento, una estrategia simple lo hace mejor que tú.");
  }
  vsStrategiesNote.textContent =
    t("Sobre tus mismas {n} rondas.", { n: vs.played }) + ` ${verdict} ` +
    t("Con pocas rondas las diferencias son sobre todo suerte.");
}

// ---------------------------------------------------------------------------
// Insignias del resultado (recursos estéticos)
// ---------------------------------------------------------------------------

// Añade al resultado insignias como "🔥 ¡5 seguidas!" o "🏆 ¡Nueva mejor racha!"
function renderBadges(outcome, changePct, previousBest) {
  const badges = [];

  if (outcome === "correct" && stats.currentStreak >= FIRE_STREAK) {
    badges.push(t("🔥 ¡{n} seguidas!", { n: stats.currentStreak }));
  }
  // Récord nuevo (solo a partir de 3, para que no salga en las primeras rondas)
  if (stats.bestStreak > previousBest && stats.bestStreak >= NEW_RECORD_MIN) {
    badges.push(t("🏆 ¡Nueva mejor racha!"));
  }
  if (outcome !== "tie" && ROUND_MILESTONES.includes(stats.played)) {
    badges.push(t("🎯 ¡{n} rondas jugadas!", { n: stats.played }));
  }
  if (Math.abs(changePct) >= BIG_MOVE_PCT) {
    badges.push(t("⚡ Movimiento brusco: más del {pct}", { pct: formatPct(BIG_MOVE_PCT) }));
  }

  resultBadges.innerHTML = "";
  for (const text of badges) {
    resultBadges.appendChild(element("span", "badge", text));
  }
}

// ---------------------------------------------------------------------------
// Contexto del periodo (FED, eventos, noticias)
// ---------------------------------------------------------------------------

// 5.33 → "5,33 %"
function formatRate(value) {
  return formatPercent(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Crea un elemento HTML con una clase y un texto
function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  return el;
}

// Frase sobre los tipos de un banco central ("fed" o "ecb") en esas fechas.
//   ofBank: "de la FED" o "del BCE" (para que la frase quede bien en español)
function rateSentence(bank, ofBank, firstDate, lastDate) {
  const rates = describeRates(bank, firstDate, lastDate);
  if (rates === null && bank === "ecb") {
    return t("Aún no existían los tipos del BCE (el euro y el BCE empezaron en 1999).");
  }
  if (rates === null) {
    return t("No hay datos de tipos {bank} para estas fechas.", { bank: t(ofBank) });
  }
  const trendText = {
    up: t("subieron"), down: t("bajaron"), flat: t("se mantuvieron estables"),
  }[rates.trend];
  return t("Tipos de interés {bank}: {start} al inicio del gráfico y {end} al final ({trend}).", {
    bank: t(ofBank), start: formatRate(rates.start), end: formatRate(rates.end), trend: trendText,
  });
}

function renderContext(round) {
  if (!contextReady) {
    return; // sin datos de contexto, el juego sigue funcionando sin la tarjeta
  }
  const firstDate = round.visible[0].t;
  const decisionDate = round.visible[round.visible.length - 1].t;
  const lastDate = round.hidden[round.hidden.length - 1].t;

  // 1. Tipos de interés: la FED siempre; el BCE en activos europeos o con euro
  const lines = [rateSentence("fed", "de la FED", firstDate, lastDate)];
  if (isEcbRelevant(round.ticker)) {
    lines.push(rateSentence("ecb", "del BCE", firstDate, lastDate));
  }
  contextFed.textContent = lines.join(" ");

  // 2. Grandes eventos de esas fechas
  contextEvents.innerHTML = "";
  const found = eventsInRange(firstDate, lastDate, round.market);
  let moreText = t("Ver noticias de esas fechas");
  if (found.length === 1) {
    moreText = t("Ver 1 gran evento y noticias de esas fechas");
  } else if (found.length > 1) {
    moreText = t("Ver {n} grandes eventos y noticias de esas fechas", { n: found.length });
  }
  document.getElementById("context-more").textContent = moreText;
  if (found.length === 0) {
    contextEvents.appendChild(element("li", "no-events",
      t("No hay grandes eventos registrados en estas fechas. Aun así el precio se movió: " +
        "el día a día del mercado también mueve los precios.")));
  }
  for (const event of found) {
    const item = document.createElement("li");
    item.appendChild(element("span", "event-date", formatDate(event.date)));
    if (event.date > decisionDate) {
      item.appendChild(element("span", "event-tag", t("tras tu decisión")));
    }
    // Cada evento trae su texto en español y en inglés (title_en, text_en)
    const english = LANG === "en" && event.title_en;
    item.appendChild(element("span", "event-title", english ? event.title_en : event.title));
    item.appendChild(element("p", "event-text", english ? event.text_en : event.text));
    contextEvents.appendChild(item);
  }

  // 3. Enlace a Google: activo + "noticias" + el día de tu decisión
  //    (p. ej. "S&P 500 noticias 23 de marzo de 2020")
  const searchText = t("{asset} noticias {date}", {
    asset: searchName(tName(round.name)), date: formatDate(decisionDate),
  });
  contextNews.href = newsSearchUrl(searchText);
  contextNews.textContent = t("Buscar en Google: «{text}» ↗", { text: searchText });

  contextBox.classList.remove("hidden");
}

// ---------------------------------------------------------------------------
// Estadísticas (Fase 4)
// ---------------------------------------------------------------------------

// % de acierto redondeado, o "–" si aún no hay rondas
function hitRate(correct, played) {
  return played === 0 ? "–" : formatPct(Math.round((correct / played) * 100));
}

// Frase de comparación con el azar (test binomial, ver stats.js)
function chanceSentence(correct, played) {
  if (played === 0) {
    return t("Juega unas rondas y te comparo con una moneda lanzada al aire.");
  }
  const probability = coinProbabilityAtLeast(correct, played);
  const pct = Math.round(probability * 100);
  const howOften = probability < 0.01
    ? t("menos del {pct}", { pct: formatPct(1) })
    : t("el {pct}", { pct: formatPct(pct) });
  let sentence = t(
    "🪙 Con {correct} de {played}, una moneda lo haría igual de bien o mejor {howOften} de las veces.",
    { correct, played, howOften });

  // Comentarios extra, solo con suficientes rondas para que signifiquen algo
  if (played >= 20 && probability < 0.05) {
    sentence += " " + t("🧠 Con tantas rondas, ya es difícil atribuirlo solo a la suerte.");
  } else if (played >= 20 && correct / played < 0.45) {
    sentence += " " + t("🙃 Vas peor que la moneda: ¿y si apostaras justo lo contrario?");
  }
  return sentence;
}

// Racha con fuego a partir de FIRE_STREAK (🔥), doble a partir del doble (🔥🔥)
function renderStreak(streak) {
  statStreak.textContent = streak;
  if (streak >= FIRE_STREAK) {
    const flames = streak >= FIRE_STREAK * 2 ? "🔥🔥" : "🔥";
    statStreak.appendChild(element("span", "flame", ` ${flames}`));
  }
}

// Escribe las estadísticas en la página
function renderStats() {
  statPlayed.textContent = stats.played;
  statCorrect.textContent = stats.correct;
  statPct.textContent = hitRate(stats.correct, stats.played);
  renderStreak(stats.currentStreak);
  statBest.textContent = stats.bestStreak;
  statChance.textContent = chanceSentence(stats.correct, stats.played);
  renderVsStrategies();

  renderBreakdown();

  statTies.textContent = stats.ties > 0 ? t("Empates (no cuentan): {n}", { n: stats.ties }) : "";
}

// Filas de la tabla de detalle según la pestaña elegida.
// Devuelve una lista de [etiqueta, { played, correct }, ticker]
// (el ticker solo en la tabla por activo, para dibujar su emblema).
function breakdownRows() {
  const group = stats[breakdownGroup];
  const entry = (key) => group[key] || { played: 0, correct: 0 };

  if (breakdownGroup === "byMarket") {
    // Todos los mercados, aunque aún no se hayan jugado
    const rows = Object.keys(MARKET_NAMES).map((market) => [MARKET_NAMES[market], entry(market)]);
    // Mercados antiguos: solo si se jugó alguna ronda con ellos
    for (const market of Object.keys(OLD_MARKET_NAMES)) {
      if (group[market]) {
        rows.push([OLD_MARKET_NAMES[market], group[market]]);
      }
    }
    return rows;
  }
  if (breakdownGroup === "byTimeframe") {
    return Object.keys(TIMEFRAMES).map((tf) => [t(TIMEFRAMES[tf].name), entry(tf)]);
  }
  if (breakdownGroup === "byHorizon") {
    const labels = { 10: t("10 velas (corto plazo)"), 50: t("50 velas (largo plazo)") };
    return REVEAL_OPTIONS.map((n) => [labels[n] || t("{n} velas", { n }), entry(String(n))]);
  }
  // byAsset: solo los activos jugados, de más a menos rondas
  return Object.keys(group)
    .sort((a, b) => group[b].played - group[a].played)
    .map((ticker) => [tName(assetNames[ticker] || ticker), group[ticker], ticker]);
}

// "Moneda*": probabilidad de que una moneda lo haga igual de bien o mejor
function coinCell(correct, played) {
  if (played === 0) {
    return "–";
  }
  const probability = coinProbabilityAtLeast(correct, played);
  return probability < 0.01 ? `< ${formatPct(1)}` : formatPct(Math.round(probability * 100));
}

// Rellena la tabla de detalle y marca la pestaña elegida
function renderBreakdown() {
  for (const button of breakdownTabs.querySelectorAll("button")) {
    const isActive = button.dataset.group === breakdownGroup;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  }
  breakdownColumn.textContent = t(
    { byMarket: "Mercado", byHorizon: "Plazo", byTimeframe: "Temporalidad", byAsset: "Activo" }[breakdownGroup]);

  statBreakdown.innerHTML = "";
  const rows = breakdownRows();
  if (rows.length === 0) {
    const row = document.createElement("tr");
    const cell = element("td", "empty", t("Aún no hay rondas apuntadas por activo."));
    cell.colSpan = 5; // la celda ocupa las 5 columnas
    row.appendChild(cell);
    statBreakdown.appendChild(row);
  }
  for (const [label, { played, correct }, ticker] of rows) {
    const row = document.createElement("tr");

    // Primera celda: el nombre, con su emblema si es la tabla por activo
    const nameCell = document.createElement("td");
    if (ticker !== undefined) {
      const wrapper = element("span", "with-logo", "");
      wrapper.appendChild(createLogo(ticker, label, "small"));
      wrapper.appendChild(document.createTextNode(label));
      nameCell.appendChild(wrapper);
    } else {
      nameCell.textContent = label;
    }
    row.appendChild(nameCell);

    for (const text of [played, correct, hitRate(correct, played), coinCell(correct, played)]) {
      row.appendChild(element("td", "", text));
    }
    statBreakdown.appendChild(row);
  }
}

function onBreakdownTabClick(event) {
  const button = event.target.closest("button");
  if (button !== null) {
    breakdownGroup = button.dataset.group;
    renderBreakdown();
  }
}

function onResetStats() {
  // confirm() muestra una ventana de "Aceptar / Cancelar" del navegador
  if (confirm(t("¿Seguro que quieres borrar todas tus estadísticas?"))) {
    stats = resetStats();
    syncAndRenderRanking(); // en el ranking también vuelves a 0 rondas
    renderStats();
  }
}

// ---------------------------------------------------------------------------
// Ajustes: velas a revelar, activo y rango de fechas
// ---------------------------------------------------------------------------

// Rango de fechas elegido ({ from, to }, ver rangeFromYears en data.js)
function currentRange() {
  return rangeFromYears(settings.fromYear, settings.toYear);
}

// Velas que necesita una ronda (las visibles + las reveladas)
function candlesNeeded() {
  return VISIBLE_CANDLES + settings.revealCount;
}

// ¿Hay algún problema con la combinación de filtros?
// Devuelve null si todo va bien, o { blocking, text }:
//   blocking = true  → no se puede jugar (ningún activo tiene datos)
//   blocking = false → se puede jugar, pero algunos activos quedan fuera
function filterProblem() {
  if (assetList.length === 0) {
    return null; // aún no se ha cargado la lista de activos
  }
  if (settings.fromYear !== "" && settings.toYear !== "" && settings.fromYear > settings.toYear) {
    return { blocking: true, text: t("⚠️ El año «desde» es posterior al año «hasta».") };
  }

  const candidates = assetsForChoice(assetList, settings.tickers);
  const available = candidates.filter((a) =>
    isAssetAvailable(a, currentRange(), candlesNeeded(), settings.timeframe));

  if (available.length === 0 && candidates.length === 1) {
    const asset = candidates[0];
    return {
      blocking: true,
      text: t("⚠️ No hay datos de {asset} en esas fechas: tiene datos de {from} a {to}. " +
        "Cambia el activo o las fechas.", {
        asset: tName(asset.name), from: asset.first.slice(0, 4), to: asset.last.slice(0, 4),
      }),
    };
  }
  if (available.length === 0) {
    return {
      blocking: true,
      text: t("⚠️ Ningún activo tiene datos suficientes en esas fechas. Cambia el activo o las fechas."),
    };
  }
  if (available.length < candidates.length) {
    const missing = candidates.filter((a) => !available.includes(a)).map((a) => tName(a.name));
    return {
      blocking: false,
      text: t("ℹ️ En esas fechas hay datos de {available} de {total} activos. Sin datos: {missing}.", {
        available: available.length, total: candidates.length, missing: missing.join(", "),
      }),
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Selector de activos: una fila por mercado, con un botón para el mercado
// entero y otro para cada activo. Se pueden elegir varios a la vez, de
// mercados distintos (p. ej. Crypto entera + Apple + EUR/USD).
// La elección se guarda en settings.tickers ([] = todos).
// ---------------------------------------------------------------------------

// ¿Tiene el activo datos suficientes en las fechas elegidas?
function hasDataInRange(asset) {
  return isAssetAvailable(asset, currentRange(), candlesNeeded(), settings.timeframe);
}

// Activos de un mercado
function assetsOfMarket(market) {
  return assetList.filter((a) => a.market === market);
}

// Guarda una nueva lista de activos elegidos. Si están todos, se guarda []
// ("todos"), que significa lo mismo.
function setChosenTickers(tickers) {
  const unique = [...new Set(tickers)]; // sin repetidos
  changeSetting("tickers", unique.length === assetList.length ? [] : unique);
}

// Clic en un activo: lo añade o lo quita de la selección
function toggleAsset(ticker) {
  const chosen = settings.tickers;
  if (chosen.includes(ticker)) {
    setChosenTickers(chosen.filter((t) => t !== ticker));
  } else {
    setChosenTickers([...chosen, ticker]);
  }
}

// Clic en un mercado: si ya estaba entero, se quita; si no, se añade entero
function toggleMarket(market) {
  const marketTickers = assetsOfMarket(market).map((a) => a.ticker);
  const chosen = settings.tickers;
  const isComplete = marketTickers.every((t) => chosen.includes(t));
  if (isComplete) {
    setChosenTickers(chosen.filter((t) => !marketTickers.includes(t)));
  } else {
    setChosenTickers([...chosen, ...marketTickers]);
  }
}

// Texto resumen de la selección: "Todos (34)", "Crypto, Apple y Euro / Dólar"...
// Los mercados elegidos enteros se nombran por el mercado, no activo a activo.
function selectionSummary() {
  if (settings.tickers.length === 0) {
    return t("Todos ({n})", { n: assetList.length });
  }
  const parts = [];
  for (const market of Object.keys(MARKET_NAMES)) {
    const inMarket = assetsOfMarket(market);
    const chosen = inMarket.filter((a) => settings.tickers.includes(a.ticker));
    if (chosen.length > 0 && chosen.length === inMarket.length) {
      parts.push(MARKET_NAMES[market]);
    } else {
      parts.push(...chosen.map((a) => tName(a.name)));
    }
  }
  if (parts.length > 4) {
    return formatList([...parts.slice(0, 3), t("{n} más", { n: parts.length - 3 })]);
  }
  return formatList(parts); // "A, B y C" / "A, B, and C"
}

// Marca en el selector lo elegido y los activos sin datos en esas fechas
function renderAssetPicker() {
  const chosen = settings.tickers;
  const all = chosen.length === 0;
  assetAllButton.classList.toggle("active", all);
  assetAllButton.setAttribute("aria-pressed", all);
  assetSummary.textContent = assetList.length === 0 ? "" : selectionSummary();

  for (const chip of assetTable.querySelectorAll("[data-ticker]")) {
    const isChosen = chosen.includes(chip.dataset.ticker);
    chip.classList.toggle("active", isChosen);
    chip.setAttribute("aria-pressed", isChosen);
    const asset = assetList.find((a) => a.ticker === chip.dataset.ticker);
    const noData = !hasDataInRange(asset);
    chip.classList.toggle("no-data", noData); // se ve tachado y apagado
    chip.title = noData
      ? t("Sin datos en esas fechas (los hay de {from} a {to})", {
        from: asset.first.slice(0, 4), to: asset.last.slice(0, 4),
      })
      : t("Datos desde {year}", { year: asset.first.slice(0, 4) });
  }
  for (const chip of assetTable.querySelectorAll("[data-market]")) {
    const marketTickers = assetsOfMarket(chip.dataset.market).map((a) => a.ticker);
    const count = marketTickers.filter((t) => chosen.includes(t)).length;
    // Mercado entero (active), solo una parte (partial) o nada
    chip.classList.toggle("active", count === marketTickers.length);
    chip.classList.toggle("partial", count > 0 && count < marketTickers.length);
    chip.setAttribute("aria-pressed", count === marketTickers.length);
  }
}

// Crea un botón del selector
//   data: { ticker: "AAPL" } o { market: "crypto" } → data-ticker / data-market
function chipButton(className, text, data) {
  const button = element("button", `chip ${className}`, text);
  button.type = "button";
  Object.assign(button.dataset, data);
  return button;
}

// Ajustes guardados con la versión anterior ("ticker", un solo valor):
//   "" → []   "AAPL" → ["AAPL"]   "market:crypto" → los activos de crypto
function migrateOldTickerSetting() {
  if (!("ticker" in settings)) {
    return;
  }
  const old = settings.ticker;
  delete settings.ticker;
  if (old.startsWith("market:")) {
    settings.tickers = assetsOfMarket(old.slice("market:".length)).map((a) => a.ticker);
  } else if (old !== "") {
    settings.tickers = [old];
  }
  saveSettings(settings);
}

// Marca en la página los ajustes actuales
function renderSettings() {
  for (const button of revealOptions.querySelectorAll("button")) {
    const isActive = Number(button.dataset.value) === settings.revealCount;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  }
  for (const button of timeframeOptions.querySelectorAll("button")) {
    const isActive = button.dataset.value === settings.timeframe;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  }
  fromYearSelect.value = settings.fromYear;
  toYearSelect.value = settings.toYear;

  // Activos elegidos y sin datos en el rango, y aviso si hay algún problema
  renderAssetPicker();
  const problem = filterProblem();
  settingsWarning.textContent = problem === null ? "" : problem.text;
  settingsWarning.classList.toggle("blocking", problem !== null && problem.blocking);

  // Botón de sonido: 🔊 activado, 🔇 silenciado
  soundToggle.textContent = settings.sound ? "🔊" : "🔇";
  soundToggle.setAttribute("aria-label", settings.sound ? t("Silenciar sonidos") : t("Activar sonidos"));
  setSoundEnabled(settings.sound);
}

// El sonido no afecta a la partida: se aplica al momento, sin aviso
function onSoundToggle() {
  settings.sound = !settings.sound;
  saveSettings(settings);
  renderSettings();
}

// Guarda un ajuste cambiado y avisa de que se aplicará en el siguiente gráfico
// (si se aplicara ya, se podría usar para saltarse un gráfico difícil)
function changeSetting(key, value) {
  settings[key] = value;
  saveSettings(settings);
  renderSettings();
  if (blockedByFilters) {
    // No había ninguna ronda en juego (los filtros lo impedían): no hay nada
    // que saltarse, así que se prueba ya con los filtros nuevos
    newRound();
  } else {
    settingsNote.textContent = t("Se aplicará en el siguiente gráfico.");
  }
}

function onYearChange() {
  // Los dos desplegables se guardan juntos; los cambios se aplican igual
  // que los demás ajustes (en el siguiente gráfico)
  settings.fromYear = fromYearSelect.value;
  changeSetting("toYear", toYearSelect.value);
}

// Rellena los desplegables de años, desde el primer año con datos hasta el último
function fillYearSelects(assets) {
  const firstYear = Math.min(...assets.map((a) => Number(a.first.slice(0, 4))));
  const lastYear = Math.max(...assets.map((a) => Number(a.last.slice(0, 4))));
  for (let year = firstYear; year <= lastYear; year++) {
    fromYearSelect.appendChild(selectOption(String(year), t("Desde {year}", { year })));
    toYearSelect.appendChild(selectOption(String(year), t("Hasta {year}", { year })));
  }
}

function onTimeframeClick(event) {
  const button = event.target.closest("button");
  if (button !== null) {
    changeSetting("timeframe", button.dataset.value);
  }
}

function onRevealOptionClick(event) {
  const button = event.target.closest("button");
  if (button !== null) {
    changeSetting("revealCount", Number(button.dataset.value));
  }
}

// Crea una opción de un desplegable (los de los años)
function selectOption(value, text) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  return option;
}

// Crea el selector de activos a partir de data/index.json: una fila por
// mercado. También guarda los nombres para la tabla de estadísticas.
async function fillAssetPicker() {
  const assets = await loadAssetList();
  assetList = assets;
  fillYearSelects(assets);
  for (const market of Object.keys(MARKET_NAMES)) {
    const row = element("div", "asset-row", "");
    row.appendChild(chipButton("market", MARKET_NAMES[market], { market }));
    const chips = element("div", "asset-chips", "");
    for (const asset of assetsOfMarket(market)) {
      const chip = chipButton("asset", "", { ticker: asset.ticker });
      chip.appendChild(createLogo(asset.ticker, asset.name, "small"));
      chip.appendChild(document.createTextNode(tName(asset.name)));
      chips.appendChild(chip);
      assetNames[asset.ticker] = asset.name;
    }
    row.appendChild(chips);
    assetTable.appendChild(row);
  }
  renderStats(); // ahora la tabla "por activo" ya puede mostrar los nombres
  fillTicker(tickerTrack, assets); // cinta decorativa de arriba

  migrateOldTickerSetting();
  // Quitar activos guardados que ya no existen (p. ej. si se quita uno del script)
  const valid = settings.tickers.filter((t) => assets.some((a) => a.ticker === t));
  settings.tickers = valid.length === assets.length ? [] : valid;
  renderSettings();
}

// Clic dentro del selector: en "Todos", en un mercado o en un activo
function onAssetPickerClick(event) {
  const chip = event.target.closest("button");
  if (chip === null || assetList.length === 0) {
    return;
  }
  if (chip === assetAllButton) {
    changeSetting("tickers", []);
  } else if (chip.dataset.market) {
    toggleMarket(chip.dataset.market);
  } else if (chip.dataset.ticker) {
    toggleAsset(chip.dataset.ticker);
  }
}

// ---------------------------------------------------------------------------
// Ranking online (js/online.js)
// ---------------------------------------------------------------------------

// Medallas para los tres primeros puestos
const MEDALS = { 1: "🥇", 2: "🥈", 3: "🥉" };

// Dibuja el ranking: formulario de apodo o tu situación, y la tabla
async function renderRanking() {
  if (!onlineReady) {
    return;
  }
  const player = currentPlayer();
  rankingJoin.classList.toggle("hidden", player !== null);

  try {
    // Tu situación
    if (player === null) {
      rankingMe.textContent = "";
    } else if (stats.played < RANKING_MIN_ROUNDS) {
      rankingMe.textContent = t(
        "Juegas como {nickname}. Te faltan {n} rondas para aparecer en el ranking.",
        { nickname: player.nickname, n: RANKING_MIN_ROUNDS - stats.played });
    } else {
      const position = await fetchMyPosition(stats);
      rankingMe.textContent = t("Juegas como {nickname}: vas en la posición {position}.",
        { nickname: player.nickname, position });
    }

    // La tabla
    const rows = await fetchRanking();
    rankingBody.innerHTML = "";
    if (rows.length === 0) {
      const row = document.createElement("tr");
      const cell = element("td", "empty",
        t("Aún nadie ha llegado a {n} rondas. ¡Sé el primero!", { n: RANKING_MIN_ROUNDS }));
      cell.colSpan = 5;
      row.appendChild(cell);
      rankingBody.appendChild(row);
    }
    rows.forEach((entry, i) => {
      const position = i + 1;
      const row = document.createElement("tr");
      if (player !== null && entry.id === player.id) {
        row.className = "me"; // resaltar tu fila
      }
      row.appendChild(element("td", "position", MEDALS[position] || position));
      row.appendChild(element("td", "", entry.nickname));
      row.appendChild(element("td", "", entry.played));
      row.appendChild(element("td", "", hitRate(entry.correct, entry.played)));
      row.appendChild(element("td", "", coinCell(entry.correct, entry.played)));
      rankingBody.appendChild(row);
    });
  } catch (error) {
    console.warn("No se pudo cargar el ranking:", error);
    rankingMe.textContent = t("No se pudo cargar el ranking. Prueba a actualizarlo en un rato.");
  }
}

// Tras una ronda (o al borrar estadísticas): subir datos y redibujar
async function syncAndRenderRanking() {
  if (!onlineReady) {
    return;
  }
  try {
    await syncStats(stats);
  } catch (error) {
    console.warn("No se pudieron subir las estadísticas:", error);
  }
  renderRanking();
}

async function onJoinSubmit(event) {
  event.preventDefault(); // que el formulario no recargue la página
  const nickname = nicknameInput.value.trim();
  const problem = nicknameError(nickname);
  if (problem !== null) {
    joinError.textContent = t(problem);
    return;
  }
  joinError.textContent = "";
  try {
    await joinRanking(nickname, stats);
    renderRanking();
  } catch (error) {
    joinError.textContent = t(error.message || "No se pudo crear la cuenta. Inténtalo de nuevo.");
    console.warn(error);
  }
}

// Conecta con Supabase al abrir la página (solo si config.js tiene los datos)
async function startOnline() {
  if (!isOnlineConfigured()) {
    return; // sin configurar: el ranking queda oculto y el juego sigue igual
  }
  try {
    await initOnline();
    onlineReady = true;
    rankingBox.classList.remove("hidden");
    renderRanking();
  } catch (error) {
    console.warn("No se pudo conectar con Supabase:", error);
  }
}

// ---------------------------------------------------------------------------
// Teclado
// ---------------------------------------------------------------------------

// Atajos de teclado: ↑ sube, ↓ baja, Enter siguiente gráfico
function onKeyDown(event) {
  // En el desplegable, las flechas cambian la opción: no son atajos
  // Tampoco al escribir en un campo de texto (el apodo del ranking)
  if (["SELECT", "INPUT", "SUMMARY"].includes(event.target.tagName)) {
    return;
  }
  // Con la visita guiada abierta, los atajos no se usan
  if (!document.getElementById("tour").classList.contains("hidden")) {
    return;
  }
  const choosing = !choiceBox.classList.contains("hidden") && !upButton.disabled;
  const showingResult = !resultBox.classList.contains("hidden");

  if (choosing && event.key === "ArrowUp") {
    event.preventDefault(); // que la flecha no mueva la página
    answer("up");
  } else if (choosing && event.key === "ArrowDown") {
    event.preventDefault();
    answer("down");
  } else if (showingResult && event.key === "Enter") {
    // Si el foco está en un botón, Enter ya lo pulsa él solo: no repetir
    if (event.target.tagName === "BUTTON") {
      return;
    }
    newRound();
  }
}

upButton.addEventListener("click", () => answer("up"));
beforeToggle.addEventListener("click", onBeforeToggle);
downButton.addEventListener("click", () => answer("down"));
nextButton.addEventListener("click", newRound);
resetButton.addEventListener("click", onResetStats);
revealOptions.addEventListener("click", onRevealOptionClick);
timeframeOptions.addEventListener("click", onTimeframeClick);
breakdownTabs.addEventListener("click", onBreakdownTabClick);
soundToggle.addEventListener("click", onSoundToggle);
joinForm.addEventListener("submit", onJoinSubmit);

// Selector de idioma: marca el actual y, al pulsar otro, recarga la página
const langSwitch = document.getElementById("lang-switch");
for (const button of langSwitch.querySelectorAll("button")) {
  const isActive = button.dataset.lang === LANG;
  button.classList.toggle("active", isActive);
  button.setAttribute("aria-pressed", isActive);
}
langSwitch.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button !== null && button.dataset.lang !== LANG) {
    setLanguage(button.dataset.lang);
  }
});
rankingRefresh.addEventListener("click", renderRanking);
assetPicker.addEventListener("click", onAssetPickerClick);
fromYearSelect.addEventListener("change", onYearChange);
toYearSelect.addEventListener("change", onYearChange);
document.addEventListener("keydown", onKeyDown);

renderSettings();
renderBeforeToggle();
renderStats();
// Primera ronda al abrir la página, cuando ya está la lista de activos
// (hace falta para comprobar los filtros). Si falla, se juega igualmente.
fillAssetPicker()
  .catch((error) => console.warn("No se pudo cargar la lista de activos:", error))
  .finally(newRound);

startOnline(); // ranking online, si está configurado
initTour(document.getElementById("tour-open")); // visita guiada (sale sola la primera vez)

// Datos de contexto en segundo plano. Si fallan, el juego sigue sin la tarjeta.
// % históricos de subida (data/base_rates.json). Si fallan, el resultado
// sale igual, solo que sin esa frase.
loadBaseRates().catch((error) => console.warn("No se pudieron cargar las tasas históricas:", error));

loadContext()
  .then(() => {
    contextReady = true;
  })
  .catch((error) => console.warn("No se pudo cargar el contexto:", error));
