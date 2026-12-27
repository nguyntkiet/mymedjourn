/* ==========================================================================
   MyMedJourn — Dynamic Atmosphere Module
   ========================================================================== */

(function (M) {
  "use strict";

/* ==========================================================================
   Dynamic Atmosphere Engine (Live Weather, Location, Time-of-Day & Season)
   ========================================================================== */

function initDynamicAtmosphere() {
  const PREFS_KEY = "mymedjourn_atm_prefs";
  const GEO_KEY = "mymedjourn_atm_geo";
  const WEATHER_KEY = "mymedjourn_atm_weather";
  const GEO_TTL = 6 * 60 * 60 * 1000;
  const WEATHER_TTL = 25 * 60 * 1000;
  const DEFAULT_GEO = { lat: 10.8231, lon: 106.6297, label: "TP. Hồ Chí Minh" };

  const toggleBtn = document.getElementById("btn-atm-toggle");
  const pillIcon = document.getElementById("atm-pill-icon");
  const pillMeta = document.getElementById("atm-pill-meta");
  const popover = document.getElementById("atm-popover");
  const popoverTitle = document.getElementById("atm-popover-title");
  const refreshBtn = document.getElementById("btn-atm-refresh");
  const liveStrip = document.getElementById("atm-live-strip");
  const liveLoc = document.getElementById("atm-live-loc");
  const liveSeason = document.getElementById("atm-live-season");
  const liveMeta = document.getElementById("atm-live-meta");
  const manualPanel = document.getElementById("atm-manual-panel");
  const particlesToggle = document.getElementById("atm-particles-toggle");
  const modeTabs = Array.from(document.querySelectorAll(".atm-mode-tab"));
  const seasonChips = Array.from(document.querySelectorAll("[data-atm-season]"));
  const weatherChips = Array.from(document.querySelectorAll("[data-atm-weather]"));
  const canvas = document.getElementById("atm-canvas");
  const ctx = canvas ? canvas.getContext("2d", { alpha: true }) : null;
  const reducedMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  const SEASON_LABELS = {
    spring: "Xuân",
    summer: "Hạ",
    autumn: "Thu",
    winter: "Đông"
  };

  const SEASON_TINTS = {
    spring: { g1: "rgba(244, 114, 182, 0.14)", g2: "rgba(52, 211, 153, 0.11)", accent: "#f472b6" },
    summer: { g1: "rgba(56, 189, 248, 0.15)", g2: "rgba(250, 204, 21, 0.1)", accent: "#38bdf8" },
    autumn: { g1: "rgba(245, 158, 11, 0.15)", g2: "rgba(234, 88, 12, 0.11)", accent: "#f59e0b" },
    winter: { g1: "rgba(148, 163, 184, 0.14)", g2: "rgba(99, 102, 241, 0.13)", accent: "#94a3b8" }
  };

  const WEATHER_PROFILES = {
    dawn: {
      label: "Bình minh",
      icon: "🌅",
      bgBase: "rgba(16, 14, 34, 0.52)",
      g1: "rgba(251, 113, 133, 0.18)",
      g2: "rgba(167, 139, 250, 0.15)",
      accent: "#fb7185",
      particleColor: "rgba(253, 224, 196, 0.65)",
      surfaceTint: "rgba(24, 20, 48, 0.58)"
    },
    "clear-day": {
      label: "Nắng nhẹ",
      icon: "☀️",
      bgBase: "rgba(10, 20, 42, 0.44)",
      g1: "rgba(56, 189, 248, 0.18)",
      g2: "rgba(20, 184, 166, 0.13)",
      accent: "#38bdf8",
      particleColor: "rgba(224, 242, 254, 0.52)",
      surfaceTint: "rgba(15, 28, 54, 0.54)"
    },
    rain: {
      label: "Mưa",
      icon: "🌧️",
      bgBase: "rgba(8, 14, 28, 0.64)",
      g1: "rgba(59, 130, 246, 0.15)",
      g2: "rgba(71, 85, 105, 0.16)",
      accent: "#60a5fa",
      particleColor: "rgba(186, 230, 253, 0.56)",
      surfaceTint: "rgba(12, 20, 36, 0.62)"
    },
    storm: {
      label: "Giông",
      icon: "⛈️",
      bgBase: "rgba(6, 9, 20, 0.74)",
      g1: "rgba(99, 102, 241, 0.18)",
      g2: "rgba(148, 163, 184, 0.12)",
      accent: "#818cf8",
      particleColor: "rgba(203, 213, 225, 0.68)",
      surfaceTint: "rgba(10, 14, 28, 0.68)"
    },
    sunset: {
      label: "Hoàng hôn",
      icon: "🌇",
      bgBase: "rgba(18, 13, 30, 0.54)",
      g1: "rgba(249, 115, 22, 0.2)",
      g2: "rgba(99, 102, 241, 0.16)",
      accent: "#fb923c",
      particleColor: "rgba(254, 215, 170, 0.62)",
      surfaceTint: "rgba(26, 18, 40, 0.58)"
    },
    "clear-night": {
      label: "Đêm sao",
      icon: "🌙",
      bgBase: "rgba(5, 8, 18, 0.62)",
      g1: "rgba(99, 102, 241, 0.14)",
      g2: "rgba(20, 184, 166, 0.1)",
      accent: "#818cf8",
      particleColor: "rgba(226, 232, 240, 0.8)",
      surfaceTint: "rgba(12, 18, 34, 0.6)"
    },
    snow: {
      label: "Tuyết",
      icon: "❄️",
      bgBase: "rgba(10, 17, 32, 0.58)",
      g1: "rgba(186, 230, 253, 0.16)",
      g2: "rgba(148, 163, 184, 0.14)",
      accent: "#bae6fd",
      particleColor: "rgba(241, 245, 249, 0.88)",
      surfaceTint: "rgba(15, 23, 42, 0.58)"
    }
  };

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_e) {
      return null;
    }
  }

  function writeJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (_e) {}
  }

  function computeSeason(date, lat) {
    const m = date.getMonth() + 1;
    const southern = typeof lat === "number" && lat < 0;
    let season = "winter";
    if (m >= 3 && m <= 5) season = "spring";
    else if (m >= 6 && m <= 8) season = "summer";
    else if (m >= 9 && m <= 11) season = "autumn";
    if (!southern) return season;
    const flip = { spring: "autumn", summer: "winter", autumn: "spring", winter: "summer" };
    return flip[season];
  }

  function computeTimePhase(now, weatherData) {
    const curMs = now.getTime();
    if (weatherData && weatherData.sunrise && weatherData.sunset) {
      const sr = Date.parse(weatherData.sunrise);
      const ss = Date.parse(weatherData.sunset);
      if (!Number.isNaN(sr) && !Number.isNaN(ss)) {
        const dawnStart = sr - 45 * 60 * 1000;
        const dawnEnd = sr + 60 * 60 * 1000;
        const duskStart = ss - 60 * 60 * 1000;
        const duskEnd = ss + 45 * 60 * 1000;
        if (curMs >= dawnStart && curMs < dawnEnd) return "dawn";
        if (curMs >= dawnEnd && curMs < duskStart) return "clear-day";
        if (curMs >= duskStart && curMs <= duskEnd) return "sunset";
        return "clear-night";
      }
    }
    const h = now.getHours() + now.getMinutes() / 60;
    if (h >= 5 && h < 7.2) return "dawn";
    if (h >= 7.2 && h < 17) return "clear-day";
    if (h >= 17 && h < 18.8) return "sunset";
    return "clear-night";
  }

  function mapWmoToWeather(code, timePhase) {
    if (typeof code !== "number") return timePhase;
    if (code >= 95) return "storm";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "snow";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "rain";
    return timePhase;
  }

  function describeWmo(code, timePhase) {
    if (typeof code !== "number") return WEATHER_PROFILES[timePhase].label;
    if (code >= 95) return "Giông bão";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Tuyết rơi";
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Có mưa";
    if (code === 45 || code === 48) return "Sương mù";
    if (code >= 1 && code <= 3) return timePhase === "clear-night" ? "Đêm nhiều mây" : "Có mây";
    return WEATHER_PROFILES[timePhase].label;
  }

  function inferCityFromTimezone() {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (!tz || tz === "UTC" || tz.startsWith("Etc/") || !tz.includes("/")) return DEFAULT_GEO.label;
      if (tz.includes("Ho_Chi_Minh") || tz.includes("Saigon")) return "TP. Hồ Chí Minh";
      if (tz.includes("Hanoi") || tz.includes("Bangkok")) return "Hà Nội / Đông Dương";
      const part = tz.split("/").pop();
      return part ? part.replace(/_/g, " ") : DEFAULT_GEO.label;
    } catch (_e) {
      return DEFAULT_GEO.label;
    }
  }

  const savedPrefs = readJson(PREFS_KEY) || {};
  const prefs = {
    mode: savedPrefs.mode === "manual" ? "manual" : "auto",
    season: SEASON_LABELS[savedPrefs.season] ? savedPrefs.season : computeSeason(new Date(), DEFAULT_GEO.lat),
    weather: WEATHER_PROFILES[savedPrefs.weather] ? savedPrefs.weather : "clear-night",
    particles: savedPrefs.particles !== false && !reducedMotion
  };

  let geoState = readJson(GEO_KEY);
  if (!geoState || typeof geoState.lat !== "number") {
    geoState = { ...DEFAULT_GEO, label: inferCityFromTimezone(), ts: 0 };
  }
  let weatherState = readJson(WEATHER_KEY);

  let activeMood = "clear-night";
  let activeSeason = prefs.season;
  let particles = [];
  let shootingStar = null;
  let flashAlpha = 0;
  let nextFlashAt = 0;
  let rafId = null;
  let lastFrameMs = 0;
  let windTime = 0;
  let popoverOpen = false;

  function buildDotSprite(size, soft) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const half = size / 2;
    if (soft) {
      const rg = g.createRadialGradient(half, half, 0, half, half, half);
      rg.addColorStop(0, "rgba(255, 255, 255, 1)");
      rg.addColorStop(0.52, "rgba(228, 241, 255, 0.58)");
      rg.addColorStop(1, "rgba(228, 241, 255, 0)");
      g.fillStyle = rg;
      g.fillRect(0, 0, size, size);
    } else {
      g.beginPath();
      g.arc(half, half, half - 1, 0, Math.PI * 2);
      g.fillStyle = "rgba(235, 244, 255, 1)";
      g.fill();
    }
    return c;
  }

  function buildCrystalSprite(size) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    const half = size / 2;
    const arm = half - 2;
    g.translate(half, half);
    g.strokeStyle = "rgba(244, 249, 255, 1)";
    g.lineWidth = 1.6;
    g.lineCap = "round";
    for (let k = 0; k < 6; k++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(0, -arm);
      g.moveTo(0, -arm * 0.55);
      g.lineTo(-arm * 0.27, -arm * 0.78);
      g.moveTo(0, -arm * 0.55);
      g.lineTo(arm * 0.27, -arm * 0.78);
      g.stroke();
    }
    return c;
  }

  const spriteFar = buildDotSprite(10, false);
  const spriteBokeh = buildDotSprite(24, true);
  const spriteCrystal = buildCrystalSprite(28);

  function createParticlesForMood(mood) {
    if (!canvas) return;
    const w = canvas.width || window.innerWidth;
    const h = canvas.height || window.innerHeight;
    const mobile = w < 768;
    particles = [];
    shootingStar = null;

    if (mood === "snow") {
      const count = mobile ? 26 : 48;
      for (let i = 0; i < count; i++) {
        const layer = Math.random();
        const isCrystal = layer > 0.88;
        const isNear = layer > 0.64;
        particles.push({
          kind: "snow",
          x: Math.random() * w,
          y: Math.random() * h,
          r: isCrystal ? 4.4 + Math.random() * 2.2 : isNear ? 2.6 + Math.random() * 2.6 : 1.0 + Math.random() * 1.4,
          vy: isNear ? 0.8 + Math.random() * 0.85 : 0.35 + Math.random() * 0.45,
          drift: (Math.random() - 0.5) * (isNear ? 0.5 : 0.24),
          phase: Math.random() * Math.PI * 2,
          wobble: 0.22 + Math.random() * 0.42,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.02,
          alpha: isCrystal ? 0.6 + Math.random() * 0.25 : isNear ? 0.38 + Math.random() * 0.32 : 0.2 + Math.random() * 0.22,
          isCrystal,
          isNear
        });
      }
    } else if (mood === "rain" || mood === "storm") {
      const count = mood === "storm" ? (mobile ? 48 : 88) : (mobile ? 34 : 62);
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: "rain",
          x: Math.random() * w,
          y: Math.random() * h,
          len: 12 + Math.random() * 16,
          vy: (mood === "storm" ? 13 : 9.5) + Math.random() * 5,
          vx: mood === "storm" ? -2.8 : -1.6,
          alpha: 0.14 + Math.random() * 0.24
        });
      }
    } else if (mood === "clear-night") {
      const count = mobile ? 34 : 64;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: "star",
          x: Math.random() * w,
          y: Math.random() * h * 0.78,
          r: 0.8 + Math.random() * 1.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025,
          alpha: 0.25 + Math.random() * 0.55
        });
      }
    } else {
      const count = mobile ? 16 : 28;
      for (let i = 0; i < count; i++) {
        particles.push({
          kind: "mote",
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.4 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.24,
          vy: -0.15 - Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.14 + Math.random() * 0.22
        });
      }
    }
  }

  let resizeTimer = null;
  function resizeCanvas() {
    if (!canvas) return;
    if (canvas.width === window.innerWidth && canvas.height === window.innerHeight && particles.length) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    createParticlesForMood(activeMood);
  }

  function handleWindowResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 160);
  }

  function drawParticles(nowMs) {
    if (!prefs.particles || reducedMotion || document.hidden || !canvas || !ctx) {
      rafId = null;
      return;
    }
    if (
      document.body.classList.contains("ep-session-active") ||
      document.body.classList.contains("is-morphing-page")
    ) {
      rafId = requestAnimationFrame(drawParticles);
      return;
    }
    const minDelta = activeMood === "rain" || activeMood === "storm" || activeMood === "snow" ? 16 : 33;
    if (nowMs - lastFrameMs < minDelta) {
      rafId = requestAnimationFrame(drawParticles);
      return;
    }
    lastFrameMs = nowMs;
    const w = canvas.width;
    const h = canvas.height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);

    if (activeMood === "snow") {
      windTime += 0.007;
      const windGust = Math.sin(windTime) * 0.36 + Math.cos(windTime * 2.1) * 0.14;
      for (let i = 0; i < particles.length; i++) {
        const f = particles[i];
        f.y += f.vy;
        f.x += f.drift + windGust * (f.isNear ? 1.0 : 0.4) + Math.sin(f.y * 0.017 + f.phase) * f.wobble;
        if (f.y > h + 14) {
          f.y = -12;
          f.x = Math.random() * w;
        }
        if (f.x > w + 14) f.x = -10;
        if (f.x < -14) f.x = w + 10;
        ctx.globalAlpha = f.alpha;
        const d = f.r * 2;
        if (f.isCrystal) {
          f.rot += f.rotSpeed;
          const cos = Math.cos(f.rot);
          const sin = Math.sin(f.rot);
          ctx.setTransform(cos, sin, -sin, cos, f.x, f.y);
          ctx.drawImage(spriteCrystal, -f.r, -f.r, d, d);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        } else if (f.isNear) {
          ctx.drawImage(spriteBokeh, f.x - f.r, f.y - f.r, d, d);
        } else {
          ctx.drawImage(spriteFar, f.x - f.r, f.y - f.r, d, d);
        }
      }
    } else if (activeMood === "rain" || activeMood === "storm") {
      ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
      ctx.lineWidth = 1.15;
      ctx.lineCap = "round";
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * (w + 60);
        }
        if (p.x < -20) p.x = w + 10;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 1.4, p.y + p.len);
        ctx.stroke();
      }
      if (activeMood === "storm") {
        if (nowMs > nextFlashAt) {
          flashAlpha = 0.14;
          nextFlashAt = nowMs + 4200 + Math.random() * 6500;
        }
        if (flashAlpha > 0.005) {
          ctx.globalAlpha = flashAlpha;
          ctx.fillStyle = "rgba(224, 231, 255, 1)";
          ctx.fillRect(0, 0, w, h);
          flashAlpha *= 0.86;
        }
      }
    } else if (activeMood === "clear-night") {
      ctx.fillStyle = "rgba(241, 245, 249, 1)";
      for (let i = 0; i < particles.length; i++) {
        const s = particles[i];
        s.phase += s.speed;
        ctx.globalAlpha = s.alpha * (0.55 + 0.45 * Math.sin(s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!shootingStar && Math.random() < 0.004) {
        shootingStar = {
          x: w * (0.2 + Math.random() * 0.6),
          y: h * (0.05 + Math.random() * 0.25),
          vx: 9 + Math.random() * 4,
          vy: 4 + Math.random() * 2,
          life: 1
        };
      }
      if (shootingStar) {
        ctx.globalAlpha = shootingStar.life * 0.7;
        ctx.strokeStyle = "rgba(226, 232, 240, 1)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(shootingStar.x, shootingStar.y);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 3.5, shootingStar.y - shootingStar.vy * 3.5);
        ctx.stroke();
        shootingStar.x += shootingStar.vx;
        shootingStar.y += shootingStar.vy;
        shootingStar.life -= 0.035;
        if (shootingStar.life <= 0) shootingStar = null;
      }
    } else {
      ctx.fillStyle = WEATHER_PROFILES[activeMood]?.particleColor || "rgba(255, 255, 255, 0.5)";
      for (let i = 0; i < particles.length; i++) {
        const m = particles[i];
        m.phase += 0.02;
        m.x += m.vx + Math.sin(m.phase) * 0.15;
        m.y += m.vy;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        ctx.globalAlpha = m.alpha * (0.65 + 0.35 * Math.sin(m.phase));
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(drawParticles);
  }

  function syncParticleLoop() {
    if (!canvas) return;
    if (prefs.particles && !reducedMotion && !document.hidden) {
      canvas.style.display = "block";
      if (!particles.length) resizeCanvas();
      if (!rafId) rafId = requestAnimationFrame(drawParticles);
    } else {
      canvas.style.display = "none";
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }
  }

  function applyAtmosphere() {
    const now = new Date();
    const autoSeason = computeSeason(now, geoState.lat);
    const timePhase = computeTimePhase(now, weatherState);
    const autoMood = weatherState ? mapWmoToWeather(weatherState.code, timePhase) : timePhase;

    const prevMood = activeMood;
    activeSeason = prefs.mode === "manual" ? prefs.season : autoSeason;
    activeMood = prefs.mode === "manual" ? prefs.weather : autoMood;

    const profile = WEATHER_PROFILES[activeMood] || WEATHER_PROFILES["clear-night"];
    const seasonTint = SEASON_TINTS[activeSeason] || SEASON_TINTS.winter;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--atm-bg-base", profile.bgBase);
    rootStyle.setProperty("--atm-glow-1", prefs.mode === "manual" ? seasonTint.g1 : profile.g1);
    rootStyle.setProperty("--atm-glow-2", profile.g2);
    rootStyle.setProperty("--atm-accent", profile.accent);
    rootStyle.setProperty("--atm-particle-color", profile.particleColor);
    rootStyle.setProperty("--atm-surface-tint", profile.surfaceTint);

    if (pillIcon) pillIcon.textContent = profile.icon;
    if (pillMeta) {
      if (prefs.mode === "auto" && weatherState && typeof weatherState.temp === "number") {
        pillMeta.textContent = `${Math.round(weatherState.temp)}°`;
      } else {
        pillMeta.textContent = profile.label;
      }
    }

    if (popoverTitle) {
      popoverTitle.textContent = prefs.mode === "auto" ? "Không khí tự động" : `${SEASON_LABELS[activeSeason]} · ${profile.label}`;
    }
    if (liveLoc) liveLoc.textContent = geoState.label || DEFAULT_GEO.label;
    if (liveSeason) liveSeason.textContent = `Mùa ${SEASON_LABELS[autoSeason]}`;
    if (liveMeta) {
      const phaseLabel = WEATHER_PROFILES[timePhase]?.label || "Ban đêm";
      if (weatherState && typeof weatherState.temp === "number") {
        liveMeta.textContent = `${phaseLabel} · ${describeWmo(weatherState.code, timePhase)} · ${Math.round(weatherState.temp)}°C`;
      } else {
        liveMeta.textContent = `${phaseLabel} · Theo đồng hồ địa phương`;
      }
    }

    if (liveStrip) liveStrip.hidden = prefs.mode !== "auto";
    if (manualPanel) manualPanel.hidden = prefs.mode !== "manual";
    if (particlesToggle) particlesToggle.checked = prefs.particles;

    modeTabs.forEach((tab) => {
      const isOn = tab.dataset.atmMode === prefs.mode;
      tab.classList.toggle("active", isOn);
      tab.setAttribute("aria-selected", isOn ? "true" : "false");
    });
    seasonChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.atmSeason === prefs.season);
    });
    weatherChips.forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.atmWeather === prefs.weather);
    });

    if (prevMood !== activeMood) {
      createParticlesForMood(activeMood);
    }
    syncParticleLoop();
    if (popoverOpen && M.LiquidTabGroup) {
      requestAnimationFrame(() => M.LiquidTabGroup.syncAll(false));
    }
  }

  async function fetchWeather(force) {
    const now = Date.now();
    if (!force && weatherState && now - (weatherState.ts || 0) < WEATHER_TTL) {
      applyAtmosphere();
      return;
    }
    if (refreshBtn) refreshBtn.classList.add("is-spinning");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(geoState.lat)}&longitude=${encodeURIComponent(geoState.lon)}&current=temperature_2m,weather_code,is_day&daily=sunrise,sunset&timezone=auto`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const cur = data && data.current ? data.current : {};
        const daily = data && data.daily ? data.daily : {};
        weatherState = {
          temp: typeof cur.temperature_2m === "number" ? cur.temperature_2m : null,
          code: typeof cur.weather_code === "number" ? cur.weather_code : null,
          isDay: cur.is_day === 1,
          sunrise: Array.isArray(daily.sunrise) ? daily.sunrise[0] : null,
          sunset: Array.isArray(daily.sunset) ? daily.sunset[0] : null,
          ts: Date.now()
        };
        writeJson(WEATHER_KEY, weatherState);
      } else if (res.status === 429) {
        // Rate-limited: back off for 15 minutes without retrying on reload
        weatherState = { ...(weatherState || {}), ts: Date.now() - WEATHER_TTL + 15 * 60 * 1000 };
        writeJson(WEATHER_KEY, weatherState);
      }
    } catch (_e) {
      // Offline / blocked fallback: keep clock-based lighting silently
    } finally {
      if (refreshBtn) refreshBtn.classList.remove("is-spinning");
      applyAtmosphere();
    }
  }

  function refreshLocationAndWeather(forceGeo) {
    const now = Date.now();
    if (!forceGeo && geoState && now - (geoState.ts || 0) < GEO_TTL) {
      fetchWeather(forceGeo);
      return;
    }
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          geoState = {
            lat: Number(pos.coords.latitude.toFixed(4)),
            lon: Number(pos.coords.longitude.toFixed(4)),
            label: inferCityFromTimezone(),
            ts: Date.now()
          };
          writeJson(GEO_KEY, geoState);
          fetchWeather(true);
        },
        () => {
          geoState = { ...DEFAULT_GEO, label: inferCityFromTimezone(), ts: Date.now() };
          writeJson(GEO_KEY, geoState);
          fetchWeather(forceGeo);
        },
        { timeout: 5000, maximumAge: GEO_TTL }
      );
    } else {
      fetchWeather(forceGeo);
    }
  }

  function setPopoverOpen(open) {
    if (!popover || !toggleBtn) return;
    popoverOpen = open;
    toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      popover.hidden = false;
      requestAnimationFrame(() => {
        popover.classList.add("is-open");
        if (M.LiquidTabGroup) M.LiquidTabGroup.syncAll(true);
      });
    } else {
      popover.classList.remove("is-open");
      setTimeout(() => {
        if (!popoverOpen) popover.hidden = true;
      }, 190);
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      setPopoverOpen(!popoverOpen);
    });
  }

  document.addEventListener("click", (e) => {
    if (!popoverOpen || !popover) return;
    if (e.target.closest("#atm-switcher-wrap")) return;
    setPopoverOpen(false);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && popoverOpen) {
      setPopoverOpen(false);
      if (toggleBtn) toggleBtn.focus();
    }
  });

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      prefs.mode = tab.dataset.atmMode === "manual" ? "manual" : "auto";
      writeJson(PREFS_KEY, prefs);
      applyAtmosphere();
    });
  });

  seasonChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      prefs.mode = "manual";
      prefs.season = chip.dataset.atmSeason;
      writeJson(PREFS_KEY, prefs);
      applyAtmosphere();
    });
  });

  weatherChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      prefs.mode = "manual";
      prefs.weather = chip.dataset.atmWeather;
      writeJson(PREFS_KEY, prefs);
      applyAtmosphere();
    });
  });

  if (particlesToggle) {
    particlesToggle.addEventListener("change", () => {
      prefs.particles = !!particlesToggle.checked;
      writeJson(PREFS_KEY, prefs);
      syncParticleLoop();
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener("click", () => {
      refreshLocationAndWeather(true);
    });
  }

  window.addEventListener("resize", handleWindowResize, { passive: true });
  document.addEventListener("visibilitychange", syncParticleLoop);
  setInterval(() => {
    if (!document.hidden) applyAtmosphere();
  }, 60 * 1000);

  resizeCanvas();
  applyAtmosphere();
  refreshLocationAndWeather(false);
}

  M.initDynamicAtmosphere = initDynamicAtmosphere;
})(window.MMJ = window.MMJ || {});
