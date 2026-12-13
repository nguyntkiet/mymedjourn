/* ==========================================================================
   MyMedJourn — Core Application Logic (Vanilla JS)
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEY = "mymedjourn_state_v2";
  const TARGET_GPA = 3.2;
  const TOTAL_PROGRAM_CREDITS = 203;

  const GRADE_POINTS = {
    "A+": 4.0,
    "A": 4.0,
    "B+": 3.5,
    "B": 3.0,
    "C+": 2.5,
    "C": 2.0,
    "D+": 1.5,
    "D": 1.0,
    "F": 0.0
  };

  const GRADE_ORDER = ["A+", "A", "B+", "B", "C+", "C", "D+", "D", "F"];

  const HK2_PRESET_FLOOR = {
    "11012019": "A",
    "11012032": "B+",
    "11012023": "B+",
    "11012021": "B+",
    "11012018": "B+",
    "11012020": "B+",
    "11012022": "B+",
    "11012024": "B",
    "11013003": "B",
    "11013004": "B+"
  };

  const HK2_PRESET_BOOST = {
    "11012019": "A",
    "11012032": "A",
    "11012023": "A",
    "11012021": "A",
    "11012018": "B+",
    "11012020": "B+",
    "11012022": "B+",
    "11012024": "B+",
    "11013003": "B+",
    "11013004": "B"
  };

  const WEEKDAYS_VI = [
    "Chủ nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy"
  ];

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function daysBetween(todayISO, targetISO) {
    const [y1, m1, d1] = todayISO.split("-").map(Number);
    const [y2, m2, d2] = targetISO.split("-").map(Number);
    const t1 = Date.UTC(y1, m1 - 1, d1);
    const t2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((t2 - t1) / 86400000);
  }

  function formatDateVN(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    const wd = WEEKDAYS_VI[dt.getDay()];
    return `${wd}, ${String(d).padStart(2, "0")}/${String(m).padStart(2, "0")}/${y}`;
  }

  function formatShortDateVN(iso) {
    if (!iso || !iso.includes("-")) return iso || "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Normalize courses from any MyMedJourn JSON backup format
  function normalizeCourses(rawCourses) {
    if (!Array.isArray(rawCourses) || rawCourses.length === 0) {
      return deepClone(window.INITIAL_COURSES);
    }
    const catMap = {
      general: "general",
      basic: "basic",
      foundation: "basic",
      major: "major",
      elective: "elective",
      graduation: "graduation"
    };
    return rawCourses.map((c, idx) => {
      const block = catMap[c.block || c.category] || "major";
      const status = ["completed", "hk2", "hk1", "remaining"].includes(c.status) ? c.status : "remaining";
      const grade = c.grade || "";
      const hk2Target = c.hk2Target || "";
      const simGrade = c.simGrade || (status === "hk2" ? hk2Target || "B+" : status === "hk1" ? "B+" : "");
      return {
        id: c.id || `c_${idx + 1}`,
        code: c.code && !String(c.code).startsWith("TC-") ? String(c.code) : "",
        slotLabel: c.slotLabel || (block === "elective" ? `Học phần tự chọn` : ""),
        name: c.name || "— Chưa chốt môn tự chọn —",
        credits: Number(c.credits) || 1,
        block,
        status,
        grade,
        simGrade,
        hk2Target
      };
    });
  }

  function normalizeEvents(rawEvents) {
    if (!Array.isArray(rawEvents)) {
      return deepClone(window.INITIAL_EVENTS);
    }
    return rawEvents.map((ev, idx) => ({
      id: ev.id || `ev_custom_${idx + 1}`,
      date: ev.date || getTodayISO(),
      start: ev.start || "07:00",
      end: ev.end || "08:30",
      title: ev.title || "Sự kiện học tập",
      location: ev.location || "",
      type: ["exam", "pretest", "class"].includes(ev.type) ? ev.type : "class"
    }));
  }

  const state = {
    activeTab: "overview",
    theme: "light",
    curriculumFilter: "all",
    curriculumSearch: "",
    scheduleUpcomingOnly: true,
    scheduleFilter: "all",
    scheduleMonth: "all",
    scheduleSearch: "",
    hideMorningClinical: false,
    courses: deepClone(window.INITIAL_COURSES),
    events: deepClone(window.INITIAL_EVENTS)
  };

  function loadState() {
    try {
      const savedTheme = localStorage.getItem("mymedjourn_theme");
      if (savedTheme === "dark" || savedTheme === "light") {
        state.theme = savedTheme;
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        state.theme = "dark";
      }

      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.courses)) {
          state.courses = normalizeCourses(parsed.courses);
        }
        if (Array.isArray(parsed.events)) {
          state.events = normalizeEvents(parsed.events);
        }
        if (typeof parsed.hideMorningClinical === "boolean") {
          state.hideMorningClinical = parsed.hideMorningClinical;
        }
      }
    } catch (err) {
      console.warn("Không thể đọc bộ nhớ cục bộ, dùng dữ liệu mặc định:", err);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          version: 2,
          updatedAt: new Date().toISOString(),
          hideMorningClinical: state.hideMorningClinical,
          courses: state.courses,
          events: state.events
        })
      );
    } catch (err) {
      console.warn("Không thể lưu dữ liệu:", err);
    }
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("mymedjourn_theme", state.theme);
    const iconEl = document.getElementById("theme-icon");
    if (iconEl) {
      iconEl.innerHTML =
        state.theme === "dark"
          ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>'
          : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById("app-toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 2600);
  }

  // Metrics Calculator
  function computeMetrics() {
    let completedCredits = 0;
    let completedPoints = 0;
    let hk2Credits = 0;
    let hk2SimPoints = 0;
    let hk2SimCountedCredits = 0;
    let hk1Credits = 0;
    let hk1SimPoints = 0;
    let hk1SimCountedCredits = 0;
    let totalCredits = 0;

    const gradeCounts = { "A+": 0, "A": 0, "B+": 0, "B": 0, "C+": 0, "C": 0 };
    const blockStats = {};
    Object.keys(window.BLOCK_META).forEach((k) => {
      blockStats[k] = {
        completed: 0,
        hk2: 0,
        hk1: 0,
        total: 0,
        target: window.BLOCK_META[k].targetCredits
      };
    });

    state.courses.forEach((c) => {
      const cr = Number(c.credits) || 0;
      totalCredits += cr;
      if (blockStats[c.block]) {
        blockStats[c.block].total += cr;
      }

      if (c.status === "completed" && c.grade && GRADE_POINTS[c.grade] !== undefined) {
        completedCredits += cr;
        completedPoints += cr * GRADE_POINTS[c.grade];
        if (blockStats[c.block]) {
          blockStats[c.block].completed += cr;
        }
        if (gradeCounts[c.grade] !== undefined) {
          gradeCounts[c.grade] += cr;
        }
      } else if (c.status === "hk2") {
        hk2Credits += cr;
        if (blockStats[c.block]) {
          blockStats[c.block].hk2 += cr;
        }
        const sg = c.simGrade || c.hk2Target || "B+";
        if (GRADE_POINTS[sg] !== undefined) {
          hk2SimCountedCredits += cr;
          hk2SimPoints += cr * GRADE_POINTS[sg];
        }
      } else if (c.status === "hk1") {
        hk1Credits += cr;
        if (blockStats[c.block]) {
          blockStats[c.block].hk1 += cr;
        }
        const sg = c.simGrade || "B+";
        if (GRADE_POINTS[sg] !== undefined) {
          hk1SimCountedCredits += cr;
          hk1SimPoints += cr * GRADE_POINTS[sg];
        }
      }
    });

    const baseTotal = totalCredits || TOTAL_PROGRAM_CREDITS;
    const currentGpa = completedCredits > 0 ? completedPoints / completedCredits : 0;
    const remainingCredits = Math.max(0, baseTotal - completedCredits);
    const targetTotalPoints = baseTotal * TARGET_GPA;
    const neededPoints = Math.max(0, targetTotalPoints - completedPoints);
    const requiredRemainingGpa = remainingCredits > 0 ? neededPoints / remainingCredits : 0;

    const hk2SimGpa = hk2SimCountedCredits > 0 ? hk2SimPoints / hk2SimCountedCredits : 0;
    const postHk2Credits = completedCredits + hk2SimCountedCredits;
    const postHk2Points = completedPoints + hk2SimPoints;
    const postHk2Gpa = postHk2Credits > 0 ? postHk2Points / postHk2Credits : 0;
    const afterHk2Remaining = Math.max(0, baseTotal - postHk2Credits);
    const afterHk2NeededPts = Math.max(0, targetTotalPoints - postHk2Points);
    const afterHk2ReqGpa = afterHk2Remaining > 0 ? afterHk2NeededPts / afterHk2Remaining : 0;

    const hk1SimGpa = hk1SimCountedCredits > 0 ? hk1SimPoints / hk1SimCountedCredits : 0;
    const postHk1Credits = completedCredits + hk2SimCountedCredits + hk1SimCountedCredits;
    const postHk1Points = completedPoints + hk2SimPoints + hk1SimPoints;
    const postHk1Gpa = postHk1Credits > 0 ? postHk1Points / postHk1Credits : 0;
    const afterHk1Remaining = Math.max(0, baseTotal - postHk1Credits);
    const afterHk1NeededPts = Math.max(0, targetTotalPoints - postHk1Points);
    const afterHk1ReqGpa = afterHk1Remaining > 0 ? afterHk1NeededPts / afterHk1Remaining : 0;

    return {
      totalCredits: baseTotal,
      completedCredits,
      completedPoints,
      currentGpa,
      remainingCredits,
      hk2Credits,
      hk1Credits,
      neededPoints,
      requiredRemainingGpa,
      hk2SimPoints,
      hk2SimGpa,
      postHk2Credits,
      postHk2Gpa,
      afterHk2Remaining,
      afterHk2ReqGpa,
      hk1SimPoints,
      hk1SimGpa,
      postHk1Credits,
      postHk1Gpa,
      afterHk1Remaining,
      afterHk1ReqGpa,
      gradeCounts,
      blockStats
    };
  }

  // Render Tab 1: Overview
  function renderOverview(m) {
    document.getElementById("kpi-current-gpa").textContent = m.currentGpa.toFixed(2);
    document.getElementById("kpi-current-pts").textContent = `${m.completedPoints.toFixed(1)} điểm hệ số / ${m.completedCredits} TC`;

    const pct = ((m.completedCredits / m.totalCredits) * 100).toFixed(1);
    document.getElementById("kpi-progress-tc").textContent = `${m.completedCredits} / ${m.totalCredits}`;
    const hk1SubNote = m.hk1Credits > 0 ? ` · ${m.hk1Credits} TC HK1` : "";
    document.getElementById("kpi-progress-sub").textContent = `Hoàn thành ${pct}% · Đang học ${m.hk2Credits} TC HK2${hk1SubNote}`;

    const pureRemaining = Math.max(0, m.remainingCredits - m.hk2Credits - m.hk1Credits);
    document.getElementById("kpi-remaining-tc").textContent = `${m.remainingCredits} TC`;
    document.getElementById("kpi-remaining-sub").textContent =
      m.hk1Credits > 0
        ? `${m.hk2Credits} TC HK2 + ${m.hk1Credits} TC HK1 + ${pureRemaining} TC chưa học`
        : `${m.hk2Credits} TC đang học HK2 + ${pureRemaining} TC chưa học`;

    const reqEl = document.getElementById("kpi-required-gpa");
    const reqSubEl = document.getElementById("kpi-required-sub");
    if (m.remainingCredits === 0) {
      reqEl.textContent = m.currentGpa >= TARGET_GPA ? "Đạt Giỏi" : m.currentGpa.toFixed(2);
      reqSubEl.textContent = "Đã hoàn tất toàn bộ chương trình 203 TC";
    } else if (m.requiredRemainingGpa <= 0) {
      reqEl.textContent = "Đã đạt";
      reqSubEl.textContent = "Điểm tích lũy đã vượt ngưỡng 3.20 (Giỏi)";
    } else {
      reqEl.textContent = m.requiredRemainingGpa.toFixed(2);
      reqSubEl.textContent = `Cần thêm ${m.neededPoints.toFixed(1)} điểm trên ${m.remainingCredits} TC còn lại`;
    }

    // Update HK2 & HK1 tab badges
    const hk2Badge = document.getElementById("nav-hk2-badge");
    if (hk2Badge) {
      hk2Badge.textContent = `${m.hk2Credits} TC`;
    }
    const hk1Badge = document.getElementById("nav-hk1-badge");
    if (hk1Badge) {
      hk1Badge.textContent = `${m.hk1Credits} TC`;
    }

    // Render 5-block progress bars
    const blockContainer = document.getElementById("overview-blocks");
    blockContainer.innerHTML = Object.keys(window.BLOCK_META)
      .map((key) => {
        const meta = window.BLOCK_META[key];
        const st = m.blockStats[key];
        const donePct = Math.min(100, (st.completed / meta.targetCredits) * 100);
        const hk2Pct = Math.min(100 - donePct, (st.hk2 / meta.targetCredits) * 100);
        const hk1Pct = Math.min(100 - donePct - hk2Pct, (st.hk1 / meta.targetCredits) * 100);
        const notes = [];
        if (st.hk2 > 0) notes.push(`+${st.hk2} TC HK2`);
        if (st.hk1 > 0) notes.push(`+${st.hk1} TC HK1`);
        const noteStr = notes.length > 0 ? ` (${notes.join(", ")})` : "";
        return `
          <div class="block-progress-item">
            <div class="block-progress-meta">
              <span class="block-progress-name">${escapeHtml(meta.title)}</span>
              <span class="block-progress-nums mono">${st.completed} / ${meta.targetCredits} TC${escapeHtml(noteStr)}</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill-done" style="width: ${donePct.toFixed(1)}%" title="Đã học: ${st.completed} TC"></div>
              <div class="progress-fill-hk2" style="width: ${hk2Pct.toFixed(1)}%" title="Đang học HK2: ${st.hk2} TC"></div>
              <div class="progress-fill-hk1" style="width: ${hk1Pct.toFixed(1)}%" title="Đang học HK1: ${st.hk1} TC"></div>
            </div>
          </div>
        `;
      })
      .join("");

    // Render Letter Grade Distribution Chart
    const gradeChartEl = document.getElementById("overview-grade-chart");
    const gradeColors = {
      "A+": "hsl(162, 78%, 34%)",
      "A": "hsl(162, 68%, 42%)",
      "B+": "hsl(188, 72%, 38%)",
      "B": "hsl(208, 74%, 48%)",
      "C+": "hsl(36, 86%, 48%)",
      "C": "hsl(24, 82%, 52%)"
    };
    const maxTc = Math.max(10, ...Object.values(m.gradeCounts));
    gradeChartEl.innerHTML = Object.keys(m.gradeCounts)
      .map((g) => {
        const tc = m.gradeCounts[g];
        const hPct = tc === 0 ? 4 : Math.max(10, Math.round((tc / maxTc) * 100));
        return `
          <div class="grade-bar-col">
            <span class="grade-bar-tc mono">${tc} TC</span>
            <div class="grade-bar-track">
              <div class="grade-bar-fill" style="height: ${hPct}%; background: ${gradeColors[g]}; opacity: ${tc === 0 ? 0.25 : 1}"></div>
            </div>
            <span class="grade-bar-label mono">${g}</span>
          </div>
        `;
      })
      .join("");

    // Render Top 3 Upcoming Exams / Pretests
    const today = getTodayISO();
    const upcomingExams = state.events
      .filter((e) => (e.type === "exam" || e.type === "pretest") && e.date >= today)
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
      .slice(0, 3);

    const upcomingEl = document.getElementById("overview-upcoming-exams");
    if (upcomingExams.length === 0) {
      upcomingEl.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1; padding: 1.2rem;">Không còn lịch thi hoặc Pretest nào sắp tới từ hôm nay (${formatShortDateVN(today)}).</div>`;
    } else {
      upcomingEl.innerHTML = upcomingExams
        .map((ev) => {
          const diff = daysBetween(today, ev.date);
          const diffLabel = diff === 0 ? "Hôm nay" : diff === 1 ? "Ngày mai" : `Còn ${diff} ngày`;
          const badgeClass = ev.type === "exam" ? "pill-rose" : "pill-amber";
          const typeLabel = ev.type === "exam" ? "Thi chính thức" : "Pretest";
          return `
            <div class="upcoming-item">
              <div class="upcoming-top">
                <span class="pill ${badgeClass}">${typeLabel}</span>
                <span class="pill pill-neutral mono">${diffLabel}</span>
              </div>
              <div class="upcoming-title">${escapeHtml(ev.title)}</div>
              <div class="upcoming-meta mono">
                <span>📅 ${formatShortDateVN(ev.date)}</span>
                <span>⏰ ${escapeHtml(ev.start)}–${escapeHtml(ev.end)}</span>
                ${ev.location ? `<span>📍 ${escapeHtml(ev.location)}</span>` : ""}
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  // Render Tab 2: HK2 Plan
  function renderHk2(m) {
    const hk2Courses = state.courses.filter((c) => c.status === "hk2");
    document.getElementById("hk2-sim-gpa").textContent = m.hk2SimGpa.toFixed(2);
    document.getElementById("hk2-sim-pts").textContent = `${m.hk2SimPoints.toFixed(1)} điểm hệ số / ${m.hk2Credits} TC`;
    document.getElementById("hk2-post-gpa").textContent = m.postHk2Gpa.toFixed(2);
    document.getElementById("hk2-post-sub").textContent = `Tích lũy dự kiến trên ${m.postHk2Credits} TC`;
    document.getElementById("hk2-next-req").textContent =
      m.afterHk2Remaining > 0 ? Math.max(0, m.afterHk2ReqGpa).toFixed(2) : "Hoàn tất";
    document.getElementById("hk2-next-sub").textContent = `Cần đạt trên ${m.afterHk2Remaining} TC còn lại sau HK2`;

    const tbody = document.getElementById("hk2-table-body");
    if (hk2Courses.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Hiện không có môn nào ở trạng thái "Đang học HK2". Bạn có thể chuyển trạng thái môn ở tab Chương trình 203 TC.</td></tr>`;
      return;
    }

    tbody.innerHTML = hk2Courses
      .map((c, idx) => {
        const sg = c.simGrade || c.hk2Target || "B+";
        const pt = GRADE_POINTS[sg] !== undefined ? (GRADE_POINTS[sg] * c.credits).toFixed(1) : "—";
        const isHeavy = c.credits >= 3;
        const optionsHtml = GRADE_ORDER.map(
          (g) => `<option value="${g}" ${sg === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
        ).join("");
        return `
          <tr>
            <td class="mono" style="color: var(--text-muted)">${idx + 1}</td>
            <td class="mono" style="font-size: 0.82rem; color: var(--text-secondary)">${escapeHtml(c.code || "—")}</td>
            <td class="course-name-cell">
              ${escapeHtml(c.name)}
              ${isHeavy ? `<span class="weight-tag">Trọng số ${c.credits} TC</span>` : ""}
            </td>
            <td class="mono"><strong>${c.credits}</strong> TC</td>
            <td>
              <select class="select-control grade-select mono" data-action="hk2-sim-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm dự kiến ${escapeHtml(c.name)}">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.5rem;">
                <span class="mono" style="font-weight: 700; color: var(--brand-primary)">${pt} đ</span>
                <button type="button" class="btn btn-sm" data-action="hk2-commit" data-id="${escapeHtml(c.id)}" title="Chốt điểm này thành môn Đã học">Chốt điểm</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Render Tab 3: HK1 Plan (Next Year)
  function renderHk1(m) {
    const hk1Courses = state.courses.filter((c) => c.status === "hk1");
    document.getElementById("hk1-sim-gpa").textContent = m.hk1Credits > 0 ? m.hk1SimGpa.toFixed(2) : "—";
    document.getElementById("hk1-sim-pts").textContent = `${m.hk1SimPoints.toFixed(1)} điểm hệ số / ${m.hk1Credits} TC`;
    document.getElementById("hk1-post-gpa").textContent = m.postHk1Gpa.toFixed(2);
    document.getElementById("hk1-post-sub").textContent =
      m.hk1Credits > 0
        ? `Tích lũy dự kiến trên ${m.postHk1Credits} TC (sau HK2 & HK1)`
        : `Chưa gán học phần nào cho HK1 · Dự phóng hiện tại trên ${m.postHk1Credits} TC`;
    document.getElementById("hk1-next-req").textContent =
      m.afterHk1Remaining > 0 ? Math.max(0, m.afterHk1ReqGpa).toFixed(2) : "Hoàn tất";
    document.getElementById("hk1-next-sub").textContent = `Cần đạt trên ${m.afterHk1Remaining} TC còn lại sau HK1`;

    const tbody = document.getElementById("hk1-table-body");
    if (hk1Courses.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="empty-state">Chưa có môn học nào trong <strong>Học kỳ 1 (Năm sau)</strong>. Khi nào có danh sách môn, bạn có thể gửi để nạp sẵn hoặc tự chuyển trạng thái môn sang <strong>Đang học HK1</strong> tại tab <strong>4. Chương trình 203 TC</strong>.</td></tr>`;
      return;
    }

    tbody.innerHTML = hk1Courses
      .map((c, idx) => {
        const sg = c.simGrade || "B+";
        const pt = GRADE_POINTS[sg] !== undefined ? (GRADE_POINTS[sg] * c.credits).toFixed(1) : "—";
        const isHeavy = c.credits >= 3;
        const optionsHtml = GRADE_ORDER.map(
          (g) => `<option value="${g}" ${sg === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
        ).join("");
        return `
          <tr>
            <td class="mono" style="color: var(--text-muted)">${idx + 1}</td>
            <td class="mono" style="font-size: 0.82rem; color: var(--text-secondary)">${escapeHtml(c.code || "—")}</td>
            <td class="course-name-cell">
              ${escapeHtml(c.name)}
              ${isHeavy ? `<span class="weight-tag">Trọng số ${c.credits} TC</span>` : ""}
            </td>
            <td class="mono"><strong>${c.credits}</strong> TC</td>
            <td>
              <select class="select-control grade-select mono" data-action="hk1-sim-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm dự kiến ${escapeHtml(c.name)}">
                ${optionsHtml}
              </select>
            </td>
            <td>
              <div style="display: flex; align-items: center; justify-content: space-between; gap: 0.45rem; flex-wrap: wrap;">
                <span class="mono" style="font-weight: 700; color: var(--brand-primary)">${pt} đ</span>
                <div style="display: flex; gap: 0.35rem;">
                  <button type="button" class="btn btn-sm" data-action="hk1-commit" data-id="${escapeHtml(c.id)}" title="Chốt điểm này thành môn Đã học">Chốt điểm</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="hk1-remove" data-id="${escapeHtml(c.id)}" title="Chuyển lại về Chưa học" aria-label="Bỏ ${escapeHtml(c.name)} khỏi HK1">✕</button>
                </div>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  // Render Tab 4: 203-Credit Curriculum
  function renderCurriculum() {
    // Update filter buttons active state
    document.querySelectorAll("[data-curr-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-curr-filter") === state.curriculumFilter);
    });

    const q = state.curriculumSearch.trim().toLowerCase();
    const container = document.getElementById("curriculum-blocks-container");

    const blocksHtml = Object.keys(window.BLOCK_META)
      .map((blockKey) => {
        const meta = window.BLOCK_META[blockKey];
        const allBlockCourses = state.courses.filter((c) => c.block === blockKey);
        const doneTc = allBlockCourses
          .filter((c) => c.status === "completed")
          .reduce((s, c) => s + Number(c.credits), 0);

        const filtered = allBlockCourses.filter((c) => {
          if (state.curriculumFilter === "completed" && c.status !== "completed") return false;
          if (state.curriculumFilter === "hk2" && c.status !== "hk2") return false;
          if (state.curriculumFilter === "hk1" && c.status !== "hk1") return false;
          if (state.curriculumFilter === "remaining" && c.status !== "remaining") return false;
          if (state.curriculumFilter === "heavy" && Number(c.credits) < 3) return false;
          if (q) {
            const hay = `${c.code} ${c.name} ${c.slotLabel || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (filtered.length === 0) return "";

        const rowsHtml = filtered
          .map((c) => {
            const isHeavy = Number(c.credits) >= 3;
            let nameCellHtml = "";
            if (c.block === "elective") {
              const opts = window.ELECTIVE_OPTIONS.map((opt) => {
                const selected = (c.code && c.code === opt.code) || (!c.code && !opt.code);
                const label = opt.code ? `${opt.name} (${opt.code})` : opt.name;
                return `<option value="${escapeHtml(opt.code)}" ${selected ? "selected" : ""}>${escapeHtml(label)}</option>`;
              }).join("");
              nameCellHtml = `
                <div style="display: flex; flex-direction: column; gap: 0.25rem;">
                  <span style="font-size: 0.75rem; color: var(--text-muted);">${escapeHtml(c.slotLabel || "Tín chỉ tự chọn")}</span>
                  <select class="select-control elective-select" data-action="change-elective" data-id="${escapeHtml(c.id)}" aria-label="Chọn môn tự chọn">
                    ${opts}
                  </select>
                </div>
              `;
            } else {
              nameCellHtml = `
                ${escapeHtml(c.name)}
                ${isHeavy ? `<span class="weight-tag">${c.credits} TC</span>` : ""}
              `;
            }

            const statusOptions = [
              { val: "completed", label: "Đã học" },
              { val: "hk2", label: "Đang học HK2" },
              { val: "hk1", label: "Đang học HK1" },
              { val: "remaining", label: "Chưa học" }
            ]
              .map((s) => `<option value="${s.val}" ${c.status === s.val ? "selected" : ""}>${s.label}</option>`)
              .join("");

            const activeGrade =
              c.status === "completed"
                ? c.grade
                : c.status === "hk2" || c.status === "hk1"
                ? c.simGrade || ""
                : c.grade || "";
            const gradeOptions =
              `<option value="" ${!activeGrade ? "selected" : ""}>—</option>` +
              GRADE_ORDER.map(
                (g) => `<option value="${g}" ${activeGrade === g ? "selected" : ""}>${g} (${GRADE_POINTS[g].toFixed(1)})</option>`
              ).join("");

            return `
              <tr>
                <td class="mono" style="font-size: 0.82rem; color: var(--text-secondary); width: 105px;">${escapeHtml(c.code || "Tự chọn")}</td>
                <td class="course-name-cell">${nameCellHtml}</td>
                <td class="mono" style="width: 78px;"><strong>${c.credits}</strong> TC</td>
                <td style="width: 156px;">
                  <select class="select-control status-select" data-action="change-status" data-id="${escapeHtml(c.id)}" aria-label="Trạng thái ${escapeHtml(c.name)}">
                    ${statusOptions}
                  </select>
                </td>
                <td style="width: 120px;">
                  <select class="select-control grade-select mono" data-action="change-grade" data-id="${escapeHtml(c.id)}" aria-label="Điểm ${escapeHtml(c.name)}">
                    ${gradeOptions}
                  </select>
                </td>
              </tr>
            `;
          })
          .join("");

        return `
          <section class="surface-card block-section">
            <div class="section-header" style="margin-bottom: 0.6rem;">
              <h3 class="section-title">${escapeHtml(meta.title)}</h3>
              <span class="pill pill-brand mono">Đã tích lũy: ${doneTc} / ${meta.targetCredits} TC</span>
            </div>
            <div class="table-wrap">
              <table class="course-table">
                <thead>
                  <tr>
                    <th>Mã HP</th>
                    <th>Tên học phần</th>
                    <th>Tín chỉ</th>
                    <th>Trạng thái</th>
                    <th>Điểm hệ 4</th>
                  </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
              </table>
            </div>
          </section>
        `;
      })
      .join("");

    container.innerHTML =
      blocksHtml || `<div class="surface-card empty-state">Không tìm thấy học phần nào khớp với bộ lọc hiện tại.</div>`;
  }

  // Render Tab 5: Schedule & Exams
  function renderSchedule() {
    const upcomingBtn = document.getElementById("sched-toggle-upcoming-btn");
    if (upcomingBtn) {
      upcomingBtn.classList.toggle("active", state.scheduleUpcomingOnly);
      upcomingBtn.setAttribute("aria-pressed", state.scheduleUpcomingOnly ? "true" : "false");
      upcomingBtn.innerHTML = state.scheduleUpcomingOnly
        ? '<span aria-hidden="true">✓</span> Sắp tới (Từ hôm nay)'
        : "Sắp tới (Từ hôm nay)";
    }

    document.querySelectorAll("[data-sched-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-sched-filter") === state.scheduleFilter);
    });

    const hideToggle = document.getElementById("toggle-hide-thls");
    if (hideToggle) {
      hideToggle.checked = state.hideMorningClinical;
    }

    const today = getTodayISO();

    const totalBtn = document.getElementById("sched-filter-all-btn");
    if (totalBtn) {
      const baseCount = state.scheduleUpcomingOnly
        ? state.events.filter((e) => e.date >= today).length
        : state.events.length;
      totalBtn.textContent = `Tất cả (${baseCount})`;
    }

    const q = state.scheduleSearch.trim().toLowerCase();

    const filtered = state.events
      .filter((ev) => {
        if (state.hideMorningClinical && /^THLS Nội\s*[12]$/i.test(ev.title.trim())) {
          return false;
        }
        if (state.scheduleUpcomingOnly && ev.date < today) return false;
        if (state.scheduleFilter === "exam_pretest" && ev.type === "class") return false;
        if (state.scheduleFilter === "exam_only" && ev.type !== "exam") return false;
        if (state.scheduleFilter === "class_only" && ev.type !== "class") return false;

        if (state.scheduleMonth !== "all" && !ev.date.startsWith(state.scheduleMonth)) {
          return false;
        }
        if (q) {
          const hay = `${ev.title} ${ev.location || ""} ${ev.date}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

    const countEl = document.getElementById("schedule-result-count");
    if (countEl) {
      countEl.textContent = `Hiển thị ${filtered.length} sự kiện`;
    }

    const listEl = document.getElementById("schedule-days-container");
    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="surface-card empty-state">Không có lịch học hoặc lịch thi nào khớp với bộ lọc đang chọn.</div>`;
      return;
    }

    // Group by date
    const byDate = new Map();
    filtered.forEach((ev) => {
      if (!byDate.has(ev.date)) byDate.set(ev.date, []);
      byDate.get(ev.date).push(ev);
    });

    let html = "";
    byDate.forEach((dayEvents, dateISO) => {
      const diff = daysBetween(today, dateISO);
      let countdownHtml = "";
      if (diff === 0) {
        countdownHtml = `<span class="pill pill-brand mono">Hôm nay</span>`;
      } else if (diff === 1) {
        countdownHtml = `<span class="pill pill-amber mono">Ngày mai</span>`;
      } else if (diff > 1) {
        countdownHtml = `<span class="pill pill-neutral mono">Còn ${diff} ngày</span>`;
      } else {
        countdownHtml = `<span class="pill pill-neutral mono" style="opacity: 0.7">Đã qua (${Math.abs(diff)} ngày)</span>`;
      }

      const itemsHtml = dayEvents
        .map((ev) => {
          const typeBadge =
            ev.type === "exam"
              ? `<span class="pill pill-rose">Thi chính thức</span>`
              : ev.type === "pretest"
              ? `<span class="pill pill-amber">Pretest</span>`
              : `<span class="pill pill-blue">Lịch học</span>`;

          return `
            <div class="event-row type-${escapeHtml(ev.type)}">
              <div class="event-time mono">${escapeHtml(ev.start)} – ${escapeHtml(ev.end)}</div>
              <div class="event-main">
                <div class="event-title">${escapeHtml(ev.title)}</div>
                ${ev.location ? `<div class="event-loc">📍 Phòng / Địa điểm: <strong>${escapeHtml(ev.location)}</strong></div>` : ""}
              </div>
              <div class="event-badges">
                ${typeBadge}
                <button type="button" class="btn btn-ghost btn-sm" data-action="delete-event" data-id="${escapeHtml(ev.id)}" title="Xóa sự kiện này" aria-label="Xóa ${escapeHtml(ev.title)}">✕</button>
              </div>
            </div>
          `;
        })
        .join("");

      html += `
        <div class="day-group">
          <div class="day-header">
            <span class="day-title">${formatDateVN(dateISO)}</span>
            ${countdownHtml}
          </div>
          <div class="event-list">${itemsHtml}</div>
        </div>
      `;
    });

    listEl.innerHTML = html;
  }

  function renderAll() {
    const metrics = computeMetrics();
    renderOverview(metrics);
    renderHk2(metrics);
    renderHk1(metrics);
    renderCurriculum();
    renderSchedule();
  }

  function switchTab(tabId) {
    state.activeTab = tabId;
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      const isMatch = btn.getAttribute("data-tab") === tabId;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", isMatch ? "true" : "false");
    });
    document.querySelectorAll(".tab-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `panel-${tabId}`);
    });
  }

  // Export & Import JSON
  function exportJson() {
    const payload = {
      app: "MyMedJourn",
      version: 2,
      exportedAt: new Date().toISOString(),
      hideMorningClinical: state.hideMorningClinical,
      courses: state.courses,
      events: state.events
    };
    const jsonStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const filename = `MyMedJourn_${getTodayISO()}.json`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Đã xuất file sao lưu ${filename}`);
  }

  function importJsonFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parsed = JSON.parse(e.target.result);
        const rawCourses = Array.isArray(parsed) ? parsed : parsed.courses;
        if (!Array.isArray(rawCourses)) {
          showToast("File JSON không đúng định dạng MyMedJourn.");
          return;
        }
        state.courses = normalizeCourses(rawCourses);
        if (Array.isArray(parsed.events)) {
          state.events = normalizeEvents(parsed.events);
        }
        if (typeof parsed.hideMorningClinical === "boolean") {
          state.hideMorningClinical = parsed.hideMorningClinical;
        }
        saveState();
        renderAll();
        showToast("Đã đồng bộ dữ liệu JSON thành công!");
      } catch (err) {
        showToast("Không thể đọc file JSON. Vui lòng kiểm tra lại.");
      }
    };
    reader.readAsText(file);
  }

  // Wire up DOM events
  function bindEvents() {
    // Tab navigation
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.getAttribute("data-tab"));
      });
    });

    const jumpSchedBtn = document.getElementById("btn-jump-schedule");
    if (jumpSchedBtn) {
      jumpSchedBtn.addEventListener("click", () => switchTab("schedule"));
    }

    const hk1PickBtn = document.getElementById("btn-hk1-pick-courses");
    if (hk1PickBtn) {
      hk1PickBtn.addEventListener("click", () => {
        state.curriculumFilter = "remaining";
        renderCurriculum();
        switchTab("curriculum");
        showToast('Đổi cột Trạng thái sang "Đang học HK1" để thêm môn vào HK1');
      });
    }

    // Theme toggle
    document.getElementById("btn-theme-toggle").addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme();
    });

    // Export / Import / Reset
    document.getElementById("btn-export-json").addEventListener("click", exportJson);

    const fileInput = document.getElementById("input-import-json");
    document.getElementById("btn-import-json").addEventListener("click", () => {
      fileInput.value = "";
      fileInput.click();
    });
    fileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        importJsonFile(e.target.files[0]);
      }
    });

    document.getElementById("btn-reset-data").addEventListener("click", () => {
      if (window.confirm("Khôi phục toàn bộ bảng điểm 203 tín chỉ và 191 lịch học/thi về dữ liệu gốc ban đầu?")) {
        state.courses = deepClone(window.INITIAL_COURSES);
        state.events = deepClone(window.INITIAL_EVENTS);
        state.hideMorningClinical = false;
        saveState();
        renderAll();
        showToast("Đã khôi phục dữ liệu gốc.");
      }
    });

    // HK2 Preset buttons
    document.getElementById("btn-hk2-preset-floor").addEventListener("click", () => {
      state.courses.forEach((c) => {
        if (c.status === "hk2" && HK2_PRESET_FLOOR[c.code]) {
          c.simGrade = HK2_PRESET_FLOOR[c.code];
        }
      });
      saveState();
      renderAll();
      showToast("Đã áp dụng kịch bản Mức sàn tiến độ (GPA HK2 3.36)");
    });

    document.getElementById("btn-hk2-preset-boost").addEventListener("click", () => {
      state.courses.forEach((c) => {
        if (c.status === "hk2" && HK2_PRESET_BOOST[c.code]) {
          c.simGrade = HK2_PRESET_BOOST[c.code];
        }
      });
      saveState();
      renderAll();
      showToast("Đã áp dụng kịch bản Bứt phá an toàn (GPA HK2 3.50)");
    });

    // Delegated changes & clicks in main area
    const mainEl = document.querySelector(".app-main");

    mainEl.addEventListener("change", (e) => {
      const target = e.target;
      const action = target.getAttribute("data-action");
      const id = target.getAttribute("data-id");
      if (!action || !id) return;

      const course = state.courses.find((c) => c.id === id);
      if (!course) return;

      if (action === "hk2-sim-grade" || action === "hk1-sim-grade") {
        course.simGrade = target.value;
        saveState();
        renderAll();
      } else if (action === "change-status") {
        course.status = target.value;
        if (course.status === "completed" && !course.grade) {
          course.grade = course.simGrade || course.hk2Target || "B";
        } else if ((course.status === "hk2" || course.status === "hk1") && !course.simGrade) {
          course.simGrade = course.grade || course.hk2Target || "B+";
        }
        saveState();
        renderAll();
        showToast(`Đã cập nhật trạng thái: ${course.name}`);
      } else if (action === "change-grade") {
        const val = target.value;
        if (course.status === "hk2" || course.status === "hk1") {
          course.simGrade = val;
        } else {
          course.grade = val;
          if (val && course.status === "remaining") {
            course.status = "completed";
          } else if (!val && course.status === "completed") {
            course.status = "remaining";
          }
        }
        saveState();
        renderAll();
        showToast(`Đã cập nhật điểm môn: ${course.name}`);
      } else if (action === "change-elective") {
        const chosenCode = target.value;
        const opt = window.ELECTIVE_OPTIONS.find((o) => o.code === chosenCode);
        if (opt) {
          course.code = opt.code;
          course.name = opt.name;
          saveState();
          renderAll();
          showToast(opt.code ? `Đã chọn môn tự chọn: ${opt.name}` : "Đã để mở slot tự chọn");
        }
      }
    });

    mainEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      const id = btn.getAttribute("data-id");

      if (action === "hk2-commit" || action === "hk1-commit") {
        const course = state.courses.find((c) => c.id === id);
        if (course) {
          course.grade = course.simGrade || course.hk2Target || "B+";
          course.status = "completed";
          saveState();
          renderAll();
          showToast(`Đã chốt điểm ${course.grade} cho môn ${course.name}`);
        }
      } else if (action === "hk1-remove") {
        const course = state.courses.find((c) => c.id === id);
        if (course) {
          course.status = "remaining";
          saveState();
          renderAll();
          showToast(`Đã chuyển ${course.name} về Chưa học`);
        }
      } else if (action === "delete-event") {
        const idx = state.events.findIndex((ev) => ev.id === id);
        if (idx !== -1) {
          const title = state.events[idx].title;
          state.events.splice(idx, 1);
          saveState();
          renderAll();
          showToast(`Đã xóa sự kiện: ${title}`);
        }
      }
    });

    // Curriculum filters & search
    document.querySelectorAll("[data-curr-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.curriculumFilter = btn.getAttribute("data-curr-filter");
        renderCurriculum();
      });
    });

    document.getElementById("input-curr-search").addEventListener("input", (e) => {
      state.curriculumSearch = e.target.value;
      renderCurriculum();
    });

    // Schedule filters & search
    const upcomingToggleBtn = document.getElementById("sched-toggle-upcoming-btn");
    if (upcomingToggleBtn) {
      upcomingToggleBtn.addEventListener("click", () => {
        state.scheduleUpcomingOnly = !state.scheduleUpcomingOnly;
        renderSchedule();
      });
    }

    document.querySelectorAll("[data-sched-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.scheduleFilter = btn.getAttribute("data-sched-filter");
        renderSchedule();
      });
    });

    document.getElementById("select-sched-month").addEventListener("change", (e) => {
      state.scheduleMonth = e.target.value;
      renderSchedule();
    });

    document.getElementById("input-sched-search").addEventListener("input", (e) => {
      state.scheduleSearch = e.target.value;
      renderSchedule();
    });

    document.getElementById("toggle-hide-thls").addEventListener("change", (e) => {
      state.hideMorningClinical = e.target.checked;
      saveState();
      renderSchedule();
    });

    // Modals: Add Event & iPad Guide
    const eventModal = document.getElementById("modal-add-event");
    document.getElementById("btn-open-add-event").addEventListener("click", () => {
      document.getElementById("ev-date").value = getTodayISO();
      eventModal.classList.add("open");
    });
    document.getElementById("btn-close-add-event").addEventListener("click", () => {
      eventModal.classList.remove("open");
    });

    document.getElementById("form-add-event").addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("ev-title").value.trim();
      const date = document.getElementById("ev-date").value;
      const start = document.getElementById("ev-start").value || "07:00";
      const end = document.getElementById("ev-end").value || "08:40";
      const location = document.getElementById("ev-location").value.trim();
      const type = document.getElementById("ev-type").value;

      if (!title || !date) return;

      state.events.push({
        id: `ev_user_${Date.now()}`,
        date,
        start,
        end,
        title,
        location,
        type
      });
      saveState();
      eventModal.classList.remove("open");
      e.target.reset();
      renderAll();
      showToast(`Đã thêm lịch: ${title}`);
    });

    const ipadModal = document.getElementById("modal-ipad-guide");
    document.getElementById("btn-ipad-guide").addEventListener("click", () => {
      ipadModal.classList.add("open");
    });
    document.getElementById("btn-close-ipad-guide").addEventListener("click", () => {
      ipadModal.classList.remove("open");
    });

    [eventModal, ipadModal].forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("open");
      });
    });
  }

  // Register Service Worker for offline iPad & Laptop PWA support
  function registerPWA() {
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    loadState();
    applyTheme();
    bindEvents();
    renderAll();
    registerPWA();
  });
})();
