const LOCATIONS = {
  cdo: { name: "Cagayan de Oro", latitude: 8.4542, longitude: 124.6319 },
  iligan: { name: "Iligan City", latitude: 8.2280, longitude: 124.2452 },
  davao: { name: "Davao City", latitude: 7.1907, longitude: 125.4553 }
};

const citySelect = document.getElementById("citySelect");
const rangeSelect = document.getElementById("rangeSelect");
const refreshBtn = document.getElementById("refreshBtn");
const statusMessage = document.getElementById("statusMessage");
let charts = {};

const palette = {
  purple: "#9b7cbb",
  purpleFill: "rgba(155,124,187,.13)",
  green: "#8eae91",
  greenFill: "rgba(142,174,145,.12)",
  pink: "#d69ab8",
  grid: "rgba(135,119,151,.12)",
  text: "#8e8498"
};

function makeUrl(base, params) {
  const url = new URL(base);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));
  return url.toString();
}

function getApiUrls(location) {
  const common = {
    latitude: location.latitude,
    longitude: location.longitude,
    timezone: "auto",
    forecast_days: 5
  };
  return {
    weather: makeUrl("https://api.open-meteo.com/v1/forecast", {
      ...common,
      hourly: "temperature_2m,relative_humidity_2m,precipitation",
      current: "temperature_2m,relative_humidity_2m,apparent_temperature"
    }),
    air: makeUrl("https://air-quality-api.open-meteo.com/v1/air-quality", {
      ...common,
      hourly: "pm2_5,pm10"
    })
  };
}

function destroyCharts() {
  Object.values(charts).forEach(chart => chart.destroy());
  charts = {};
}

function getVisibleCount() {
  return Number(rangeSelect.value);
}

function labelsFor(times) {
  return times.map(time => new Date(time).toLocaleString([], {
    month: "short", day: "numeric", hour: "numeric"
  }));
}

function chartOptions(yTitle, beginAtZero = false) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: {
      legend: { position: "bottom", labels: { usePointStyle: true, boxWidth: 7, color: palette.text, font: { family: "DM Sans", size: 10 }, padding: 17 } },
      tooltip: { backgroundColor: "#514364", padding: 11, titleFont: { family: "DM Sans" }, bodyFont: { family: "DM Sans" } }
    },
    scales: {
      x: { ticks: { color: palette.text, maxTicksLimit: 8, maxRotation: 0, font: { family: "DM Sans", size: 9 } }, grid: { display: false } },
      y: { beginAtZero, title: { display: true, text: yTitle, color: palette.text, font: { family: "DM Sans", size: 10 } }, ticks: { color: palette.text, font: { family: "DM Sans", size: 9 } }, grid: { color: palette.grid } }
    }
  };
}

function renderCharts(weather, air) {
  destroyCharts();
  const count = getVisibleCount();
  const weatherTimes = weather.hourly.time.slice(0, count);
  const airTimes = air.hourly.time;
  const airIndex = new Map(airTimes.map((time, index) => [time, index]));
  const alignedPm25 = weatherTimes.map(time => {
    const index = airIndex.get(time);
    return index === undefined ? null : air.hourly.pm2_5[index];
  });
  const alignedPm10 = weatherTimes.map(time => {
    const index = airIndex.get(time);
    return index === undefined ? null : air.hourly.pm10[index];
  });
  const labels = labelsFor(weatherTimes);
  const temperatures = weather.hourly.temperature_2m.slice(0, count);

  charts.temperature = new Chart(document.getElementById("temperatureChart"), {
    type: "line",
    data: { labels, datasets: [{ label: "Temperature (°C)", data: temperatures, borderColor: palette.purple, backgroundColor: palette.purpleFill, fill: true, tension: .35, pointRadius: 0, pointHoverRadius: 4, borderWidth: 2.5 }] },
    options: chartOptions("Temperature (°C)")
  });

  charts.air = new Chart(document.getElementById("airChart"), {
    type: "line",
    data: { labels, datasets: [
      { label: "PM2.5 (µg/m³)", data: alignedPm25, borderColor: palette.pink, backgroundColor: "transparent", tension: .35, pointRadius: 0, borderWidth: 2.3 },
      { label: "PM10 (µg/m³)", data: alignedPm10, borderColor: palette.green, backgroundColor: "transparent", tension: .35, pointRadius: 0, borderWidth: 2.3 }
    ] },
    options: chartOptions("Concentration (µg/m³)", true)
  });

  charts.combined = new Chart(document.getElementById("combinedChart"), {
    type: "line",
    data: { labels, datasets: [
      { label: "Temperature (°C)", data: temperatures, yAxisID: "y", borderColor: palette.purple, backgroundColor: "transparent", tension: .35, pointRadius: 0, borderWidth: 2.3 },
      { label: "PM2.5 (µg/m³)", data: alignedPm25, yAxisID: "y1", borderColor: palette.pink, backgroundColor: "transparent", tension: .35, pointRadius: 0, borderWidth: 2.3 }
    ] },
    options: {
      ...chartOptions("Temperature (°C)"),
      scales: {
        ...chartOptions("Temperature (°C)").scales,
        y: { ...chartOptions("Temperature (°C)").scales.y, position: "left" },
        y1: { position: "right", title: { display: true, text: "PM2.5 (µg/m³)", color: palette.text, font: { family: "DM Sans", size: 10 } }, ticks: { color: palette.text, font: { family: "DM Sans", size: 9 } }, grid: { drawOnChartArea: false } }
      }
    }
  });
}

function nearestCurrentIndex(times) {
  const now = Date.now();
  let bestIndex = 0;
  let bestDistance = Infinity;
  times.forEach((time, index) => {
    const distance = Math.abs(new Date(time).getTime() - now);
    if (distance < bestDistance) { bestDistance = distance; bestIndex = index; }
  });
  return bestIndex;
}

function updateSummary(weather, air, city) {
  const current = weather.current || {};
  const index = nearestCurrentIndex(air.hourly.time);
  const pm25 = air.hourly.pm2_5[index];
  document.getElementById("currentTemp").textContent = Number.isFinite(current.temperature_2m) ? Math.round(current.temperature_2m) : "—";
  document.getElementById("feelsLike").textContent = `Feels like ${Number.isFinite(current.apparent_temperature) ? Math.round(current.apparent_temperature) : "—"}°C`;
  document.getElementById("currentHumidity").textContent = Number.isFinite(current.relative_humidity_2m) ? Math.round(current.relative_humidity_2m) : "—";
  document.getElementById("currentPm25").textContent = Number.isFinite(pm25) ? pm25.toFixed(1) : "—";
  document.getElementById("airNote").textContent = "Forecast concentration · µg/m³";
  document.getElementById("cityLabel").textContent = city.name;
  document.getElementById("insightTitle").textContent = `${city.name}'s sky at a glance`;
  const temp = current.temperature_2m;
  document.getElementById("insightText").textContent =
    `The forecast currently shows ${Number.isFinite(temp) ? `${temp.toFixed(1)}°C` : "temperature data"} and a PM2.5 estimate of ${Number.isFinite(pm25) ? `${pm25.toFixed(1)} µg/m³` : "unavailable"}. These are model estimates; check local official guidance for health or safety decisions.`;
}

async function loadDashboard() {
  const city = LOCATIONS[citySelect.value];
  statusMessage.classList.remove("error");
  statusMessage.textContent = `Gathering weather and air-quality readings for ${city.name}…`;
  refreshBtn.disabled = true;
  refreshBtn.textContent = "… Loading";
  try {
    const urls = getApiUrls(city);
    const [weatherResponse, airResponse] = await Promise.all([
      fetch(urls.weather), fetch(urls.air)
    ]);
    if (!weatherResponse.ok || !airResponse.ok) {
      throw new Error("One of the data services returned an error. Please try refreshing in a moment.");
    }
    const [weather, air] = await Promise.all([weatherResponse.json(), airResponse.json()]);
    if (!weather.hourly?.time?.length || !air.hourly?.time?.length) {
      throw new Error("The APIs returned incomplete data. Please choose another city or try again later.");
    }
    renderCharts(weather, air);
    updateSummary(weather, air, city);
    document.getElementById("updatedAt").textContent = `Updated ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
    statusMessage.textContent = `The sky readings for ${city.name} are ready. Choose another city or time range to explore the charts.`;
  } catch (error) {
    console.error("Aetheria data loading error:", error);
    statusMessage.classList.add("error");
    statusMessage.textContent = error.message || "Something went wrong while loading the forecast. Please check your connection and try again.";
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.textContent = "↻ Refresh";
  }
}

citySelect.addEventListener("change", loadDashboard);
rangeSelect.addEventListener("change", loadDashboard);
refreshBtn.addEventListener("click", loadDashboard);
loadDashboard();
