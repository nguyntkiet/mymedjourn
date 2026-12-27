/* ==========================================================================
   MyMedJourn — Tab 6 (ĐRL & SV5T), Tab 7 (Curriculum 203TC) & Tab 8 (BSNT)
   ========================================================================== */

(function (M) {
  "use strict";

  /* ==========================================================================
     Tab 5: 203-Credit Curriculum
     ========================================================================== */

  M.curriculumOpenBlocks = M.curriculumOpenBlocks || null;

  function renderCurriculum() {
    document.querySelectorAll("[data-curr-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-curr-filter") === M.state.curriculumFilter);
    });

    const q = M.state.curriculumSearch.trim().toLowerCase();
    const container = document.getElementById("curriculum-blocks-container");
    const blockKeys = Object.keys(window.BLOCK_META);

    if (M.curriculumOpenBlocks === null) {
      M.curriculumOpenBlocks = new Set();
    }

    const forceExpandAll = Boolean(q || M.state.curriculumFilter !== "all");
    const visibleBlockKeys = [];

    const blocksHtml = blockKeys
      .map((blockKey) => {
        const meta = window.BLOCK_META[blockKey];
        const allBlockCourses = M.state.courses.filter((c) => c.block === blockKey);
        const doneTc = allBlockCourses
          .filter((c) => c.status === "completed")
          .reduce((s, c) => s + Number(c.credits), 0);

        const filtered = allBlockCourses.filter((c) => {
          if (M.state.curriculumFilter === "completed" && c.status !== "completed") return false;
          if (M.state.curriculumFilter === "hk2" && c.status !== "hk2") return false;
          if (M.state.curriculumFilter === "hk1" && c.status !== "hk1") return false;
          if (M.state.curriculumFilter === "remaining" && c.status !== "remaining") return false;
          if (M.state.curriculumFilter === "heavy" && Number(c.credits) < 3) return false;
          if (q) {
            const hay = `${c.code} ${c.name} ${c.slotLabel || ""}`.toLowerCase();
            if (!hay.includes(q)) return false;
          }
          return true;
        });

        if (filtered.length === 0) return "";
        visibleBlockKeys.push(blockKey);

        const isOpen = forceExpandAll || M.curriculumOpenBlocks.has(blockKey);
        const pct = meta.targetCredits > 0 ? Math.min(100, Math.round((doneTc / meta.targetCredits) * 100)) : 0;

        const rowsHtml = isOpen
          ? filtered
              .map((c) => {
                const isHeavy = Number(c.credits) >= 3;
                let nameCellHtml = "";
                if (c.block === "elective") {
                  const opts = window.ELECTIVE_OPTIONS.map((opt) => {
                    const selected = (c.code && c.code === opt.code) || (!c.code && !opt.code);
                    const label = opt.code ? `${opt.name} (${opt.code})` : opt.name;
                    return `<option value="${M.escapeHtml(opt.code)}" ${selected ? "selected" : ""}>${M.escapeHtml(label)}</option>`;
                  }).join("");
                  nameCellHtml = `
                    <div style="display: flex; flex-direction: column; gap: 0.2rem;">
                      <span style="font-size: 0.72rem; color: var(--text-muted);">${M.escapeHtml(c.slotLabel || "Tín chỉ tự chọn")}</span>
                      <select class="select-control elective-select" data-action="change-elective" data-id="${M.escapeHtml(c.id)}" aria-label="Chọn môn tự chọn">
                        ${opts}
                      </select>
                    </div>
                  `;
                } else {
                  nameCellHtml = `
                    ${M.escapeHtml(c.name)}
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
                  M.GRADE_ORDER.map(
                    (g) => `<option value="${g}" ${activeGrade === g ? "selected" : ""}>${g} (${M.GRADE_POINTS[g].toFixed(1)})</option>`
                  ).join("");

                return `
                  <tr>
                    <td class="mono curr-code-cell">${M.escapeHtml(c.code || "Tự chọn")}</td>
                    <td class="course-name-cell">${nameCellHtml}</td>
                    <td class="mono" style="width: 70px;"><strong>${c.credits}</strong> TC</td>
                    <td style="width: 150px;">
                      <select class="select-control status-select" data-action="change-status" data-id="${M.escapeHtml(c.id)}" aria-label="Trạng thái ${M.escapeHtml(c.name)}">
                        ${statusOptions}
                      </select>
                    </td>
                    <td style="width: 114px;">
                      <select class="select-control grade-select mono" data-action="change-grade" data-id="${M.escapeHtml(c.id)}" aria-label="Điểm ${M.escapeHtml(c.name)}">
                        ${gradeOptions}
                      </select>
                    </td>
                  </tr>
                `;
              })
              .join("")
          : "";

        return `
          <section class="surface-card block-section curr-accordion ${isOpen ? "is-open" : ""}">
            <button type="button" class="curr-acc-head" data-curr-block="${M.escapeHtml(blockKey)}" aria-expanded="${isOpen ? "true" : "false"}">
              <div class="curr-acc-left">
                <span class="curr-acc-chevron" aria-hidden="true">▾</span>
                <div>
                  <h3 class="curr-acc-title">${M.escapeHtml(meta.title)}</h3>
                  <span class="curr-acc-sub mono">${filtered.length} học phần</span>
                </div>
              </div>
              <div class="curr-acc-right">
                <div class="curr-acc-bar" aria-hidden="true"><span style="width: ${pct}%"></span></div>
                <span class="pill pill-brand mono">${doneTc}/${meta.targetCredits} TC</span>
              </div>
            </button>
            ${
              isOpen
                ? `<div class="table-wrap curr-acc-body">
                    <table class="course-table course-table-compact">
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
                  </div>`
                : ""
            }
          </section>
        `;
      })
      .join("");

    const toggleAllBtn = document.getElementById("btn-curr-toggle-all");
    if (toggleAllBtn) {
      const allOpen = visibleBlockKeys.length > 0 && visibleBlockKeys.every((k) => M.curriculumOpenBlocks.has(k));
      toggleAllBtn.textContent = allOpen ? "Thu gọn tất cả" : "Mở tất cả";
    }

    container.innerHTML =
      blocksHtml || `<div class="surface-card empty-state">Không tìm thấy học phần nào khớp với bộ lọc hiện tại.</div>`;
  }


  /* ==========================================================================
     Tab 8: Ôn thi Bác sĩ Nội trú (BSNT — Y Huế & YDS)
     ========================================================================== */

  const BSNT_STAGES = [
    { val: 0, label: "○ Chưa ôn", short: "", pillCls: "pill-neutral" },
    { val: 1, label: "📘 Lượt 1 (Đọc hiểu)", short: "Lượt 1", pillCls: "pill-blue" },
    { val: 2, label: "📝 Lượt 2 (Làm đề/Anki)", short: "Lượt 2", pillCls: "pill-amber" },
    { val: 3, label: "✅ Đã vững", short: "Vững ✓", pillCls: "pill-emerald" }
  ];

  function getBsntTopicStage(topicId) {
    const td = M.state.bsntTopicData && M.state.bsntTopicData[topicId];
    if (td && typeof td.stage === "number") return td.stage;
    return M.state.bsntProgress && M.state.bsntProgress[topicId] ? 3 : 0;
  }

  function setBsntTopicStage(topicId, stageVal) {
    const td = ensureBsntTopicData(topicId);
    td.stage = stageVal;
    if (!M.state.bsntProgress || typeof M.state.bsntProgress !== "object") M.state.bsntProgress = {};
    if (stageVal === 3) {
      M.state.bsntProgress[topicId] = true;
    } else {
      delete M.state.bsntProgress[topicId];
    }
  }

  function ensureBsntTopicData(topicId) {
    if (!M.state.bsntTopicData || typeof M.state.bsntTopicData !== "object") M.state.bsntTopicData = {};
    if (!M.state.bsntTopicData[topicId]) {
      const initStage = M.state.bsntProgress && M.state.bsntProgress[topicId] ? 3 : 0;
      M.state.bsntTopicData[topicId] = {
        stage: initStage,
        todos: [],
        links: [],
        noteItems: [],
        reviewCount: 0,
        lastReviewedAt: ""
      };
    }
    const td = M.state.bsntTopicData[topicId];
    if (!Array.isArray(td.todos)) td.todos = [];
    if (!Array.isArray(td.links)) {
      td.links = [];
      if (td.link && String(td.link).trim()) {
        td.links.push({
          id: `bl_${Date.now()}`,
          title: "",
          url: String(td.link).trim(),
          createdAt: new Date().toISOString()
        });
      }
      delete td.link;
    }
    if (!Array.isArray(td.noteItems)) {
      td.noteItems = [];
      if (td.notes && String(td.notes).trim()) {
        td.noteItems.push({
          id: `bn_${Date.now()}`,
          text: String(td.notes).trim(),
          createdAt: new Date().toISOString()
        });
      }
      delete td.notes;
    }
    return td;
  }

  function findBsntTopicMeta(topicId) {
    const data = window.BSNT_HUE_SURGERY_DATA;
    if (!data) return null;
    for (const subj of data.subjects) {
      const idx = subj.topics.findIndex((t) => t.id === topicId);
      if (idx !== -1) {
        return {
          subj,
          topic: subj.topics[idx],
          prevTopic: idx > 0 ? subj.topics[idx - 1] : null,
          nextTopic: idx < subj.topics.length - 1 ? subj.topics[idx + 1] : null
        };
      }
    }
    return null;
  }

  function renderBsntTopicDetail(topicId) {
    const detailEl = document.getElementById("bsnt-topic-detail-view");
    if (!detailEl) return;
    const meta = findBsntTopicMeta(topicId);
    if (!meta) {
      M.state.bsntActiveTopicId = null;
      renderBsnt();
      return;
    }
    const { subj, topic, prevTopic, nextTopic } = meta;
    const td = ensureBsntTopicData(topicId);
    const stage = getBsntTopicStage(topicId);
    const todosDone = td.todos.filter((x) => x.done).length;
    const todosTotal = td.todos.length;
    const textbooksHtml = subj.textbooks.map((tb) => `<li>${M.escapeHtml(tb)}</li>`).join("");

    const stageBtnsHtml = BSNT_STAGES.map(
      (st) => `
        <button type="button" class="bsnt-stage-btn ${stage === st.val ? "active" : ""}" data-bsnt-stage="${st.val}">
          ${M.escapeHtml(st.label)}
        </button>
      `
    ).join("");

    const todosHtml =
      todosTotal > 0
        ? td.todos
            .map(
              (item) => `
            <div class="bsnt-todo-item ${item.done ? "is-done" : ""}">
              <label class="bsnt-todo-label">
                <input type="checkbox" data-bsnt-todo-toggle="${M.escapeHtml(item.id)}" ${item.done ? "checked" : ""} />
                <span>${M.escapeHtml(item.text)}</span>
              </label>
              <button type="button" class="btn btn-ghost btn-sm" data-bsnt-todo-del="${M.escapeHtml(item.id)}" title="Xóa mục" aria-label="Xóa mục">✕</button>
            </div>
          `
            )
            .join("")
        : `<div class="empty-state" style="padding: 1rem 0.5rem;">Chưa có mục cần làm nào.</div>`;

    const linksHtml =
      td.links.length > 0
        ? td.links
            .map((lk) => {
              const href = /^https?:\/\//i.test(lk.url) ? lk.url : "";
              const label = lk.title || lk.url;
              return `
                <div class="bsnt-link-item">
                  ${
                    href
                      ? `<a href="${M.escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="bsnt-link-anchor" title="${M.escapeHtml(lk.url)}">🔗 ${M.escapeHtml(label)}</a>`
                      : `<span class="bsnt-link-anchor">${M.escapeHtml(label)}</span>`
                  }
                  <button type="button" class="btn btn-ghost btn-sm" data-bsnt-link-del="${M.escapeHtml(lk.id)}" title="Xóa link" aria-label="Xóa link">✕</button>
                </div>
              `;
            })
            .join("")
        : `<div class="empty-state" style="padding: 0.75rem 0.5rem;">Chưa có link tài liệu nào.</div>`;

    const notesHtml =
      td.noteItems.length > 0
        ? [...td.noteItems]
            .reverse()
            .map(
              (nt) => `
            <div class="bsnt-note-card">
              <div style="flex: 1; min-width: 0;">
                <div class="bsnt-note-card-body">${M.escapeHtml(nt.text)}</div>
                ${nt.createdAt ? `<div class="bsnt-note-card-meta mono">${M.formatShortDateVN(nt.createdAt.slice(0, 10))}</div>` : ""}
              </div>
              <button type="button" class="btn btn-ghost btn-sm" data-bsnt-note-del="${M.escapeHtml(nt.id)}" title="Xóa ghi chú" aria-label="Xóa ghi chú">✕</button>
            </div>
          `
            )
            .join("")
        : `<div class="empty-state" style="padding: 0.75rem 0.5rem;">Chưa có ghi chú nào.</div>`;

    detailEl.innerHTML = `
      <div class="bsnt-detail-topbar">
        <button type="button" class="btn btn-sm" id="btn-bsnt-back">← Quay lại đề cương Y Huế</button>
        <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
          <button type="button" class="btn btn-ghost btn-sm" ${prevTopic ? `data-open-bsnt-topic="${M.escapeHtml(prevTopic.id)}"` : "disabled"}>← Bài trước</button>
          <button type="button" class="btn btn-ghost btn-sm" ${nextTopic ? `data-open-bsnt-topic="${M.escapeHtml(nextTopic.id)}"` : "disabled"}>Bài sau →</button>
        </div>
      </div>

      <article class="surface-card" style="margin-bottom: 1rem;">
        <div class="section-header" style="margin-bottom: 0.65rem;">
          <div>
            <div style="display: flex; gap: 0.45rem; flex-wrap: wrap; align-items: center; margin-bottom: 0.35rem;">
              <span class="pill ${subj.pillCls}">${M.escapeHtml(subj.name)}</span>
              ${topic.section ? `<span class="pill pill-neutral">${M.escapeHtml(topic.section)}</span>` : ""}
              <span class="pill pill-neutral mono">Số lần ôn: ${td.reviewCount || 0}</span>
              ${td.reviewCount > 0 ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-bsnt-reset-review" title="Đặt lại số lượt ôn về 0" style="padding: 0.15rem 0.45rem; font-size: 0.74rem;">↺ Reset</button>` : ""}
              ${td.lastReviewedAt ? `<span class="pill pill-neutral mono">Ôn gần nhất: ${M.formatShortDateVN(td.lastReviewedAt)}</span>` : ""}
            </div>
            <h2 class="section-title" style="font-size: 1.2rem;">${M.escapeHtml(topic.title)}</h2>
          </div>
          <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
            <button type="button" class="btn btn-sm" id="btn-bsnt-bump-review">+1 Lượt ôn hôm nay</button>
            <button type="button" class="btn btn-sm" id="btn-bsnt-push-todo">+ Đẩy sang Todolist</button>
          </div>
        </div>

        <div class="bsnt-textbook-box" style="margin-bottom: 0.75rem;">
          <div class="bsnt-textbook-title">📚 Giáo trình tham chiếu (${M.escapeHtml(subj.name)}):</div>
          <ul class="bsnt-textbook-list">${textbooksHtml}</ul>
        </div>

        <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-secondary);">Mức độ nắm bài:</div>
        <div class="bsnt-stage-pills">${stageBtnsHtml}</div>
      </article>

      <div class="bsnt-detail-grid">
        <section class="surface-card">
          <div class="section-header" style="margin-bottom: 0.6rem;">
            <div>
              <h3 class="section-title" style="font-size: 1rem;">✅ Các mục cần làm</h3>
            </div>
            <span class="pill pill-brand mono">${todosDone} / ${todosTotal}</span>
          </div>

          <form id="form-bsnt-topic-todo" style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
            <input
              type="text"
              id="input-bsnt-topic-todo"
              class="input-control"
              placeholder="Thêm việc cần làm..."
              style="flex: 1; min-width: 180px;"
              required
            />
            <button type="submit" class="btn btn-primary btn-sm">+ Thêm</button>
          </form>

          <div class="bsnt-todo-list">${todosHtml}</div>
        </section>

        <section class="surface-card">
          <div class="section-header" style="margin-bottom: 0.6rem;">
            <div>
              <h3 class="section-title" style="font-size: 1rem;">📝 Ghi chú &amp; Tài liệu</h3>
            </div>
          </div>

          <div style="margin-bottom: 1rem;">
            <div style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.4rem;">🔗 Link tài liệu</div>
            <form id="form-bsnt-topic-link" style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
              <input
                type="text"
                id="input-bsnt-link-title"
                class="input-control"
                placeholder="Tên tài liệu (tùy chọn)"
                style="flex: 1; min-width: 130px;"
              />
              <input
                type="url"
                id="input-bsnt-link-url"
                class="input-control"
                placeholder="https://..."
                style="flex: 1.4; min-width: 170px;"
                required
              />
              <button type="submit" class="btn btn-primary btn-sm">+ Thêm link</button>
            </form>
            <div class="bsnt-link-list">${linksHtml}</div>
          </div>

          <div style="border-top: 1px solid var(--border-subtle); padding-top: 0.85rem;">
            <div style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary); margin-bottom: 0.4rem;">📌 Ghi chú trọng tâm</div>
            <form id="form-bsnt-topic-note" style="display: flex; flex-direction: column; gap: 0.45rem;">
              <textarea
                id="input-bsnt-topic-note"
                class="bsnt-notes-area"
                placeholder="Nhập ghi chú..."
                required
              ></textarea>
              <div style="display: flex; justify-content: flex-end;">
                <button type="submit" class="btn btn-primary btn-sm">+ Lưu ghi chú</button>
              </div>
            </form>
            <div class="bsnt-note-list">${notesHtml}</div>
          </div>
        </section>
      </div>
    `;
  }

  let bsntOpenSubjects = null;

  function renderBsnt() {
    const mainView = document.getElementById("bsnt-main-view");
    const detailView = document.getElementById("bsnt-topic-detail-view");
    if (M.state.bsntActiveTopicId && mainView && detailView) {
      mainView.style.display = "none";
      detailView.style.display = "block";
      renderBsntTopicDetail(M.state.bsntActiveTopicId);
      return;
    }
    if (mainView) mainView.style.display = "";
    if (detailView) detailView.style.display = "none";

    document.querySelectorAll("[data-bsnt-school]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bsnt-school") === M.state.bsntSchool);
    });
    document.getElementById("bsnt-panel-hue")?.classList.toggle("active", M.state.bsntSchool === "hue");
    document.getElementById("bsnt-panel-yds")?.classList.toggle("active", M.state.bsntSchool === "yds");

    const heroSub = document.getElementById("bsnt-hero-subtitle");
    const pdfLink = document.getElementById("bsnt-hue-pdf-link");
    const kpiGrid = document.getElementById("bsnt-hue-kpi-grid");
    if (heroSub) {
      heroSub.textContent =
        M.state.bsntSchool === "hue"
          ? "ĐHYD Huế · Đề cương Ngoại khoa 2026 (TB 2442/TB-ĐHYD) · 6 môn (120 bài)"
          : "ĐHYD TP.HCM (YDS) · Khu vực lộ trình & đề cương ôn thi BSNT";
    }
    if (pdfLink) pdfLink.style.display = M.state.bsntSchool === "hue" ? "" : "none";
    if (kpiGrid) kpiGrid.style.display = M.state.bsntSchool === "hue" ? "" : "none";

    if (M.state.bsntSchool !== "hue") return;

    const data = window.BSNT_HUE_SURGERY_DATA;
    const container = document.getElementById("bsnt-subjects-container");
    if (!data || !kpiGrid || !container) return;

    if (bsntOpenSubjects === null) {
      bsntOpenSubjects = new Set();
    }

    let totalTopics = 0;
    let totalDone = 0;
    let basicTopics = 0;
    let basicDone = 0;
    let clinTopics = 0;
    let clinDone = 0;

    data.subjects.forEach((subj) => {
      const doneCnt = subj.topics.filter((t) => getBsntTopicStage(t.id) === 3).length;
      totalTopics += subj.topics.length;
      totalDone += doneCnt;
      if (subj.group === "basic") {
        basicTopics += subj.topics.length;
        basicDone += doneCnt;
      } else {
        clinTopics += subj.topics.length;
        clinDone += doneCnt;
      }
    });

    const totalPct = totalTopics > 0 ? Math.round((totalDone / totalTopics) * 100) : 0;
    const basicPct = basicTopics > 0 ? Math.round((basicDone / basicTopics) * 100) : 0;
    const clinPct = clinTopics > 0 ? Math.round((clinDone / clinTopics) * 100) : 0;

    kpiGrid.innerHTML = `
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🎯 Tổng (6 môn)</span>
        <strong class="mono">${totalDone}/${totalTopics}</strong>
        <span class="pill pill-brand mono">${totalPct}%</span>
      </div>
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🧬 Y cơ sở (4 môn)</span>
        <strong class="mono">${basicDone}/${basicTopics}</strong>
        <span class="pill pill-blue mono">${basicPct}%</span>
      </div>
      <div class="bsnt-kpi-chip">
        <span class="bsnt-kpi-chip-label">🩺 Lâm sàng (2 môn)</span>
        <strong class="mono">${clinDone}/${clinTopics}</strong>
        <span class="pill pill-rose mono">${clinPct}%</span>
      </div>
    `;

    document.querySelectorAll("[data-bsnt-subj]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-bsnt-subj") === M.state.bsntSubjectFilter);
    });

    const q = (M.state.bsntSearch || "").trim().toLowerCase();
    const unstudiedOnly = Boolean(M.state.bsntUnstudiedOnly);
    const subjectsToShow =
      M.state.bsntSubjectFilter === "all"
        ? data.subjects
        : data.subjects.filter((s) => s.id === M.state.bsntSubjectFilter);

    const forceExpand = M.state.bsntSubjectFilter !== "all" || Boolean(q) || unstudiedOnly;

    const cardsHtml = subjectsToShow
      .map((subj) => {
        const doneCnt = subj.topics.filter((t) => getBsntTopicStage(t.id) === 3).length;
        const pct = subj.topics.length > 0 ? Math.round((doneCnt / subj.topics.length) * 100) : 0;
        const textbookHay = subj.textbooks.join(" ").toLowerCase();

        const filteredTopics = subj.topics.filter((t) => {
          if (unstudiedOnly && getBsntTopicStage(t.id) === 3) return false;
          if (q) {
            const topicHay = `${subj.name} ${t.section || ""} ${t.title} ${textbookHay}`.toLowerCase();
            if (!topicHay.includes(q)) return false;
          }
          return true;
        });

        if (q && filteredTopics.length === 0) return "";

        const isOpen = forceExpand || bsntOpenSubjects.has(subj.id);

        let lastSection = "";
        const topicsHtml = isOpen
          ? filteredTopics.length > 0
            ? filteredTopics
                .map((t) => {
                  const stage = getBsntTopicStage(t.id);
                  const isDone = stage === 3;
                  const stageMeta = BSNT_STAGES[stage] || BSNT_STAGES[0];
                  const td = M.state.bsntTopicData && M.state.bsntTopicData[t.id];
                  const todoHint =
                    td && Array.isArray(td.todos) && td.todos.some((x) => x.done)
                      ? `${td.todos.filter((x) => x.done).length}/${td.todos.length}`
                      : "";
                  let secHeader = "";
                  if (t.section && t.section !== lastSection) {
                    lastSection = t.section;
                    secHeader = `<div class="bsnt-topic-section">${M.escapeHtml(t.section)}</div>`;
                  }
                  return `
                    ${secHeader}
                    <div class="bsnt-topic-item-row ${isDone ? "is-done" : ""}">
                      <input type="checkbox" data-bsnt-topic="${M.escapeHtml(t.id)}" ${isDone ? "checked" : ""} title="Đánh dấu đã vững" aria-label="Đánh dấu ${M.escapeHtml(t.title)}" />
                      <button type="button" class="bsnt-topic-open-btn" data-open-bsnt-topic="${M.escapeHtml(t.id)}">${M.escapeHtml(t.title)}</button>
                      <div style="display:flex;align-items:center;gap:0.3rem;flex-shrink:0;">
                        ${stage > 0 && stage < 3 ? `<span class="pill ${stageMeta.pillCls} mono" style="font-size:0.68rem;">${M.escapeHtml(stageMeta.short)}</span>` : ""}
                        ${todoHint ? `<span class="pill pill-neutral mono" style="font-size:0.68rem;">${todoHint}</span>` : ""}
                        <span style="color:var(--text-tertiary);font-size:0.9rem;">›</span>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<div class="empty-state" style="padding: 1rem 0.5rem;">🎉 Bạn đã ôn xong tất cả bài trong môn này!</div>`
          : "";

        const textbooksHtml = isOpen
          ? subj.textbooks.map((tb) => `<li>${M.escapeHtml(tb)}</li>`).join("")
          : "";

        return `
          <article class="surface-card bsnt-subject-card ${isOpen ? "is-expanded" : "is-collapsed"}">
            <button type="button" class="bsnt-subj-acc-head" data-bsnt-toggle-subj="${M.escapeHtml(subj.id)}" aria-expanded="${isOpen ? "true" : "false"}">
              <div style="display:flex;align-items:center;gap:0.5rem;min-width:0;">
                <span class="curr-acc-chevron" aria-hidden="true">▾</span>
                <div style="text-align:left;min-width:0;">
                  <h3 class="drl-cat-title">${M.escapeHtml(subj.name)}</h3>
                  <span class="drl-cat-sub mono">${subj.groupLabel} · ${doneCnt}/${subj.topics.length} bài đã vững</span>
                </div>
              </div>
              <span class="pill ${subj.pillCls} mono">${pct}%</span>
            </button>

            <div class="progress-track">
              <div class="${pct === 100 ? "progress-fill" : "progress-fill-blue"}" style="width: ${pct}%"></div>
            </div>

            ${
              isOpen
                ? `<details class="bsnt-textbook-details">
                    <summary>📚 Giáo trình &amp; Tài liệu chính (${subj.textbooks.length})</summary>
                    <ul class="bsnt-textbook-list">${textbooksHtml}</ul>
                  </details>
                  <div class="bsnt-topic-list ${M.state.bsntSubjectFilter === "all" && !q ? "is-wide" : ""}">${topicsHtml}</div>`
                : `<div class="bsnt-collapsed-hint">${subj.topics.length} bài · ${subj.textbooks.length} giáo trình · Bấm để mở danh sách bài</div>`
            }
          </article>
        `;
      })
      .filter(Boolean)
      .join("");

    container.innerHTML =
      cardsHtml ||
      `<div class="surface-card empty-state" style="grid-column: 1 / -1;">Không tìm thấy bài học hoặc giáo trình phù hợp với từ khóa.</div>`;
  }

  /* ==========================================================================
     Tab 6: Điểm rèn luyện (ĐRL)
     ========================================================================== */

  function formatDrlPts(num) {
    const n = Number(num) || 0;
    return Number.isInteger(n) ? String(n) : n.toFixed(1);
  }

  function populateDrlSemesterSelects() {
    const options = M.getDrlSemesterOptions();
    const current = M.getCurrentDrlSemester();
    if (!M.state.drlSemester || M.state.drlSemester === "all" || !options.includes(M.state.drlSemester)) {
      M.state.drlSemester = current;
    }

    const formSel = document.getElementById("drl-semester-select");
    if (formSel) {
      const prevFormVal = formSel.value && options.includes(formSel.value) ? formSel.value : current;
      formSel.innerHTML = options
        .map((sem) => `<option value="${M.escapeHtml(sem)}">${M.escapeHtml(sem)}</option>`)
        .join("");
      formSel.value = prevFormVal;
    }

    const filterSel = document.getElementById("select-drl-semester");
    if (filterSel) {
      filterSel.innerHTML = options
        .map((sem) => `<option value="${M.escapeHtml(sem)}">${M.escapeHtml(sem)}</option>`)
        .join("");
      filterSel.value = M.state.drlSemester;
    }
  }

  function renderDrl() {
    populateDrlSemesterSelects();
    const semFilter = M.state.drlSemester || M.getCurrentDrlSemester();
    const baseList = M.state.drlActivities.filter((d) => d.semester === semFilter);

    const stats = {
      culture: { raw: 0, capped: 0, count: 0 },
      academic: { raw: 0, capped: 0, count: 0 },
      volunteer: { raw: 0, capped: 0, count: 0 }
    };

    baseList.forEach((d) => {
      if (stats[d.category]) {
        stats[d.category].raw += Number(d.points) || 0;
        stats[d.category].count++;
      }
    });

    Object.keys(M.DRL_META).forEach((cat) => {
      const max = M.DRL_META[cat].max;
      stats[cat].capped = Math.min(max, stats[cat].raw);
    });

    ["culture", "academic", "volunteer"].forEach((cat) => {
      const meta = M.DRL_META[cat];
      const st = stats[cat];
      const valEl = document.getElementById(`drl-kpi-${cat}`);
      const subEl = document.getElementById(`drl-kpi-${cat}-sub`);
      if (valEl) valEl.textContent = `${formatDrlPts(st.capped)} / ${meta.max}`;
      if (subEl) {
        const rem = Math.max(0, meta.max - st.raw);
        const statusTxt =
          st.raw > meta.max
            ? `Đủ trần (tích lũy ${formatDrlPts(st.raw)}đ)`
            : rem === 0
            ? "Đã đạt tối đa"
            : `Còn thiếu ${formatDrlPts(rem)}đ`;
        subEl.textContent = `${statusTxt} · ${st.count} hoạt động`;
      }
    });

    // Active filter pills
    document.querySelectorAll("[data-drl-filter]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-drl-filter") === M.state.drlFilter);
    });

    const q = M.state.drlSearch.trim().toLowerCase();
    const catsToShow =
      M.state.drlFilter === "all" ? ["culture", "academic", "volunteer"] : [M.state.drlFilter];

    const container = document.getElementById("drl-groups-container");
    if (!container) return;

    const cardsHtml = catsToShow
      .map((cat) => {
        const meta = M.DRL_META[cat];
        const st = stats[cat];
        const pct = Math.min(100, Math.round((st.capped / meta.max) * 100));

        const items = baseList
          .filter((d) => {
            if (d.category !== cat) return false;
            if (q) {
              const hay = `${d.title} ${d.note || ""} ${d.semester || ""}`.toLowerCase();
              if (!hay.includes(q)) return false;
            }
            return true;
          })
          .sort((a, b) => (b.date || b.createdAt || "").localeCompare(a.date || a.createdAt || ""));

        const itemsHtml =
          items.length > 0
            ? items
                .map(
                  (d) => `
              <div class="drl-item">
                <div class="drl-item-main">
                  <div class="drl-item-title">${M.escapeHtml(d.title)}</div>
                  <div class="drl-item-meta">
                    <span class="pill ${meta.pillCls} mono">+${formatDrlPts(d.points)}đ</span>
                    ${d.date ? `<span class="mono">📅 ${M.formatShortDateVN(d.date)}</span>` : ""}
                    ${d.semester ? `<span>${M.escapeHtml(d.semester)}</span>` : ""}
                    ${d.note ? `<span>· ${M.escapeHtml(d.note)}</span>` : ""}
                  </div>
                </div>
                <div class="drl-item-right">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="edit-drl" data-id="${M.escapeHtml(d.id)}" title="Sửa hoạt động" aria-label="Sửa ${M.escapeHtml(d.title)}">✎</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="delete-drl" data-id="${M.escapeHtml(d.id)}" title="Xóa hoạt động" aria-label="Xóa ${M.escapeHtml(d.title)}">✕</button>
                </div>
              </div>
            `
                )
                .join("")
            : `<div class="empty-state" style="padding: 1.25rem 0.5rem;">Chưa có hoạt động nào trong mảng này.</div>`;

        return `
          <article class="surface-card drl-category-card">
            <div class="drl-cat-head">
              <div>
                <h3 class="drl-cat-title">${meta.title}</h3>
                <span class="drl-cat-sub mono">${formatDrlPts(st.capped)} / ${meta.max} điểm${st.raw > meta.max ? ` (thực tế ${formatDrlPts(st.raw)}đ)` : ""}</span>
              </div>
              <span class="pill ${meta.pillCls} mono">${pct}%</span>
            </div>
            <div class="progress-track">
              <div class="${meta.fillCls}" style="width: ${pct}%"></div>
            </div>
            <div class="drl-activity-list">${itemsHtml}</div>
          </article>
        `;
      })
      .join("");

    container.innerHTML = cardsHtml;
    renderSv5t();
  }

  function getSv5tCheckKey(year, checkId) {
    return `${year}::${checkId}`;
  }

  function isSv5tChecked(year, checkId) {
    return Boolean(M.state.sv5tChecks && M.state.sv5tChecks[getSv5tCheckKey(year, checkId)]);
  }

  function computeSv5tPillarStatus(pillar, yearActivities, year) {
    const acts = yearActivities.filter((a) => pillar.criteriaKeys.includes(a.criterion));
    if (pillar.id === "daoduc") {
      const drlOk = isSv5tChecked(year, "daoduc_drl");
      const condOk = isSv5tChecked(year, "daoduc_conduct");
      const done = drlOk && condOk;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : `${(drlOk ? 1 : 0) + (condOk ? 1 : 0)}/2 mục`,
        subText: `${acts.length} minh chứng · ${done ? "Đủ điều kiện Đạo đức" : "Cần tick đủ 2 mục"}`,
        pct: ((drlOk ? 1 : 0) + (condOk ? 1 : 0)) * 50,
        acts
      };
    }
    if (pillar.id === "hoctap") {
      const gpaOk = isSv5tChecked(year, "hoctap_gpa");
      const otherOk = isSv5tChecked(year, "hoctap_other");
      const optCount = acts.filter((a) => a.criterion === "hoctap_opt").length;
      const optMet = optCount >= 3 || otherOk;
      const done = gpaOk && optMet;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : `2.2: ${Math.min(3, optCount)}/3 HĐ`,
        subText: `${gpaOk ? "Đạt 2.1 ĐTB" : "Chưa tick 2.1"} · ${optCount} HĐ học thuật`,
        pct: Math.round(((gpaOk ? 0.5 : 0) + (optMet ? 0.5 : Math.min(1, optCount / 3) * 0.5)) * 100),
        acts
      };
    }
    if (pillar.id === "theluc") {
      const manualOk = isSv5tChecked(year, "theluc_ok");
      const done = manualOk || acts.length >= 1;
      return {
        done,
        badge: done ? "Đạt tiêu chí" : "0/1 hoạt động",
        subText: `${acts.length} hoạt động thể lực`,
        pct: done ? 100 : 0,
        acts
      };
    }
    if (pillar.id === "tinhnguyen") {
      const pts = acts.reduce((s, a) => s + (Number(a.points) || 0), 0);
      const done = pts >= 5;
      return {
        done,
        badge: `${formatDrlPts(pts)} / 5 điểm`,
        subText: `${acts.length} hoạt động · ${done ? "Đủ điểm TN" : `Còn thiếu ${formatDrlPts(Math.max(0, 5 - pts))}đ`}`,
        pct: Math.min(100, Math.round((pts / 5) * 100)),
        acts
      };
    }
    // hoinhap
    const langActs = acts.filter((a) => a.criterion === "hoinhap_lang").length;
    const skillActs = acts.filter((a) => a.criterion === "hoinhap_skill").length;
    const langOk = isSv5tChecked(year, "hoinhap_lang_ok") || langActs >= 1;
    const skillOk = isSv5tChecked(year, "hoinhap_skill_ok") || skillActs >= 2;
    const done = langOk && skillOk;
    return {
      done,
      badge: done ? "Đạt tiêu chí" : `NN: ${langOk ? "✓" : "0/1"} · KN: ${skillOk ? "✓" : `${skillActs}/2`}`,
      subText: `5.1 ${langOk ? "Đạt" : "Chưa đạt"} · 5.2 ${skillOk ? "Đạt" : `${skillActs}/2 HĐ`}`,
      pct: Math.round(((langOk ? 0.5 : 0) + (skillOk ? 0.5 : Math.min(1, skillActs / 2) * 0.5)) * 100),
      acts
    };
  }

  function renderSv5t() {
    const yearSel = document.getElementById("select-sv5t-year");
    const formYearSel = document.getElementById("sv5t-year-select");
    const kpiGrid = document.getElementById("sv5t-kpi-grid");
    const pillarsContainer = document.getElementById("sv5t-pillars-container");
    const overallBadge = document.getElementById("sv5t-overall-badge");
    if (!kpiGrid || !pillarsContainer) return;

    const year = M.state.sv5tYear || M.getCurrentSv5tYear();
    if (yearSel && yearSel.value !== year) yearSel.value = year;
    if (formYearSel && !document.getElementById("sv5t-edit-id").value) {
      formYearSel.value = year;
    }

    const yearActivities = (M.state.sv5tActivities || []).filter((a) => a.year === year);
    let achievedCount = 0;

    const statuses = M.SV5T_PILLARS.map((pillar) => {
      const st = computeSv5tPillarStatus(pillar, yearActivities, year);
      if (st.done) achievedCount++;
      return { pillar, st };
    });

    if (overallBadge) {
      overallBadge.textContent = `Đạt ${achievedCount} / 5 tiêu chí`;
      overallBadge.className = `pill ${achievedCount === 5 ? "pill-emerald" : "pill-amber"} mono`;
    }

    kpiGrid.innerHTML = statuses
      .map(
        ({ pillar, st }) => `
        <article class="surface-card">
          <div class="kpi-label">
            <span>${pillar.icon} ${M.escapeHtml(pillar.title.replace(/^\d+\.\s*/, ""))}</span>
            <span class="pill ${st.done ? "pill-emerald" : pillar.pillCls} mono">${M.escapeHtml(st.badge)}</span>
          </div>
          <div class="kpi-value mono" style="font-size: 1.35rem;">${st.done ? "Đạt ✓" : `${st.pct}%`}</div>
          <div class="kpi-sub">${M.escapeHtml(st.subText)}</div>
        </article>
      `
      )
      .join("");

    const criterionLabelMap = {
      daoduc: "1. Đạo đức",
      hoctap_req: "2.1 Học tập (Bắt buộc)",
      hoctap_opt: "2.2 Học tập (HĐ/Thành tích)",
      theluc: "3. Thể lực",
      tinhnguyen: "4. Tình nguyện",
      hoinhap_lang: "5.1 Ngoại ngữ",
      hoinhap_skill: "5.2 Kỹ năng"
    };

    pillarsContainer.innerHTML = statuses
      .map(({ pillar, st }) => {
        const checksHtml = pillar.checks
          .map((chk) => {
            const checked = isSv5tChecked(year, chk.id);
            return `
              <label class="sv5t-check-row">
                <input type="checkbox" data-sv5t-check="${M.escapeHtml(chk.id)}" ${checked ? "checked" : ""} />
                <span>${M.escapeHtml(chk.label)}</span>
              </label>
            `;
          })
          .join("");

        const detailsHtml = pillar.details.map((d) => `<li>${M.escapeHtml(d)}</li>`).join("");

        const sortedActs = [...st.acts].sort((a, b) =>
          (b.date || b.createdAt || "").localeCompare(a.date || a.createdAt || "")
        );

        const actsHtml =
          sortedActs.length > 0
            ? sortedActs
                .map(
                  (a) => `
              <div class="drl-item">
                <div class="drl-item-main">
                  <div class="drl-item-title">${M.escapeHtml(a.title)}</div>
                  <div class="drl-item-meta">
                    <span class="pill ${pillar.pillCls}">${M.escapeHtml(criterionLabelMap[a.criterion] || pillar.title)}</span>
                    ${a.points > 0 ? `<span class="pill pill-amber mono">+${formatDrlPts(a.points)}đ TN</span>` : ""}
                    <span class="pill ${a.hasProof ? "pill-emerald" : "pill-rose"}">${a.hasProof ? "✓ Có minh chứng" : "⏳ Chờ minh chứng"}</span>
                    ${a.date ? `<span class="mono">📅 ${M.formatShortDateVN(a.date)}</span>` : ""}
                    ${a.note ? `<span>· ${M.escapeHtml(a.note)}</span>` : ""}
                  </div>
                </div>
                <div class="drl-item-right">
                  <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-sv5t-proof" data-id="${M.escapeHtml(a.id)}" title="Đổi trạng thái minh chứng">${a.hasProof ? "✓" : "○"}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="edit-sv5t" data-id="${M.escapeHtml(a.id)}" title="Sửa hoạt động">✎</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-action="delete-sv5t" data-id="${M.escapeHtml(a.id)}" title="Xóa hoạt động">✕</button>
                </div>
              </div>
            `
                )
                .join("")
            : `<div class="empty-state" style="padding: 1rem 0.5rem;">Chưa có hoạt động nào cho tiêu chí này.</div>`;

        return `
          <article class="surface-card sv5t-pillar-card">
            <div class="drl-cat-head">
              <div>
                <h3 class="drl-cat-title">${pillar.icon} ${M.escapeHtml(pillar.title)}</h3>
                <span class="drl-cat-sub">${M.escapeHtml(st.subText)}</span>
              </div>
              <span class="pill ${st.done ? "pill-emerald" : pillar.pillCls} mono">${M.escapeHtml(st.badge)}</span>
            </div>

            <div class="progress-track">
              <div class="${st.done ? "progress-fill" : "progress-fill-blue"}" style="width: ${st.pct}%"></div>
            </div>

            <div class="sv5t-criteria-box">
              <div class="sv5t-criteria-target">🎯 Mục tiêu: ${M.escapeHtml(pillar.targetSummary)}</div>
              ${checksHtml ? `<div style="display:flex;flex-direction:column;gap:0.3rem;margin-top:0.4rem;">${checksHtml}</div>` : ""}
              <details class="sv5t-criteria-details">
                <summary>Xem chi tiết tiêu chí &amp; minh chứng chuẩn</summary>
                <ul class="sv5t-criteria-list">${detailsHtml}</ul>
              </details>
            </div>

            <div class="drl-activity-list">${actsHtml}</div>
          </article>
        `;
      })
      .join("");
  }


  Object.assign(M, {
    renderCurriculum,
    setBsntTopicStage,
    ensureBsntTopicData,
    findBsntTopicMeta,
    renderBsntTopicDetail,
    bsntOpenSubjects,
    renderBsnt,
    formatDrlPts,
    renderDrl,
    getSv5tCheckKey,
    renderSv5t
  });
})(window.MMJ = window.MMJ || {});
