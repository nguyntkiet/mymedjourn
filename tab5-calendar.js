/* ==========================================================================
   MyMedJourn — Tab 5 Calendar & Exam Countdown Engine
   ========================================================================== */

(function (M) {
  "use strict";

/* ==========================================================================
   Tab 6: Schedule & Exams (List + Week Grid + Month Grid)
   ========================================================================== */

function getFilteredScheduleEvents(ignoreUpcomingAndMonth) {
  const today = M.getTodayISO();
  const q = M.state.scheduleSearch.trim().toLowerCase();

  return M.state.events
    .filter((ev) => {
      if (!ignoreUpcomingAndMonth && M.state.scheduleUpcomingOnly && ev.date < today) return false;
      if (M.state.scheduleFilter === "exam_pretest" && ev.type !== "exam" && ev.type !== "pretest") return false;
      if (M.state.scheduleFilter === "exam_only" && ev.type !== "exam") return false;
      if (M.state.scheduleFilter === "class_only" && ev.type !== "class") return false;
      if (M.state.scheduleFilter === "event_only" && ev.type !== "event") return false;

      if (!ignoreUpcomingAndMonth && M.state.scheduleMonth !== "all" && !ev.date.startsWith(M.state.scheduleMonth)) {
        return false;
      }
      if (q) {
        const hay = `${ev.title} ${ev.location || ""} ${ev.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}

function renderEventRowHtml(ev) {
  const typeBadge =
    ev.type === "exam"
      ? `<span class="pill pill-rose">Thi chính thức</span>`
      : ev.type === "pretest"
      ? `<span class="pill pill-amber">Pretest</span>`
      : ev.type === "event"
      ? `<span class="pill pill-purple">Event</span>`
      : `<span class="pill pill-blue">Lịch học</span>`;

  return `
    <div class="event-row type-${M.escapeHtml(ev.type)}">
      <div class="event-time mono">${M.escapeHtml(ev.start)} – ${M.escapeHtml(ev.end)}</div>
      <div class="event-main">
        <div class="event-title">${M.escapeHtml(ev.title)}</div>
        ${ev.location ? `<div class="event-loc">📍 ${M.escapeHtml(ev.location)}</div>` : ""}
      </div>
      <div class="event-badges">
        ${typeBadge}
        <span class="event-row-actions">
          <button type="button" class="btn btn-ghost btn-sm" data-action="edit-event" data-id="${M.escapeHtml(ev.id)}" title="Chỉnh sửa ngày giờ / thông tin" aria-label="Sửa ${M.escapeHtml(ev.title)}">✎</button>
          <button type="button" class="btn btn-ghost btn-sm" data-action="delete-event" data-id="${M.escapeHtml(ev.id)}" title="Xóa sự kiện này" aria-label="Xóa ${M.escapeHtml(ev.title)}">✕</button>
        </span>
      </div>
    </div>
  `;
}

function renderSelectedDayPanel(dateISO, eventsByDate) {
  const panel = document.getElementById("schedule-selected-day-panel");
  if (!panel) return;
  if (!dateISO || M.state.scheduleView === "list") {
    panel.style.display = "none";
    return;
  }

  const dayEvents = eventsByDate.get(dateISO) || [];
  panel.style.display = "block";
  panel.innerHTML = `
    <section class="surface-card">
      <div class="section-header" style="margin-bottom: 0.75rem;">
        <div>
          <h3 class="section-title">Chi tiết ngày: ${M.formatDateVN(dateISO)}</h3>
          <p class="section-desc">${dayEvents.length > 0 ? `Có ${dayEvents.length} sự kiện trong ngày này.` : "Không có sự kiện nào khớp bộ lọc trong ngày này."}</p>
        </div>
        <button type="button" class="btn btn-sm btn-primary" data-action="add-event-on-date" data-date="${M.escapeHtml(dateISO)}">+ Thêm lịch ngày này</button>
      </div>
      <div class="event-list">
        ${
          dayEvents.length > 0
            ? dayEvents.map(renderEventRowHtml).join("")
            : `<div class="empty-state" style="padding: 1rem;">Trống lịch — thích hợp để tự học hoặc ôn lại bài cũ.</div>`
        }
      </div>
    </section>
  `;
}

function renderScheduleWeek(eventsByDate) {
  const today = M.getTodayISO();
  const monISO = M.getMondayISO(M.state.scheduleCursorDate);
  const sunISO = M.addDaysISO(monISO, 6);

  const titleEl = document.getElementById("cal-period-title");
  if (titleEl) {
    titleEl.textContent = `Tuần ${M.formatDayMonthVN(monISO)} – ${M.formatShortDateVN(sunISO)}`;
  }

  let weekExam = 0;
  let weekPretest = 0;
  let weekClass = 0;
  const colsHtml = [];

  for (let i = 0; i < 7; i++) {
    const dateISO = M.addDaysISO(monISO, i);
    const dayEvents = eventsByDate.get(dateISO) || [];
    let dayExams = 0;
    let dayPretests = 0;
    dayEvents.forEach((ev) => {
      if (ev.type === "exam") {
        weekExam++;
        dayExams++;
      } else if (ev.type === "pretest") {
        weekPretest++;
        dayPretests++;
      } else {
        weekClass++;
      }
    });

    const isToday = dateISO === today;
    const hasHeavy = dayExams + dayPretests >= 2;
    const chipsHtml =
      dayEvents.length > 0
        ? dayEvents
            .map(
              (ev) => `
            <div class="cal-event-chip type-${M.escapeHtml(ev.type)}" data-action="select-cal-day" data-date="${M.escapeHtml(dateISO)}" title="${M.escapeHtml(ev.start)}–${M.escapeHtml(ev.end)} · ${M.escapeHtml(ev.title)}">
              <span class="cal-event-chip-time mono">${M.escapeHtml(ev.start)}–${M.escapeHtml(ev.end)}</span>
              <span class="cal-event-chip-title">${M.escapeHtml(ev.title)}</span>
            </div>
          `
            )
            .join("")
        : `<div style="font-size: 0.76rem; color: var(--text-muted); text-align: center; margin-top: 1.5rem;">Trống</div>`;

    colsHtml.push(`
      <div class="cal-week-col ${isToday ? "is-today" : ""} ${hasHeavy ? "has-heavy-exam" : ""}">
        <div class="cal-week-col-head">
          <span class="cal-week-day-name">${WEEKDAYS_SHORT_MON[i]}</span>
          <button type="button" class="btn btn-ghost btn-sm mono cal-week-day-num" style="min-height: 28px; padding: 0 0.35rem;" data-action="select-cal-day" data-date="${M.escapeHtml(dateISO)}">${M.formatDayMonthVN(dateISO)}</button>
        </div>
        ${chipsHtml}
      </div>
    `);
  }

  const densityEl = document.getElementById("cal-density-summary");
  if (densityEl) {
    const pressure = weekExam + weekPretest;
    const alertPill =
      pressure >= 3 || weekExam >= 2
        ? `<span class="pill pill-rose">⚠ Tuần cao điểm: ${weekExam} Thi · ${weekPretest} Pretest</span>`
        : pressure >= 1
        ? `<span class="pill pill-amber">${weekExam} Thi · ${weekPretest} Pretest · ${weekClass} Học</span>`
        : `<span class="pill pill-brand">Không có thi/pretest (${weekClass} buổi học)</span>`;
    densityEl.innerHTML = alertPill;
  }

  const calContainer = document.getElementById("schedule-calendar-container");
  calContainer.innerHTML = `<div class="cal-week-wrap"><div class="cal-week-grid">${colsHtml.join("")}</div></div>`;

  // Ensure selected date is within week or show selected day
  renderSelectedDayPanel(M.state.scheduleSelectedDate, eventsByDate);
}

function renderScheduleMonth(eventsByDate) {
  const today = M.getTodayISO();
  const cur = M.parseISO(M.state.scheduleCursorDate);
  const year = cur.getFullYear();
  const month = cur.getMonth(); // 0..11

  const titleEl = document.getElementById("cal-period-title");
  if (titleEl) {
    titleEl.textContent = `Tháng ${String(month + 1).padStart(2, "0")} / ${year}`;
  }

  const firstOfMonth = new Date(year, month, 1);
  const firstDow = firstOfMonth.getDay(); // 0=Sun
  const offsetToMon = firstDow === 0 ? -6 : 1 - firstDow;
  const gridStart = new Date(year, month, 1 + offsetToMon);

  const lastOfMonth = new Date(year, month + 1, 0);
  const lastDow = lastOfMonth.getDay();
  const offsetToSun = lastDow === 0 ? 0 : 7 - lastDow;
  const gridEnd = new Date(year, month + 1, offsetToSun);

  let monthExams = 0;
  let monthPretests = 0;
  let rowsHtml = "";
  let iter = new Date(gridStart);
  let weekIdx = 1;

  while (iter <= gridEnd) {
    let wkExams = 0;
    let wkPretests = 0;
    let wkCells = "";

    for (let d = 0; d < 7; d++) {
      const iso = M.toISO(iter);
      const inMonth = iter.getMonth() === month;
      const dayEvs = eventsByDate.get(iso) || [];
      const exCount = dayEvs.filter((e) => e.type === "exam").length;
      const preCount = dayEvs.filter((e) => e.type === "pretest").length;
      const evOnlyCount = dayEvs.filter((e) => e.type === "event").length;
      const clsCount = dayEvs.filter((e) => e.type === "class").length;

      wkExams += exCount;
      wkPretests += preCount;
      if (inMonth) {
        monthExams += exCount;
        monthPretests += preCount;
      }

      const badges = [];
      if (exCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-exam mono">${exCount} Thi</span>`);
      if (preCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-pretest mono">${preCount} Pre</span>`);
      if (evOnlyCount > 0) badges.push(`<span class="cal-mini-pill cal-mini-event mono">${evOnlyCount} Ev</span>`);
      if (exCount === 0 && preCount === 0 && evOnlyCount === 0 && clsCount > 0) {
        badges.push(`<span class="cal-mini-pill cal-mini-class mono">${clsCount}</span>`);
      }

      // Prioritize showing exams/pretests/events first in cell preview
      const sortedPreview = [...dayEvs].sort((a, b) => {
        const rank = { exam: 0, pretest: 1, event: 2, class: 3 };
        return (rank[a.type] ?? 3) - (rank[b.type] ?? 3);
      });
      const previewLines = sortedPreview
        .slice(0, 2)
        .map(
          (ev) =>
            `<div class="cal-day-preview-line type-${M.escapeHtml(ev.type)}" title="${M.escapeHtml(ev.title)}">${M.escapeHtml(ev.title)}</div>`
        )
        .join("");
      const moreLine =
        sortedPreview.length > 2
          ? `<div style="font-size: 0.68rem; color: var(--text-muted); padding-left: 0.2rem;">+${sortedPreview.length - 2} khác</div>`
          : "";

      const clsList = ["cal-month-day-cell"];
      if (!inMonth) clsList.push("other-month");
      if (iso === today) clsList.push("is-today");
      if (iso === M.state.scheduleSelectedDate) clsList.push("is-selected");

      wkCells += `
        <td class="${clsList.join(" ")}" data-action="select-cal-day" data-date="${M.escapeHtml(iso)}">
          <div class="cal-day-top">
            <span class="cal-day-num mono">${iter.getDate()}</span>
            <div class="cal-day-badges">${badges.join("")}</div>
          </div>
          <div class="cal-day-preview">
            ${previewLines}
            ${moreLine}
          </div>
        </td>
      `;

      iter.setDate(iter.getDate() + 1);
    }

    const wkPressure = wkExams + wkPretests;
    const wkCls =
      wkPressure >= 3 || wkExams >= 2
        ? "cal-month-week-cell week-heavy"
        : wkPressure >= 1
        ? "cal-month-week-cell week-busy"
        : "cal-month-week-cell";
    const wkLabel =
      wkPressure > 0
        ? `<div class="mono" style="font-size: 0.72rem; font-weight: 800;">${wkExams > 0 ? `${wkExams} Thi` : ""}${wkExams > 0 && wkPretests > 0 ? "<br>" : ""}${wkPretests > 0 ? `${wkPretests} Pre` : ""}</div>`
        : `<div style="font-size: 0.7rem; color: var(--text-muted);">Nhẹ</div>`;

    rowsHtml += `
      <tr>
        <td class="${wkCls}" title="Mật độ Thi & Pretest của Tuần ${weekIdx}">
          <div style="font-size: 0.68rem; font-weight: 700; color: var(--text-muted); margin-bottom: 0.2rem;">Tuần ${weekIdx}</div>
          ${wkLabel}
        </td>
        ${wkCells}
      </tr>
    `;
    weekIdx++;
  }

  const densityEl = document.getElementById("cal-density-summary");
  if (densityEl) {
    densityEl.innerHTML = `
      <span class="pill pill-rose mono">${monthExams} Thi chính thức</span>
      <span class="pill pill-amber mono">${monthPretests} Pretest</span>
      <span class="cal-legend-item" style="font-size: 0.76rem;">Bấm vào ngày để xem chi tiết</span>
    `;
  }

  const calContainer = document.getElementById("schedule-calendar-container");
  calContainer.innerHTML = `
    <div class="cal-month-wrap">
      <table class="cal-month-table">
        <thead>
          <tr>
            <th>Mật độ</th>
            ${WEEKDAYS_SHORT_MON.map((w) => `<th>${w}</th>`).join("")}
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>
  `;

  renderSelectedDayPanel(M.state.scheduleSelectedDate, eventsByDate);
}

function renderScheduleSidebar() {
  const miniEl = document.getElementById("schedule-mini-cal");
  const upEl = document.getElementById("schedule-upcoming-exams");
  const today = M.getTodayISO();

  if (miniEl) {
    const cursor = M.parseISO(M.state.scheduleCursorDate || today);
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1);
    const startDow = (firstDay.getDay() + 6) % 7; // Monday = 0
    const gridStart = new Date(year, month, 1 - startDow);

    const typesByDate = new Map();
    M.state.events.forEach((ev) => {
      if (!typesByDate.has(ev.date)) typesByDate.set(ev.date, new Set());
      typesByDate.get(ev.date).add(ev.type || "class");
    });

    let cellsHtml = "";
    for (let i = 0; i < 42; i++) {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      const iso = M.toISO(d);
      const isOut = d.getMonth() !== month;
      const isToday = iso === today;
      const isSelected = iso === M.state.scheduleSelectedDate;
      const types = typesByDate.get(iso);
      let dotsHtml = "";
      if (types && types.size > 0) {
        const ordered = ["exam", "pretest", "class", "event"].filter((t) => types.has(t)).slice(0, 3);
        dotsHtml = `<span class="sched-mini-dots">${ordered.map((t) => `<span class="sched-mini-dot ${t}"></span>`).join("")}</span>`;
      } else {
        dotsHtml = `<span class="sched-mini-dots"></span>`;
      }
      cellsHtml += `
        <button type="button" class="sched-mini-day ${isOut ? "is-out" : ""} ${isToday ? "is-today" : ""} ${isSelected ? "is-selected" : ""}" data-mini-date="${iso}" title="${M.formatDateVN(iso)}">
          <span>${d.getDate()}</span>
          ${dotsHtml}
        </button>
      `;
    }

    miniEl.innerHTML = `
      <div class="sched-mini-head">
        <span class="sched-mini-title">Tháng ${String(month + 1).padStart(2, "0")} / ${year}</span>
        <div class="sched-mini-nav">
          <button type="button" class="sched-mini-btn" data-mini-nav="-1" aria-label="Tháng trước">‹</button>
          <button type="button" class="sched-mini-btn" data-mini-nav="0">Hôm nay</button>
          <button type="button" class="sched-mini-btn" data-mini-nav="1" aria-label="Tháng sau">›</button>
        </div>
      </div>
      <div class="sched-mini-weekdays">
        <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span>
      </div>
      <div class="sched-mini-grid">${cellsHtml}</div>
    `;
  }

  if (upEl) {
    const exams = M.state.events
      .filter((ev) => (ev.type === "exam" || ev.type === "pretest") && ev.date >= today)
      .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
      .slice(0, 4);

    const listHtml = exams.length
      ? exams
          .map((ev) => {
            const diff = M.daysBetween(today, ev.date);
            const badgeCls = ev.type === "exam" ? "pill-rose" : "pill-amber";
            const diffLabel = diff === 0 ? "Hôm nay" : diff === 1 ? "Ngày mai" : `Còn ${diff} ngày`;
            const [, mm, dd] = ev.date.split("-");
            return `
              <button type="button" class="sched-upcoming-item" data-jump-date="${M.escapeHtml(ev.date)}">
                <div class="sched-upcoming-info">
                  <div class="sched-upcoming-name">${M.escapeHtml(ev.title)}</div>
                  <div class="sched-upcoming-sub mono">${dd}/${mm} · ${M.escapeHtml(ev.start)}</div>
                </div>
                <span class="pill ${badgeCls} mono" style="flex-shrink:0;">${diffLabel}</span>
              </button>
            `;
          })
          .join("")
      : `<div class="empty-state" style="padding: 0.65rem 0.25rem; font-size: 0.78rem;">Chưa có lịch thi / pretest sắp tới.</div>`;

    upEl.innerHTML = `
      <div class="sched-upcoming-head">
        <span class="sched-upcoming-eyebrow">Kỳ thi sắp tới</span>
      </div>
      <div class="sched-upcoming-list">${listHtml}</div>
    `;
  }
}

function renderSchedule() {
  // View switcher active state
  document.querySelectorAll("[data-sched-view]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-sched-view") === M.state.scheduleView);
  });

  const upcomingBtn = document.getElementById("sched-toggle-upcoming-btn");
  if (upcomingBtn) {
    upcomingBtn.classList.toggle("active", M.state.scheduleUpcomingOnly);
    upcomingBtn.setAttribute("aria-pressed", M.state.scheduleUpcomingOnly ? "true" : "false");
    upcomingBtn.innerHTML = M.state.scheduleUpcomingOnly
      ? '<span aria-hidden="true">✓</span> Sắp tới'
      : "Sắp tới";
    upcomingBtn.style.display = M.state.scheduleView === "list" ? "" : "none";
  }

  document.querySelectorAll("[data-sched-filter]").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-sched-filter") === M.state.scheduleFilter);
  });

  const today = M.getTodayISO();
  const totalBtn = document.getElementById("sched-filter-all-btn");
  if (totalBtn) {
    const baseCount =
      M.state.scheduleView === "list" && M.state.scheduleUpcomingOnly
        ? M.state.events.filter((e) => e.date >= today).length
        : M.state.events.length;
    totalBtn.textContent = `Tất cả (${baseCount})`;
  }

  const listEl = document.getElementById("schedule-days-container");
  const calBar = document.getElementById("schedule-calendar-bar");
  const calEl = document.getElementById("schedule-calendar-container");
  const selDayEl = document.getElementById("schedule-selected-day-panel");

  if (M.state.scheduleView === "list") {
    calBar.style.display = "none";
    calEl.style.display = "none";
    selDayEl.style.display = "none";
    listEl.style.display = "block";

    const filtered = getFilteredScheduleEvents(false);

    if (filtered.length === 0) {
      listEl.innerHTML = `<div class="surface-card empty-state">Không có lịch học hoặc lịch thi nào khớp với bộ lọc đang chọn.</div>`;
    } else {
      const byDate = new Map();
      filtered.forEach((ev) => {
        if (!byDate.has(ev.date)) byDate.set(ev.date, []);
        byDate.get(ev.date).push(ev);
      });

      let html = "";
      byDate.forEach((dayEvents, dateISO) => {
        const diff = M.daysBetween(today, dateISO);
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

        html += `
          <div class="day-group" data-sched-date="${M.escapeHtml(dateISO)}">
            <div class="day-header">
              <span class="day-title">${M.formatDateVN(dateISO)}</span>
              ${countdownHtml}
            </div>
            <div class="event-list">${dayEvents.map(renderEventRowHtml).join("")}</div>
          </div>
        `;
      });

      listEl.innerHTML = html;
    }
  } else {
    // Week or Month Calendar Grid
    listEl.style.display = "none";
    calBar.style.display = "flex";
    calEl.style.display = "block";

    const gridEvents = getFilteredScheduleEvents(true);

    const byDate = new Map();
    gridEvents.forEach((ev) => {
      if (!byDate.has(ev.date)) byDate.set(ev.date, []);
      byDate.get(ev.date).push(ev);
    });

    if (M.state.scheduleView === "week") {
      renderScheduleWeek(byDate);
    } else {
      renderScheduleMonth(byDate);
    }
  }

  renderScheduleSidebar();

  if (!M.isRenderingAll && typeof M.renderExamPrep === "function") {
    M.renderExamPrep();
  }
}


function normalizeExamMatchText(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/[đĐ]/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripExamAffixes(normStr) {
  return String(normStr || "")
    .replace(/\b(thi\s+cuoi\s+ky|thi\s+giua\s+ky|thi\s+ket\s+thuc|thi\s+chinh\s+thuc|thi\s+hoc\s+phan|thi|pretest)\b/g, " ")
    .replace(/\b(lt|th|ls|osce|he)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isExamScheduleEvent(ev) {
  if (!ev || !ev.date) return false;
  if (ev.type === "exam" || ev.type === "pretest") return true;
  const normTitle = normalizeExamMatchText(ev.title);
  return /\b(thi\s+chinh\s+thuc|thi\s+cuoi\s+ky|thi\s+giua\s+ky|thi\s+ket\s+thuc|pretest)\b/.test(normTitle);
}

function buildEventTimestampISO(ev) {
  if (!ev || !ev.date || !/^\d{4}-\d{2}-\d{2}$/.test(ev.date)) return "";
  const timeStr = ev.start && /^\d{2}:\d{2}/.test(ev.start) ? ev.start.slice(0, 5) : "00:00";
  return `${ev.date}T${timeStr}:00+07:00`;
}

function findExamEventForSubject(subject, events) {
  if (!subject || !Array.isArray(events) || !events.length) return null;
  const candidates = events.filter(isExamScheduleEvent);
  if (!candidates.length) return null;

  // Priority 1: Explicit ID link
  const idMatches = candidates.filter(
    (ev) => (ev.subjectId && ev.subjectId === subject.id) || (ev.courseId && ev.courseId === subject.id)
  );

  let ranked = [];
  if (idMatches.length > 0) {
    ranked = idMatches.map((ev) => ({ ev, score: 200 }));
  } else {
    const names = [subject.title, ...(Array.isArray(subject.aliases) ? subject.aliases : [])]
      .map((n) => {
        const norm = normalizeExamMatchText(n);
        return subject.isOsce ? norm : stripExamAffixes(norm) || norm;
      })
      .filter((n) => n.length >= 2);
    if (!names.length) return null;

    candidates.forEach((ev) => {
      const rawNorm = normalizeExamMatchText(ev.title);
      const stripped = stripExamAffixes(rawNorm);
      let bestScore = 0;

      names.forEach((name) => {
        const esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const boundaryRe = new RegExp(`(^|\\s)${esc}(\\s|$)`);
        if (stripped === name) {
          bestScore = Math.max(bestScore, 100);
        } else if (boundaryRe.test(stripped)) {
          let s = 60;
          if (/\b(thcsn|thuc hanh|giai phau|atcs)\b/.test(rawNorm) && !/\b(thcsn|thuc hanh|giai phau|atcs)\b/.test(name)) {
            s -= 30;
          }
          bestScore = Math.max(bestScore, s);
        } else if (boundaryRe.test(rawNorm)) {
          bestScore = Math.max(bestScore, 40);
        }
      });

      if (bestScore > 0) {
        if (ev.type === "exam") bestScore += 15;
        ranked.push({ ev, score: bestScore });
      }
    });
  }

  if (!ranked.length) return null;
  const maxScore = Math.max(...ranked.map((r) => r.score));
  const topMatches = ranked.filter((r) => r.score === maxScore).map((r) => r.ev);

  const nowMs = Date.now();
  const withTime = topMatches
    .map((ev) => {
      const iso = buildEventTimestampISO(ev);
      const ms = parseExamTimestamp(iso);
      return Number.isFinite(ms) ? { ev, iso, ms } : null;
    })
    .filter(Boolean);
  if (!withTime.length) return null;

  const upcoming = withTime.filter((x) => x.ms > nowMs).sort((a, b) => a.ms - b.ms);
  if (upcoming.length > 0) return upcoming[0];

  const past = withTime.filter((x) => x.ms <= nowMs).sort((a, b) => b.ms - a.ms);
  return past[0] || null;
}

function resolveSubjectSchedule(subject) {
  if (!subject) {
    return { matched: null, date: "", time: "", examDateTime: "", examDateLabel: "", countdown: null, isCompleted: false, isCustom: false };
  }
  const custom = M.getExamPrepCustomDates()[subject.id];
  if (custom && custom.date && /^\d{4}-\d{2}-\d{2}$/.test(custom.date)) {
    const timeStr = custom.time && /^\d{2}:\d{2}$/.test(custom.time) ? custom.time : "00:00";
    const iso = `${custom.date}T${timeStr}:00+07:00`;
    const countdown = getExamCountdown(iso);
    return {
      matched: null,
      date: custom.date,
      time: custom.time || "",
      examDateTime: iso,
      examDateLabel: `${M.formatDateVN(custom.date)}${custom.time ? ` · ${custom.time}` : ""}`,
      countdown,
      isCompleted: Boolean(countdown && countdown.isDone),
      isCustom: true
    };
  }

  const matched = findExamEventForSubject(subject, M.state.events || []);
  if (matched) {
    const { ev, iso } = matched;
    const countdown = getExamCountdown(iso);
    return {
      matched: ev,
      date: ev.date,
      time: ev.start || "",
      examDateTime: iso,
      examDateLabel: `${M.formatDateVN(ev.date)}${ev.start ? ` · ${ev.start}` : ""}`,
      countdown,
      isCompleted: Boolean(subject.completed || (countdown && countdown.isDone)),
      isCustom: false
    };
  }

  if (subject.defaultSchedule && subject.defaultSchedule.date) {
    const d = subject.defaultSchedule;
    const timeStr = d.time && /^\d{2}:\d{2}$/.test(d.time) ? d.time : "00:00";
    const iso = `${d.date}T${timeStr}:00+07:00`;
    const countdown = getExamCountdown(iso);
    return {
      matched: null,
      date: d.date,
      time: d.time || "",
      examDateTime: iso,
      examDateLabel: `${M.formatDateVN(d.date)}${d.time ? ` · ${d.time}` : ""}`,
      countdown,
      isCompleted: Boolean(subject.completed || (countdown && countdown.isDone)),
      isCustom: false
    };
  }

  return {
    matched: null,
    date: "",
    time: "",
    examDateTime: "",
    examDateLabel: "",
    countdown: null,
    isCompleted: Boolean(subject.completed),
    isCustom: false
  };
}

function parseExamTimestamp(examDateTime) {
  if (!examDateTime || typeof examDateTime !== "string") return NaN;
  const raw = examDateTime.trim();
  if (!raw) return NaN;
  let normalized = raw;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    normalized = `${raw}T00:00:00+07:00`;
  } else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?$/.test(raw)) {
    normalized = `${raw}+07:00`;
  }
  const ms = Date.parse(normalized);
  return Number.isFinite(ms) ? ms : NaN;
}

function getExamCountdown(examDateTime, prepStartDate) {
  const targetMs = parseExamTimestamp(examDateTime);
  if (!Number.isFinite(targetMs)) return null;
  const nowMs = Date.now();
  const diffMs = targetMs - nowMs;

  let pct = 0;
  const startMs = parseExamTimestamp(prepStartDate);
  if (Number.isFinite(startMs) && targetMs > startMs) {
    pct = Math.max(0, Math.min(100, Math.round(((nowMs - startMs) / (targetMs - startMs)) * 100)));
  }

  if (diffMs <= 0) {
    return { label: "✓ Đã thi xong", tier: "is-done", isDone: true, pct: 100, needsSecondTick: false };
  }
  const days = Math.floor(diffMs / 86400000);
  const hours = Math.floor((diffMs % 86400000) / 3600000);
  const minutes = Math.floor((diffMs % 3600000) / 60000);
  const seconds = Math.floor((diffMs % 60000) / 1000);
  const pad2 = (n) => String(n).padStart(2, "0");

  if (diffMs < 86400000) {
    return {
      label: `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`,
      tier: "is-final",
      isDone: false,
      pct,
      needsSecondTick: true
    };
  }
  if (days <= 7) {
    return {
      label: `${days} ngày ${hours}g ${minutes}p`,
      tier: "is-urgent",
      isDone: false,
      pct,
      needsSecondTick: false
    };
  }
  return {
    label: `${days} ngày ${hours} giờ`,
    tier: "is-normal",
    isDone: false,
    pct,
    needsSecondTick: false
  };
}
const formatLiveCountdown = getExamCountdown;

const ExamCountdownEngine = {
  timerId: null,
  currentIntervalMs: 0,
  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    this.currentIntervalMs = 0;
  },
  tick() {
    const nodes = document.querySelectorAll("[data-ep-countdown]");
    if (!nodes.length) {
      this.stop();
      return;
    }
    let wantSecondTick = false;
    let hasActive = false;
    let overviewExpired = false;
    nodes.forEach((el) => {
      const dt = el.getAttribute("data-ep-countdown");
      const start = el.getAttribute("data-ep-start") || "";
      const info = getExamCountdown(dt, start);
      if (!info) return;
      if (info.isDone && el.closest("#overview-upcoming-exams")) {
        overviewExpired = true;
      }
      if (!info.isDone) hasActive = true;
      if (info.needsSecondTick) wantSecondTick = true;
      const textEl = el.querySelector(".ep-cd-text");
      if (textEl && textEl.textContent !== info.label) {
        textEl.textContent = info.label;
      }
      el.classList.remove("is-normal", "is-urgent", "is-final", "is-done");
      el.classList.add(info.tier);
      const barEl = el.parentElement && el.parentElement.querySelector(".ep-countdown-track > span");
      if (barEl) barEl.style.width = `${info.pct}%`;
    });
    if (overviewExpired) {
      M.renderOverview(M.computeMetrics());
      return;
    }
    if (!hasActive) {
      this.stop();
      return;
    }
    const desiredMs = wantSecondTick ? 1000 : 60000;
    if (this.currentIntervalMs !== desiredMs) {
      this.start(desiredMs);
    }
  },
  start(intervalMs) {
    const ms = intervalMs || 60000;
    if (this.timerId) clearInterval(this.timerId);
    this.currentIntervalMs = ms;
    this.timerId = setInterval(() => {
      if (document.hidden) return;
      this.tick();
    }, ms);
  }
};

  M.getFilteredScheduleEvents = getFilteredScheduleEvents;
  M.renderSchedule = renderSchedule;
  M.renderScheduleWeek = renderScheduleWeek;
  M.renderScheduleMonth = renderScheduleMonth;
  M.renderScheduleSidebar = renderScheduleSidebar;
  M.normalizeExamMatchText = normalizeExamMatchText;
  M.isExamScheduleEvent = isExamScheduleEvent;
  M.buildEventTimestampISO = buildEventTimestampISO;
  M.findExamEventForSubject = findExamEventForSubject;
  M.resolveSubjectSchedule = resolveSubjectSchedule;
  M.getExamCountdown = getExamCountdown;
  M.formatLiveCountdown = formatLiveCountdown;
  M.ExamCountdownEngine = ExamCountdownEngine;
})(window.MMJ = window.MMJ || {});
