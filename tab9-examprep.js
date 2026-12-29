/* ==========================================================================
   MyMedJourn — Tab 9 Controller: Cards, Subject Workspace & Event Delegation
   ========================================================================== */

(function (M) {
  "use strict";
  const T9 = (M._t9 = M._t9 || {});
  const {
    EXAM_PREP_YEARS,
    EXAM_PREP_CATALOG,
    EXAM_PREP_LESSONS,
    EXAM_PREP_GLANDS,
    EXAM_PREP_RULE_CONFIG
  } = M;

function renderExamPrepCard(item) {
  const live = T9.getSubjectLiveSummary(item);
  const total = item.isOsce ? item.totalCount || item.cases : live.totalMcq || item.questions || 0;
  const done = item.isOsce ? item.doneCount || 0 : live.doneMcq;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const circumference = 106.8;
  const offset = circumference - (circumference * Math.min(100, pct)) / 100;

  const metaText = item.isOsce
    ? `<strong>${item.cases}</strong> ca &nbsp;<strong>${item.practicedCases}</strong> ca đã luyện<br/><strong>${item.stationTurns}</strong> lượt trạm`
    : `<strong>${live.totalMcq}</strong> câu hỏi &nbsp;<strong>${item.exams || 0}</strong> đề`;

  const sched = M.resolveSubjectSchedule(item);
  const cd = !item.completed ? sched.countdown : null;
  const isCompleted = sched.isCompleted;
  const leftMidHtml = isCompleted
    ? `<span class="exam-prep-done-pill">✓ Đã thi xong</span>
       ${sched.examDateLabel ? `<div class="exam-prep-exam-date">${M.escapeHtml(sched.examDateLabel)}</div>` : ""}`
    : cd
      ? `<span class="exam-prep-countdown-pill ${cd.tier} mono" data-ep-countdown="${M.escapeHtml(sched.examDateTime)}">
           <span class="ep-cd-dot" aria-hidden="true"></span>
           <span class="ep-cd-text">${M.escapeHtml(cd.label)}</span>
         </span>
         ${sched.examDateLabel ? `<div class="exam-prep-exam-date">${M.escapeHtml(sched.examDateLabel)}</div>` : ""}`
      : `<span class="exam-prep-countdown-pill is-normal" style="opacity:0.72;">Chưa có lịch thi</span>`;

  const isPrimaryCta = !isCompleted && pct > 0;

  return `
    <article class="exam-prep-card" data-theme="${M.escapeHtml(item.theme || "blue")}">
      <div class="exam-prep-card-top">
        <div class="exam-prep-card-head">
          <div class="exam-prep-icon">${T9.getExamPrepIconSvg(item.icon)}</div>
          <div>
            <h3 class="exam-prep-title">${M.escapeHtml(item.title)}</h3>
            <div class="exam-prep-meta">${metaText}</div>
          </div>
        </div>
        <div class="exam-prep-ring" aria-label="Tiến độ ${pct}%">
          <svg viewBox="0 0 40 40">
            <circle class="exam-prep-ring-bg" cx="20" cy="20" r="17"></circle>
            <circle class="exam-prep-ring-fg" cx="20" cy="20" r="17" stroke-dasharray="${circumference}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div class="exam-prep-ring-val">${pct}%</div>
        </div>
      </div>

      <div class="exam-prep-card-mid">
        <div>${leftMidHtml}</div>
        <div class="exam-prep-progress-text">
          <div class="exam-prep-progress-label">Đã làm</div>
          <div class="exam-prep-progress-num mono">${done}/${total} ${M.escapeHtml(item.unit || "câu")}</div>
        </div>
      </div>

      <button type="button" class="exam-prep-cta ${isPrimaryCta ? "primary" : ""}" data-ep-open="${M.escapeHtml(item.id)}">
        <span>${M.escapeHtml(item.cta || "Bắt đầu ôn")}</span>
        <span class="exam-prep-cta-arrow">→</span>
      </button>
    </article>
  `;
}

function formatEpRelativeTime(isoStr) {
  if (!isoStr) return "";
  const t = Date.parse(isoStr);
  if (!Number.isFinite(t)) return "";
  const diffMs = Math.max(0, Date.now() - t);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  return `${days} ngày trước`;
}

function renderEpBackupCenterHtml(subject) {
  const lastBackupRel = formatEpRelativeTime(T9.s.epSyncMeta.lastBackupAt);
  const daysSinceBackup = T9.s.epSyncMeta.lastBackupAt
    ? (Date.now() - Date.parse(T9.s.epSyncMeta.lastBackupAt)) / 86400000
    : Infinity;
  const hasAnyData = T9.epBankCache.size > 0 || (T9.s.epProgress.sessions || []).length > 0 || Object.keys(T9.s.epProgress.qProgress || {}).length > 0;
  const needsBackupWarn = hasAnyData && (!T9.s.epSyncMeta.lastBackupAt || daysSinceBackup >= 3 || (T9.s.epSyncMeta.sessionsSinceBackup || 0) >= 5);

  const hasGist = Boolean(M.syncCfg.token && M.syncCfg.gistId);
  const lastGistRel = formatEpRelativeTime(T9.s.epSyncMeta.lastSyncedAt);
  const gistStatusText = hasGist
    ? T9.s.epSyncMeta.pendingPush
      ? "Đang có thay đổi Tab 9 chờ đẩy lên Gist"
      : lastGistRel
      ? `Đã đồng bộ Gist Tab 9 · ${lastGistRel}`
      : `Đã kết nối Gist (${M.EP_GIST_FILENAME})`
    : "Chưa kết nối GitHub Gist (cài đặt tại mục Đồng bộ Cloud)";

  const p = T9.s.epPendingJsonPreview;
  const previewHtml = p
    ? `
      <div class="ep-backup-preview">
        <div class="ep-backup-preview-head">
          <div>
            <div class="ep-backup-preview-title">📄 Xem trước file: <strong>${M.escapeHtml(p.filename)}</strong></div>
            <div class="ep-backup-preview-meta num-tabular">
              ${M.escapeHtml(p.stats.scopeLabel)} · Thiết bị: ${M.escapeHtml(p.stats.deviceName)} · Xuất lúc: ${p.stats.exportedAt ? new Date(p.stats.exportedAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : "—"} (v${M.escapeHtml(p.stats.appVersion)})
            </div>
          </div>
          <button type="button" class="btn btn-sm" id="btn-ep-json-cancel">Hủy</button>
        </div>
        <div class="ep-backup-diff-grid num-tabular">
          <div class="ep-backup-diff-item"><strong>${p.stats.subjectCount}</strong><span>Môn có đề</span></div>
          <div class="ep-backup-diff-item"><strong>${p.stats.mcqCount + p.stats.cardCount}</strong><span>Câu hỏi &amp; thẻ (${p.stats.mediaCount} ảnh)</span></div>
          <div class="ep-backup-diff-item"><strong>${p.stats.sessionCount}</strong><span>Phiên làm bài</span></div>
          <div class="ep-backup-diff-item"><strong>${p.stats.attemptedCount}</strong><span>Câu đã làm</span></div>
          <div class="ep-backup-diff-item"><strong>${p.stats.flaggedCount}</strong><span>Đánh dấu</span></div>
          <div class="ep-backup-diff-item"><strong>${p.stats.noteCount}</strong><span>Ghi chú</span></div>
        </div>
        <div class="ep-backup-preview-actions">
          <button type="button" class="btn btn-primary btn-sm" id="btn-ep-json-apply-merge">Gộp thông minh (Khuyên dùng)</button>
          <button type="button" class="btn btn-sm ep-btn-danger-outline" id="btn-ep-json-apply-replace">Ghi đè toàn bộ</button>
        </div>
      </div>
    `
    : "";

  const undoHtml = T9.s.epUndoSnapshot
    ? `
      <div class="ep-backup-undo-bar">
        <span>Đã nhập dữ liệu từ file JSON. Nếu cần quay lại trạng thái ngay trước khi nhập:</span>
        <button type="button" class="btn btn-sm" id="btn-ep-json-undo">↶ Hoàn tác lần nhập vừa rồi</button>
      </div>
    `
    : "";

  return `
    <section class="ep-ws-card ep-backup-center" id="ep-backup-center">
      <div class="ep-backup-head">
        <div>
          <h3 class="ep-ws-card-title">SAO LƯU &amp; ĐỒNG BỘ DỮ LIỆU (TAB 9)</h3>
          <p class="ep-stats-caption" style="margin-top:0.25rem;">Đồng bộ bộ câu hỏi, ảnh, tiến độ &amp; lịch ôn SRS giữa Laptop, iPad và Điện thoại.</p>
        </div>
        <span class="ep-backup-status-pill ${needsBackupWarn ? "is-warn" : "is-ok"} num-tabular">
          ${lastBackupRel ? `Sao lưu JSON: ${lastBackupRel}` : "Chưa sao lưu JSON"}
          ${T9.s.epSyncMeta.sessionsSinceBackup > 0 ? ` · ${T9.s.epSyncMeta.sessionsSinceBackup} phiên mới` : ""}
        </span>
      </div>

      ${(() => {
        const sbSt = typeof M.getSbState === "function" ? M.getSbState() : { status: "idle", message: "" };
        const isSb = typeof M.sbIsLoggedIn === "function" && M.sbIsLoggedIn();
        const email = sbSt.userEmail || (isSb ? sbSt.message.replace(/^Đã kết nối:\s*/i, "") : "");
        let dotCls = "";
        let statusLabel = "";
        let btnsHtml = "";

        if (isSb) {
          dotCls = sbSt.status === "error" ? "is-warn" : sbSt.status === "syncing" ? "is-pending" : "is-ok";
          const syncTime = lastGistRel ? ` · ${lastGistRel}` : "";
          const infoText =
            sbSt.status === "error" || sbSt.status === "syncing"
              ? M.escapeHtml(sbSt.message || "")
              : `${M.escapeHtml(sbSt.userEmail || email || "Đã kết nối")}${hasGist ? " · Tiến độ Gist" : ""}${syncTime}`;
          statusLabel = `<strong>Cloud Tab 9 (Supabase):</strong> ${infoText}`;
          btnsHtml = `
            <button type="button" class="btn btn-sm btn-primary" id="btn-ep-gist-push">↑ Đẩy lên Cloud</button>
            <button type="button" class="btn btn-sm" id="btn-ep-gist-pull">↓ Tải từ Cloud</button>
            <button type="button" class="btn btn-sm btn-ghost" id="btn-ep-sb-logout">Đăng xuất</button>
          `;
        } else {
          dotCls = hasGist ? (T9.s.epSyncMeta.pendingPush ? "is-pending" : "is-ok") : "";
          statusLabel = hasGist
            ? `${M.escapeHtml(gistStatusText)} · Khuyên dùng Supabase cho ảnh`
            : "Chưa kết nối Cloud (Supabase / Gist)";
          btnsHtml = `
            <button type="button" class="btn btn-sm btn-primary" id="btn-ep-sb-login">☁ Đăng nhập Supabase</button>
            ${
              hasGist
                ? `<button type="button" class="btn btn-sm" id="btn-ep-gist-push">↑ Đẩy Gist</button>
                   <button type="button" class="btn btn-sm" id="btn-ep-gist-pull">↓ Tải Gist</button>`
                : ""
            }
          `;
        }

        return `
          <div class="ep-backup-gist-strip">
            <div class="ep-backup-gist-info">
              <span class="ep-backup-gist-dot ${dotCls}" aria-hidden="true"></span>
              <span class="num-tabular">${statusLabel}</span>
            </div>
            <div class="ep-backup-gist-btns">${btnsHtml}</div>
          </div>
        `;
      })()}

      <div class="ep-backup-actions-grid">
        <div class="ep-backup-action-box">
          <div class="ep-backup-box-title">Xuất sao lưu (.json)</div>
          <div class="ep-backup-box-sub">Lưu hoặc copy toàn bộ bộ đề, ảnh, câu sai, đánh dấu, ghi chú và lịch sử làm bài.</div>
          <div class="ep-backup-btn-row">
            <button type="button" class="btn btn-sm btn-primary" id="btn-ep-export-all-json">↓ Xuất toàn bộ Tab 9</button>
            <button type="button" class="btn btn-sm" id="btn-ep-export-subj-json">↓ Chỉ xuất môn ${M.escapeHtml(subject.title)}</button>
            <button type="button" class="btn btn-sm" id="btn-ep-copy-all-json">📋 Copy mã JSON</button>
          </div>
        </div>

        <div class="ep-backup-action-box ep-json-dropzone" id="ep-json-dropzone">
          <div class="ep-backup-box-title">Nhập file hoặc dán mã JSON</div>
          <div class="ep-backup-box-sub">Chọn/kéo thả file .json hoặc dán trực tiếp mã JSON để xem trước và Gộp / Ghi đè.</div>
          <div class="ep-backup-btn-row">
            <label class="btn btn-sm ep-json-file-label" for="ep-json-import-input">↑ Chọn file .json</label>
            <input type="file" id="ep-json-import-input" accept=".json,application/json" style="display:none;" />
          </div>
          <div class="ep-json-paste-row">
            <textarea id="ep-json-paste-input" class="ep-json-paste-input" rows="2" placeholder="Hoặc dán mã JSON vào đây..."></textarea>
            <button type="button" class="btn btn-sm" id="btn-ep-json-paste-preview">Xem trước mã</button>
          </div>
        </div>
      </div>

      ${previewHtml}
      ${undoHtml}
    </section>
  `;
}

function renderExamPrepSubjectDetail(subject) {
  if (T9.s.examPrepMode === "anki") T9.s.examPrepMode = "practice";
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  const glands = EXAM_PREP_GLANDS[subject.id] || [];
  const live = T9.getSubjectLiveSummary(subject);
  const totalQuestions = subject.isOsce ? subject.cases || 0 : live.totalMcq || subject.questions || 0;
  const totalExams = subject.exams || 0;
  const unitLabel = subject.isOsce ? "ca" : "câu";

  const subtitleText = subject.isOsce
    ? `${T9.s.examPrepYear} · 0 ca · 0 trạm`
    : `${T9.s.examPrepYear} · ${totalQuestions} câu · ${totalExams} đề`;

  const schedDetail = M.resolveSubjectSchedule(subject);
  const cdDetail = !subject.completed ? schedDetail.countdown : null;
  const isDetailDone = schedDetail.isCompleted;
  const dateBtnLabel = schedDetail.examDateLabel || "Chưa có lịch · Đặt ngày";
  const dateBtnHtml = `<button type="button" class="ep-ws-date-edit-btn" data-ep-edit-date="${M.escapeHtml(subject.id)}" title="Bấm để sửa ngày giờ thi riêng cho Tab 9">${M.escapeHtml(dateBtnLabel)}</button>`;
  const datePopoverHtml =
    T9.s.examPrepEditingDateSubjectId === subject.id
      ? `<div class="ep-ws-date-popover" role="dialog" aria-label="Chỉnh ngày giờ thi">
           <div class="ep-ws-date-popover-row">
             <input type="date" id="ep-custom-date-input" class="input-control mono" value="${M.escapeHtml(schedDetail.date || "")}" aria-label="Ngày thi" />
             <input type="time" id="ep-custom-time-input" class="input-control mono" value="${M.escapeHtml(schedDetail.time || "07:30")}" aria-label="Giờ thi" />
           </div>
           <div class="ep-ws-date-popover-actions">
             ${schedDetail.isCustom ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-ep-reset-date">Theo Lịch</button>` : ""}
             <button type="button" class="btn btn-ghost btn-sm" id="btn-ep-cancel-date">Hủy</button>
             <button type="button" class="btn btn-primary btn-sm" id="btn-ep-save-date">Lưu</button>
           </div>
         </div>`
      : "";
  const countdownPillHtml = `
    <div class="ep-ws-countdown-wrap">
      ${
        isDetailDone
          ? `<div class="ep-ws-countdown is-done"><span>✓ Đã thi xong</span><span class="ep-ws-cd-sep">·</span>${dateBtnHtml}</div>`
          : cdDetail
            ? `<div class="ep-ws-countdown" data-ep-countdown="${M.escapeHtml(schedDetail.examDateTime)}"><span>🕒 Thi sau <strong class="ep-cd-text">${M.escapeHtml(cdDetail.label)}</strong></span><span class="ep-ws-cd-sep">·</span>${dateBtnHtml}</div>`
            : `<div class="ep-ws-countdown"><span>🕒</span>${dateBtnHtml}</div>`
      }
      ${datePopoverHtml}
    </div>
  `;

  const modeTabs = [
    { id: "practice", icon: "◫", label: "Luyện tập" },
    { id: "wrong", icon: "↺", label: "Ôn tập câu sai", badge: live.dueWrongCount },
    { id: "exam", icon: "⏱", label: "Thi thử" },
    { id: "stats", icon: "📊", label: "Thống kê" }
  ];

  const modeDescMap = {
    practice: "Luyện tập: chọn xong là hiện đáp án, giải thích và nguồn slide ngay. Đổi chế độ ở thanh tab phía trên.",
    wrong: "Ôn tập câu sai: tập trung các câu làm sai hoặc đã đánh dấu gần đây.",
    exam: "Thi thử: làm hết rồi nộp bài, đáp án hiện một lần lúc chấm điểm. Đổi chế độ ở thanh tab phía trên.",
    stats: "Thống kê: theo dõi tỷ lệ đúng, tốc độ làm bài và tiến độ từng chuyên đề."
  };

  const modeTabsHtml = modeTabs
    .map(
      (m) => `
    <button type="button" class="ep-mode-tab ${T9.s.examPrepMode === m.id ? "active" : ""}" data-ep-mode="${m.id}">
      <span aria-hidden="true">${m.icon}</span>
      <span>${m.label}</span>
      ${typeof m.badge === "number" ? `<span class="ep-mode-badge mono">${m.badge}</span>` : ""}
    </button>
  `
    )
    .join("");

  const filteredLessons = T9.s.examPrepSearch.trim()
    ? lessons.filter((l) => l.title.toLowerCase().includes(T9.s.examPrepSearch.trim().toLowerCase()))
    : lessons;

  const getShortLessonLabel = (l) => {
    if (/^phụ lục/i.test(l.title)) return "Phụ lục";
    const m = /^(Bài\s*\d+)/i.exec(l.title);
    return m ? m[1] : l.title;
  };

  const bankMcqs = T9.ExamPrepBank.getSubjectData(subject.id).mcqs || [];
  const unassignedCount = bankMcqs.filter((q) => !q.skipLessonMatch && T9.resolveMcqLessonNum(q, lessons) === 0).length;
  const lessonStatsMap = new Map(lessons.map((l) => [l.num, T9.getLessonLiveStats(subject, l)]));
  const selectedLessonsTotal = lessons
    .filter((l) => T9.s.examPrepSelectedLessons.has(l.num))
    .reduce((sum, l) => sum + ((lessonStatsMap.get(l.num) || {}).total || 0), 0);

  const assignBarHtml =
    unassignedCount > 0 && lessons.length > 0
      ? `
      <div class="ep-assign-bar">
        <span class="ep-assign-label">Có <strong class="mono">${unassignedCount}</strong> câu chưa gán bài → Gán vào:</span>
        <select id="ep-assign-lesson-select" class="select-control" aria-label="Chọn bài để gán câu hỏi">
          ${lessons.map((l) => `<option value="${l.num}" ${l.num === 13 ? "selected" : ""}>${M.escapeHtml(l.title)}</option>`).join("")}
        </select>
        <button type="button" class="btn btn-sm btn-primary" id="btn-ep-assign-lesson">Gán ngay</button>
      </div>
    `
      : "";

  const allDecksMap = new Map();
  bankMcqs.forEach((q) => {
    const grp = T9.resolveMcqDeckGroup(q, lessons);
    if (!grp) return;
    const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
    const mapKey = `${grp}::${deckName}`;
    if (!allDecksMap.has(mapKey)) {
      allDecksMap.set(mapKey, { key: mapKey, name: deckName, group: grp, lessonNum: q.lessonNum || 0, total: 0, done: 0, correct: 0 });
    }
    const d = allDecksMap.get(mapKey);
    d.total++;
    const qp = T9.s.epProgress.qProgress[q.id];
    if (qp && qp.attempts > 0) {
      d.done++;
      if (qp.lastCorrect) d.correct++;
    }
  });
  const allDecksList = Array.from(allDecksMap.values()).map((d) => ({
    ...d,
    status: d.done === 0 ? "todo" : d.done >= d.total ? "done" : "doing"
  }));
  const searchQ = (T9.s.examPrepSearch || "").trim().toLowerCase();
  const visibleDecks = allDecksList.filter((d) => {
    if (T9.s.examPrepFilter !== "all" && d.status !== T9.s.examPrepFilter) return false;
    if (searchQ && !d.name.toLowerCase().includes(searchQ)) return false;
    return true;
  });
  const filterCounts = {
    all: allDecksList.length,
    todo: allDecksList.filter((d) => d.status === "todo").length,
    doing: allDecksList.filter((d) => d.status === "doing").length,
    done: allDecksList.filter((d) => d.status === "done").length
  };
  const selectedDecksTotal = allDecksList
    .filter((d) => T9.s.examPrepSelectedDecks.has(d.name))
    .reduce((acc, d) => acc + d.total, 0);

  const step2Html =
    T9.s.examPrepSource === "by_lesson"
      ? `
      <div class="ep-step-head" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
        <div class="ep-step-title-wrap">
          <span class="ep-step-num">2</span>
          <span class="ep-step-title">BÀI</span>
        </div>
        <div style="display:inline-flex;align-items:center;gap:0.65rem;">
          <span class="ep-selection-info num-tabular">${T9.s.examPrepSelectedLessons.size}/${lessons.length} bài · ${selectedLessonsTotal} câu</span>
          ${lessons.length > 0 ? `<button type="button" class="ep-select-all-link" id="btn-ep-select-all-lessons">${T9.s.examPrepSelectedLessons.size === lessons.length ? "Bỏ chọn" : "Chọn tất cả"}</button>` : ""}
        </div>
      </div>
      ${assignBarHtml}
      ${
        filteredLessons.length > 0
          ? `<div class="ep-lesson-tiles">
              ${filteredLessons
                .map((l) => {
                  const checked = T9.s.examPrepSelectedLessons.has(l.num);
                  const lStats = lessonStatsMap.get(l.num) || { total: 0, done: 0, pct: 0 };
                  return `
                  <label class="ep-lesson-tile ${checked ? "selected" : ""}" title="${M.escapeHtml(l.title)}">
                    <input type="checkbox" data-ep-lesson-pick="${l.num}" ${checked ? "checked" : ""} />
                    <div class="ep-lesson-tile-top">
                      <span class="ep-lesson-tile-name">${M.escapeHtml(getShortLessonLabel(l))}</span>
                      <span class="ep-lesson-tile-dot" aria-hidden="true"></span>
                    </div>
                    <div class="ep-lesson-tile-count num-tabular">${lStats.total} câu</div>
                  </label>
                `;
                })
                .join("")}
            </div>`
          : `<div class="ep-empty-box">Chưa có bài học nào cho môn này.</div>`
      }
    `
      : `
      <div class="ep-step-head">
        <div class="ep-step-title-wrap">
          <span class="ep-step-num">2</span>
          <span class="ep-step-title">ĐỀ</span>
        </div>
      </div>
      <div class="ep-search-row">
        <span class="ep-selection-info num-tabular">${T9.s.examPrepSelectedDecks.size > 0 ? `Đã chọn ${T9.s.examPrepSelectedDecks.size} đề · ${selectedDecksTotal} câu` : `Chưa chọn đề nào (${allDecksList.length} đề khả dụng)`}</span>
        <div class="ep-search-box">
          <span aria-hidden="true">🔍</span>
          <input type="search" id="ep-ws-search" value="${M.escapeHtml(T9.s.examPrepSearch)}" placeholder="Tìm đề..." aria-label="Tìm đề" />
        </div>
      </div>
      <div class="ep-filter-row">
        <div class="ep-filter-pills">
          ${[
            { id: "all", label: "Tất cả", count: filterCounts.all },
            { id: "todo", label: "Chưa làm", count: filterCounts.todo },
            { id: "doing", label: "Đang làm dở", count: filterCounts.doing },
            { id: "done", label: "Đã làm hết", count: filterCounts.done }
          ]
            .map(
              (f) =>
                `<button type="button" class="ep-filter-pill ${T9.s.examPrepFilter === f.id ? "active" : ""}" data-ep-filter="${f.id}">${f.label} <span class="mono">${f.count}</span></button>`
            )
            .join("")}
        </div>
        <button type="button" class="ep-select-all-link" id="btn-ep-select-all">${visibleDecks.length > 0 && visibleDecks.every((d) => T9.s.examPrepSelectedDecks.has(d.name)) ? "Bỏ chọn tất cả" : "Chọn tất cả đề đang hiện"}</button>
      </div>
      <div class="ep-exam-groups">
        ${[
          { id: "past", label: "Đề thi các năm" },
          { id: "pretest", label: "Pretest" },
          { id: "slide", label: "Bài tập slide" },
          { id: "other", label: "Đề và bộ câu hỏi khác" }
        ]
          .map((g) => {
            const groupDecks = visibleDecks.filter((d) => d.group === g.id);
            const isOpen = Boolean(T9.s.examPrepOpenGroups[g.id]);
            const missingPretestLessons =
              g.id === "pretest" && subject.id === "y3-co-xuong-khop" && lessons.length > 0
                ? lessons.filter((l) => !groupDecks.some((d) => d.lessonNum === l.num) && (!searchQ || l.title.toLowerCase().includes(searchQ)))
                : [];
            const decksBodyHtml =
              groupDecks.length > 0 || missingPretestLessons.length > 0
                ? `<div class="ep-exam-deck-list">
                    ${groupDecks
                      .map((d) => {
                        const checked = T9.s.examPrepSelectedDecks.has(d.name);
                        return `
                        <label class="ep-exam-deck-row ${checked ? "selected" : ""}">
                          <input type="checkbox" data-ep-deck-pick="${M.escapeHtml(d.name)}" ${checked ? "checked" : ""} />
                          <span class="ep-exam-deck-name">${M.escapeHtml(d.name)}</span>
                          <span class="ep-exam-deck-meta num-tabular">${d.done}/${d.total} câu</span>
                        </label>
                      `;
                      })
                      .join("")}
                    ${missingPretestLessons
                      .map(
                        (l) => `
                      <div class="ep-exam-deck-row is-empty">
                        <span class="ep-exam-deck-name">${M.escapeHtml(l.title)}</span>
                        <span class="ep-exam-deck-meta">Chưa có pretest</span>
                      </div>
                    `
                      )
                      .join("")}
                  </div>`
                : `Chưa có đề nào trong mục này.`;
            const allGroupSelected = groupDecks.length > 0 && groupDecks.every((d) => T9.s.examPrepSelectedDecks.has(d.name));
            const someGroupSelected = groupDecks.some((d) => T9.s.examPrepSelectedDecks.has(d.name));
            return `
            <div class="ep-exam-group ${isOpen ? "open" : ""}">
              <div class="ep-exam-group-head" data-ep-group="${g.id}" role="button" tabindex="0" aria-expanded="${isOpen ? "true" : "false"}">
                <span class="ep-exam-group-left">
                  <button
                    type="button"
                    class="ep-exam-group-check ${allGroupSelected ? "is-checked" : someGroupSelected ? "is-indeterminate" : ""}"
                    data-ep-group-check="${g.id}"
                    ${groupDecks.length === 0 ? "disabled" : ""}
                    aria-label="Chọn tất cả đề trong mục ${g.label}"
                    title="${groupDecks.length === 0 ? "Chưa có đề trong mục này" : allGroupSelected ? "Bỏ chọn tất cả đề trong mục này" : "Chọn tất cả đề trong mục này"}"
                  ></button>
                  <strong>${g.label}</strong>
                  <span class="ep-exam-group-count mono">${groupDecks.length} đề</span>
                </span>
                <span class="ep-exam-group-chev" aria-hidden="true"></span>
              </div>
              ${isOpen ? `<div class="ep-exam-group-body">${decksBodyHtml}</div>` : ""}
            </div>
          `;
          })
          .join("")}
      </div>
    `;

  const glandsCardHtml =
    glands.length > 0
      ? `
      <section class="ep-ws-card">
        <div class="ep-ws-card-head">
          <h3 class="ep-ws-card-title">BẢN ĐỒ TUYẾN</h3>
        </div>
        <div class="ep-gland-layout">
          <div class="ep-gland-diagram">${T9.renderEndocrineMapSvg(T9.s.examPrepSelectedGland)}</div>
          <div class="ep-gland-list">
            ${glands
              .map((g) => {
                const active = T9.s.examPrepSelectedGland === g.id;
                return `
                <button type="button" class="ep-gland-row ${active ? "active" : ""}" data-ep-gland="${g.id}">
                  <div class="ep-gland-row-info">
                    <div class="ep-gland-row-name">${M.escapeHtml(g.name)}</div>
                    <div class="ep-gland-row-sub">${M.escapeHtml(g.lessonLabel)} · 0/0 câu</div>
                  </div>
                  <span class="ep-gland-row-pct mono" style="color: ${g.color};">0%</span>
                </button>
              `;
              })
              .join("")}
          </div>
        </div>
        <p class="ep-gland-note">Bấm một tuyến để luyện các bài của tuyến đó, câu đang sai lên trước.</p>
      </section>
    `
      : "";

  const lessonsProgressHtml =
    lessons.length > 0
      ? lessons
          .map((l) => {
            const lStats = lessonStatsMap.get(l.num) || { total: 0, done: 0, pct: 0 };
            const barPct = lStats.total > 0 ? Math.round((lStats.done / lStats.total) * 100) : 0;
            return `
        <div class="ep-lesson-row">
          <div class="ep-lesson-row-title">${M.escapeHtml(l.title)}</div>
          <div class="ep-lesson-row-bar"><span style="width: ${barPct}%"></span></div>
          <div class="ep-lesson-row-num mono"><strong>${lStats.done}</strong>/${lStats.total}</div>
          <div class="ep-lesson-row-pct mono">${lStats.pct}%</div>
        </div>
      `;
          })
          .join("")
      : `<div class="ep-empty-box" style="margin-top: 0.75rem;">Chưa có danh sách bài học cho môn này.</div>`;

  const selStats = T9.computeExamPrepSelectionStats(subject);

  return `
    <div class="ep-workspace" data-theme="${M.escapeHtml(subject.theme || "amber")}">
      <div class="ep-ws-header">
        <div class="ep-ws-header-left">
          <button type="button" class="ep-ws-back-btn" id="btn-ep-back" aria-label="Quay lại danh sách môn">‹</button>
          <div class="ep-ws-subject-icon">${T9.getExamPrepIconSvg(subject.icon)}</div>
          <div>
            <h1 class="ep-ws-title">${M.escapeHtml(subject.title)}</h1>
            <div class="ep-ws-subtitle">${M.escapeHtml(subtitleText)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
          ${!subject.isOsce ? `<button type="button" class="btn btn-sm" id="btn-ep-header-import" title="Nhập file .tsv hoặc .zip câu hỏi">📥 Nhập .tsv / .zip</button>` : ""}
          ${countdownPillHtml}
        </div>
      </div>

      <div class="ep-ws-kpis">
        <div class="ep-ws-kpi">
          <div class="ep-ws-kpi-val mono">${live.totalMcq}</div>
          <div class="ep-ws-kpi-label">Tổng số ${unitLabel}</div>
        </div>
        <div class="ep-ws-kpi">
          <div class="ep-ws-kpi-val mono">${live.doneMcq}</div>
          <div class="ep-ws-kpi-label">Đã làm</div>
        </div>
        <div class="ep-ws-kpi is-emerald">
          <div class="ep-ws-kpi-val mono">${live.correctMcq} <small>${live.avgAcc}%</small></div>
          <div class="ep-ws-kpi-label">Đúng (lần gần nhất)</div>
        </div>
        <div class="ep-ws-kpi is-rose is-actionable" role="button" tabindex="0" data-ep-mode="wrong" aria-label="Ôn tập câu đang sai">
          <div class="ep-ws-kpi-val mono">${live.wrongMcq}</div>
          <div class="ep-ws-kpi-foot">
            <div class="ep-ws-kpi-label">Đang sai</div>
            <span class="ep-ws-kpi-chev" aria-hidden="true">›</span>
          </div>
        </div>
        <div class="ep-ws-kpi is-amber is-actionable" role="button" tabindex="0" data-ep-quick="flagged" aria-label="Ôn tập câu đã đánh dấu">
          <div class="ep-ws-kpi-val mono">${live.flaggedMcq}</div>
          <div class="ep-ws-kpi-foot">
            <div class="ep-ws-kpi-label">Đã đánh dấu</div>
            <span class="ep-ws-kpi-chev" aria-hidden="true">›</span>
          </div>
        </div>
        <div class="ep-ws-kpi is-blue">
          <div class="ep-ws-kpi-val mono">${live.notedMcq}</div>
          <div class="ep-ws-kpi-label">Có ghi chú</div>
        </div>
      </div>

      <div class="ep-mode-bar" role="tablist" aria-label="Chế độ ôn tập">
        <span class="ep-mode-indicator" aria-hidden="true"></span>
        ${modeTabsHtml}
      </div>

      ${
        T9.s.examPrepMode === "wrong"
          ? T9.renderExamPrepWrongReviewView(subject, lessons)
          : T9.s.examPrepMode === "stats"
            ? T9.renderExamPrepStatsView(subject, lessons)
            : `

      ${(() => {
        if (T9.s.examPrepMode !== "practice") return "";
        const roadmap = T9.computeExamPrepRoadmap(subject, schedDetail);
        const tabStats = T9.computeTab9Stats(subject.id);
        const weakest = tabStats.weakestLessons && tabStats.weakestLessons[0];
        const wrongCount = tabStats.wrongLatestCount;
        const unseenCount = roadmap.unseenCount;
        return `
        <div class="ep-practice-extras is-entering">
          <section class="ep-ws-card">
            <div class="ep-roadmap-head">
              <h2 class="ep-ws-card-title">LỘ TRÌNH TỚI NGÀY THI</h2>
              <span class="ep-roadmap-days-left num-tabular">${isDetailDone ? "✓ Đã thi xong" : cdDetail ? `Còn ${M.escapeHtml(cdDetail.label)}` : "Chưa có lịch thi"}</span>
            </div>
            <div class="ep-roadmap-grid">
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val num-tabular">${roadmap.newTodayCount}</div>
                <div class="ep-roadmap-label">câu mới hôm nay</div>
              </div>
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val num-tabular">${roadmap.dueCount}</div>
                <div class="ep-roadmap-label">câu đến hạn ôn</div>
              </div>
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val num-tabular">${roadmap.unseenCount}</div>
                <div class="ep-roadmap-label">câu chưa làm</div>
              </div>
            </div>
            <div class="ep-roadmap-foot">
              <div class="ep-roadmap-track-wrap">
                <div class="ep-roadmap-bars" aria-hidden="true">
                  ${Array.from({ length: 24 }, (_, idx) => `<span class="ep-roadmap-bar ${idx === 0 ? "is-today" : idx >= 22 ? "is-review" : ""}"></span>`).join("")}
                </div>
                <div class="ep-roadmap-captions">
                  <span>Hôm nay</span>
                  <span>2 ngày cuối chỉ ôn lại</span>
                </div>
              </div>
              <button type="button" class="btn ep-roadmap-cta" data-ep-quick="today-roadmap" ${roadmap.todayTotal === 0 ? "disabled" : ""}>Làm ${roadmap.firstBatchCount} câu đầu của hôm nay</button>
            </div>
          </section>

          <div>
            <h3 class="ep-quick-heading">LUYỆN NHANH MỘT CHẠM</h3>
            <div class="ep-quick-cards">
              <button type="button" class="ep-quick-card" data-ep-quick="wrong" ${wrongCount === 0 ? "disabled" : ""}>
                <span class="ep-quick-card-icon is-rose" aria-hidden="true">✕</span>
                <span class="ep-quick-card-body">
                  <strong>Sửa câu đang sai</strong>
                  <small class="num-tabular">${wrongCount} câu đang sai</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
              <button type="button" class="ep-quick-card" data-ep-quick="weakest" ${!weakest ? "disabled" : ""}>
                <span class="ep-quick-card-icon is-amber" aria-hidden="true">⚠</span>
                <span class="ep-quick-card-body">
                  <strong>Bài yếu nhất: ${weakest ? M.escapeHtml(getShortLessonLabel({ title: weakest.title })) : "—"}</strong>
                  <small class="num-tabular">${weakest ? `${weakest.wrongLatest} câu sai · ${weakest.latestAccuracyPct !== null ? `${weakest.latestAccuracyPct}%` : "—"} đúng` : "Chưa có dữ liệu làm bài"}</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
              <button type="button" class="ep-quick-card" data-ep-quick="unseen" ${unseenCount === 0 ? "disabled" : ""}>
                <span class="ep-quick-card-icon is-blue" aria-hidden="true">✦</span>
                <span class="ep-quick-card-body">
                  <strong>Câu chưa làm</strong>
                  <small class="num-tabular">${unseenCount} câu chưa làm</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
            </div>
          </div>
        </div>
      `;
      })()}

      <div class="ep-ws-grid">
        <div class="ep-ws-col-left">
          <section class="ep-ws-card">
            <div class="ep-ws-card-head">
              <div>
                <h2 class="ep-ws-card-title">TẠO BÀI LÀM</h2>
                <p class="ep-ws-card-desc">${M.escapeHtml(modeDescMap[T9.s.examPrepMode] || modeDescMap.exam)}</p>
              </div>
              <button type="button" class="btn btn-sm" id="btn-ep-collapse-builder">${T9.s.examPrepBuilderCollapsed ? "⇄ Mở rộng" : "⇄ Thu gọn"}</button>
            </div>

            ${
              T9.s.examPrepBuilderCollapsed
                ? ""
                : `
              <div class="ep-step-block">
                <div class="ep-step-head">
                  <div class="ep-step-title-wrap">
                    <span class="ep-step-num">1</span>
                    <span class="ep-step-title">LẤY CÂU HỎI TỪ</span>
                  </div>
                </div>
                <div class="ep-source-grid">
                  <button type="button" class="ep-source-card ${T9.s.examPrepSource === "by_lesson" ? "active" : ""}" data-ep-source="by_lesson">
                    <span class="ep-source-icon" aria-hidden="true">◫</span>
                    <span>
                      <strong>Theo bài</strong>
                      <small>Chọn bài, trộn đều câu</small>
                    </span>
                  </button>
                  <button type="button" class="ep-source-card ${T9.s.examPrepSource === "by_exam" ? "active" : ""}" data-ep-source="by_exam">
                    <span class="ep-source-icon" aria-hidden="true">📄</span>
                    <span>
                      <strong>Theo đề</strong>
                      <small>Làm lại đề đã có</small>
                    </span>
                  </button>
                  <button type="button" class="ep-source-card full ${T9.s.examPrepSource === "like_real" ? "active" : ""}" data-ep-source="like_real">
                    <span class="ep-source-icon" aria-hidden="true">🎓</span>
                    <span>
                      <strong>Như đề thật</strong>
                      <small>Cùng số câu, cùng tỷ trọng từng bài như đề các khóa trước</small>
                    </span>
                  </button>
                </div>

                <div class="ep-or-divider"><span>Hoặc ôn lại</span></div>

                <div class="ep-quick-review-grid">
                  <button type="button" class="ep-quick-pill is-rose" data-ep-quick="wrong"><span>⊗ Đang sai</span><strong class="num-tabular">${live.wrongMcq}</strong></button>
                  <button type="button" class="ep-quick-pill is-amber" data-ep-quick="flagged"><span>⚑ Đánh dấu</span><strong class="num-tabular">${live.flaggedMcq}</strong></button>
                  <button type="button" class="ep-quick-pill is-blue" data-ep-quick="notes"><span>💬 Có ghi chú</span><strong class="num-tabular">${live.notedMcq}</strong></button>
                  <button type="button" class="ep-quick-pill" data-ep-quick="unseen"><span>🕒 Chưa làm</span><strong class="num-tabular">${Math.max(0, live.totalMcq - live.doneMcq)}</strong></button>
                </div>
              </div>

              <div class="ep-step-block">${step2Html}</div>

              <div class="ep-step-block">
                <div class="ep-step-head">
                  <div class="ep-step-title-wrap">
                    <span class="ep-step-num">3</span>
                    <span class="ep-step-title">SỐ CÂU</span>
                  </div>
                </div>
                ${(() => {
                  const maxQ = selStats.maxAvailable;
                  const curQ = maxQ === 0 ? 0 : T9.s.examPrepQuestionLimit > 0 ? Math.min(T9.s.examPrepQuestionLimit, maxQ) : maxQ;
                  const isMax = maxQ > 0 && curQ === maxQ;
                  const countSub =
                    maxQ === 0
                      ? "Chưa có câu phù hợp, hãy đổi phạm vi bên trên"
                      : isMax
                        ? `Tất cả ${maxQ} ${unitLabel} khả dụng`
                        : `Giới hạn ${curQ} / ${maxQ} ${unitLabel} khả dụng`;
                  return `
                <div class="ep-count-box">
                  <div class="ep-count-big num-tabular" id="ep-count-big-val">${curQ} <small>${unitLabel}</small></div>
                  <div class="ep-count-sub num-tabular" id="ep-count-sub-val">${countSub}</div>
                  <div class="ep-count-slider-row">
                    <button type="button" class="ep-count-step-btn" id="btn-ep-count-minus" ${maxQ === 0 || curQ <= 1 ? "disabled" : ""} aria-label="Giảm số câu">−</button>
                    <input type="range" id="ep-count-range" min="${maxQ > 0 ? 1 : 0}" max="${maxQ}" value="${curQ}" ${maxQ === 0 ? "disabled" : ""} class="ep-count-range" aria-label="Số câu" />
                    <button type="button" class="ep-count-step-btn" id="btn-ep-count-plus" ${maxQ === 0 || curQ >= maxQ ? "disabled" : ""} aria-label="Tăng số câu">+</button>
                  </div>
                  <button type="button" class="ep-max-pill ${isMax ? "active" : ""}" id="btn-ep-count-max" ${maxQ === 0 ? "disabled" : ""}>Max (${maxQ})</button>
                </div>`;
                })()}
              </div>

              <div class="ep-step-block">
                <div class="ep-step-head">
                  <div class="ep-step-title-wrap">
                    <span class="ep-step-num">4</span>
                    <span class="ep-step-title">TÙY CHỌN</span>
                  </div>
                </div>
                <div class="ep-options-card">
                  ${
                    T9.s.examPrepMode === "practice"
                      ? ""
                      : `
                    <div class="ep-option-row">
                      <div>
                        <strong>Thời gian làm bài</strong>
                        <small>Để 0 nếu không giới hạn</small>
                      </div>
                      <div class="ep-time-input-wrap">
                        <input type="number" id="ep-opt-time" min="0" max="300" value="${T9.s.examPrepOptions.timeLimit}" class="input-control num-tabular ep-time-input" aria-label="Thời gian làm bài (phút)" />
                        <span>phút</span>
                      </div>
                    </div>
                  `
                  }
                  <label class="ep-option-row ep-option-toggle">
                    <div>
                      <strong>Xáo trộn thứ tự câu</strong>
                      <small>Câu hỏi ra theo thứ tự khác mỗi lần</small>
                    </div>
                    <input type="checkbox" id="ep-opt-shuffle-q" class="switch-input" ${T9.s.examPrepOptions.shuffleQ ? "checked" : ""} />
                  </label>
                  <label class="ep-option-row ep-option-toggle">
                    <div>
                      <strong>Xáo trộn đáp án</strong>
                      <small>Trừ câu kiểu "A và B đúng"</small>
                    </div>
                    <input type="checkbox" id="ep-opt-shuffle-a" class="switch-input" ${T9.s.examPrepOptions.shuffleA ? "checked" : ""} />
                  </label>
                  <label class="ep-option-row ep-option-toggle">
                    <div>
                      <strong>Ưu tiên câu cần ôn</strong>
                      <small>Câu sai, đánh dấu, chưa làm lên trước</small>
                    </div>
                    <input type="checkbox" id="ep-opt-prioritize" class="switch-input" ${T9.s.examPrepOptions.prioritizeReview ? "checked" : ""} />
                  </label>
                </div>

                ${
                  T9.s.examPrepOptions.prioritizeReview
                    ? `
                  <div class="ep-priority-panel">
                    ${EXAM_PREP_RULE_CONFIG.priorityRules
                      .map((rule) => {
                        const matchCount =
                          rule.key === "flaggedRule"
                            ? selStats.flaggedMatch
                            : rule.key === "wrongRule"
                              ? selStats.wrongMatch
                              : selStats.unseenMatch;
                        const takeCount =
                          rule.key === "flaggedRule"
                            ? selStats.flaggedTake
                            : rule.key === "wrongRule"
                              ? selStats.wrongTake
                              : selStats.unseenTake;
                        const curVal = T9.s.examPrepOptions[rule.key];
                        return `
                        <div class="ep-priority-row">
                          <div class="ep-priority-left">
                            <span class="ep-priority-num ${rule.cls}">${rule.num}</span>
                            <div>
                              <strong>${M.escapeHtml(rule.title)}</strong>
                              <small class="num-tabular">${matchCount} câu phù hợp · bài này lấy ${takeCount}</small>
                            </div>
                          </div>
                          <select class="select-control ep-priority-select" data-ep-rule-select="${rule.key}" aria-label="Ưu tiên ${M.escapeHtml(rule.title.toLowerCase())}">
                            ${rule.options.map((opt) => `<option value="${opt.value}" ${curVal === opt.value ? "selected" : ""}>${M.escapeHtml(opt.label)}</option>`).join("")}
                          </select>
                        </div>
                      `;
                      })
                      .join("")}
                    <label class="ep-option-row ep-option-toggle" style="border-radius:12px;border:1px solid var(--glass-border);background:var(--bg-surface-subtle);">
                      <div>
                        <strong>Chỉ lấy câu ưu tiên</strong>
                        <small>Không đủ thì bù câu khác cho đủ số câu</small>
                      </div>
                      <input type="checkbox" id="ep-opt-only-priority" class="switch-input" ${T9.s.examPrepOptions.onlyPriority ? "checked" : ""} />
                    </label>
                  </div>
                `
                    : ""
                }
              </div>

              <div class="ep-start-bar">
                <div class="ep-start-info">
                  <strong class="num-tabular">${selStats.selectedCount}</strong>
                  <div>
                    <div class="ep-start-title">câu sẽ được chọn</div>
                    <div class="ep-start-sub">${T9.s.examPrepMode === "practice" ? "Luyện tập · hiện đáp án ngay sau mỗi câu" : `${T9.s.examPrepMode === "exam" ? "Thi thử" : "Ôn tập"} · ${T9.s.examPrepOptions.timeLimit > 0 ? `${T9.s.examPrepOptions.timeLimit} phút` : "Không giới hạn"}`}</div>
                  </div>
                </div>
                <button type="button" class="btn btn-primary ep-start-btn" id="btn-ep-start-quiz" ${selStats.selectedCount === 0 ? "disabled" : ""}>${T9.s.examPrepMode === "practice" ? "Bắt đầu luyện →" : "Bắt đầu thi →"}</button>
              </div>
              ${
                selStats.selectedCount === 0
                  ? `<div class="ep-start-hint">Không có câu nào khớp lựa chọn. Hãy chọn thêm bài hoặc đề.</div>`
                  : ""
              }
            `
            }
          </section>
        </div>

        <div class="ep-ws-col-right">
          ${glandsCardHtml}
          <section class="ep-ws-card">
            <div class="ep-ws-card-head">
              <h3 class="ep-ws-card-title">TIẾN ĐỘ THEO BÀI</h3>
            </div>
            <div class="ep-lesson-summary-grid">
              <div class="ep-lesson-sum-box">
                <div class="ep-lesson-sum-val mono">0<small>/0</small></div>
                <div class="ep-lesson-sum-label">Câu đã làm</div>
              </div>
              <div class="ep-lesson-sum-box is-emerald">
                <div class="ep-lesson-sum-val mono">0%</div>
                <div class="ep-lesson-sum-label">Tỷ lệ đúng</div>
              </div>
              <div class="ep-lesson-sum-box">
                <div class="ep-lesson-sum-val mono">0<small>/${lessons.length}</small></div>
                <div class="ep-lesson-sum-label">Bài đã học</div>
              </div>
            </div>
            <div class="ep-lesson-list">${lessonsProgressHtml}</div>
            <div class="ep-lesson-legend">
              <span><i class="dot-ok"></i> Đúng</span>
              <span><i class="dot-err"></i> Sai</span>
              <span><i class="dot-idle"></i> Chưa làm</span>
            </div>
            <div class="ep-lesson-footnote">% là tỷ lệ đúng trên số câu đã làm, tính theo lần làm gần nhất.</div>
          </section>
        </div>
      </div>
      `
      }
    </div>
  `;
}

function renderExamPrep() {
  const root = document.getElementById("exam-prep-root");
  if (!root) return;

  const subjects = EXAM_PREP_CATALOG[T9.s.examPrepYear] || [];
  if (T9.s.examPrepActiveSubjectId) {
    const activeSub = subjects.find((s) => s.id === T9.s.examPrepActiveSubjectId);
    if (activeSub) {
      root.innerHTML = renderExamPrepSubjectDetail(activeSub);
      if (typeof M.syncModeBarIndicator === "function") M.syncModeBarIndicator();
      if (typeof M.syncStatsSubIndicator === "function") M.syncStatsSubIndicator();
      M.ExamCountdownEngine.tick();
      return;
    }
    T9.s.examPrepActiveSubjectId = null;
  }
  const isSubjectDone = (s) => M.resolveSubjectSchedule(s).isCompleted;
  const activeSubjects = subjects.filter((s) => !isSubjectDone(s));
  const completedSubjects = subjects.filter((s) => isSubjectDone(s));

  const yearPillsHtml = EXAM_PREP_YEARS.map((y) => {
    const count = (EXAM_PREP_CATALOG[y] || []).length;
    const isActive = y === T9.s.examPrepYear;
    return `
      <button type="button" class="exam-prep-year-pill ${isActive ? "active" : ""}" data-ep-year="${y}">
        <span>${y}</span>
        ${count > 0 ? `<span class="exam-prep-year-count">${count}</span>` : ""}
      </button>
    `;
  }).join("");

  const summaryText = subjects.length
    ? `${activeSubjects.length} môn đang ôn · ${completedSubjects.length} đã thi`
    : "Chưa có môn học";

  const activeGridHtml = activeSubjects.length
    ? `<div class="exam-prep-grid">${activeSubjects.map(renderExamPrepCard).join("")}</div>`
    : `<div class="empty-state" style="padding: 2.6rem 1rem;">
         <div style="font-weight: 800; color: #f8fafc; font-size: 1.02rem; margin-bottom: 0.35rem;">Chưa có môn ôn tập cho ${M.escapeHtml(T9.s.examPrepYear)}</div>
         <div style="font-size: 0.87rem; color: var(--text-muted);">Bạn có thể chọn <strong>Y3</strong> hoặc gửi thêm danh sách môn / bộ đề cho ${M.escapeHtml(T9.s.examPrepYear)}.</div>
       </div>`;

  const completedSectionHtml = completedSubjects.length
    ? `
      <div class="exam-prep-divider-row">
        <button type="button" class="exam-prep-toggle-done" id="btn-ep-toggle-done">
          <span class="exam-prep-chevron ${T9.s.examPrepShowCompleted ? "open" : ""}">›</span>
          <span>Đã thi xong</span>
        </button>
        <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 700;">${completedSubjects.length} môn</span>
      </div>
      ${T9.s.examPrepShowCompleted ? `<div class="exam-prep-grid">${completedSubjects.map(renderExamPrepCard).join("")}</div>` : ""}
    `
    : "";

  root.innerHTML = `
    <div class="exam-prep-hero">
      <div>
        <span class="exam-prep-hero-kicker">🩺 Kho ôn tập &amp; luyện đề Y khoa</span>
        <h1 class="exam-prep-hero-title">Bạn đang học năm mấy?</h1>
        <p class="exam-prep-hero-sub">Chọn năm học, sau đó chọn môn để vào ôn.</p>
      </div>
    </div>

    <div class="exam-prep-shell">
      <div class="exam-prep-topbar">
        <div class="exam-prep-year-bar" role="tablist" aria-label="Chọn năm học">
          ${yearPillsHtml}
        </div>
        <div class="exam-prep-summary-chip">${summaryText}</div>
      </div>
      ${activeGridHtml}
      ${completedSectionHtml}
    </div>
  `;
  M.LiquidTabGroup.syncAll(false);
  M.ExamCountdownEngine.tick();
}


const CardPageMorph = {
  state: {
    activeAnim: null,
    activeFade: null,
    activeVT: null,
    activeTimer: null,
    activeRenderTimer: null,
    activeShell: null,
    prevOverflow: ""
  },
  abortActive() {
    const s = this.state;
    if (s.activeTimer) {
      clearTimeout(s.activeTimer);
      s.activeTimer = null;
    }
    if (s.activeRenderTimer) {
      clearTimeout(s.activeRenderTimer);
      s.activeRenderTimer = null;
    }
    if (s.activeAnim) {
      try { s.activeAnim.cancel(); } catch (_e) {}
      s.activeAnim = null;
    }
    if (s.activeFade) {
      try { s.activeFade.cancel(); } catch (_e) {}
      s.activeFade = null;
    }
    if (s.activeVT) {
      try { s.activeVT.skipTransition(); } catch (_e) {}
      s.activeVT = null;
    }
    if (s.activeShell) {
      s.activeShell.remove();
      s.activeShell = null;
    }
    document.body.classList.remove("is-morphing-page");
    if (document.body.style.overflow === "hidden") {
      document.body.style.overflow = s.prevOverflow || "";
    }
    document.querySelectorAll("[style*='ep-morph-shell']").forEach((el) => {
      el.style.viewTransitionName = "";
    });
    document.querySelectorAll("#exam-prep-root .exam-prep-card").forEach((c) => {
      c.classList.remove("is-morph-press", "is-morph-sibling-out");
    });
  },
  open(cardEl, subject, onRender) {
    this.abortActive();
    if (!cardEl || M.prefersReducedMotion() || typeof HTMLElement.prototype.animate !== "function") {
      onRender();
      const ws = document.querySelector("#exam-prep-root .ep-workspace");
      if (ws && M.prefersReducedMotion() && typeof ws.animate === "function") {
        ws.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, easing: "ease-out" });
      } else if (ws) {
        M.DepthTabPanel.reveal(ws, 1);
      }
      return;
    }

    if (typeof document.startViewTransition === "function") {
      document.body.classList.add("is-morphing-page");
      document.documentElement.dataset.vtDir = "open";
      cardEl.style.viewTransitionName = "ep-morph-shell";
      const vt = document.startViewTransition(() => {
        cardEl.style.viewTransitionName = "";
        onRender();
        window.scrollTo(0, 0);
        const ws = document.querySelector("#exam-prep-root .ep-workspace");
        if (ws) {
          ws.style.viewTransitionName = "ep-morph-shell";
          ws.classList.add("ep-ws-reveal-stagger");
        }
      });
      this.state.activeVT = vt;
      const finishVtOpen = () => {
        if (this.state.activeVT === vt) this.state.activeVT = null;
        document.body.classList.remove("is-morphing-page");
        delete document.documentElement.dataset.vtDir;
        const ws = document.querySelector("#exam-prep-root .ep-workspace");
        if (ws) ws.style.viewTransitionName = "";
      };
      this.state.activeTimer = setTimeout(finishVtOpen, 480);
      vt.finished.finally(() => {
        if (this.state.activeTimer) {
          clearTimeout(this.state.activeTimer);
          this.state.activeTimer = null;
        }
        finishVtOpen();
      });
      return;
    }

    const rect = cardEl.getBoundingClientRect();
    const vw = Math.max(window.innerWidth, 1);
    const vh = Math.max(window.innerHeight, 1);
    cardEl.classList.add("is-morph-press");
    document.querySelectorAll("#exam-prep-root .exam-prep-card").forEach((c) => {
      if (c !== cardEl) c.classList.add("is-morph-sibling-out");
    });

    this.state.prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("is-morphing-page");

    const shell = document.createElement("div");
    shell.className = "ep-flip-shell";
    shell.style.willChange = "transform, opacity";
    shell.innerHTML = `<div class="ep-flip-shell-head">${T9.getExamPrepIconSvg(subject.icon)}<span>${M.escapeHtml(subject.title)}</span></div>`;
    const sx = rect.width / vw;
    const sy = rect.height / vh;
    const initTransform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${sx}, ${sy})`;
    shell.style.transform = initTransform;
    document.body.appendChild(shell);
    this.state.activeShell = shell;
    void shell.offsetWidth;

    const cleanup = () => {
      if (this.state.activeShell === shell) this.state.activeShell = null;
      if (this.state.activeTimer) {
        clearTimeout(this.state.activeTimer);
        this.state.activeTimer = null;
      }
      shell.style.willChange = "auto";
      shell.remove();
      document.body.classList.remove("is-morphing-page");
      document.body.style.overflow = this.state.prevOverflow || "";
    };
    this.state.activeTimer = setTimeout(cleanup, 520);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.state.activeShell !== shell) return;
        const anim = shell.animate(
          [
            { transform: initTransform, opacity: 0.96 },
            { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 }
          ],
          { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        );
        this.state.activeAnim = anim;
        this.state.activeRenderTimer = setTimeout(() => {
          this.state.activeRenderTimer = null;
          onRender();
          window.scrollTo(0, 0);
          const ws = document.querySelector("#exam-prep-root .ep-workspace");
          if (ws) ws.classList.add("ep-ws-reveal-stagger");
        }, 220);

        anim.onfinish = () => {
          const fade = shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-out" });
          this.state.activeFade = fade;
          fade.onfinish = cleanup;
          fade.oncancel = cleanup;
        };
        anim.oncancel = cleanup;
      });
    });
  },
  close(subjectId, onRender) {
    this.abortActive();
    const ws = document.querySelector("#exam-prep-root .ep-workspace");
    if (!ws || M.prefersReducedMotion() || typeof HTMLElement.prototype.animate !== "function") {
      onRender();
      return;
    }

    if (typeof document.startViewTransition === "function") {
      document.body.classList.add("is-morphing-page");
      document.documentElement.dataset.vtDir = "close";
      ws.style.viewTransitionName = "ep-morph-shell";
      const vt = document.startViewTransition(() => {
        ws.style.viewTransitionName = "";
        onRender();
        const targetBtn = document.querySelector(`#exam-prep-root button[data-ep-open="${subjectId}"]`);
        const targetCard = targetBtn ? targetBtn.closest(".exam-prep-card") : null;
        if (targetCard) targetCard.style.viewTransitionName = "ep-morph-shell";
      });
      this.state.activeVT = vt;
      const finishVtClose = () => {
        if (this.state.activeVT === vt) this.state.activeVT = null;
        document.body.classList.remove("is-morphing-page");
        delete document.documentElement.dataset.vtDir;
        document.querySelectorAll("[style*='ep-morph-shell']").forEach((el) => {
          el.style.viewTransitionName = "";
        });
      };
      this.state.activeTimer = setTimeout(finishVtClose, 380);
      vt.finished.finally(() => {
        if (this.state.activeTimer) {
          clearTimeout(this.state.activeTimer);
          this.state.activeTimer = null;
        }
        finishVtClose();
      });
      return;
    }

    this.state.prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("is-morphing-page");
    const fadeOut = ws.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.985)" }], {
      duration: 90,
      easing: "ease-in"
    });
    this.state.activeFade = fadeOut;
    fadeOut.onfinish = () => {
      onRender();
      const targetBtn = document.querySelector(`#exam-prep-root button[data-ep-open="${subjectId}"]`);
      const targetCard = targetBtn ? targetBtn.closest(".exam-prep-card") : null;
      if (!targetCard) {
        document.body.classList.remove("is-morphing-page");
        document.body.style.overflow = this.state.prevOverflow || "";
        return;
      }
      const rect = targetCard.getBoundingClientRect();
      const vw = Math.max(window.innerWidth, 1);
      const vh = Math.max(window.innerHeight, 1);
      const shell = document.createElement("div");
      shell.className = "ep-flip-shell";
      shell.style.willChange = "transform, opacity";
      shell.style.transform = "translate3d(0, 0, 0) scale(1, 1)";
      document.body.appendChild(shell);
      this.state.activeShell = shell;
      void shell.offsetWidth;

      const cleanup = () => {
        if (this.state.activeShell === shell) this.state.activeShell = null;
        if (this.state.activeTimer) {
          clearTimeout(this.state.activeTimer);
          this.state.activeTimer = null;
        }
        shell.style.willChange = "auto";
        shell.remove();
        document.body.classList.remove("is-morphing-page");
        document.body.style.overflow = this.state.prevOverflow || "";
      };
      this.state.activeTimer = setTimeout(cleanup, 340);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.state.activeShell !== shell) return;
          const anim = shell.animate(
            [
              { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 0.92 },
              { transform: `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / vw}, ${rect.height / vh})`, opacity: 0 }
            ],
            { duration: 275, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
          );
          this.state.activeAnim = anim;
          anim.onfinish = cleanup;
          anim.oncancel = cleanup;
        });
      });
    };
  }
};

  function bindExamPrepEvents() {
  const examPrepRoot = document.getElementById("exam-prep-root");
  if (examPrepRoot) {
    examPrepRoot.addEventListener("click", (e) => {
      const yearBtn = e.target.closest("button[data-ep-year]");
      if (yearBtn) {
        T9.s.examPrepYear = yearBtn.getAttribute("data-ep-year") || "Y3";
        T9.s.examPrepActiveSubjectId = null;
        renderExamPrep();
        const grid = examPrepRoot.querySelector(".exam-prep-grid");
        if (grid) M.DepthTabPanel.reveal(grid);
        return;
      }
      if (e.target.closest("#btn-ep-toggle-done")) {
        T9.s.examPrepShowCompleted = !T9.s.examPrepShowCompleted;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-back")) {
        const prevId = T9.s.examPrepActiveSubjectId;
        CardPageMorph.close(prevId, () => {
          T9.s.examPrepActiveSubjectId = null;
          T9.s.examPrepSelectedGland = null;
          T9.s.examPrepSearch = "";
          renderExamPrep();
          window.scrollTo(0, 0);
        });
        return;
      }
      const editDateBtn = e.target.closest("[data-ep-edit-date]");
      if (editDateBtn) {
        const sid = editDateBtn.getAttribute("data-ep-edit-date");
        T9.s.examPrepEditingDateSubjectId = T9.s.examPrepEditingDateSubjectId === sid ? null : sid;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-cancel-date")) {
        T9.s.examPrepEditingDateSubjectId = null;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-reset-date")) {
        if (T9.s.examPrepActiveSubjectId && T9.s.examPrepCustomDates[T9.s.examPrepActiveSubjectId]) {
          delete T9.s.examPrepCustomDates[T9.s.examPrepActiveSubjectId];
          T9.saveExamPrepCustomDates();
        }
        T9.s.examPrepEditingDateSubjectId = null;
        renderExamPrep();
        M.showToast("Đã khôi phục ngày thi theo Tab 5. Lịch.");
        return;
      }
      if (e.target.closest("#btn-ep-save-date")) {
        const dVal = document.getElementById("ep-custom-date-input")?.value || "";
        const tVal = document.getElementById("ep-custom-time-input")?.value || "";
        if (!dVal || !/^\d{4}-\d{2}-\d{2}$/.test(dVal)) {
          M.showToast("Vui lòng chọn ngày thi hợp lệ.");
          return;
        }
        if (T9.s.examPrepActiveSubjectId) {
          T9.s.examPrepCustomDates[T9.s.examPrepActiveSubjectId] = { date: dVal, time: tVal || "07:30" };
          T9.saveExamPrepCustomDates();
        }
        T9.s.examPrepEditingDateSubjectId = null;
        renderExamPrep();
        M.showToast("Đã cập nhật ngày giờ thi riêng cho Tab 9.");
        return;
      }
      const modeBtn = e.target.closest("[data-ep-mode]");
      if (modeBtn) {
        T9.s.examPrepMode = modeBtn.getAttribute("data-ep-mode") || "exam";
        renderExamPrep();
        const viewEl = examPrepRoot.querySelector(".ep-sr-view, .ep-stats-view, .ep-ws-grid, .ep-ws-card");
        if (viewEl) M.DepthTabPanel.reveal(viewEl);
        return;
      }
      const srcBtn = e.target.closest("[data-ep-source]");
      if (srcBtn) {
        T9.s.examPrepSource = srcBtn.getAttribute("data-ep-source") || "by_exam";
        renderExamPrep();
        return;
      }
      const filterBtn = e.target.closest("[data-ep-filter]");
      if (filterBtn) {
        T9.s.examPrepFilter = filterBtn.getAttribute("data-ep-filter") || "all";
        renderExamPrep();
        return;
      }
      const groupBtn = !e.target.closest("[data-ep-group-check]") ? e.target.closest("[data-ep-group]") : null;
      if (groupBtn) {
        const gid = groupBtn.getAttribute("data-ep-group");
        if (gid) {
          T9.s.examPrepOpenGroups[gid] = !T9.s.examPrepOpenGroups[gid];
          renderExamPrep();
        }
        return;
      }
      const glandBtn = e.target.closest("[data-ep-gland]");
      if (glandBtn) {
        const glandId = glandBtn.getAttribute("data-ep-gland");
        const glands = EXAM_PREP_GLANDS[T9.s.examPrepActiveSubjectId] || [];
        const found = glands.find((g) => g.id === glandId);
        if (found) {
          if (T9.s.examPrepSelectedGland === glandId) {
            T9.s.examPrepSelectedGland = null;
            T9.s.examPrepSelectedLessons.clear();
          } else {
            T9.s.examPrepSelectedGland = glandId;
            T9.s.examPrepSource = "by_lesson";
            T9.s.examPrepSelectedLessons.clear();
            found.lessons.forEach((n) => T9.s.examPrepSelectedLessons.add(n));
          }
          renderExamPrep();
        }
        return;
      }
      if (e.target.closest("#btn-ep-collapse-builder")) {
        T9.s.examPrepBuilderCollapsed = !T9.s.examPrepBuilderCollapsed;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-select-all-lessons")) {
        const lessons = EXAM_PREP_LESSONS[T9.s.examPrepActiveSubjectId] || [];
        if (T9.s.examPrepSelectedLessons.size === lessons.length) {
          T9.s.examPrepSelectedLessons.clear();
        } else {
          lessons.forEach((l) => T9.s.examPrepSelectedLessons.add(l.num));
        }
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-select-all")) {
        const deckInputs = Array.from(examPrepRoot.querySelectorAll("[data-ep-deck-pick]"));
        if (!deckInputs.length) {
          M.showToast("Chưa có đề nào để chọn.");
          return;
        }
        const names = deckInputs.map((el) => el.getAttribute("data-ep-deck-pick")).filter(Boolean);
        const allSelected = names.every((n) => T9.s.examPrepSelectedDecks.has(n));
        if (allSelected) names.forEach((n) => T9.s.examPrepSelectedDecks.delete(n));
        else names.forEach((n) => T9.s.examPrepSelectedDecks.add(n));
        renderExamPrep();
        return;
      }
      const groupCheckBtn = e.target.closest("[data-ep-group-check]");
      if (groupCheckBtn) {
        e.stopPropagation();
        const gid = groupCheckBtn.getAttribute("data-ep-group-check");
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        if (subject && gid) {
          const bank = T9.ExamPrepBank.getSubjectData(subject.id);
          const lessons = EXAM_PREP_LESSONS[subject.id] || [];
          const groupDeckNames = new Set();
          (bank.mcqs || []).forEach((q) => {
            const grp = T9.resolveMcqDeckGroup(q, lessons);
            if (grp === gid) {
              groupDeckNames.add(q.deckTag || q.source || "Bộ câu hỏi khác");
            }
          });
          const allSelected = groupDeckNames.size > 0 && Array.from(groupDeckNames).every((n) => T9.s.examPrepSelectedDecks.has(n));
          if (allSelected) groupDeckNames.forEach((n) => T9.s.examPrepSelectedDecks.delete(n));
          else groupDeckNames.forEach((n) => T9.s.examPrepSelectedDecks.add(n));
          renderExamPrep();
        }
        return;
      }
      if (e.target.closest("#btn-ep-count-minus") || e.target.closest("#btn-ep-count-plus") || e.target.closest("#btn-ep-count-max")) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        if (subject) {
          const st = T9.computeExamPrepSelectionStats(subject);
          const maxQ = st.maxAvailable;
          if (maxQ > 0) {
            const curQ = T9.s.examPrepQuestionLimit > 0 ? Math.min(T9.s.examPrepQuestionLimit, maxQ) : maxQ;
            if (e.target.closest("#btn-ep-count-max")) {
              T9.s.examPrepQuestionLimit = 0;
            } else if (e.target.closest("#btn-ep-count-minus")) {
              const next = Math.max(1, curQ - 1);
              T9.s.examPrepQuestionLimit = next >= maxQ ? 0 : next;
            } else {
              const next = Math.min(maxQ, curQ + 1);
              T9.s.examPrepQuestionLimit = next >= maxQ ? 0 : next;
            }
            renderExamPrep();
          }
        }
        return;
      }
      const quickBtn = e.target.closest("[data-ep-quick]");
      if (quickBtn) {
        const kind = quickBtn.getAttribute("data-ep-quick") || "";
        if (kind === "import-session") {
          if (T9.s.examPrepActiveSubjectId) T9.openEpImportModal(T9.s.examPrepActiveSubjectId);
          return;
        }
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        if (subject) {
          const pool = T9.getExamPrepQuickPool(subject, kind);
          if (pool && pool.length > 0) {
            T9.startQuizSession(subject, "practice", pool);
          } else {
            M.showToast("Chưa có câu hỏi nào trong mục này.");
          }
        }
        return;
      }
      const dailyStepBtn = e.target.closest("[data-ep-daily-step]");
      if (dailyStepBtn) {
        const delta = Number(dailyStepBtn.getAttribute("data-ep-daily-step")) || 0;
        T9.s.examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, (T9.s.examPrepOptions.dailyNewLimit || 20) + delta));
        T9.saveExamPrepPrefs();
        renderExamPrep();
        return;
      }
      const statsTabBtn = e.target.closest("[data-ep-stats-tab]");
      if (statsTabBtn) {
        T9.s.examPrepStatsSubTab = statsTabBtn.getAttribute("data-ep-stats-tab") || "overview";
        renderExamPrep();
        const statsBody = examPrepRoot.querySelector(".ep-stats-view > :last-child");
        if (statsBody) M.DepthTabPanel.reveal(statsBody);
        return;
      }
      const weakMetricBtn = e.target.closest("[data-ep-weak-metric]");
      if (weakMetricBtn) {
        T9.s.examPrepWeakMetric = weakMetricBtn.getAttribute("data-ep-weak-metric") || "wrong";
        renderExamPrep();
        return;
      }
      const histFilterBtn = e.target.closest("[data-ep-hist-filter]");
      if (histFilterBtn) {
        T9.s.examPrepHistoryFilter = histFilterBtn.getAttribute("data-ep-hist-filter") || "all";
        renderExamPrep();
        return;
      }
      const practiceDeckBtn = e.target.closest("[data-ep-practice-deck]");
      if (practiceDeckBtn) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        const deckName = practiceDeckBtn.getAttribute("data-ep-practice-deck") || "";
        if (subject && deckName) {
          const bank = T9.ExamPrepBank.getSubjectData(subject.id);
          const pool = (bank.mcqs || []).filter((q) => (q.deckTag || q.source || "Bộ câu hỏi khác") === deckName);
          if (pool.length) T9.startQuizSession(subject, "practice", pool);
        }
        return;
      }
      const moveDeckBtn = e.target.closest("[data-ep-move-deck]");
      if (moveDeckBtn) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        const deckName = moveDeckBtn.getAttribute("data-ep-move-deck") || "";
        if (subject && deckName) {
          const lessons = EXAM_PREP_LESSONS[subject.id] || [];
          const hint = lessons.map((l) => `${l.num}. ${l.title.replace(/^Bài\s*\d+\.\s*/i, "")}`).slice(0, 8).join("\n");
          const ans = prompt(`Nhập số Bài học muốn chuyển bộ "${deckName}" vào (0 để bỏ gán bài):\n${hint}`);
          if (ans !== null) {
            T9.moveEpDeckToLesson(subject.id, deckName, Number(ans) || 0);
          }
        }
        return;
      }
      const delDeckBtn = e.target.closest("[data-ep-del-deck]");
      if (delDeckBtn) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        const deckName = delDeckBtn.getAttribute("data-ep-del-deck") || "";
        if (subject && deckName && confirm(`Xóa toàn bộ câu hỏi thuộc "${deckName}" khỏi môn này?`)) {
          T9.deleteEpDeck(subject.id, deckName);
        }
        return;
      }
      const reviewSessBtn = e.target.closest("[data-ep-review-session]");
      if (reviewSessBtn) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        const sessId = reviewSessBtn.getAttribute("data-ep-review-session") || "";
        if (subject && sessId) T9.reviewQuizSession(subject, sessId);
        return;
      }
      const weakLessonBtn = e.target.closest("[data-ep-weak-lesson]");
      if (weakLessonBtn) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        const lessonNum = Number(weakLessonBtn.getAttribute("data-ep-weak-lesson")) || 0;
        if (subject && lessonNum > 0) {
          const lessons = EXAM_PREP_LESSONS[subject.id] || [];
          const bank = T9.ExamPrepBank.getSubjectData(subject.id);
          const lessonMcqs = (bank.mcqs || []).filter((q) => T9.resolveMcqLessonNum(q, lessons) === lessonNum);
          const wrongPool = lessonMcqs.filter((q) => {
            const p = T9.s.epProgress.qProgress[q.id];
            return p && p.attempts > 0 && !p.lastCorrect;
          });
          const unmasteredPool = wrongPool.length > 0
            ? wrongPool
            : lessonMcqs.filter((q) => {
                const p = T9.s.epProgress.qProgress[q.id];
                return !p || p.attempts === 0 || !p.lastCorrect;
              });
          T9.startQuizSession(subject, "practice", unmasteredPool);
        }
        return;
      }
      if (e.target.closest("#btn-ep-assign-lesson")) {
        const sel = document.getElementById("ep-assign-lesson-select");
        const lessonNum = sel ? Number(sel.value) : 0;
        if (T9.s.examPrepActiveSubjectId && lessonNum > 0) {
          T9.assignUnassignedMcqsToLesson(T9.s.examPrepActiveSubjectId, lessonNum, true).then((count) => {
            T9.s.examPrepSelectedLessons.add(lessonNum);
            renderExamPrep();
            M.showToast(`Đã đưa ${count} câu vào Bài ${lessonNum}!`);
          });
        }
        return;
      }
      if (e.target.closest("#btn-ep-header-import") || e.target.closest("#btn-ep-open-import")) {
        if (T9.s.examPrepActiveSubjectId) T9.openEpImportModal(T9.s.examPrepActiveSubjectId);
        return;
      }
      if (e.target.closest("#btn-ep-start-sr")) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        if (subject) {
          const bank = T9.ExamPrepBank.getSubjectData(subject.id);
          const today = M.getTodayISO();
          const duePool = (bank.mcqs || []).filter((q) => {
            const p = T9.s.epProgress.qProgress[q.id];
            return p && ((!p.lastCorrect && p.attempts > 0) || p.flagged) && (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today);
          });
          T9.startQuizSession(subject, "wrong", duePool);
        }
        return;
      }
      if (e.target.closest("#btn-ep-start-quiz")) {
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.examPrepActiveSubjectId);
        if (subject) {
          T9.startQuizSession(subject, T9.s.examPrepMode === "exam" ? "exam" : "practice", null);
        }
        return;
      }
      const openBtn = e.target.closest("button[data-ep-open]");
      const cardEl = e.target.closest(".exam-prep-card");
      if (e.target.closest("#btn-ep-gist-push")) {
        T9.pushEpToGist(false, "all");
        return;
      }
      if (e.target.closest("#btn-ep-gist-pull")) {
        T9.pullEpFromGist(null, false);
        return;
      }
      if (e.target.closest("#btn-ep-sb-login")) {
        const sbModal = document.getElementById("modal-supabase-login");
        const errEl = document.getElementById("sb-login-error");
        if (errEl) errEl.style.display = "none";
        if (sbModal) sbModal.classList.add("open");
        return;
      }
      if (e.target.closest("#btn-ep-sb-logout")) {
        if (typeof M.sbLogout === "function") {
          M.sbLogout().then(() => {
            renderExamPrep();
            M.showToast("Đã đăng xuất Supabase.");
          });
        }
        return;
      }
      if (e.target.closest("#btn-ep-sb-push")) {
        T9.ExamPrepBank.loadAll().then(async () => {
          if (typeof M.sbPushEpBank === "function") {
            await M.sbPushEpBank(T9.buildEpBankPayload(), false);
          }
        });
        return;
      }
      if (e.target.closest("#btn-ep-sb-pull")) {
        T9.pullEpFromGist(null, false);
        return;
      }
      if (e.target.closest("#btn-ep-export-all-json") || e.target.closest("#btn-ep-export-subj-json")) {
        const isSubj = Boolean(e.target.closest("#btn-ep-export-subj-json"));
        const sid = isSubj ? T9.s.examPrepActiveSubjectId : null;
        T9.ExamPrepBank.loadAll().then(async () => {
          const payload = T9.buildEpSyncPayload(sid);
          const rawJson = JSON.stringify(payload);
          const finalStr = await M.compressEpJsonString(rawJson);
          const blob = new Blob([finalStr], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          const dStr = new Date().toISOString().slice(0, 10);
          a.href = url;
          a.download = `mymedjourn-tab9-${sid || "all"}-${dStr}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(url);
          T9.s.epSyncMeta.lastBackupAt = new Date().toISOString();
          T9.s.epSyncMeta.sessionsSinceBackup = 0;
          T9.saveEpSyncMeta();
          renderExamPrep();
          M.showToast(isSubj ? "Đã xuất file JSON (nén gọn) cho môn này!" : "Đã xuất file sao lưu Tab 9 (.json nén gọn)!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-copy-all-json")) {
        T9.ExamPrepBank.loadAll().then(async () => {
          const text = await M.compressEpJsonString(JSON.stringify(T9.buildEpSyncPayload(null)));
          try {
            await navigator.clipboard.writeText(text);
            T9.s.epSyncMeta.lastBackupAt = new Date().toISOString();
            T9.s.epSyncMeta.sessionsSinceBackup = 0;
            T9.saveEpSyncMeta();
            renderExamPrep();
            M.showToast("Đã copy mã JSON (đã nén Gzip) vào bộ nhớ tạm!");
          } catch (_err) {
            M.showToast("Trình duyệt không cho phép copy tự động, hãy dùng nút Xuất file .json.");
          }
        });
        return;
      }
      if (e.target.closest("#btn-ep-json-paste-preview")) {
        const ta = document.getElementById("ep-json-paste-input");
        const rawText = ta ? ta.value.trim() : "";
        if (!rawText) {
          M.showToast("Hãy dán mã JSON vào ô trước khi xem trước.");
          return;
        }
        M.parseEpJsonFlexible(rawText)
          .then((parsed) => {
            const stats = T9.summarizeEpBackup(parsed);
            if (!stats) {
              M.showToast("Mã JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
              return;
            }
            T9.s.epPendingJsonPreview = { raw: parsed, stats, filename: "Mã JSON dán trực tiếp" };
            renderExamPrep();
          })
          .catch(() => {
            M.showToast("Mã JSON sai cú pháp hoặc không giải nén được.");
          });
        return;
      }
      if (e.target.closest("#btn-ep-json-cancel")) {
        T9.s.epPendingJsonPreview = null;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-json-apply-merge") && T9.s.epPendingJsonPreview) {
        const raw = T9.s.epPendingJsonPreview.raw;
        T9.s.epPendingJsonPreview = null;
        T9.applyEpPayload(raw, "merge", { saveUndo: true }).then(() => {
          M.showToast("Đã gộp thông minh dữ liệu Tab 9 thành công!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-json-apply-replace") && T9.s.epPendingJsonPreview) {
        if (!window.confirm("Ghi đè dữ liệu hiện tại bằng file JSON này? (Bạn vẫn có thể bấm Hoàn tác ngay sau đó)")) {
          return;
        }
        const raw = T9.s.epPendingJsonPreview.raw;
        T9.s.epPendingJsonPreview = null;
        T9.applyEpPayload(raw, "replace", { saveUndo: true }).then(() => {
          M.showToast("Đã ghi đè dữ liệu Tab 9 từ file JSON!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-json-undo") && T9.s.epUndoSnapshot && T9.s.epUndoSnapshot.payload) {
        const snap = T9.s.epUndoSnapshot.payload;
        T9.s.epUndoSnapshot = null;
        T9.applyEpPayload(snap, "replace", { saveUndo: false }).then(() => {
          M.showToast("Đã hoàn tác về trạng thái trước khi nhập!");
        });
        return;
      }

      const targetBtn = openBtn || (cardEl ? cardEl.querySelector("button[data-ep-open]") : null);
      if (targetBtn) {
        const id = targetBtn.getAttribute("data-ep-open");
        const subject = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === id);
        if (subject) {
          const originCard = cardEl || targetBtn.closest(".exam-prep-card");
          CardPageMorph.open(originCard, subject, () => {
            T9.s.examPrepActiveSubjectId = subject.id;
            T9.s.examPrepSelectedGland = null;
            T9.s.examPrepSelectedLessons.clear();
            T9.s.examPrepSelectedDecks.clear();
            T9.s.examPrepQuestionLimit = 0;
            T9.s.examPrepSearch = "";
            T9.s.examPrepBuilderCollapsed = false;
            renderExamPrep();
          });
        }
      }
    });

    const handleEpJsonFile = (file) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        M.parseEpJsonFlexible(String(reader.result || ""))
          .then((parsed) => {
            const stats = T9.summarizeEpBackup(parsed);
            if (!stats) {
              M.showToast("File JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
              return;
            }
            T9.s.epPendingJsonPreview = { raw: parsed, stats, filename: file.name };
            renderExamPrep();
          })
          .catch(() => {
            M.showToast("Không thể đọc file JSON (sai định dạng hoặc lỗi giải nén).");
          });
      };
      reader.readAsText(file, "utf-8");
    };

    examPrepRoot.addEventListener("input", (e) => {
      if (e.target.id === "ep-ws-search") {
        T9.s.examPrepSearch = e.target.value || "";
        const pos = e.target.selectionStart || 0;
        renderExamPrep();
        const nextInp = document.getElementById("ep-ws-search");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      } else if (e.target.id === "ep-opt-time") {
        T9.s.examPrepOptions.timeLimit = Math.max(0, Math.min(300, Number(e.target.value) || 0));
        T9.saveExamPrepPrefs();
        const sub = examPrepRoot.querySelector(".ep-start-sub");
        if (sub) {
          sub.textContent = `${T9.s.examPrepMode === "exam" ? "Thi thử" : "Luyện tập"} · ${T9.s.examPrepOptions.timeLimit > 0 ? `${T9.s.examPrepOptions.timeLimit} phút` : "Không giới hạn"}`;
        }
      } else if (e.target.id === "ep-count-range") {
        const maxQ = Number(e.target.max) || 0;
        const val = Math.max(1, Math.min(maxQ, Number(e.target.value) || 1));
        T9.s.examPrepQuestionLimit = val >= maxQ ? 0 : val;
        const bigEl = document.getElementById("ep-count-big-val");
        if (bigEl) {
          const small = bigEl.querySelector("small");
          bigEl.innerHTML = `${val} <small>${small ? small.textContent : "câu"}</small>`;
        }
        const subEl = document.getElementById("ep-count-sub-val");
        if (subEl) {
          subEl.textContent = val >= maxQ ? `Tất cả ${maxQ} câu khả dụng` : `Giới hạn ${val} / ${maxQ} câu khả dụng`;
        }
        const startStrong = examPrepRoot.querySelector(".ep-start-info strong");
        if (startStrong) startStrong.textContent = String(val);
        const maxBtn = document.getElementById("btn-ep-count-max");
        if (maxBtn) maxBtn.classList.toggle("active", val >= maxQ);
        const minusBtn = document.getElementById("btn-ep-count-minus");
        if (minusBtn) minusBtn.disabled = val <= 1;
        const plusBtn = document.getElementById("btn-ep-count-plus");
        if (plusBtn) plusBtn.disabled = val >= maxQ;
      }
    });

    examPrepRoot.addEventListener("change", (e) => {
      if (e.target.id === "ep-count-range") {
        renderExamPrep();
      } else if (e.target.id === "ep-json-import-input") {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        handleEpJsonFile(file);
      } else if (e.target.matches("[data-ep-lesson-pick]")) {
        const num = Number(e.target.getAttribute("data-ep-lesson-pick"));
        if (e.target.checked) T9.s.examPrepSelectedLessons.add(num);
        else T9.s.examPrepSelectedLessons.delete(num);
        renderExamPrep();
      } else if (e.target.matches("[data-ep-deck-pick]")) {
        const name = e.target.getAttribute("data-ep-deck-pick");
        if (name) {
          if (e.target.checked) T9.s.examPrepSelectedDecks.add(name);
          else T9.s.examPrepSelectedDecks.delete(name);
          renderExamPrep();
        }
      } else if (e.target.matches("[data-ep-rule-select]")) {
        const key = e.target.getAttribute("data-ep-rule-select");
        if (key) {
          T9.s.examPrepOptions[key] = e.target.value;
          T9.saveExamPrepPrefs();
          renderExamPrep();
        }
      } else if (e.target.id === "ep-opt-shuffle-q") {
        T9.s.examPrepOptions.shuffleQ = e.target.checked;
        T9.saveExamPrepPrefs();
      } else if (e.target.id === "ep-opt-shuffle-a") {
        T9.s.examPrepOptions.shuffleA = e.target.checked;
        T9.saveExamPrepPrefs();
      } else if (e.target.id === "ep-opt-prioritize") {
        T9.s.examPrepOptions.prioritizeReview = e.target.checked;
        T9.saveExamPrepPrefs();
        renderExamPrep();
      } else if (e.target.id === "ep-opt-only-priority") {
        T9.s.examPrepOptions.onlyPriority = e.target.checked;
        T9.saveExamPrepPrefs();
        renderExamPrep();
      }
    });

    examPrepRoot.addEventListener("dragover", (e) => {
      const dz = e.target.closest("#ep-json-dropzone");
      if (!dz) return;
      e.preventDefault();
      dz.classList.add("is-dragover");
    });
    examPrepRoot.addEventListener("dragleave", (e) => {
      const dz = e.target.closest("#ep-json-dropzone");
      if (dz && !dz.contains(e.relatedTarget)) dz.classList.remove("is-dragover");
    });
    examPrepRoot.addEventListener("drop", (e) => {
      const dz = e.target.closest("#ep-json-dropzone");
      if (!dz) return;
      e.preventDefault();
      dz.classList.remove("is-dragover");
      const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) handleEpJsonFile(file);
    });

    const setGlandHover = (el, glandId) => {
      const layout = el && el.closest(".ep-gland-layout");
      if (!layout) return;
      if (glandId) layout.setAttribute("data-hover-gland", glandId);
      else layout.removeAttribute("data-hover-gland");
    };

    examPrepRoot.addEventListener("pointerover", (e) => {
      const target = e.target.closest("[data-ep-gland]");
      if (target) setGlandHover(target, target.getAttribute("data-ep-gland"));
    });

    examPrepRoot.addEventListener("pointerout", (e) => {
      const target = e.target.closest("[data-ep-gland]");
      if (!target) return;
      const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-ep-gland]") : null;
      if (related && related.getAttribute("data-ep-gland") === target.getAttribute("data-ep-gland")) return;
      if (!related) setGlandHover(target, null);
    });

    examPrepRoot.addEventListener("focusin", (e) => {
      const target = e.target.closest("[data-ep-gland]");
      if (target) setGlandHover(target, target.getAttribute("data-ep-gland"));
    });

    examPrepRoot.addEventListener("focusout", (e) => {
      const target = e.target.closest("[data-ep-gland]");
      if (!target) return;
      const related = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-ep-gland]") : null;
      if (!related) setGlandHover(target, null);
    });

    examPrepRoot.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest("[data-ep-gland], .ep-ws-kpi.is-actionable, [data-ep-group]");
      if (!target || (target.hasAttribute("data-ep-group") && e.target.closest("button"))) return;
      e.preventDefault();
      target.click();
    });
  }


  // Global delegation for TSV/ZIP Importer, Anki Cloze Player & Quiz Player
  document.addEventListener("click", (e) => {
    if (e.target.id === "ep-import-backdrop" || e.target.closest("#btn-ep-import-close") || e.target.closest("#btn-ep-import-cancel")) {
      T9.s.epImportState.open = false;
      T9.renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#btn-ep-import-commit")) {
      T9.commitEpImport();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-exit")) {
      T9.closeQuizSession();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-edit-q")) {
      T9.openEpQuestionEditModal();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-del-q")) {
      T9.deleteCurrentQuizQuestion();
      return;
    }
    if (e.target.id === "ep-edit-q-backdrop" || e.target.closest("#btn-ep-edit-q-close") || e.target.closest("#btn-ep-edit-q-cancel")) {
      T9.closeEpQuestionEditModal();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-submit")) {
      T9.submitQuizSession(false);
      return;
    }
    if (e.target.closest("#btn-ep-quiz-finish")) {
      T9.submitQuizSession(true);
      return;
    }
    const navFilterBtn = e.target.closest("[data-quiz-nav-filter]");
    if (navFilterBtn && T9.s.epQuizSession) {
      T9.s.epQuizSession.navFilter = navFilterBtn.getAttribute("data-quiz-nav-filter") || "all";
      T9.renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#ep-img-lightbox")) {
      T9.s.epZoomedImageSrc = "";
      T9.renderEpOverlayModal();
      return;
    }
    const zoomImg = e.target.closest(".ep-session-shell .ep-inline-img");
    if (zoomImg) {
      T9.s.epZoomedImageSrc = zoomImg.getAttribute("src") || "";
      T9.renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-prev")) {
      if (T9.s.epQuizSession && T9.s.epQuizSession.idx > 0) {
        T9.navigateQuizTo(T9.s.epQuizSession.idx - 1);
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-next")) {
      if (T9.s.epQuizSession && T9.s.epQuizSession.idx + 1 < T9.s.epQuizSession.items.length) {
        T9.navigateQuizTo(T9.s.epQuizSession.idx + 1);
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-flag")) {
      if (T9.s.epQuizSession) {
        const q = T9.s.epQuizSession.items[T9.s.epQuizSession.idx]?.q;
        if (q) {
          const prev = T9.s.epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
          T9.s.epProgress.qProgress[q.id] = { ...prev, flagged: !prev.flagged, updatedAt: new Date().toISOString() };
          T9.saveExamPrepProgress();
          T9.renderEpOverlayModal();
        }
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-note")) {
      if (T9.s.epQuizSession) {
        T9.s.epQuizSession.showNoteBox = !T9.s.epQuizSession.showNoteBox;
        T9.renderEpOverlayModal();
      }
      return;
    }
    const errTagBtn = e.target.closest("[data-quiz-errtag]");
    if (errTagBtn && T9.s.epQuizSession) {
      const q = T9.s.epQuizSession.items[T9.s.epQuizSession.idx]?.q;
      if (q) {
        const tagVal = errTagBtn.getAttribute("data-quiz-errtag") || "";
        const prev = T9.s.epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
        T9.s.epProgress.qProgress[q.id] = { ...prev, errorTag: prev.errorTag === tagVal ? "" : tagVal, updatedAt: new Date().toISOString() };
        T9.saveExamPrepProgress();
        T9.renderEpOverlayModal();
      }
      return;
    }
    const elimBtn = e.target.closest("[data-quiz-elim]");
    if (elimBtn) {
      T9.toggleQuizOptionEliminate(elimBtn.getAttribute("data-quiz-elim"));
      return;
    }
    const optBtn = e.target.closest("[data-quiz-opt]");
    if (optBtn) {
      T9.selectQuizOption(optBtn.getAttribute("data-quiz-opt"));
      return;
    }
    const jumpBtn = e.target.closest("[data-quiz-jump]");
    if (jumpBtn && T9.s.epQuizSession) {
      T9.navigateQuizTo(Number(jumpBtn.getAttribute("data-quiz-jump")) || 0);
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target && e.target.id === "form-ep-edit-q") {
      e.preventDefault();
      const options = {};
      ["A", "B", "C", "D", "E"].forEach((k) => {
        const el = document.getElementById(`ep-edit-q-opt-${k}`);
        if (el) options[k] = el.value;
      });
      T9.saveEpQuestionEdit({
        question: document.getElementById("ep-edit-q-stem")?.value || "",
        options,
        correctAnswer: document.getElementById("ep-edit-q-ans")?.value || "A",
        lessonNum: document.getElementById("ep-edit-q-lesson")?.value || "0",
        explanation: document.getElementById("ep-edit-q-exp")?.value || ""
      });
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "input-ep-import-files") {
      T9.processEpImportFiles(e.target.files);
    } else if (e.target.name === "ep-import-mode") {
      const val = e.target.value;
      T9.s.epImportState.mergeMode = val === "replace" || val === "replace_file" ? val : "merge";
    } else if (e.target.id === "select-ep-import-group") {
      T9.s.epImportState.sourceGroup = e.target.value || "by_lesson";
      if (T9.s.epImportState.mcqs.length) {
        T9.s.epImportState.conflictInfo = T9.getImportFileConflict(
          T9.s.epImportState.subjectId,
          T9.s.epImportState.sourceGroup,
          Number(T9.s.epImportState.targetLessonNum || 0),
          T9.s.epImportState.mcqs
        );
      }
      T9.renderEpOverlayModal();
    } else if (e.target.id === "select-ep-import-lesson") {
      T9.s.epImportState.targetLessonNum = Number(e.target.value) || 0;
      if (T9.s.epImportState.mcqs.length) {
        T9.s.epImportState.conflictInfo = T9.getImportFileConflict(
          T9.s.epImportState.subjectId,
          T9.s.epImportState.sourceGroup,
          T9.s.epImportState.targetLessonNum,
          T9.s.epImportState.mcqs
        );
        T9.renderEpOverlayModal();
      }
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "ep-quiz-mynote" && T9.s.epQuizSession) {
      const q = T9.s.epQuizSession.items[T9.s.epQuizSession.idx]?.q;
      if (q) {
        const prev = T9.s.epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false };
        T9.s.epProgress.qProgress[q.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
        T9.saveExamPrepProgress();
      }
    }
  });

  document.addEventListener("dragover", (e) => {
    const drop = e.target.closest("#ep-modal-dropzone");
    if (drop) {
      e.preventDefault();
      drop.classList.add("is-dragover");
    }
  });

  document.addEventListener("dragleave", (e) => {
    const drop = e.target.closest("#ep-modal-dropzone");
    if (drop) drop.classList.remove("is-dragover");
  });

  document.addEventListener("drop", (e) => {
    const drop = e.target.closest("#ep-modal-dropzone");
    if (!drop) return;
    e.preventDefault();
    drop.classList.remove("is-dragover");
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (!files || !files.length) return;
    T9.processEpImportFiles(files);
  });

  document.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable;
    if (T9.s.epImportState.open && e.key === "Escape") {
      T9.s.epImportState.open = false;
      T9.renderEpOverlayModal();
      return;
    }
    if (T9.s.epQuizSession) {
      if (e.key === "Escape") {
        if (T9.s.epZoomedImageSrc) {
          T9.s.epZoomedImageSrc = "";
          T9.renderEpOverlayModal();
        } else {
          T9.closeQuizSession();
        }
        return;
      }
      if (isTyping) return;
      const curItem = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
      if (["1", "2", "3", "4", "5"].includes(e.key) && curItem) {
        const origKey = curItem.displayKeys[Number(e.key) - 1];
        if (origKey) T9.selectQuizOption(origKey);
      } else if (["a", "b", "c", "d", "e"].includes(e.key.toLowerCase()) && curItem) {
        const idx = ["a", "b", "c", "d", "e"].indexOf(e.key.toLowerCase());
        const origKey = curItem.displayKeys[idx];
        if (origKey) T9.selectQuizOption(origKey);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (T9.s.epQuizSession.idx + 1 < T9.s.epQuizSession.items.length) {
          T9.navigateQuizTo(T9.s.epQuizSession.idx + 1);
        } else if (T9.s.epQuizSession.mode === "exam" && !T9.s.epQuizSession.submitted) {
          T9.submitQuizSession(false);
        } else {
          T9.submitQuizSession(true);
        }
      } else if (e.key === "ArrowRight" && T9.s.epQuizSession.idx + 1 < T9.s.epQuizSession.items.length) {
        T9.navigateQuizTo(T9.s.epQuizSession.idx + 1);
      } else if (e.key === "ArrowLeft" && T9.s.epQuizSession.idx > 0) {
        T9.navigateQuizTo(T9.s.epQuizSession.idx - 1);
      } else if (e.key.toLowerCase() === "f") {
        document.getElementById("btn-ep-quiz-flag")?.click();
      } else if (e.key.toLowerCase() === "n") {
        T9.s.epQuizSession.showNoteBox = !T9.s.epQuizSession.showNoteBox;
        T9.renderEpOverlayModal();
      }
    }
  });

  document.addEventListener("contextmenu", (e) => {
    if (!T9.s.epQuizSession) return;
    const optBtn = e.target.closest("[data-quiz-opt]");
    if (optBtn) {
      e.preventDefault();
      T9.toggleQuizOptionEliminate(optBtn.getAttribute("data-quiz-opt"));
    }
  });
    const sbModal = document.getElementById("modal-supabase-login");
    const sbClose = document.getElementById("btn-close-sb-login");
    const sbForm = document.getElementById("form-sb-login");
    if (sbClose && sbModal) {
      sbClose.addEventListener("click", () => sbModal.classList.remove("open"));
      sbModal.addEventListener("click", (e) => {
        if (e.target === sbModal) sbModal.classList.remove("open");
      });
    }
    if (sbForm) {
      sbForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("sb-login-email")?.value.trim();
        const pw = document.getElementById("sb-login-password")?.value || "";
        const errEl = document.getElementById("sb-login-error");
        const btn = document.getElementById("btn-sb-login-submit");
        if (errEl) errEl.style.display = "none";
        if (btn) {
          btn.disabled = true;
          btn.textContent = "Đang đăng nhập...";
        }
        try {
          await M.sbLogin(email, pw);
          if (sbModal) sbModal.classList.remove("open");
          sbForm.reset();
          M.showToast("Đã kết nối Supabase thành công!");
          await T9.pullEpFromGist(null, true);
          renderExamPrep();
        } catch (err) {
          if (errEl) {
            errEl.textContent = err.message || "Sai email hoặc mật khẩu.";
            errEl.style.display = "block";
          }
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.textContent = "Đăng nhập & Kết nối";
          }
        }
      });
    }

    if (typeof M.initSupabaseAuth === "function") {
      M.initSupabaseAuth();
    }
  }

  Object.assign(T9, {
    renderExamPrepCard,
    renderEpBackupCenterHtml,
    renderExamPrepSubjectDetail,
    renderExamPrep,
    CardPageMorph
  });

  M.EXAM_PREP_CATALOG = EXAM_PREP_CATALOG;
  M.EXAM_PREP_LESSONS = EXAM_PREP_LESSONS;
  M.CardPageMorph = CardPageMorph;
  M.renderExamPrep = renderExamPrep;
  M.renderExamPrepIfActive = () => {
    if (M.state && M.state.activeTab === "exam_prep") renderExamPrep();
  };
  M.bindExamPrepEvents = bindExamPrepEvents;
})(window.MMJ = window.MMJ || {});
