/* ==========================================================================
   MyMedJourn — Tab 9 Player: Target-First Importer & Quiz Session Engine
   ========================================================================== */

(function (M) {
  "use strict";
  const T9 = (M._t9 = M._t9 || {});
  const { EXAM_PREP_CATALOG, EXAM_PREP_LESSONS, EXAM_PREP_YEARS, parseAnkiTsv } = M;

function openEpImportModal(subjectId, presetLessonNum) {
  const preselectedLesson = Number(presetLessonNum || 0) > 0
    ? Number(presetLessonNum)
    : (T9.s.examPrepSelectedLessons.size === 1 ? Number(Array.from(T9.s.examPrepSelectedLessons)[0]) || 0 : 0);
  T9.s.epImportState = {
    open: true,
    subjectId,
    sourceGroup: "by_lesson",
    targetLessonNum: preselectedLesson,
    mergeMode: "merge",
    conflictInfo: null,
    loading: false,
    error: "",
    filesSummary: [],
    mcqs: [],
    cards: [],
    mediaEntries: []
  };
  renderEpOverlayModal();
}

function getImportFileConflict(subjectId, sourceGroup, targetLessonNum, incomingMcqs) {
  if (!subjectId || !incomingMcqs || !incomingMcqs.length) return null;
  const cur = T9.ExamPrepBank.getSubjectData(subjectId);
  const lessons = EXAM_PREP_LESSONS[subjectId] || [];
  const incomingNames = new Set(
    incomingMcqs.map((q) => T9.normalizeViTitle(q.deckTag || q.source || "")).filter(Boolean)
  );
  if (!incomingNames.size) return null;
  let existingCount = 0;
  const matchedNames = new Set();
  (cur.mcqs || []).forEach((q) => {
    const qName = T9.normalizeViTitle(q.deckTag || q.source || "");
    if (!qName || !incomingNames.has(qName)) return;
    if (sourceGroup === "by_lesson") {
      const qLesson = T9.resolveMcqLessonNum(q, lessons);
      if (targetLessonNum > 0 ? qLesson === targetLessonNum : qLesson > 0) {
        existingCount++;
        matchedNames.add(q.deckTag || q.source || qName);
      }
    } else {
      const qGrp = T9.resolveMcqDeckGroup(q, lessons);
      if (qGrp === sourceGroup) {
        existingCount++;
        matchedNames.add(q.deckTag || q.source || qName);
      }
    }
  });
  return existingCount > 0 ? { existingCount, filenames: Array.from(matchedNames) } : null;
}

async function processEpImportFiles(fileList) {
  if (!fileList || !fileList.length) return;
  T9.s.epImportState.loading = true;
  T9.s.epImportState.error = "";
  T9.s.epImportState.conflictInfo = null;
  T9.s.epImportState.filesSummary = [];
  T9.s.epImportState.mcqs = [];
  T9.s.epImportState.cards = [];
  T9.s.epImportState.mediaEntries = [];
  renderEpOverlayModal();

  const decoder = new TextDecoder("utf-8");
  const imgExts = /\.(png|jpe?g|webp|gif|svg)$/i;
  const tsvExts = /\.(tsv|txt)$/i;
  const parsedFilenames = [];

  try {
    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".zip")) {
        const ab = await file.arrayBuffer();
        const entries = await T9.readZipArchive(ab);
        let zipTsvCount = 0;
        let zipImgCount = 0;
        for (const entry of entries) {
          if (tsvExts.test(entry.basename)) {
            const txt = decoder.decode(entry.bytes);
            const parsed = parseAnkiTsv(txt, entry.basename);
            T9.s.epImportState.mcqs.push(...parsed.mcqs);
            T9.s.epImportState.cards.push(...parsed.cards);
            parsedFilenames.push(entry.basename);
            zipTsvCount++;
          } else if (imgExts.test(entry.basename)) {
            const dataUrl = await T9.bytesToDataUrl(entry.bytes, entry.basename);
            if (dataUrl) {
              T9.s.epImportState.mediaEntries.push({ filename: entry.basename, dataUrl });
              zipImgCount++;
            }
          }
        }
        T9.s.epImportState.filesSummary.push(`📦 ${file.name} (${zipTsvCount} TSV, ${zipImgCount} ảnh)`);
      } else if (tsvExts.test(lower)) {
        const txt = await file.text();
        const parsed = parseAnkiTsv(txt, file.name);
        T9.s.epImportState.mcqs.push(...parsed.mcqs);
        T9.s.epImportState.cards.push(...parsed.cards);
        parsedFilenames.push(file.name);
        T9.s.epImportState.filesSummary.push(`📄 ${file.name} (${parsed.noteType}: ${parsed.mcqs.length} MCQ)`);
      } else if (imgExts.test(lower)) {
        const ab = await file.arrayBuffer();
        const dataUrl = await T9.bytesToDataUrl(new Uint8Array(ab), file.name);
        if (dataUrl) {
          T9.s.epImportState.mediaEntries.push({ filename: file.name, dataUrl });
          T9.s.epImportState.filesSummary.push(`🖼️ ${file.name}`);
        }
      }
    }
    if (!T9.s.epImportState.mcqs.length && !T9.s.epImportState.cards.length && !T9.s.epImportState.mediaEntries.length) {
      T9.s.epImportState.error = "Không tìm thấy dữ liệu .tsv hoặc ảnh hợp lệ trong file đã chọn.";
    } else {
      const lessons = EXAM_PREP_LESSONS[T9.s.epImportState.subjectId] || [];
      if (T9.s.epImportState.sourceGroup === "by_lesson" && Number(T9.s.epImportState.targetLessonNum || 0) === 0 && parsedFilenames.length > 0) {
        const autoLesson = T9.matchLessonNumByFilename(parsedFilenames[0], lessons);
        if (autoLesson > 0) T9.s.epImportState.targetLessonNum = autoLesson;
      }
      T9.s.epImportState.conflictInfo = getImportFileConflict(
        T9.s.epImportState.subjectId,
        T9.s.epImportState.sourceGroup,
        Number(T9.s.epImportState.targetLessonNum || 0),
        T9.s.epImportState.mcqs
      );
      if (!T9.s.epImportState.conflictInfo) {
        T9.s.epImportState.loading = false;
        await commitEpImport();
        return;
      }
    }
  } catch (err) {
    T9.s.epImportState.error = err && err.message ? err.message : "Không thể đọc file vừa chọn.";
  } finally {
    T9.s.epImportState.loading = false;
    if (T9.s.epImportState.open) renderEpOverlayModal();
  }
}

async function commitEpImport() {
  const sid = T9.s.epImportState.subjectId;
  if (!sid) return;
  const cur = T9.ExamPrepBank.getSubjectData(sid);
  const lessons = EXAM_PREP_LESSONS[sid] || [];
  const group = T9.s.epImportState.sourceGroup || "by_lesson";
  const targetLesson = group === "by_lesson" ? Number(T9.s.epImportState.targetLessonNum || 0) : 0;

  let nextMcqs = T9.s.epImportState.mergeMode === "replace" && T9.s.epImportState.mcqs.length ? [] : [...cur.mcqs];
  let nextCards = T9.s.epImportState.mergeMode === "replace" && T9.s.epImportState.cards.length ? [] : [...cur.cards];

  if (T9.s.epImportState.mergeMode === "replace_file" && T9.s.epImportState.mcqs.length) {
    const incomingNames = new Set(
      T9.s.epImportState.mcqs.map((q) => T9.normalizeViTitle(q.deckTag || q.source || "")).filter(Boolean)
    );
    nextMcqs = nextMcqs.filter((q) => {
      const qName = T9.normalizeViTitle(q.deckTag || q.source || "");
      if (!qName || !incomingNames.has(qName)) return true;
      if (group === "by_lesson") {
        const qLesson = T9.resolveMcqLessonNum(q, lessons);
        return targetLesson > 0 ? qLesson !== targetLesson : qLesson === 0;
      }
      return T9.resolveMcqDeckGroup(q, lessons) !== group;
    });
  }

  const mergeById = (base, incoming) => {
    const map = new Map(base.map((item) => [item.id, item]));
    incoming.forEach((item) => map.set(item.id, item));
    return Array.from(map.values());
  };

  if (T9.s.epImportState.mcqs.length) {
    const taggedMcqs = T9.s.epImportState.mcqs.map((q) => {
      if (group !== "by_lesson") {
        return { ...q, examGroup: group, lessonNum: 0, skipLessonMatch: true };
      }
      const resolvedLesson = targetLesson > 0 ? targetLesson : T9.resolveMcqLessonNum(q, lessons);
      return {
        ...q,
        examGroup: resolvedLesson > 0 ? "by_lesson" : "other",
        lessonNum: resolvedLesson,
        skipLessonMatch: false
      };
    });
    nextMcqs = mergeById(nextMcqs, taggedMcqs);
  }
  if (T9.s.epImportState.cards.length) nextCards = mergeById(nextCards, T9.s.epImportState.cards);

  await T9.ExamPrepBank.saveMediaBatch(sid, T9.s.epImportState.mediaEntries);
  await T9.ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: nextCards });

  const addedMsg = `Đã nạp ${T9.s.epImportState.mcqs.length} câu MCQ, ${T9.s.epImportState.mediaEntries.length} ảnh.`;
  T9.s.epImportState.open = false;
  renderEpOverlayModal();
  T9.renderExamPrep();
  M.showToast(addedMsg);
}

function renderRichHtmlWithMedia(rawHtml, subjectId, fallbackImgFile) {
  let html = String(rawHtml || "");
  // Rewrite <img src="..."> with cached media DataURLs if available
  html = html.replace(/<img([^>]+)src=["']([^"']+)["']([^>]*)>/gi, (_m, pre, src, post) => {
    const fname = extractImageFilename(src);
    const url = T9.ExamPrepBank.getMediaUrl(subjectId, fname) || src;
    return `<img${pre}src="${M.escapeHtml(url)}" class="ep-inline-img"${post}>`;
  });
  if (fallbackImgFile && !/<img\b/i.test(html)) {
    const url = T9.ExamPrepBank.getMediaUrl(subjectId, fallbackImgFile) || (/^(?:\.\/|\/|https?:|data:)/i.test(fallbackImgFile) ? fallbackImgFile : "");
    if (url) {
      html += `<div class="ep-card-media"><img src="${M.escapeHtml(url)}" alt="Hình minh họa" class="ep-inline-img"/></div>`;
    }
  }
  return html;
}

function formatClozeText(rawHtml, revealed) {
  const s = String(rawHtml || "");
  return s.replace(/\{\{c\d+::([\s\S]*?)(?:::([\s\S]*?))?\}\}/gi, (_m, answer, hint) => {
    if (revealed) {
      return `<mark class="ep-cloze-reveal">${answer}</mark>`;
    }
    const placeholder = hint ? `[${hint}]` : "[ ... ]";
    return `<span class="ep-cloze-blank">${placeholder}</span>`;
  });
}

// ---- Quiz Player State (Practice / Exam / Wrong Review) ----
const EXAM_PREP_DRAFT_KEY = "mymedjourn_ep_draft_v1";
const EP_ERROR_TAGS = [
  "Quên kiến thức",
  "Đọc nhầm đề",
  "Phân vân 2 đáp án",
  "Hiểu sai cơ chế"
];

function saveQuizDraft() {
  if (!T9.s.epQuizSession || T9.s.epQuizSession.submitted) return;
  try {
    const payload = {
      subjectId: T9.s.epQuizSession.subjectId,
      subjectTitle: T9.s.epQuizSession.subjectTitle,
      mode: T9.s.epQuizSession.mode,
      idx: T9.s.epQuizSession.idx,
      startedAtMs: T9.s.epQuizSession.startedAtMs,
      elapsedSec: T9.s.epQuizSession.elapsedSec || 0,
      remainingSec: T9.s.epQuizSession.remainingSec || 0,
      focusMode: Boolean(T9.s.epQuizSession.focusMode),
      navFilter: T9.s.epQuizSession.navFilter || "all",
      items: T9.s.epQuizSession.items.map((it) => ({
        qid: it.q.id,
        displayKeys: it.displayKeys,
        chosenOrigKey: it.chosenOrigKey,
        revealed: it.revealed,
        timeSec: it.timeSec,
        eliminated: it.eliminated || {},
        prevAttempt: it.prevAttempt || null
      }))
    };
    localStorage.setItem(EXAM_PREP_DRAFT_KEY, JSON.stringify(payload));
  } catch (_e) {}
}

function clearQuizDraft() {
  try {
    localStorage.removeItem(EXAM_PREP_DRAFT_KEY);
  } catch (_e) {}
}

function formatMmSs(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

function syncQuizClockDom() {
  if (!T9.s.epQuizSession) return;
  const clockEl = document.getElementById("ep-quiz-clock");
  if (!clockEl) return;
  if (T9.s.epQuizSession.mode === "exam") {
    const rem = T9.s.epQuizSession.remainingSec;
    clockEl.textContent = formatMmSs(rem);
    clockEl.classList.toggle("is-warn", rem > 60 && rem <= 300);
    clockEl.classList.toggle("is-critical", rem <= 60);
  } else {
    clockEl.textContent = formatMmSs(T9.s.epQuizSession.elapsedSec);
  }
}

function startQuizTimerInterval() {
  if (T9.s.epQuizTimerId) clearInterval(T9.s.epQuizTimerId);
  T9.s.epQuizTimerId = setInterval(() => {
    if (!T9.s.epQuizSession || T9.s.epQuizSession.submitted) {
      clearInterval(T9.s.epQuizTimerId);
      T9.s.epQuizTimerId = null;
      return;
    }
    if (T9.s.epQuizSession.mode === "exam") {
      T9.s.epQuizSession.remainingSec = Math.max(0, T9.s.epQuizSession.remainingSec - 1);
      syncQuizClockDom();
      if (T9.s.epQuizSession.remainingSec === 0) {
        submitQuizSession();
      }
    } else {
      T9.s.epQuizSession.elapsedSec = (T9.s.epQuizSession.elapsedSec || 0) + 1;
      syncQuizClockDom();
    }
  }, 1000);
}

function shouldLockOptionShuffle(optionsMap) {
  const lockRe = /(cả\s*[a-e]|tất cả đều|[a-e]\s*và\s*[a-e]|không có đáp án|đều đúng|đều sai)/i;
  return Object.values(optionsMap || {}).some((txt) => lockRe.test(String(txt || "")));
}

function runSessionTransition(isEnter, applyDomFn) {
  if (M.prefersReducedMotion()) {
    applyDomFn();
    return;
  }
  const dir = isEnter ? "enter" : "exit";
  if (typeof document.startViewTransition === "function") {
    document.documentElement.dataset.epSessionVt = dir;
    const vt = document.startViewTransition(() => {
      applyDomFn();
    });
    vt.finished.finally(() => {
      delete document.documentElement.dataset.epSessionVt;
    });
    return;
  }
  applyDomFn();
  const shell = document.querySelector(".ep-session-shell");
  if (isEnter && shell && typeof shell.animate === "function") {
    shell.style.willChange = "transform, opacity";
    const anim = shell.animate(
      [
        { opacity: 0, transform: "translate3d(0, 14px, 0) scale(0.985)" },
        { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" }
      ],
      { duration: 340, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
    anim.onfinish = () => {
      shell.style.willChange = "auto";
    };
    anim.oncancel = () => {
      shell.style.willChange = "auto";
    };
  }
}

function startQuizSession(subject, mode, overridePool) {
  const queue = T9.buildQuizQueue(subject, overridePool);
  if (!queue.length) {
    M.showToast("Chưa có câu hỏi nào phù hợp. Hãy nhập file .tsv / .zip trước.");
    return;
  }

  const items = queue.map((q) => {
    const origKeys = Object.keys(q.options || {});
    let displayKeys = [...origKeys];
    if (T9.s.examPrepOptions.shuffleA && !shouldLockOptionShuffle(q.options)) {
      for (let i = displayKeys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [displayKeys[i], displayKeys[j]] = [displayKeys[j], displayKeys[i]];
      }
    }
    const prev = T9.s.epProgress.qProgress[q.id];
    const prevAttempt = prev && prev.attempts > 0
      ? { lastAnswer: prev.lastAnswer || "", lastCorrect: Boolean(prev.lastCorrect) }
      : null;
    return {
      q,
      displayKeys,
      chosenOrigKey: "",
      revealed: false,
      timeSec: 0,
      eliminated: {},
      prevAttempt
    };
  });

  const totalSec = mode === "exam" ? Math.max(60, (T9.s.examPrepOptions.timeLimit || 60) * 60) : 0;
  T9.s.epQuizSession = {
    subjectId: subject.id,
    subjectTitle: subject.title,
    mode, // "practice" | "exam" | "wrong"
    items,
    idx: 0,
    submitted: false,
    startedAtMs: Date.now(),
    questionEnterMs: Date.now(),
    elapsedSec: 0,
    remainingSec: totalSec,
    showNoteBox: false,
    navFilter: "all", // "all" | "unanswered" | "flagged"
    lastAnimDir: 0
  };
  T9.s.epZoomedImageSrc = "";
  saveQuizDraft();
  startQuizTimerInterval();
  runSessionTransition(true, () => {
    renderEpOverlayModal();
  });
}

function recordQuestionAnswer(q, chosenOrigKey, timeSec, durationMs, mode) {
  const isCorrect = chosenOrigKey === q.correctAnswer;
  const nowIso = new Date().toISOString();
  const prev = T9.s.epProgress.qProgress[q.id] || {
    attempts: 0,
    correctCount: 0,
    wrongCount: 0,
    lastCorrect: false,
    lastAnswer: "",
    flagged: false,
    note: q.myNote || "",
    errorTag: "",
    lastTimeSec: 0,
    history: [],
    srs: { intervalDays: 0, ease: 2.5, dueDate: M.getTodayISO(), reps: 0, lapses: 0 }
  };
  const nextSrs = { ...(prev.srs || { intervalDays: 0, ease: 2.5, reps: 0, lapses: 0 }) };
  if (isCorrect) {
    nextSrs.reps = (nextSrs.reps || 0) + 1;
    nextSrs.intervalDays = nextSrs.intervalDays === 0 ? 1 : nextSrs.intervalDays === 1 ? 4 : Math.round(nextSrs.intervalDays * (nextSrs.ease || 2.5));
  } else {
    nextSrs.reps = 0;
    nextSrs.lapses = (nextSrs.lapses || 0) + 1;
    nextSrs.intervalDays = 0;
  }
  const dueDt = new Date();
  dueDt.setDate(dueDt.getDate() + nextSrs.intervalDays);
  nextSrs.dueDate = M.toISO(dueDt);

  const prevHistory = Array.isArray(prev.history) ? prev.history.slice(-99) : [];
  const attemptEntry = { ts: nowIso, ok: isCorrect };
  if (typeof durationMs === "number" && Number.isFinite(durationMs) && durationMs >= 0) {
    attemptEntry.durationMs = Math.round(durationMs);
  }
  if (mode) attemptEntry.mode = mode;
  prevHistory.push(attemptEntry);

  T9.s.epProgress.qProgress[q.id] = {
    ...prev,
    attempts: (prev.attempts || 0) + 1,
    correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev.wrongCount || 0) + (isCorrect ? 0 : 1),
    lastCorrect: isCorrect,
    lastAnswer: chosenOrigKey,
    lastTimeSec: Math.max(1, Math.round(timeSec || 1)),
    updatedAt: nowIso,
    history: prevHistory,
    srs: nextSrs
  };
  T9.saveExamPrepProgress();
  return isCorrect;
}

function selectQuizOption(origKey) {
  if (!T9.s.epQuizSession || T9.s.epQuizSession.submitted) return;
  const item = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
  if (!item) return;
  if (T9.s.epQuizSession.mode !== "exam" && item.revealed) return;
  if (item.eliminated && item.eliminated[origKey]) {
    delete item.eliminated[origKey];
    saveQuizDraft();
    renderEpOverlayModal();
    return;
  }

  const rawElapsedMs = T9.s.epQuizSession.questionEnterMs ? Math.max(0, Date.now() - T9.s.epQuizSession.questionEnterMs) : 0;
  const elapsed = Math.max(1, Math.round(rawElapsedMs / 1000));
  item.timeSec += elapsed;
  item.durationMs = (item.durationMs || 0) + rawElapsedMs;
  T9.s.epQuizSession.questionEnterMs = Date.now();
  item.chosenOrigKey = origKey;

  if (T9.s.epQuizSession.mode !== "exam") {
    item.revealed = true;
    recordQuestionAnswer(item.q, origKey, item.timeSec, item.durationMs, T9.s.epQuizSession.mode);
    T9.renderExamPrep();
  }
  saveQuizDraft();
  renderEpOverlayModal();
}

function toggleQuizOptionEliminate(origKey) {
  if (!T9.s.epQuizSession || T9.s.epQuizSession.submitted) return;
  const item = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
  if (!item || (T9.s.epQuizSession.mode !== "exam" && item.revealed)) return;
  if (!item.eliminated) item.eliminated = {};
  item.eliminated[origKey] = !item.eliminated[origKey];
  if (item.eliminated[origKey] && item.chosenOrigKey === origKey) {
    item.chosenOrigKey = "";
  }
  saveQuizDraft();
  renderEpOverlayModal();
}

function navigateQuizTo(nextIdx) {
  if (!T9.s.epQuizSession) return;
  const clamped = Math.max(0, Math.min(T9.s.epQuizSession.items.length - 1, Number(nextIdx) || 0));
  if (clamped === T9.s.epQuizSession.idx) return;
  T9.s.epQuizSession.lastAnimDir = clamped > T9.s.epQuizSession.idx ? 1 : -1;
  T9.s.epQuizSession.idx = clamped;
  T9.s.epQuizSession.questionEnterMs = Date.now();
  saveQuizDraft();
  renderEpOverlayModal();
}

function submitQuizSession(closeAfterSave) {
  if (!T9.s.epQuizSession) return;
  if (!T9.s.epQuizSession.submitted) {
    T9.s.epQuizSession.submitted = true;
    if (T9.s.epQuizTimerId) {
      clearInterval(T9.s.epQuizTimerId);
      T9.s.epQuizTimerId = null;
    }

    let correct = 0;
    let answered = 0;
    const sessItems = [];
    T9.s.epQuizSession.items.forEach((it) => {
      if (it.chosenOrigKey) {
        answered++;
        const ok = T9.s.epQuizSession.mode === "exam"
          ? recordQuestionAnswer(it.q, it.chosenOrigKey, it.timeSec || 10, it.durationMs, "exam")
          : it.chosenOrigKey === it.q.correctAnswer;
        if (ok) correct++;
        sessItems.push({ qid: it.q.id, chosen: it.chosenOrigKey, isCorrect: ok, timeSec: it.timeSec || 10 });
      }
      it.revealed = true;
    });

    const total = T9.s.epQuizSession.items.length;
    const durationSec = Math.max(1, Math.round((Date.now() - T9.s.epQuizSession.startedAtMs) / 1000));
    const score10 = total > 0 ? Number(((correct / total) * 10).toFixed(1)) : 0;

    if (answered > 0 || T9.s.epQuizSession.mode === "exam") {
      T9.s.epProgress.sessions.unshift({
        id: `sess_${Date.now()}`,
        subjectId: T9.s.epQuizSession.subjectId,
        mode: T9.s.epQuizSession.mode,
        dateISO: new Date().toISOString(),
        durationSec,
        total,
        answered,
        correct,
        score10,
        items: sessItems
      });
      if (T9.s.epProgress.sessions.length > 80) T9.s.epProgress.sessions.length = 80;
      T9.saveExamPrepProgress();
    }
    clearQuizDraft();
  }

  if (closeAfterSave) {
    T9.s.epQuizSession = null;
    T9.s.epZoomedImageSrc = "";
    T9.s.examPrepMode = "stats";
    runSessionTransition(false, () => {
      renderEpOverlayModal();
      T9.renderExamPrep();
    });
    return;
  }
  renderEpOverlayModal();
  T9.renderExamPrep();
}

function closeQuizSession(skipConfirm) {
  if (!T9.s.epQuizSession) return;
  const answeredCount = T9.s.epQuizSession.items.filter((it) => it.chosenOrigKey).length;
  if (!skipConfirm && !T9.s.epQuizSession.submitted && answeredCount > 0 && answeredCount < T9.s.epQuizSession.items.length) {
    const ok = confirm(`Bạn đã làm ${answeredCount}/${T9.s.epQuizSession.items.length} câu. Thoát và lưu tiến độ hiện tại?`);
    if (!ok) return;
  }
  if (T9.s.epQuizTimerId) {
    clearInterval(T9.s.epQuizTimerId);
    T9.s.epQuizTimerId = null;
  }
  if (!T9.s.epQuizSession.submitted && answeredCount > 0) {
    const answeredItems = T9.s.epQuizSession.items.filter((it) => it.chosenOrigKey);
    const correct = answeredItems.filter((it) => it.chosenOrigKey === it.q.correctAnswer).length;
    const durationSec = Math.max(1, Math.round((Date.now() - T9.s.epQuizSession.startedAtMs) / 1000));
    T9.s.epProgress.sessions.unshift({
      id: `sess_${Date.now()}`,
      subjectId: T9.s.epQuizSession.subjectId,
      mode: T9.s.epQuizSession.mode,
      dateISO: new Date().toISOString(),
      durationSec,
      total: T9.s.epQuizSession.items.length,
      answered: answeredItems.length,
      correct,
      incomplete: true,
      score10: Number(((correct / T9.s.epQuizSession.items.length) * 10).toFixed(1)),
      items: answeredItems.map((it) => ({
        qid: it.q.id,
        chosen: it.chosenOrigKey,
        isCorrect: it.chosenOrigKey === it.q.correctAnswer,
        timeSec: it.timeSec || 10
      }))
    });
    if (T9.s.epProgress.sessions.length > 80) T9.s.epProgress.sessions.length = 80;
    T9.saveExamPrepProgress();
  }
  clearQuizDraft();
  T9.s.epQuizSession = null;
  T9.s.epZoomedImageSrc = "";
  runSessionTransition(false, () => {
    renderEpOverlayModal();
    T9.renderExamPrep();
  });
}

let epEditQuestionState = { open: false, subjectId: "", qid: "" };

function reviewQuizSession(subject, sessionId) {
  if (!subject || !sessionId) return;
  const sess = (T9.s.epProgress.sessions || []).find((s) => s && s.id === sessionId);
  if (!sess || !Array.isArray(sess.items) || !sess.items.length) {
    M.showToast("Không tìm thấy chi tiết bài làm của phiên này.");
    return;
  }
  const bank = T9.ExamPrepBank.getSubjectData(subject.id);
  const qMap = new Map((bank.mcqs || []).map((q) => [q.id, q]));
  const items = [];
  sess.items.forEach((si) => {
    const q = qMap.get(si.qid);
    if (!q) return;
    const origKeys = Object.keys(q.options || {});
    items.push({
      q,
      displayKeys: origKeys,
      chosenOrigKey: si.chosen || "",
      revealed: true,
      eliminated: {},
      timeSec: Number(si.timeSec) || 0,
      durationMs: 0
    });
  });
  if (!items.length) {
    M.showToast("Các câu hỏi của phiên này không còn trong ngân hàng đề.");
    return;
  }
  if (T9.s.epQuizTimerId) {
    clearInterval(T9.s.epQuizTimerId);
    T9.s.epQuizTimerId = null;
  }
  T9.s.epQuizSession = {
    subjectId: subject.id,
    subjectTitle: subject.title,
    mode: sess.mode || "practice",
    items,
    idx: 0,
    startedAtMs: Date.now(),
    questionEnterMs: Date.now(),
    timeLimitSec: 0,
    submitted: true,
    reviewOnly: true,
    navFilter: "all",
    showNoteBox: false,
    lastAnimDir: 0
  };
  runSessionTransition(true, () => {
    renderEpOverlayModal();
  });
}

function openEpQuestionEditModal() {
  if (!T9.s.epQuizSession) return;
  const it = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
  if (!it || !it.q) return;
  epEditQuestionState = { open: true, subjectId: T9.s.epQuizSession.subjectId, qid: it.q.id };
  renderEpOverlayModal();
}

function closeEpQuestionEditModal() {
  epEditQuestionState = { open: false, subjectId: "", qid: "" };
  renderEpOverlayModal();
}

async function saveEpQuestionEdit(formData) {
  const sid = epEditQuestionState.subjectId;
  const qid = epEditQuestionState.qid;
  if (!sid || !qid) return;
  const bank = T9.ExamPrepBank.getSubjectData(sid);
  const nextMcqs = (bank.mcqs || []).map((q) => {
    if (q.id !== qid) return q;
    const nextOpts = { ...(q.options || {}) };
    ["A", "B", "C", "D", "E"].forEach((k) => {
      if (typeof formData.options[k] === "string" && (formData.options[k].trim() || k in nextOpts)) {
        if (formData.options[k].trim()) nextOpts[k] = formData.options[k].trim();
        else delete nextOpts[k];
      }
    });
    const nextLesson = Number(formData.lessonNum || 0);
    return {
      ...q,
      question: formData.question.trim() || q.question,
      options: nextOpts,
      correctAnswer: formData.correctAnswer || q.correctAnswer,
      explanation: formData.explanation,
      lessonNum: nextLesson,
      examGroup: nextLesson > 0 ? "by_lesson" : (q.examGroup || "other"),
      skipLessonMatch: false
    };
  });
  await T9.ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: bank.cards || [] });
  if (T9.s.epQuizSession) {
    const updatedQ = nextMcqs.find((x) => x.id === qid);
    if (updatedQ) {
      T9.s.epQuizSession.items.forEach((it) => {
        if (it.q && it.q.id === qid) it.q = updatedQ;
      });
    }
  }
  epEditQuestionState = { open: false, subjectId: "", qid: "" };
  renderEpOverlayModal();
  T9.renderExamPrep();
  M.showToast("Đã cập nhật câu hỏi!");
}

async function deleteCurrentQuizQuestion() {
  if (!T9.s.epQuizSession) return;
  const sid = T9.s.epQuizSession.subjectId;
  const it = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
  if (!sid || !it || !it.q) return;
  if (!confirm("Xóa vĩnh viễn câu hỏi này khỏi ngân hàng môn học?")) return;
  const qid = it.q.id;
  const bank = T9.ExamPrepBank.getSubjectData(sid);
  const nextMcqs = (bank.mcqs || []).filter((q) => q.id !== qid);
  await T9.ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: bank.cards || [] });
  T9.s.epQuizSession.items = T9.s.epQuizSession.items.filter((x) => x.q && x.q.id !== qid);
  if (!T9.s.epQuizSession.items.length) {
    T9.s.epQuizSession = null;
    clearQuizDraft();
  } else {
    T9.s.epQuizSession.idx = Math.min(T9.s.epQuizSession.idx, T9.s.epQuizSession.items.length - 1);
  }
  renderEpOverlayModal();
  T9.renderExamPrep();
  M.showToast("Đã xóa câu hỏi.");
}

async function moveEpDeckToLesson(subjectId, deckName, targetLessonNum) {
  if (!subjectId || !deckName) return 0;
  const bank = T9.ExamPrepBank.getSubjectData(subjectId);
  const targetNorm = T9.normalizeViTitle(deckName);
  const lessonNum = Number(targetLessonNum || 0);
  let moved = 0;
  const nextMcqs = (bank.mcqs || []).map((q) => {
    const qDeck = q.deckTag || q.source || "Bộ câu hỏi khác";
    if (qDeck === deckName || T9.normalizeViTitle(qDeck) === targetNorm) {
      moved++;
      return lessonNum > 0
        ? { ...q, lessonNum, examGroup: "by_lesson", skipLessonMatch: false }
        : { ...q, lessonNum: 0, examGroup: "other", skipLessonMatch: true };
    }
    return q;
  });
  if (moved > 0) {
    await T9.ExamPrepBank.saveSubjectData(subjectId, { mcqs: nextMcqs, cards: bank.cards || [] });
    T9.renderExamPrep();
    M.showToast(lessonNum > 0 ? `Đã chuyển ${moved} câu sang Bài ${lessonNum}!` : `Đã chuyển ${moved} câu sang Khác.`);
  }
  return moved;
}

async function deleteEpDeck(subjectId, deckName) {
  if (!subjectId || !deckName) return 0;
  const bank = T9.ExamPrepBank.getSubjectData(subjectId);
  const targetNorm = T9.normalizeViTitle(deckName);
  const before = (bank.mcqs || []).length;
  const nextMcqs = (bank.mcqs || []).filter((q) => {
    const qDeck = q.deckTag || q.source || "Bộ câu hỏi khác";
    return qDeck !== deckName && T9.normalizeViTitle(qDeck) !== targetNorm;
  });
  const removed = before - nextMcqs.length;
  if (removed > 0) {
    await T9.ExamPrepBank.saveSubjectData(subjectId, { mcqs: nextMcqs, cards: bank.cards || [] });
    T9.s.examPrepSelectedDecks.delete(deckName);
    T9.renderExamPrep();
    M.showToast(`Đã xóa ${removed} câu của "${deckName}".`);
  }
  return removed;
}

function renderEpOverlayModal() {
  let root = document.getElementById("ep-overlay-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "ep-overlay-root";
    document.body.appendChild(root);
  }

  if (epEditQuestionState.open) {
    const bank = T9.ExamPrepBank.getSubjectData(epEditQuestionState.subjectId);
    const q = (bank.mcqs || []).find((x) => x.id === epEditQuestionState.qid);
    const lessons = EXAM_PREP_LESSONS[epEditQuestionState.subjectId] || [];
    if (q) {
      const curLesson = T9.resolveMcqLessonNum(q, lessons);
      const optKeys = ["A", "B", "C", "D", "E"].filter((k) => k !== "E" || (q.options && q.options.E));
      root.innerHTML = `
        <div class="ep-modal-backdrop" id="ep-edit-q-backdrop" role="dialog" aria-modal="true" aria-label="Chỉnh sửa câu hỏi">
          <div class="ep-modal-card" style="max-width:620px;">
            <div class="ep-modal-head">
              <div>
                <div class="ep-ws-card-title">CHỈNH SỬA CÂU HỎI</div>
                <h3 style="margin:0.15rem 0 0;font-size:0.95rem;" class="mono">#${M.escapeHtml(String(q.id).slice(-12))}</h3>
              </div>
              <button type="button" class="btn btn-icon btn-sm" id="btn-ep-edit-q-close" aria-label="Đóng">✕</button>
            </div>
            <form id="form-ep-edit-q" style="display:flex;flex-direction:column;gap:0.65rem;">
              <div>
                <label class="ep-ws-card-title" for="ep-edit-q-stem">NỘI DUNG CÂU HỎI</label>
                <textarea id="ep-edit-q-stem" class="input-control" rows="3" required>${M.escapeHtml(q.question || "")}</textarea>
              </div>
              ${optKeys.map((k) => `
                <div style="display:flex;align-items:center;gap:0.5rem;">
                  <strong class="mono" style="width:1.4rem;">${k}.</strong>
                  <input type="text" class="input-control" id="ep-edit-q-opt-${k}" value="${M.escapeHtml((q.options && q.options[k]) || "")}" style="flex:1;" />
                </div>
              `).join("")}
              <div style="display:grid;grid-template-columns:1fr 2fr;gap:0.65rem;">
                <div>
                  <label class="ep-ws-card-title" for="ep-edit-q-ans">ĐÁP ÁN ĐÚNG</label>
                  <select id="ep-edit-q-ans" class="select-control" style="width:100%;">
                    ${optKeys.map((k) => `<option value="${k}" ${q.correctAnswer === k ? "selected" : ""}>${k}</option>`).join("")}
                  </select>
                </div>
                <div>
                  <label class="ep-ws-card-title" for="ep-edit-q-lesson">BÀI HỌC</label>
                  <select id="ep-edit-q-lesson" class="select-control" style="width:100%;">
                    <option value="0">Chưa gán bài</option>
                    ${lessons.map((l) => `<option value="${l.num}" ${curLesson === l.num ? "selected" : ""}>${M.escapeHtml(l.title)}</option>`).join("")}
                  </select>
                </div>
              </div>
              <div>
                <label class="ep-ws-card-title" for="ep-edit-q-exp">GIẢI THÍCH</label>
                <textarea id="ep-edit-q-exp" class="input-control" rows="3">${M.escapeHtml(q.explanation || "")}</textarea>
              </div>
              <div class="ep-modal-foot">
                <button type="button" class="btn btn-sm" id="btn-ep-edit-q-cancel">Hủy</button>
                <button type="submit" class="btn btn-sm btn-primary">Lưu thay đổi</button>
              </div>
            </form>
          </div>
        </div>
      `;
      return;
    }
  }

  if (T9.s.epImportState.open) {
    const subj = (EXAM_PREP_CATALOG[T9.s.examPrepYear] || []).find((s) => s.id === T9.s.epImportState.subjectId) || { title: "Môn học" };
    const lessons = EXAM_PREP_LESSONS[T9.s.epImportState.subjectId] || [];
    const hasData = T9.s.epImportState.mcqs.length > 0 || T9.s.epImportState.cards.length > 0 || T9.s.epImportState.mediaEntries.length > 0;
    const sourceGroups = [
      { id: "by_lesson", label: "Theo bài" },
      { id: "slide", label: "Bài tập slide" },
      { id: "pretest", label: "Pretest" },
      { id: "past", label: "Đề thi các năm" },
      { id: "other", label: "Khác" }
    ];
    root.innerHTML = `
      <div class="ep-modal-backdrop" id="ep-import-backdrop" role="dialog" aria-modal="true" aria-label="Nhập file TSV hoặc ZIP">
        <div class="ep-modal-card">
          <div class="ep-modal-head">
            <div>
              <div class="ep-ws-card-title">NHẬP DỮ LIỆU CÂU HỎI (.TSV / .ZIP)</div>
              <h3 style="margin:0.15rem 0 0;font-size:1.08rem;">${M.escapeHtml(subj.title)}</h3>
            </div>
            <button type="button" class="btn btn-icon btn-sm" id="btn-ep-import-close" aria-label="Đóng">✕</button>
          </div>

          <div style="display:flex;flex-direction:column;gap:0.7rem;margin-bottom:0.85rem;">
            <div>
              <label class="ep-ws-card-title" for="select-ep-import-group" style="display:block;margin-bottom:0.3rem;">1. NHÓM NGUỒN / LOẠI ĐỀ</label>
              <select id="select-ep-import-group" class="select-control" style="width:100%;">
                ${sourceGroups.map((g) => `<option value="${g.id}" ${T9.s.epImportState.sourceGroup === g.id ? "selected" : ""}>${g.label}</option>`).join("")}
              </select>
            </div>
            ${
              T9.s.epImportState.sourceGroup === "by_lesson" && lessons.length > 0
                ? `<div>
                     <label class="ep-ws-card-title" for="select-ep-import-lesson" style="display:block;margin-bottom:0.3rem;">2. BÀI HỌC ĐÍCH</label>
                     <select id="select-ep-import-lesson" class="select-control" style="width:100%;">
                       <option value="0">Tự động nhận diện theo tên file / Source</option>
                       ${lessons
                         .map((l) => `<option value="${l.num}" ${Number(T9.s.epImportState.targetLessonNum || 0) === l.num ? "selected" : ""}>${M.escapeHtml(l.title)}</option>`)
                         .join("")}
                     </select>
                   </div>`
                : ""
            }
          </div>

          <label class="ep-import-drop" id="ep-modal-dropzone" for="input-ep-import-files">
            <input type="file" id="input-ep-import-files" accept=".tsv,.txt,.zip,image/*" multiple hidden />
            <div style="font-size:1.6rem;">📂</div>
            <div style="font-weight:700;font-size:0.9rem;">${T9.s.epImportState.sourceGroup === "by_lesson" && lessons.length > 0 ? "3." : "2."} Kéo–thả hoặc bấm để chọn file <code>.tsv</code> / <code>.zip</code></div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">Chọn xong sẽ tự động nạp thẳng vào đích đã chọn (trừ khi trùng tên file cần xác nhận)</div>
          </label>

          ${T9.s.epImportState.loading ? `<div class="ep-import-status">⏳ Đang đọc và giải nén file…</div>` : ""}
          ${T9.s.epImportState.error ? `<div class="ep-import-error">⚠️ ${M.escapeHtml(T9.s.epImportState.error)}</div>` : ""}

          ${
            T9.s.epImportState.filesSummary.length
              ? `
            <div class="ep-import-preview">
              <div class="ep-ws-card-title" style="margin-bottom:0.4rem;">XEM TRƯỚC DỮ LIỆU</div>
              <ul class="ep-import-file-list">
                ${T9.s.epImportState.filesSummary.map((s) => `<li>${M.escapeHtml(s)}</li>`).join("")}
              </ul>
              <div class="ep-import-stats-row">
                <span class="pill pill-blue mono">${T9.s.epImportState.mcqs.length} câu MCQ</span>
                <span class="pill pill-emerald mono">${T9.s.epImportState.mediaEntries.length} ảnh media</span>
              </div>
              ${
                T9.s.epImportState.conflictInfo
                  ? `<div style="margin:0.6rem 0;padding:0.65rem 0.8rem;border-radius:10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.32);font-size:0.82rem;color:var(--text-primary);">
                       Đã có <strong>${T9.s.epImportState.conflictInfo.existingCount} câu</strong> từ file <code>${M.escapeHtml(T9.s.epImportState.conflictInfo.filenames.join(", "))}</code> trong mục đích. Chọn cách xử lý:
                     </div>`
                  : ""
              }
              <div class="ep-import-mode-row">
                <label><input type="radio" name="ep-import-mode" value="merge" ${T9.s.epImportState.mergeMode === "merge" ? "checked" : ""} /> Gộp thêm câu mới (giữ câu cũ, cập nhật trùng ID)</label>
                ${
                  T9.s.epImportState.conflictInfo
                    ? `<label><input type="radio" name="ep-import-mode" value="replace_file" ${T9.s.epImportState.mergeMode === "replace_file" ? "checked" : ""} /> Thay thế bộ câu hỏi cũ của file này</label>`
                    : `<label><input type="radio" name="ep-import-mode" value="replace" ${T9.s.epImportState.mergeMode === "replace" ? "checked" : ""} /> Thay thế toàn bộ câu hỏi của môn này</label>`
                }
              </div>
            </div>
          `
              : ""
          }

          <div class="ep-modal-foot">
            <button type="button" class="btn btn-sm" id="btn-ep-import-cancel">Hủy</button>
            ${
              hasData
                ? `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-import-commit" ${!T9.s.epImportState.loading ? "" : "disabled"}>Xác nhận nhập</button>`
                : ""
            }
          </div>
        </div>
      </div>
    `;
    return;
  }

  document.body.classList.toggle("ep-session-active", Boolean(T9.s.epQuizSession));

  if (T9.s.epQuizSession) {
    const it = T9.s.epQuizSession.items[T9.s.epQuizSession.idx];
    const q = it.q;
    const qp = T9.s.epProgress.qProgress[q.id] || {};
    const letters = ["A", "B", "C", "D", "E"];
    const modeLabel = T9.s.epQuizSession.mode === "exam" ? "Thi thử" : T9.s.epQuizSession.mode === "wrong" ? "Ôn câu sai" : "Luyện tập";
    const totalQ = T9.s.epQuizSession.items.length;
    const answeredCount = T9.s.epQuizSession.items.filter((x) => Boolean(x.chosenOrigKey)).length;
    const correctCount = T9.s.epQuizSession.items.filter((x) => x.chosenOrigKey && x.chosenOrigKey === x.q.correctAnswer).length;
    const wrongCount = Math.max(0, answeredCount - correctCount);
    const remainingCount = Math.max(0, totalQ - answeredCount);
    const completionPct = totalQ > 0 ? Math.round((answeredCount / totalQ) * 100) : 0;
    const correctRatio = totalQ > 0 ? Math.min(1, correctCount / totalQ) : 0;
    const wrongRatio = totalQ > 0 ? Math.min(1 - correctRatio, wrongCount / totalQ) : 0;
    const answeredRatio = totalQ > 0 ? Math.min(1, answeredCount / totalQ) : 0;
    const headRatio = totalQ > 0 ? Math.min(1, (T9.s.epQuizSession.idx + 1) / totalQ) : 0;

    const isExam = T9.s.epQuizSession.mode === "exam";
    const timerSec = isExam ? T9.s.epQuizSession.remainingSec : T9.s.epQuizSession.elapsedSec;
    const timerCls = isExam && !T9.s.epQuizSession.submitted
      ? timerSec <= 60 ? "is-critical" : timerSec <= 300 ? "is-warn" : ""
      : "";

    const lessons = EXAM_PREP_LESSONS[T9.s.epQuizSession.subjectId] || [];
    const lNum = T9.resolveMcqLessonNum(q, lessons);
    const matchedLesson = lNum > 0 ? lessons.find((l) => l.num === lNum) : null;
    const topicLabel = matchedLesson ? matchedLesson.title : (q.source || q.deckTag || "Ngân hàng câu hỏi");

    const prevChipHtml = it.prevAttempt
      ? `<span class="ep-session-prev-chip ${it.prevAttempt.lastCorrect ? "is-ok" : "is-bad"}">Lần trước chọn ${M.escapeHtml(it.prevAttempt.lastAnswer || "?")} (${it.prevAttempt.lastCorrect ? "đúng" : "sai"})</span>`
      : "";

    const stemRawHtml = renderRichHtmlWithMedia(q.question, T9.s.epQuizSession.subjectId, q.imageFile);
    const stemHtml = stemRawHtml.replace(/(>[^<]*<|^[^<]*|[^>]*$)/g, (seg) =>
      seg.replace(/\b(KHÔNG|NGOẠI TRỪ|CHỌN CÂU SAI|TRỪ|SAI|ĐÚNG NHẤT)\b/g, '<strong class="ep-stem-kw">$1</strong>')
    );

    const eyeOffSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
    const eyeSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;

    const optionsHtml = it.displayKeys
      .map((origKey, dispIdx) => {
        const dispLetter = letters[dispIdx] || origKey;
        const isChosen = it.chosenOrigKey === origKey;
        const isRight = origKey === q.correctAnswer;
        const isElim = Boolean(it.eliminated && it.eliminated[origKey]);
        let cls = "ep-quiz-opt";
        if (it.revealed) {
          if (isRight) cls += " is-correct";
          else if (isChosen) cls += " is-wrong";
        } else {
          if (isChosen) cls += " is-selected";
          if (isElim) cls += " is-eliminated";
        }
        return `
          <button type="button" class="${cls}" data-quiz-opt="${M.escapeHtml(origKey)}">
            <span class="ep-quiz-opt-key">${dispLetter}</span>
            <span class="ep-quiz-opt-text">${q.options[origKey]}</span>
            ${
              !it.revealed
                ? `<span class="ep-opt-elim-icon ${isElim ? "is-active" : ""}" role="button" tabindex="-1" data-quiz-elim="${M.escapeHtml(origKey)}" title="${isElim ? "Khôi phục đáp án" : "Loại trừ đáp án (Chuột phải)"}" aria-label="${isElim ? "Khôi phục đáp án" : "Loại trừ đáp án"} ${dispLetter}">${isElim ? eyeSvg : eyeOffSvg}</span>`
                : ""
            }
          </button>
        `;
      })
      .join("");

    const isWrongRevealed = it.revealed && it.chosenOrigKey && it.chosenOrigKey !== q.correctAnswer;
    const errorTagsHtml = isWrongRevealed
      ? `
        <div class="ep-error-tags-row">
          <span class="ep-error-tags-label">Nguyên nhân sai:</span>
          ${EP_ERROR_TAGS.map((tag) => `<button type="button" class="ep-error-tag-chip ${qp.errorTag === tag ? "active" : ""}" data-quiz-errtag="${M.escapeHtml(tag)}">${M.escapeHtml(tag)}</button>`).join("")}
        </div>
      `
      : "";

    const navFilter = T9.s.epQuizSession.navFilter || "all";
    const navDotsHtml = T9.s.epQuizSession.items
      .map((x, idx) => {
        const xQp = T9.s.epProgress.qProgress[x.q.id] || {};
        if (navFilter === "unanswered" && x.chosenOrigKey) return "";
        if (navFilter === "flagged" && !xQp.flagged) return "";
        let cls = "ep-quiz-nav-dot";
        if (idx === T9.s.epQuizSession.idx) cls += " is-current";
        if (x.revealed) cls += x.chosenOrigKey === x.q.correctAnswer ? " is-ok" : x.chosenOrigKey ? " is-bad" : "";
        else if (x.chosenOrigKey) cls += " is-answered";
        if (xQp.flagged) cls += " has-flag";
        return `<button type="button" class="${cls}" data-quiz-jump="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
      })
      .join("") || `<div class="ep-nav-empty">Không có câu nào khớp bộ lọc</div>`;

    const isLast = T9.s.epQuizSession.idx + 1 >= totalQ;
    const primaryNextHtml = isLast
      ? isExam && !T9.s.epQuizSession.submitted
        ? `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-submit">Nộp bài →</button>`
        : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-finish">Hoàn thành →</button>`
      : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-next">Câu tiếp theo →</button>`;

    const showPracticeSegments = !isExam || T9.s.epQuizSession.submitted;
    const accuracyChipHtml = !isExam && answeredCount > 0
      ? `<span class="ep-prog-acc num-tabular"><span class="ep-prog-acc-dot" aria-hidden="true"></span>${correctCount} đúng · ${wrongCount} sai</span>`
      : "";
    const remainingLabel = remainingCount === 0 ? "Đã xong" : `Còn ${remainingCount} câu`;

    root.innerHTML = `
      <div class="ep-session-shell" role="dialog" aria-modal="true" aria-label="Phiên làm bài">
        <header class="ep-session-topbar">
          <div class="ep-session-top-left">
            <button type="button" class="ep-session-back-btn" id="btn-ep-quiz-exit">← Thoát</button>
            <span class="ep-session-mode-pill">${M.escapeHtml(T9.s.epQuizSession.subjectTitle)} · ${modeLabel}</span>
          </div>

          <div class="ep-session-top-center">
            <div class="ep-session-prog-pill">
              <div class="ep-session-prog-meta num-tabular">
                <span class="ep-prog-counter">
                  <strong>Câu ${T9.s.epQuizSession.idx + 1}</strong><span class="ep-prog-total"> / ${totalQ}</span>${T9.s.epQuizSession.submitted ? `<span class="ep-prog-score"> · ${correctCount}/${totalQ} (${((correctCount / totalQ) * 10).toFixed(1)}đ)</span>` : ""}
                </span>
                <span class="ep-prog-mid">
                  <span class="ep-prog-pct">${completionPct}%</span>
                  ${accuracyChipHtml}
                </span>
                <span class="ep-prog-rem ${remainingCount === 0 ? "is-done" : ""}">${remainingLabel}</span>
              </div>
              <div class="ep-session-progress-track" aria-hidden="true">
                ${
                  showPracticeSegments
                    ? `<span class="ep-prog-seg is-correct" style="transform: scaleX(${correctRatio.toFixed(4)});"></span><span class="ep-prog-seg is-wrong" style="transform: translateX(${(correctRatio * 100).toFixed(3)}%) scaleX(${wrongRatio.toFixed(4)});"></span>`
                    : `<span class="ep-prog-seg is-exam" style="transform: scaleX(${answeredRatio.toFixed(4)});"></span>`
                }
                <span class="ep-prog-head-wrap" style="transform: translateX(${(headRatio * 100).toFixed(3)}%);"><span class="ep-prog-head"></span></span>
              </div>
            </div>
          </div>

          <div class="ep-session-top-right">
            <span class="ep-session-clock num-tabular ${timerCls}" id="ep-quiz-clock" title="${isExam ? "Thời gian còn lại" : "Thời gian đã làm"}">${formatMmSs(timerSec)}</span>
          </div>
        </header>

        <div class="ep-session-body">
          <div class="ep-session-grid">
            <div class="ep-session-main">
              <div class="ep-session-qwrap" id="ep-session-qwrap">
                <article class="ep-session-qcard">
                  <div class="ep-session-qmeta">
                    <div class="ep-session-qmeta-left">
                      <span class="ep-session-qid num-tabular">#${M.escapeHtml(String(q.id).slice(-10))}</span>
                      <span class="ep-session-topic-pill">${M.escapeHtml(topicLabel)}</span>
                      ${prevChipHtml}
                    </div>
                    <div class="ep-session-qmeta-actions">
                      <button type="button" class="ep-session-tool-btn ${qp.flagged ? "is-flagged" : ""}" id="btn-ep-quiz-flag" title="Đánh dấu câu này (F)">${qp.flagged ? "★ Đã đánh dấu" : "☆ Đánh dấu"}</button>
                      <button type="button" class="ep-session-tool-btn ${T9.s.epQuizSession.showNoteBox || qp.note ? "is-noted" : ""}" id="btn-ep-quiz-note" title="Ghi chú cá nhân (N)">📝 Ghi chú</button>
                      <button type="button" class="ep-session-tool-btn" id="btn-ep-quiz-edit-q" title="Chỉnh sửa câu hỏi">✏️ Sửa</button>
                      <button type="button" class="ep-session-tool-btn" id="btn-ep-quiz-del-q" title="Xóa câu hỏi này">🗑️</button>
                    </div>
                  </div>

                  <div class="ep-quiz-q">${stemHtml}</div>
                  <div class="ep-quiz-options">${optionsHtml}</div>

                  ${
                    it.revealed
                      ? `
                    <div class="ep-quiz-explain">
                      ${q.explanation ? `<div class="ep-quiz-explain-body"><strong>💡 Giải thích chi tiết:</strong><div>${q.explanation}</div></div>` : `<div class="ep-quiz-explain-body"><strong>Đáp án đúng: ${M.escapeHtml(q.correctAnswer)}</strong></div>`}
                      ${q.source ? `<div class="ep-anki-source" style="margin-top:0.5rem;">📚 Nguồn: ${M.escapeHtml(q.source)}</div>` : ""}
                      ${errorTagsHtml}
                    </div>
                  `
                      : ""
                  }

                  ${
                    T9.s.epQuizSession.showNoteBox || qp.note || q.myNote
                      ? `
                    <div class="ep-anki-note-edit" style="margin-top:0.9rem;">
                      <label class="ep-ws-card-title" for="ep-quiz-mynote">GHI CHÚ CÁ NHÂN</label>
                      <textarea id="ep-quiz-mynote" class="input-control" rows="2" placeholder="Ghi chú riêng cho câu này...">${M.escapeHtml(qp.note !== undefined ? qp.note : q.myNote || "")}</textarea>
                    </div>
                  `
                      : ""
                  }
                </article>
              </div>

              <div class="ep-session-bottombar">
                <button type="button" class="btn btn-sm" id="btn-ep-quiz-prev" ${T9.s.epQuizSession.idx === 0 ? "disabled" : ""}>← Câu trước</button>
                <span class="ep-session-shortcuts">1–4 / A–D chọn · Space / Enter tiếp · ←/→ chuyển · F đánh dấu · N ghi chú</span>
                ${primaryNextHtml}
              </div>
            </div>

            <aside class="ep-session-rail" aria-label="Danh sách câu hỏi">
              <div class="ep-session-rail-head">
                <div>
                  <div class="ep-ws-card-title">BẢNG CÂU HỎI</div>
                  <div class="ep-session-rail-sub num-tabular">${answeredCount}/${totalQ} đã chọn</div>
                </div>
              </div>

              <div class="ep-rail-filters" role="tablist" aria-label="Lọc câu hỏi">
                ${[
                  { id: "all", label: "Tất cả" },
                  { id: "unanswered", label: "Chưa làm" },
                  { id: "flagged", label: "Đánh dấu" }
                ]
                  .map((f) => `<button type="button" class="ep-rail-filter-btn ${navFilter === f.id ? "active" : ""}" data-quiz-nav-filter="${f.id}">${f.label}</button>`)
                  .join("")}
              </div>

              <div class="ep-quiz-nav-grid">${navDotsHtml}</div>

              <div class="ep-session-rail-foot">
                ${
                  isExam && !T9.s.epQuizSession.submitted
                    ? `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-submit">Nộp bài (${answeredCount}/${totalQ})</button>`
                    : `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-finish">Hoàn thành &amp; Xem thống kê</button>`
                }
              </div>
            </aside>
          </div>
        </div>
        ${
          T9.s.epZoomedImageSrc
            ? `<div class="ep-img-lightbox" id="ep-img-lightbox" role="dialog" aria-modal="true" aria-label="Phóng to hình ảnh">
                 <img src="${M.escapeHtml(T9.s.epZoomedImageSrc)}" alt="Hình minh họa phóng to" />
               </div>`
            : ""
        }
      </div>
    `;

    if (T9.s.epQuizSession.lastAnimDir !== 0 && !M.prefersReducedMotion()) {
      const qWrap = document.getElementById("ep-session-qwrap");
      const dir = T9.s.epQuizSession.lastAnimDir;
      T9.s.epQuizSession.lastAnimDir = 0;
      if (qWrap && typeof qWrap.animate === "function") {
        qWrap.animate(
          [
            { opacity: 0, transform: `translate3d(${dir * 12}px, 0, 0)` },
            { opacity: 1, transform: "translate3d(0, 0, 0)" }
          ],
          { duration: 175, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    }
    return;
  }

  root.innerHTML = "";
}


  Object.assign(T9, {
    openEpImportModal, getImportFileConflict, processEpImportFiles, commitEpImport,
    renderRichHtmlWithMedia, formatClozeText, saveQuizDraft, clearQuizDraft,
    formatMmSs, syncQuizClockDom, startQuizTimerInterval, shouldLockOptionShuffle,
    runSessionTransition, startQuizSession, reviewQuizSession, recordQuestionAnswer,
    selectQuizOption, toggleQuizOptionEliminate, navigateQuizTo, submitQuizSession,
    closeQuizSession, openEpQuestionEditModal, closeEpQuestionEditModal, saveEpQuestionEdit,
    deleteCurrentQuizQuestion, moveEpDeckToLesson, deleteEpDeck, renderEpOverlayModal
  });
})(window.MMJ = window.MMJ || {});
