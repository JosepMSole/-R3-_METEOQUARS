
const OPENMETEO_GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const OPENMETEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

if (!window.__meteoBarInjected) {
  window.__meteoBarInjected = true;
  injectMeteoBar();
}

function getRuntimeURL(path) {
  if (typeof browser !== "undefined" && browser.runtime && browser.runtime.getURL) {
    return browser.runtime.getURL(path);
  }
  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getURL) {
    return chrome.runtime.getURL(path);
  }
  return path;
}

function injectMeteoBar() {
  const bar = document.createElement("div");
  bar.id = "meteo-time-bar";

  bar.innerHTML = `
    <div class="mtb-inner">
      <div class="mtb-left">
        <div class="mtb-top-row">
          <span class="mtb-title">METEOQUARS</span>
          <button class="mtb-btn mtb-forecast-btn">Previsió 48h</button>
        </div>
        <div class="mtb-controls">
          <label class="mtb-label">
            Localització:
            <input type="text" class="mtb-location-input" placeholder="Ex: Barcelona" />
          </label>
          <button class="mtb-btn mtb-save-location-btn">Desa</button>
        </div>
        <div class="mtb-status">
          <span class="mtb-status-text">Sense dades (Open-Meteo)</span>
        </div>
      </div>

      <div class="mtb-center">
        <div class="mtb-weather-icon">
          <img src="" alt="Meteo" class="mtb-weather-gif" />
        </div>
        <div class="mtb-weather-label">--°C</div>
      </div>

      <div class="mtb-right">
        <div id="clock-container">
          <span class="mtb-clock-placeholder">[Carregant rellotge…]</span>
        </div>
      </div>
    </div>
  `;

  const style = document.createElement("style");
  style.textContent = `
    #meteo-time-bar {
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 150px;
      max-height: 150px;
      z-index: 999999;
      background: linear-gradient(90deg, #101018, #1c2436);
      color: #f9fafb;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      box-shadow: 0 2px 8px rgba(0,0,0,0.5);
      transition: background 0.4s ease;
    }

    .mtb-inner {
      display: flex;
      height: 100%;
      padding: 8px 16px;
      gap: 12px;
      align-items: center;
      box-sizing: border-box;
    }

    .mtb-left {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 8px 10px;
      margin-right: 4px;
      border-radius: 10px;
      background: rgba(0, 0, 0, 0.8);
      overflow: hidden;
    }

    .mtb-top-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .mtb-title {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      opacity: 0.98;
      text-shadow: 0 1px 2px rgba(15,23,42,0.8);
    }

    .mtb-controls {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: 8px;
      flex-wrap: wrap;
    }

    .mtb-label {
      font-size: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
      text-shadow: 0 1px 2px rgba(0,0,0,0.7);
    }

    .mtb-location-input {
      padding: 4px 8px;
      font-size: 12px;
      border-radius: 6px;
      border: 1px solid rgba(248,250,252,0.2);
      background: rgba(15,23,42,0.9);
      color: #e5e7eb;
      min-width: 140px;
      outline: none;
    }

    .mtb-location-input::placeholder {
      color: #9ca3af;
    }

    .mtb-location-input:focus {
      border-color: #fbbf24;
      box-shadow: 0 0 0 1px rgba(248,250,252,0.7);
    }

    .mtb-btn {
      font-size: 11px;
      padding: 5px 10px;
      border-radius: 999px;
      border: 1px solid rgba(248,250,252,0.4);
      background: rgba(15,23,42,0.85);
      color: #f9fafb;
      cursor: pointer;
      transition: background 0.15s, transform 0.1s, box-shadow 0.15s;
      white-space: nowrap;
      text-shadow: 0 1px 2px rgba(15,23,42,0.8);
    }

    .mtb-btn:hover {
      background: rgba(15,23,42,1);
      box-shadow: 0 2px 6px rgba(15,23,42,0.7);
      transform: translateY(-1px);
    }

    .mtb-status {
      font-size: 11px;
      margin-top: 4px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .mtb-status-text {
      max-width: 100%;
      display: inline-block;
      text-shadow: 0 1px 2px rgba(0,0,0,0.9);
    }

    .mtb-center {
      width: 90px;
      max-width: 90px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .mtb-weather-icon {
      width: 72px;
      height: 72px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mtb-weather-gif {
      max-width: 100%;
      max-height: 100%;
      display: block;
    }

    .mtb-weather-label {
      font-size: 13px;
      text-align: center;
      color: #f9fafb;
      text-shadow: 0 1px 3px rgba(15,23,42,0.8);
    }

    .mtb-right {
      width: 260px;
      max-width: 260px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    #clock-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 8px;
      border: 1px solid rgba(15,23,42,0.9);
      background: rgba(15,23,42,0.85);
      overflow: hidden;
      position: relative;
    }

    .mtb-clock-placeholder {
      font-size: 12px;
      opacity: 0.7;
      position: absolute;
      pointer-events: none;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #e5e7eb;
      text-shadow: 0 1px 2px rgba(15,23,42,0.9);
    }

    body {
      margin-top: 150px !important;
    }
  `;

  document.documentElement.appendChild(style);
  document.documentElement.appendChild(bar);

  wireMeteoBar(bar);
  injectClockScript();
}

function injectClockScript() {
  const p5Script = document.createElement("script");
  p5Script.src = getRuntimeURL("p5.min.js");
  p5Script.onload = () => {
    const clockScript = document.createElement("script");
    clockScript.src = getRuntimeURL("clock.js");
    document.documentElement.appendChild(clockScript);
  };
  document.documentElement.appendChild(p5Script);
}

function mapWeatherVisual(code, precip = 0) {
  const hasRain = (precip != null && precip >= 0.1) || (code >= 51 && code <= 82);
  const isStormCode = code >= 95 && code <= 99;

  if (hasRain) {
    if (isStormCode) {
      return {
        emoji: "⛈️",
        text: "Tempesta",
        type: "storm",
        src: "icons/weather-storm.gif"
      };
    }
    return {
      emoji: "🌧️",
      text: "Pluja",
      type: "rain",
      src: "icons/weather-rain.gif"
    };
  }

  if (code === 0) {
    return {
      emoji: "☀️",
      text: "Clar",
      type: "sun",
      src: "icons/weather-sun.gif"
    };
  }

  if (code === 1 || code === 2) {
    return {
      emoji: "🌤️",
      text: "Sol i núvol",
      type: "partly",
      src: "icons/weather-partly.gif"
    };
  }

  if (code === 3 || (code >= 45 && code <= 48)) {
    return {
      emoji: "☁️",
      text: "Núvol",
      type: "cloud",
      src: "icons/weather-cloud.gif"
    };
  }

  if (isStormCode) {
    return {
      emoji: "⛈️",
      text: "Tempesta",
      type: "storm",
      src: "icons/weather-storm.gif"
    };
  }

  return {
    emoji: "☁️",
    text: "Variable",
    type: "cloud",
    src: "icons/weather-cloud.gif"
  };
}

function mapWeatherCodeToTheme(code, precip = 0) {
  const hasRain = (precip != null && precip >= 0.1) || (code >= 51 && code <= 82);

  if (hasRain && code >= 95) {
    return "linear-gradient(90deg,#020617,#0f172a)";
  }
  if (hasRain) {
    return "linear-gradient(90deg,#1d4ed8,#0ea5e9)";
  }

  if (code === 0)
    return "linear-gradient(90deg,#facc15,#fbbf24)";

  if (code === 1 || code === 2)
    return "linear-gradient(90deg,#f97316,#fbbf24)";

  if (code === 3 || (code >= 45 && code <= 48))
    return "linear-gradient(90deg,#4b5563,#9ca3af)";

  if (code >= 95 && code <= 99)
    return "linear-gradient(90deg,#020617,#0f172a)";

  return "linear-gradient(90deg,#101018,#1c2436)";
}

function updateWeatherIconAndTheme(barEl, iconEl, labelEl, weatherNow) {
  if (!barEl || !iconEl || !labelEl || !weatherNow) return;

  const visual = mapWeatherVisual(weatherNow.code, weatherNow.precip);
  const tempStr =
    typeof weatherNow.temp === "number"
      ? `${weatherNow.temp.toFixed(1)}°C`
      : "--°C";

  let img = iconEl.querySelector("img.mtb-weather-gif");
  if (!img) {
    iconEl.innerHTML = `<img src="" alt="Meteo" class="mtb-weather-gif" />`;
    img = iconEl.querySelector("img.mtb-weather-gif");
  }
  img.src = getRuntimeURL(visual.src);
  img.alt = visual.text;

  labelEl.textContent = `${tempStr} · ${visual.text}`;

  const theme = mapWeatherCodeToTheme(weatherNow.code, weatherNow.precip);
  barEl.style.background = theme;
}


async function geocodeCity(name) {
  const url = `${OPENMETEO_GEOCODE_URL}?name=${encodeURIComponent(
    name
  )}&count=1&language=ca&format=json`;

  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Error geocodificant ciutat");

  const data = await resp.json();
  return data.results?.[0] ?? null;
}

async function fetchForecast(lat, lon) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    hourly: "temperature_2m,weathercode,precipitation",
    forecast_days: "3",
    timezone: "auto",
  });

  const url = `${OPENMETEO_FORECAST_URL}?${params}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error("Error obtenint predicció");
  return await resp.json();
}

function dominantCode(entries) {
  const count = {};
  for (const e of entries) {
    if (e?.code == null) continue;
    count[e.code] = (count[e.code] || 0) + 1;
  }
  const sorted = Object.entries(count).sort((a, b) => b[1] - a[1]);
  return sorted[0] ? Number(sorted[0][0]) : null;
}

function summarizeNext48hWithIcons(data) {
  if (!data?.hourly?.time) return "Sense dades.";

  const times = data.hourly.time;
  const temps = data.hourly.temperature_2m;
  const codes = data.hourly.weathercode;
  const precs = data.hourly.precipitation || [];

  const now = Date.now();
  const h24 = 24 * 3600 * 1000;
  const h48 = 48 * 3600 * 1000;

  let g1 = [], g2 = [], temps48 = [];

  for (let i = 0; i < times.length; i++) {
    const t = new Date(times[i]).getTime();
    const diff = t - now;

    if (diff >= 0 && diff <= h48) {
      const entry = { temp: temps[i], code: codes[i], precip: precs[i] ?? 0 };
      temps48.push(entry.temp);

      if (diff <= h24) g1.push(entry);
      else g2.push(entry);
    }
  }

  if (!temps48.length) return "Sense dades per a les pròximes 48h.";

  const tMin = Math.min(...temps48);
  const tMax = Math.max(...temps48);

  function visualForGroup(entries) {
    if (!entries.length) return mapWeatherVisual(3, 0);

    const hasStorm = entries.some(e => (e.precip ?? 0) >= 0.1 && e.code >= 95);
    if (hasStorm) {
      return mapWeatherVisual(95, 1);
    }

    const hasRain = entries.some(e => (e.precip ?? 0) >= 0.1 || (e.code >= 51 && e.code <= 82));
    if (hasRain) {
      return mapWeatherVisual(61, 1);
    }

    const dom = dominantCode(entries) ?? 3;
    return mapWeatherVisual(dom, 0);
  }

  const v1 = visualForGroup(g1);
  const v2 = visualForGroup(g2);

  return `Avui: ${v1.emoji}  Demà: ${v2.emoji} · Pròximes 48h: Tmin≈${tMin.toFixed(
    1
  )}°C · Tmax≈${tMax.toFixed(1)}°C`;
}


function getWeatherNow(data) {
  const times = data.hourly.time;
  const temps = data.hourly.temperature_2m;
  const codes = data.hourly.weathercode;
  const precs = data.hourly.precipitation || [];
  const now = Date.now();

  let best = 0, diff = Infinity;

  for (let i = 0; i < times.length; i++) {
    const t = new Date(times[i]).getTime();
    const d = Math.abs(t - now);
    if (d < diff) {
      diff = d;
      best = i;
    }
  }

  return { temp: temps[best], code: codes[best], precip: precs[best] ?? 0 };
}

async function autoLoadForecast(
  bar,
  lat,
  lon,
  name,
  status,
  icon,
  label
) {
  try {
    status.textContent = `Consultant Open-Meteo per a ${name}…`;
    const data = await fetchForecast(lat, lon);
    const now = getWeatherNow(data);
    updateWeatherIconAndTheme(bar, icon, label, now);
    status.textContent = summarizeNext48hWithIcons(data);
  } catch (err) {
    console.error(err);
    status.textContent = "Error consultant Open-Meteo en carregar la pàgina.";
  }
}


function wireMeteoBar(bar) {
  const input = bar.querySelector(".mtb-location-input");
  const saveBtn = bar.querySelector(".mtb-save-location-btn");
  const forecastBtn = bar.querySelector(".mtb-forecast-btn");
  const status = bar.querySelector(".mtb-status-text");
  const icon = bar.querySelector(".mtb-weather-icon");
  const label = bar.querySelector(".mtb-weather-label");

  const savedLoc = localStorage.getItem("mtb-location");
  const savedLat = localStorage.getItem("mtb-lat");
  const savedLon = localStorage.getItem("mtb-lon");

  if (savedLoc) {
    input.value = savedLoc;
    if (savedLat && savedLon) {
      autoLoadForecast(
        bar,
        savedLat,
        savedLon,
        savedLoc,
        status,
        icon,
        label
      );
    }
  }

  saveBtn.onclick = async () => {
    const loc = input.value.trim();
    if (!loc) {
      status.textContent = "Escriu una localització.";
      return;
    }

    try {
      status.textContent = "Buscant ciutat…";
      const city = await geocodeCity(loc);
      if (!city) {
        status.textContent = "No s'ha trobat la ciutat.";
        return;
      }

      localStorage.setItem("mtb-location", city.name);
      localStorage.setItem("mtb-lat", city.latitude);
      localStorage.setItem("mtb-lon", city.longitude);

      status.textContent = `Localització: ${city.name} desada.`;
      autoLoadForecast(
        bar,
        city.latitude,
        city.longitude,
        city.name,
        status,
        icon,
        label
      );
    } catch (err) {
      console.error(err);
      status.textContent = "Error geocodificant la ciutat.";
    }
  };

  forecastBtn.onclick = async () => {
    const lat = localStorage.getItem("mtb-lat");
    const lon = localStorage.getItem("mtb-lon");
    const name =
      input.value.trim() || localStorage.getItem("mtb-location");

    if (!lat || !lon) {
      status.textContent = "Primer desa una localització.";
      return;
    }

    try {
      status.textContent = "Consultant previsió…";
      const data = await fetchForecast(lat, lon);
      const now = getWeatherNow(data);
      updateWeatherIconAndTheme(bar, icon, label, now);
      status.textContent = summarizeNext48hWithIcons(data);
    } catch (err) {
      console.error(err);
      status.textContent = "Error consultant Open-Meteo.";
    }
  };
}
