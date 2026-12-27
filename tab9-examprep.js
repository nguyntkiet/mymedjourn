/* ==========================================================================
   MyMedJourn — Tab 9: Exam Prep, Importer, Anki, Quiz Player & Backup Center
   ========================================================================== */

(function (M) {
  "use strict";

/* ==========================================================================
   Tab 9: Ôn tập và làm đề (MedHub-style Year & Subject Card Grid)
   ========================================================================== */

const EXAM_PREP_YEARS = ["Y1", "Y2", "Y3", "Y4", "Y5", "Y6"];
const EXAM_PREP_CATALOG = {
  Y1: [],
  Y2: [],
  Y3: [
    {
      id: "y3-noi-tiet",
      title: "Nội tiết",
      theme: "amber",
      icon: "thyroid",
      questions: 0,
      exams: 0,
      slides: 0,
      doneCount: 0,
      unit: "câu",
      cta: "Bắt đầu ôn",
      completed: false
    },
    {
      id: "y3-dinh-duong",
      title: "Dinh dưỡng",
      theme: "green",
      icon: "nutrition",
      questions: 0,
      exams: 0,
      slides: 0,
      doneCount: 0,
      unit: "câu",
      cta: "Bắt đầu ôn",
      completed: false
    },
    {
      id: "y3-osce-noi",
      title: "OSCE Nội",
      theme: "teal",
      icon: "heart",
      isOsce: true,
      cases: 0,
      practicedCases: 0,
      stationTurns: 0,
      doneCount: 0,
      totalCount: 0,
      unit: "ca",
      defaultSchedule: { date: "2027-04-01", time: "07:30" },
      cta: "Bắt đầu luyện trạm",
      completed: false
    },
    {
      id: "y3-co-xuong-khop",
      title: "Cơ xương khớp",
      theme: "cyan",
      icon: "orthopedics",
      questions: 59,
      exams: 5,
      slides: 8,
      doneCount: 0,
      unit: "câu",
      cta: "Bắt đầu ôn",
      completed: false
    },
    {
      id: "y3-dich-te",
      title: "Dịch tễ học",
      theme: "blue",
      icon: "epidemiology",
      questions: 0,
      exams: 0,
      slides: 0,
      doneCount: 0,
      unit: "câu",
      cta: "Bắt đầu ôn",
      completed: true
    },
    {
      id: "y3-dan-so",
      title: "Dân số học",
      theme: "orange",
      icon: "population",
      questions: 0,
      exams: 0,
      slides: 0,
      doneCount: 0,
      unit: "câu",
      cta: "Bắt đầu ôn",
      completed: true
    },
    {
      id: "y3-osce-ngoai",
      title: "OSCE Ngoại",
      theme: "rose",
      icon: "surgery",
      isOsce: true,
      cases: 0,
      practicedCases: 0,
      stationTurns: 0,
      doneCount: 0,
      totalCount: 0,
      unit: "ca",
      cta: "Bắt đầu luyện trạm",
      completed: true
    }
  ],
  Y4: [],
  Y5: [],
  Y6: []
};

const EXAM_PREP_LESSONS = {
  "y3-noi-tiet": [
    { id: "nt-1", num: 1, title: "Bài 1. Sinh lý – Hormone tăng trưởng (GH)", total: 0, done: 0, correct: 0 },
    { id: "nt-2", num: 2, title: "Bài 2. Sinh lý – Hormone giáp", total: 0, done: 0, correct: 0 },
    { id: "nt-3", num: 3, title: "Bài 3. Sinh lý – Hormone thượng thận", total: 0, done: 0, correct: 0 },
    { id: "nt-4", num: 4, title: "Bài 4. Sinh lý – Hormone tụy nội tiết", total: 0, done: 0, correct: 0 },
    { id: "nt-5", num: 5, title: "Bài 5. Sinh lý – Thăng bằng calci, phospho", total: 0, done: 0, correct: 0 },
    { id: "nt-6", num: 6, title: "Bài 6. CLS – Nguyên lý thăm dò chức năng tuyến nội tiết", total: 0, done: 0, correct: 0 },
    { id: "nt-7", num: 7, title: "Bài 7. CLS – Hình ảnh học tuyến giáp & thượng thận", total: 0, done: 0, correct: 0 },
    { id: "nt-8", num: 8, title: "Bài 8. CLS – Hình ảnh học tuyến yên", total: 0, done: 0, correct: 0 },
    { id: "nt-9", num: 9, title: "Bài 9. SLB – Hội chứng cường giáp, suy giáp", total: 0, done: 0, correct: 0 },
    { id: "nt-10", num: 10, title: "Bài 10. SLB – Hội chứng Cushing", total: 0, done: 0, correct: 0 },
    { id: "nt-11", num: 11, title: "Bài 11. SLB – Suy thượng thận", total: 0, done: 0, correct: 0 },
    { id: "nt-12", num: 12, title: "Bài 12. SLB – Đái tháo đường", total: 0, done: 0, correct: 0 },
    { id: "nt-13", num: 13, title: "Bài 13. Dược lý – Thuốc điều trị rối loạn chức năng tuyến giáp", total: 0, done: 0, correct: 0 },
    { id: "nt-14", num: 14, title: "Bài 14. Dược lý – Thuốc glucocorticoid", total: 0, done: 0, correct: 0 },
    { id: "nt-15", num: 15, title: "Bài 15. Dược lý – Thuốc hạ đường huyết", total: 0, done: 0, correct: 0 },
    { id: "nt-16", num: 16, title: "Phụ lục. Ngoài slide", total: 0, done: 0, correct: 0 }
  ],
  "y3-co-xuong-khop": [
    { id: "cxk-1", num: 1, title: "Bài 1. Chuyển hóa xương", total: 0, done: 0, correct: 0 },
    { id: "cxk-2", num: 2, title: "Bài 2. Chuyển hóa sụn khớp", total: 0, done: 0, correct: 0 },
    { id: "cxk-3", num: 3, title: "Bài 3. Dây chằng: Cơ sinh học và chức năng", total: 0, done: 0, correct: 0 },
    { id: "cxk-4", num: 4, title: "Bài 4. Tiếp cận chấn thương cơ quan vận động", total: 0, done: 0, correct: 0 },
    { id: "cxk-5", num: 5, title: "Bài 5. Tiếp cận đau vùng khớp không do chấn thương", total: 0, done: 0, correct: 0 },
    { id: "cxk-6", num: 6, title: "Bài 6. Nhiễm trùng khớp", total: 0, done: 0, correct: 0 },
    { id: "cxk-7", num: 7, title: "Bài 7. Inflammasome", total: 0, done: 0, correct: 0 },
    { id: "cxk-8", num: 8, title: "Bài 8. Tiếp cận đau vùng thắt lưng", total: 0, done: 0, correct: 0 }
  ]
};

const EXAM_PREP_GLANDS = {
  "y3-noi-tiet": [
    { id: "pituitary", name: "Tuyến yên", lessons: [1, 8], lessonLabel: "Bài 1, 8", color: "#34d399" },
    { id: "thyroid", name: "Tuyến giáp", lessons: [2, 7, 9, 13], lessonLabel: "Bài 2, 7, 9, 13", color: "#f59e0b" },
    { id: "parathyroid", name: "Tuyến cận giáp", lessons: [5], lessonLabel: "Bài 5", color: "#fbbf24" },
    { id: "adrenal", name: "Tuyến thượng thận", lessons: [3, 7, 10, 11, 14], lessonLabel: "Bài 3, 7, 10, 11, 14", color: "#38bdf8" },
    { id: "pancreas", name: "Tuyến tụy", lessons: [4, 12, 15], lessonLabel: "Bài 4, 12, 15", color: "#4ade80" }
  ]
};

const EXAM_PREP_PREFS_KEY = "mymedjourn_ep_prefs_v1";
const EXAM_PREP_RULE_CONFIG = {
  shuffleExcludeRegex: /a\s*và\s*b|cả\s*a,\s*b|tất cả đều đúng|không có đáp án nào/i,
  priorityRules: [
    {
      key: "flaggedRule",
      num: 1,
      cls: "is-1",
      title: "Câu đánh dấu",
      options: [
        { value: "priority", label: "Ưu tiên" },
        { value: "must", label: "Bắt buộc lấy trước" },
        { value: "skip", label: "Bỏ qua" }
      ]
    },
    {
      key: "wrongRule",
      num: 2,
      cls: "is-2",
      title: "Câu sai",
      options: [
        { value: "latest_wrong", label: "Đang sai ở lần làm gần nhất" },
        { value: "ever_wrong", label: "Đã từng sai" },
        { value: "multi_wrong", label: "Sai nhiều lần" },
        { value: "skip", label: "Bỏ qua" }
      ]
    },
    {
      key: "unseenRule",
      num: 3,
      cls: "is-3",
      title: "Câu chưa làm",
      options: [
        { value: "unseen", label: "Chưa từng làm" },
        { value: "skip", label: "Bỏ qua" }
      ]
    }
  ]
};

let examPrepYear = "Y3";
let examPrepShowCompleted = false;
let examPrepActiveSubjectId = null;
let examPrepMode = "practice"; // "practice" | "anki" | "wrong" | "exam" | "stats"
let examPrepSource = "by_lesson"; // "by_lesson" | "by_exam" | "like_real"
let examPrepFilter = "all"; // "all" | "todo" | "doing" | "done"
let examPrepSearch = "";
let examPrepSelectedGland = null;
const examPrepSelectedLessons = new Set();
const examPrepSelectedDecks = new Set();
let examPrepQuestionLimit = 0; // 0 = Max (all available)
let examPrepBuilderCollapsed = false;
let examPrepStatsSubTab = "overview"; // "overview" | "weak" | "by_exam" | "history"
let examPrepWeakMetric = "wrong"; // "wrong" | "accuracy" | "turn_acc" | "time"
let examPrepHistoryFilter = "all"; // "all" | "exam" | "practice"
const examPrepOpenGroups = { past: true, pretest: true, slide: false, other: true };
const examPrepOptions = {
  timeLimit: 60,
  shuffleQ: true,
  shuffleA: true,
  prioritizeReview: true,
  onlyPriority: false,
  flaggedRule: "priority",
  wrongRule: "latest_wrong",
  unseenRule: "unseen",
  dailyNewLimit: 20
};

const EXAM_PREP_CUSTOM_DATES_KEY = "mymedjourn_ep_exam_dates_v1";
let examPrepCustomDates = {};
let examPrepEditingDateSubjectId = null;

function loadExamPrepPrefs() {
  try {
    const rawDates = localStorage.getItem(EXAM_PREP_CUSTOM_DATES_KEY);
    if (rawDates) {
      const parsed = JSON.parse(rawDates);
      if (parsed && typeof parsed === "object") examPrepCustomDates = parsed;
    }
  } catch (_e) {}
  try {
    const raw = localStorage.getItem(EXAM_PREP_PREFS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (typeof p.timeLimit === "number") examPrepOptions.timeLimit = p.timeLimit;
    if (typeof p.shuffleQ === "boolean") examPrepOptions.shuffleQ = p.shuffleQ;
    if (typeof p.shuffleA === "boolean") examPrepOptions.shuffleA = p.shuffleA;
    if (typeof p.prioritizeReview === "boolean") examPrepOptions.prioritizeReview = p.prioritizeReview;
    if (typeof p.onlyPriority === "boolean") examPrepOptions.onlyPriority = p.onlyPriority;
    if (p.flaggedRule) examPrepOptions.flaggedRule = p.flaggedRule;
    if (p.wrongRule) examPrepOptions.wrongRule = p.wrongRule;
    if (p.unseenRule) examPrepOptions.unseenRule = p.unseenRule;
    if (typeof p.dailyNewLimit === "number") examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, p.dailyNewLimit));
  } catch (_e) {}
}

function saveExamPrepPrefs() {
  try {
    localStorage.setItem(EXAM_PREP_PREFS_KEY, JSON.stringify(examPrepOptions));
  } catch (_e) {}
}

function saveExamPrepCustomDates(options) {
  try {
    localStorage.setItem(EXAM_PREP_CUSTOM_DATES_KEY, JSON.stringify(examPrepCustomDates));
  } catch (_e) {}
  if (!options || !options.skipAutoPush) {
    epProgress.updatedAt = new Date().toISOString();
    saveExamPrepProgress({ preserveTimestamp: true });
  }
}

/* ==========================================================================
   ExamPrep Bank (IndexedDB) + Progress/SRS + ZipReader + Anki TSV Parser
   ========================================================================== */

const EXAM_PREP_PROGRESS_KEY = "mymedjourn_ep_progress_v1";
const epBankCache = new Map(); // subjectId -> { mcqs: [], cards: [], updatedAt }
const epMediaCache = new Map(); // `${subjectId}::${filename}` -> dataUrl
let epProgress = { qProgress: {}, cProgress: {}, sessions: [], updatedAt: "" };
let epSyncMeta = {
  lastSyncedAt: "",
  pendingPush: false,
  pendingProgressPush: false,
  pendingBankPush: false,
  lastBackupAt: "",
  sessionsSinceBackup: 0
};
let epSyncState = { status: "idle", message: "" };
let epSyncDebounceTimer = null;
let epPendingJsonPreview = null; // { raw, stats, filename }
let epUndoSnapshot = null; // { payload, importedAt }

function loadEpSyncMeta() {
  try {
    const raw = localStorage.getItem(M.EP_SYNC_META_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      epSyncMeta.lastSyncedAt = parsed.lastSyncedAt || "";
      epSyncMeta.pendingProgressPush = Boolean(parsed.pendingProgressPush || parsed.pendingPush);
      epSyncMeta.pendingBankPush = Boolean(parsed.pendingBankPush || parsed.pendingPush);
      epSyncMeta.pendingPush = epSyncMeta.pendingProgressPush || epSyncMeta.pendingBankPush;
      epSyncMeta.lastBackupAt = parsed.lastBackupAt || "";
      epSyncMeta.sessionsSinceBackup = Number(parsed.sessionsSinceBackup) || 0;
    }
  } catch (_e) {}
}

function saveEpSyncMeta() {
  epSyncMeta.pendingPush = Boolean(epSyncMeta.pendingProgressPush || epSyncMeta.pendingBankPush);
  try {
    localStorage.setItem(M.EP_SYNC_META_KEY, JSON.stringify(epSyncMeta));
  } catch (_e) {}
}

loadEpSyncMeta();

function loadExamPrepProgress() {
  try {
    const raw = localStorage.getItem(EXAM_PREP_PROGRESS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p && typeof p === "object") {
      epProgress.qProgress = p.qProgress && typeof p.qProgress === "object" ? p.qProgress : {};
      epProgress.cProgress = p.cProgress && typeof p.cProgress === "object" ? p.cProgress : {};
      epProgress.sessions = Array.isArray(p.sessions) ? p.sessions : [];
      epProgress.updatedAt = p.updatedAt || "";
    }
  } catch (_e) {}
}

function saveExamPrepProgress(options) {
  const prevSessLen = epProgress.sessions ? epProgress.sessions.length : 0;
  if (!options || !options.preserveTimestamp) {
    epProgress.updatedAt = new Date().toISOString();
  }
  try {
    localStorage.setItem(EXAM_PREP_PROGRESS_KEY, JSON.stringify(epProgress));
  } catch (_e) {}
  if (options && options.addedSession) {
    epSyncMeta.sessionsSinceBackup = (epSyncMeta.sessionsSinceBackup || 0) + 1;
    saveEpSyncMeta();
  } else if (epProgress.sessions && epProgress.sessions.length > prevSessLen) {
    epSyncMeta.sessionsSinceBackup = (epSyncMeta.sessionsSinceBackup || 0) + (epProgress.sessions.length - prevSessLen);
    saveEpSyncMeta();
  }
  if (!options || !options.skipAutoPush) {
    scheduleEpAutoPush((options && options.syncScope) || "progress");
  }
}

const ExamPrepBank = {
  dbPromise: null,
  loadPromise: null,
  open() {
    if (this.dbPromise) return this.dbPromise;
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    this.dbPromise = new Promise((resolve) => {
      const req = indexedDB.open("MyMedJournBankDB", 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("subjects")) {
          db.createObjectStore("subjects", { keyPath: "subjectId" });
        }
        if (!db.objectStoreNames.contains("media")) {
          db.createObjectStore("media", { keyPath: "key" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    });
    return this.dbPromise;
  },
  loadAll() {
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      loadExamPrepProgress();
      const db = await this.open();
      if (!db) return;
      await Promise.all([
        new Promise((resolve) => {
          const tx = db.transaction("subjects", "readonly");
          const req = tx.objectStore("subjects").getAll();
          req.onsuccess = () => {
            (req.result || []).forEach((rec) => {
              if (rec && rec.subjectId) {
                epBankCache.set(rec.subjectId, {
                  subjectId: rec.subjectId,
                  mcqs: Array.isArray(rec.mcqs) ? rec.mcqs : [],
                  cards: Array.isArray(rec.cards) ? rec.cards : [],
                  updatedAt: rec.updatedAt || ""
                });
              }
            });
            resolve();
          };
          req.onerror = () => resolve();
        }),
        new Promise((resolve) => {
          const tx = db.transaction("media", "readonly");
          const req = tx.objectStore("media").getAll();
          req.onsuccess = () => {
            (req.result || []).forEach((rec) => {
              if (rec && rec.key && rec.dataUrl) {
                epMediaCache.set(rec.key, rec.dataUrl);
                const sep = rec.key.indexOf("::");
                if (sep > 0) {
                  const sid = rec.key.slice(0, sep);
                  const fname = rec.key.slice(sep + 2);
                  epMediaCache.set(`${sid}::${fname.toLowerCase()}`, rec.dataUrl);
                }
              }
            });
            resolve();
          };
          req.onerror = () => resolve();
        })
      ]);
      const ntStored = epBankCache.get("y3-noi-tiet");
      if (ntStored && Array.isArray(ntStored.mcqs)) {
        const cleaned = ntStored.mcqs.filter((q) => q && !String(q.id || "").startsWith("nt-cls-"));
        if (cleaned.length !== ntStored.mcqs.length) {
          await this.saveSubjectData("y3-noi-tiet", { mcqs: cleaned, cards: ntStored.cards || [] });
        }
      }
      if (typeof M.updateFooterQuestionsTimestamp === "function") M.updateFooterQuestionsTimestamp();
      if (typeof renderExamPrep === "function") renderExamPrep();
    })();
    return this.loadPromise;
  },
  getSubjectData(subjectId) {
    const stored = epBankCache.get(subjectId) || { subjectId, mcqs: [], cards: [], updatedAt: "" };
    const builtin = (typeof window !== "undefined" && window.EXAM_PREP_BUILTIN_BANKS && window.EXAM_PREP_BUILTIN_BANKS[subjectId]) || [];
    if (!builtin.length) return stored;
    const builtinIds = new Set(builtin.map((q) => q && q.id).filter(Boolean));
    const seen = new Set();
    const mergedMcqs = [];
    (stored.mcqs || []).forEach((q) => {
      if (q && q.id && !builtinIds.has(q.id) && !seen.has(q.id)) {
        seen.add(q.id);
        mergedMcqs.push(q);
      }
    });
    builtin.forEach((q) => {
      if (q && q.id && !seen.has(q.id)) {
        seen.add(q.id);
        mergedMcqs.push(q);
      }
    });
    return { ...stored, mcqs: mergedMcqs };
  },
  async saveSubjectData(subjectId, data, options) {
    const rec = {
      subjectId,
      mcqs: Array.isArray(data.mcqs) ? data.mcqs : [],
      cards: Array.isArray(data.cards) ? data.cards : [],
      updatedAt: (options && options.updatedAt) || new Date().toISOString()
    };
    epBankCache.set(subjectId, rec);
    if (typeof M.updateFooterQuestionsTimestamp === "function") M.updateFooterQuestionsTimestamp();
    const db = await this.open();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction("subjects", "readwrite");
        tx.objectStore("subjects").put(rec);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
    if (!options || !options.skipAutoPush) {
      scheduleEpAutoPush("bank");
    }
  },
  async saveMediaBatch(subjectId, entries) {
    if (!entries || !entries.length) return;
    const db = await this.open();
    entries.forEach(({ filename, dataUrl }) => {
      const norm = String(filename || "").trim();
      if (!norm || !dataUrl) return;
      const key = `${subjectId}::${norm}`;
      epMediaCache.set(key, dataUrl);
      epMediaCache.set(`${subjectId}::${norm.toLowerCase()}`, dataUrl);
    });
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction("media", "readwrite");
      const store = tx.objectStore("media");
      entries.forEach(({ filename, dataUrl }) => {
        const norm = String(filename || "").trim();
        if (!norm || !dataUrl) return;
        store.put({ key: `${subjectId}::${norm}`, subjectId, filename: norm, dataUrl });
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  },
  getMediaUrl(subjectId, filename) {
    if (!filename) return "";
    const clean = String(filename).trim();
    return (
      epMediaCache.get(`${subjectId}::${clean}`) ||
      epMediaCache.get(`${subjectId}::${clean.toLowerCase()}`) ||
      ""
    );
  },
  async clearSubject(subjectId, kind, options) {
    const cur = this.getSubjectData(subjectId);
    const next = {
      mcqs: kind === "mcqs" || kind === "all" ? [] : cur.mcqs,
      cards: kind === "cards" || kind === "all" ? [] : cur.cards
    };
    await this.saveSubjectData(subjectId, next, options);
  },
  async clearAll() {
    epBankCache.clear();
    epMediaCache.clear();
    const db = await this.open();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(["subjects", "media"], "readwrite");
      tx.objectStore("subjects").clear();
      tx.objectStore("media").clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  }
};

function getEpLatestBankTimestamp() {
  let latest = epProgress.updatedAt ? Date.parse(epProgress.updatedAt) || 0 : 0;
  epBankCache.forEach((b) => {
    if (b && b.updatedAt) {
      const t = Date.parse(b.updatedAt) || 0;
      if (t > latest) latest = t;
    }
  });
  return latest;
}

function buildEpSyncPayload(scopeSubjectId) {
  const devInfo = typeof M.detectDeviceInfo === "function" ? M.detectDeviceInfo() : { name: "Thiết bị" };
  const banks = {};
  const media = {};
  const subjectQids = new Set();

  epBankCache.forEach((b, sid) => {
    if (scopeSubjectId && sid !== scopeSubjectId) return;
    if (!b) return;
    const mcqs = Array.isArray(b.mcqs) ? b.mcqs : [];
    const cards = Array.isArray(b.cards) ? b.cards : [];
    if (mcqs.length || cards.length) {
      banks[sid] = { mcqs, cards, updatedAt: b.updatedAt || "" };
      mcqs.forEach((q) => { if (q && q.id) subjectQids.add(q.id); });
      cards.forEach((c) => { if (c && c.id) subjectQids.add(c.id); });
    }
  });

  const seenMediaKeys = new Set();
  epMediaCache.forEach((dataUrl, key) => {
    const sep = key.indexOf("::");
    if (sep <= 0) return;
    const sid = key.slice(0, sep);
    if (scopeSubjectId && sid !== scopeSubjectId) return;
    const lowerKey = key.toLowerCase();
    if (seenMediaKeys.has(lowerKey)) return;
    seenMediaKeys.add(lowerKey);
    media[key] = dataUrl;
  });

  let scopedProgress = epProgress;
  let scopedCustomDates = examPrepCustomDates;
  let scopeTitle = null;
  if (scopeSubjectId) {
    const subj = Object.values(EXAM_PREP_CATALOG).flat().find((s) => s.id === scopeSubjectId);
    scopeTitle = subj ? subj.title : scopeSubjectId;
    const qProgress = {};
    const cProgress = {};
    Object.entries(epProgress.qProgress || {}).forEach(([qid, val]) => {
      if (subjectQids.has(qid) || qid.includes(scopeSubjectId)) qProgress[qid] = val;
    });
    Object.entries(epProgress.cProgress || {}).forEach(([cid, val]) => {
      if (subjectQids.has(cid) || cid.includes(scopeSubjectId)) cProgress[cid] = val;
    });
    const sessions = (epProgress.sessions || []).filter((s) => s && s.subjectId === scopeSubjectId);
    scopedProgress = { qProgress, cProgress, sessions, updatedAt: epProgress.updatedAt || "" };
    scopedCustomDates = examPrepCustomDates[scopeSubjectId] ? { [scopeSubjectId]: examPrepCustomDates[scopeSubjectId] } : {};
  }

  const latestMs = getEpLatestBankTimestamp();
  return {
    app: "MyMedJourn-Tab9",
    version: 1,
    appVersion: M.APP_VERSION,
    deviceName: devInfo.name || "Thiết bị",
    exportedAt: new Date().toISOString(),
    updatedAt: latestMs ? new Date(latestMs).toISOString() : new Date().toISOString(),
    scopeSubjectId: scopeSubjectId || null,
    scopeSubjectTitle: scopeTitle,
    epProgress: scopedProgress,
    examPrepCustomDates: scopedCustomDates,
    examPrepOptions: scopeSubjectId ? undefined : examPrepOptions,
    banks,
    media
  };
}

function summarizeEpBackup(payload) {
  if (!payload || typeof payload !== "object") return null;
  const isValid = payload.app === "MyMedJourn-Tab9" || payload.epProgress || payload.banks;
  if (!isValid) return null;
  const banks = payload.banks && typeof payload.banks === "object" ? payload.banks : {};
  const media = payload.media && typeof payload.media === "object" ? payload.media : {};
  const prog = payload.epProgress && typeof payload.epProgress === "object" ? payload.epProgress : {};
  let subjectCount = 0;
  let mcqCount = 0;
  let cardCount = 0;
  Object.values(banks).forEach((b) => {
    if (!b || typeof b !== "object") return;
    const m = Array.isArray(b.mcqs) ? b.mcqs.length : 0;
    const c = Array.isArray(b.cards) ? b.cards.length : 0;
    if (m + c > 0) subjectCount++;
    mcqCount += m;
    cardCount += c;
  });
  const qProg = prog.qProgress && typeof prog.qProgress === "object" ? prog.qProgress : {};
  const cProg = prog.cProgress && typeof prog.cProgress === "object" ? prog.cProgress : {};
  const sessions = Array.isArray(prog.sessions) ? prog.sessions : [];
  let flaggedCount = 0;
  let noteCount = 0;
  Object.values(qProg).forEach((v) => {
    if (v && v.flagged) flaggedCount++;
    if (v && v.note && String(v.note).trim()) noteCount++;
  });
  Object.values(cProg).forEach((v) => {
    if (v && v.note && String(v.note).trim()) noteCount++;
  });
  return {
    subjectCount,
    mcqCount,
    cardCount,
    mediaCount: Object.keys(media).length,
    sessionCount: sessions.length,
    attemptedCount: Object.keys(qProg).length,
    flaggedCount,
    noteCount,
    exportedAt: payload.exportedAt || payload.updatedAt || "",
    deviceName: payload.deviceName || "Không rõ",
    appVersion: payload.appVersion || "—",
    scopeLabel: payload.scopeSubjectTitle ? `Môn: ${payload.scopeSubjectTitle}` : "Toàn bộ Tab 9"
  };
}

async function applyEpPayload(remote, mode, options) {
  if (!remote || typeof remote !== "object") return false;
  await ExamPrepBank.loadAll();
  if (options && options.saveUndo) {
    epUndoSnapshot = {
      payload: buildEpSyncPayload(),
      importedAt: new Date().toISOString()
    };
  }

  const rBanks = remote.banks && typeof remote.banks === "object" ? remote.banks : {};
  const rMedia = remote.media && typeof remote.media === "object" ? remote.media : {};
  const rProg = remote.epProgress && typeof remote.epProgress === "object" ? remote.epProgress : {};
  const rDates = remote.examPrepCustomDates && typeof remote.examPrepCustomDates === "object" ? remote.examPrepCustomDates : {};
  const rOpts = remote.examPrepOptions && typeof remote.examPrepOptions === "object" ? remote.examPrepOptions : null;

  if (mode === "replace") {
    if (remote.scopeSubjectId) {
      const sid = remote.scopeSubjectId;
      const b = rBanks[sid] || { mcqs: [], cards: [] };
      await ExamPrepBank.saveSubjectData(sid, b, { skipAutoPush: true, updatedAt: b.updatedAt });
      const mediaEntries = [];
      Object.entries(rMedia).forEach(([k, dataUrl]) => {
        const sep = k.indexOf("::");
        if (sep > 0 && k.slice(0, sep) === sid) {
          mediaEntries.push({ filename: k.slice(sep + 2), dataUrl });
        }
      });
      if (mediaEntries.length) await ExamPrepBank.saveMediaBatch(sid, mediaEntries);
      Object.assign(epProgress.qProgress, rProg.qProgress || {});
      Object.assign(epProgress.cProgress, rProg.cProgress || {});
      const otherSessions = (epProgress.sessions || []).filter((s) => s && s.subjectId !== sid);
      epProgress.sessions = [...(Array.isArray(rProg.sessions) ? rProg.sessions : []), ...otherSessions]
        .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));
      if (rDates[sid]) examPrepCustomDates[sid] = rDates[sid];
    } else {
      await ExamPrepBank.clearAll();
      for (const [sid, b] of Object.entries(rBanks)) {
        if (b && typeof b === "object") {
          await ExamPrepBank.saveSubjectData(sid, b, { skipAutoPush: true, updatedAt: b.updatedAt });
        }
      }
      const mediaBySid = new Map();
      Object.entries(rMedia).forEach(([k, dataUrl]) => {
        const sep = k.indexOf("::");
        if (sep <= 0 || !dataUrl) return;
        const sid = k.slice(0, sep);
        const filename = k.slice(sep + 2);
        if (!mediaBySid.has(sid)) mediaBySid.set(sid, []);
        mediaBySid.get(sid).push({ filename, dataUrl });
      });
      for (const [sid, entries] of mediaBySid.entries()) {
        await ExamPrepBank.saveMediaBatch(sid, entries);
      }
      epProgress = {
        qProgress: rProg.qProgress && typeof rProg.qProgress === "object" ? { ...rProg.qProgress } : {},
        cProgress: rProg.cProgress && typeof rProg.cProgress === "object" ? { ...rProg.cProgress } : {},
        sessions: Array.isArray(rProg.sessions) ? [...rProg.sessions] : [],
        updatedAt: remote.updatedAt || new Date().toISOString()
      };
      examPrepCustomDates = { ...rDates };
      if (rOpts) {
        Object.assign(examPrepOptions, rOpts);
        saveExamPrepPrefs();
      }
    }
  } else {
    // Smart Merge
    const lq = epProgress.qProgress || (epProgress.qProgress = {});
    Object.entries(rProg.qProgress || {}).forEach(([qid, rv]) => {
      if (!rv || typeof rv !== "object") return;
      const lv = lq[qid];
      if (!lv) {
        lq[qid] = { ...rv };
        return;
      }
      const rt = Date.parse(rv.lastSeenAt || rv.updatedAt || 0) || 0;
      const lt = Date.parse(lv.lastSeenAt || lv.updatedAt || 0) || 0;
      const base = rt > lt ? { ...rv } : { ...lv };
      base.flagged = Boolean(lv.flagged || rv.flagged);
      base.note = (rt >= lt ? (rv.note || lv.note) : (lv.note || rv.note)) || "";
      lq[qid] = base;
    });

    const lc = epProgress.cProgress || (epProgress.cProgress = {});
    Object.entries(rProg.cProgress || {}).forEach(([cid, rv]) => {
      if (!rv || typeof rv !== "object") return;
      const lv = lc[cid];
      if (!lv) {
        lc[cid] = { ...rv };
        return;
      }
      const rt = Date.parse(rv.lastSeenAt || rv.updatedAt || 0) || 0;
      const lt = Date.parse(lv.lastSeenAt || lv.updatedAt || 0) || 0;
      const base = rt > lt ? { ...rv } : { ...lv };
      base.note = (rt >= lt ? (rv.note || lv.note) : (lv.note || rv.note)) || "";
      lc[cid] = base;
    });

    const sessMap = new Map();
    const getSessKey = (s) => (s && s.id) || `${s.subjectId || ""}|${s.mode || ""}|${s.startedAtMs || s.endedAt || ""}|${s.total || 0}`;
    (epProgress.sessions || []).forEach((s) => { if (s) sessMap.set(getSessKey(s), s); });
    (Array.isArray(rProg.sessions) ? rProg.sessions : []).forEach((s) => {
      if (s && !sessMap.has(getSessKey(s))) sessMap.set(getSessKey(s), s);
    });
    epProgress.sessions = Array.from(sessMap.values()).sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));

    examPrepCustomDates = { ...examPrepCustomDates, ...rDates };
    if (rOpts && !remote.scopeSubjectId) {
      Object.assign(examPrepOptions, rOpts);
      saveExamPrepPrefs();
    }

    const normStem = (t) => String(t || "").trim().toLowerCase().replace(/\s+/g, " ");
    for (const [sid, rb] of Object.entries(rBanks)) {
      if (!rb || typeof rb !== "object") continue;
      const lb = ExamPrepBank.getSubjectData(sid);
      const mergedMcqs = [...(lb.mcqs || [])];
      const mcqSeen = new Set(mergedMcqs.map((q) => q.id || normStem(q.question)));
      (Array.isArray(rb.mcqs) ? rb.mcqs : []).forEach((q) => {
        const k = q && (q.id || normStem(q.question));
        if (q && k && !mcqSeen.has(k)) {
          mcqSeen.add(k);
          mergedMcqs.push(q);
        }
      });
      const mergedCards = [...(lb.cards || [])];
      const cardSeen = new Set(mergedCards.map((c) => c.id || normStem(c.question)));
      (Array.isArray(rb.cards) ? rb.cards : []).forEach((c) => {
        const k = c && (c.id || normStem(c.question));
        if (c && k && !cardSeen.has(k)) {
          cardSeen.add(k);
          mergedCards.push(c);
        }
      });
      const lTime = lb.updatedAt ? Date.parse(lb.updatedAt) || 0 : 0;
      const rTime = rb.updatedAt ? Date.parse(rb.updatedAt) || 0 : 0;
      const newerAt = new Date(Math.max(lTime, rTime, Date.now())).toISOString();
      await ExamPrepBank.saveSubjectData(sid, { mcqs: mergedMcqs, cards: mergedCards }, { skipAutoPush: true, updatedAt: newerAt });
    }

    const mediaBySid = new Map();
    Object.entries(rMedia).forEach(([k, dataUrl]) => {
      const sep = k.indexOf("::");
      if (sep <= 0 || !dataUrl) return;
      const sid = k.slice(0, sep);
      const filename = k.slice(sep + 2);
      if (!ExamPrepBank.getMediaUrl(sid, filename)) {
        if (!mediaBySid.has(sid)) mediaBySid.set(sid, []);
        mediaBySid.get(sid).push({ filename, dataUrl });
      }
    });
    for (const [sid, entries] of mediaBySid.entries()) {
      await ExamPrepBank.saveMediaBatch(sid, entries);
    }
  }

  saveExamPrepCustomDates({ skipAutoPush: true });
  saveExamPrepProgress({
    skipAutoPush: Boolean(options && options.skipAutoPush),
    preserveTimestamp: Boolean(options && options.preserveTimestamp)
  });
  renderExamPrep();
  return true;
}

function getEpOnlyBankTimestamp() {
  let latest = 0;
  epBankCache.forEach((b) => {
    if (b && b.updatedAt) {
      const t = Date.parse(b.updatedAt) || 0;
      if (t > latest) latest = t;
    }
  });
  return latest;
}

function buildEpProgressPayload() {
  const devInfo = typeof M.detectDeviceInfo === "function" ? M.detectDeviceInfo() : { name: "Thiết bị" };
  return {
    app: "MyMedJourn-Tab9-Progress",
    version: 1,
    appVersion: M.APP_VERSION,
    deviceName: devInfo.name || "Thiết bị",
    updatedAt: epProgress.updatedAt || new Date().toISOString(),
    epProgress,
    examPrepCustomDates,
    examPrepOptions
  };
}

function buildEpBankPayload() {
  const banks = {};
  const media = {};
  epBankCache.forEach((b, sid) => {
    if (!b) return;
    const mcqs = Array.isArray(b.mcqs) ? b.mcqs : [];
    const cards = Array.isArray(b.cards) ? b.cards : [];
    if (mcqs.length || cards.length) {
      banks[sid] = { mcqs, cards, updatedAt: b.updatedAt || "" };
    }
  });
  const seenMediaKeys = new Set();
  epMediaCache.forEach((dataUrl, key) => {
    const sep = key.indexOf("::");
    if (sep <= 0) return;
    const lowerKey = key.toLowerCase();
    if (seenMediaKeys.has(lowerKey)) return;
    seenMediaKeys.add(lowerKey);
    media[key] = dataUrl;
  });
  const bankMs = getEpOnlyBankTimestamp();
  return {
    app: "MyMedJourn-Tab9-Bank",
    version: 1,
    appVersion: M.APP_VERSION,
    updatedAt: bankMs ? new Date(bankMs).toISOString() : "",
    banks,
    media
  };
}

async function readGistFileJson(fileObj) {
  if (!fileObj) return null;
  let rawContent = fileObj.content || "";
  if (fileObj.truncated && fileObj.raw_url) {
    const res = await fetch(fileObj.raw_url);
    if (res.ok) rawContent = await res.text();
  }
  if (!rawContent) return null;
  return M.parseEpJsonFlexible(rawContent);
}

async function pushEpToGist(silent, scope) {
  const targetScope = scope || "all";
  if (!M.syncCfg.token || !M.syncCfg.gistId) {
    if (!silent) M.showToast("Chưa cấu hình GitHub Token / Gist ID ở mục Đồng bộ Cloud.");
    return false;
  }
  if (!navigator.onLine) {
    if (targetScope === "progress" || targetScope === "all") epSyncMeta.pendingProgressPush = true;
    if (targetScope === "bank" || targetScope === "all") epSyncMeta.pendingBankPush = true;
    saveEpSyncMeta();
    epSyncState = { status: "pending", message: "Đang offline — Tab 9 sẽ tự đồng bộ khi có mạng" };
    return false;
  }
  epSyncState = { status: "syncing", message: "Đang nén & đẩy dữ liệu Tab 9 lên Gist..." };
  try {
    await ExamPrepBank.loadAll();
    const files = {};
    const pushProgress = targetScope === "progress" || targetScope === "all" || epSyncMeta.pendingProgressPush;
    const pushBank = targetScope === "bank" || targetScope === "all" || epSyncMeta.pendingBankPush;

    if (pushProgress) {
      const pContent = await M.compressEpJsonString(JSON.stringify(buildEpProgressPayload()));
      files[M.EP_GIST_PROGRESS_FILENAME] = { content: pContent };
    }
    if (pushBank) {
      const bContent = await M.compressEpJsonString(JSON.stringify(buildEpBankPayload()));
      files[M.EP_GIST_BANK_FILENAME] = { content: bContent };
    }

    if (Object.keys(files).length > 0) {
      await M.gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
        "PATCH",
        { files }
      );
    }

    if (pushProgress) epSyncMeta.pendingProgressPush = false;
    if (pushBank) epSyncMeta.pendingBankPush = false;
    epSyncMeta.lastSyncedAt = new Date().toISOString();
    saveEpSyncMeta();
    epSyncState = { status: "synced", message: "Đã đồng bộ Tab 9 lên Gist" };
    if (!silent) M.showToast("Đã nén & đẩy dữ liệu Tab 9 lên Cloud!");
    if (M.state.activeTab === "exam_prep") renderExamPrep();
    return true;
  } catch (err) {
    if (targetScope === "progress" || targetScope === "all") epSyncMeta.pendingProgressPush = true;
    if (targetScope === "bank" || targetScope === "all") epSyncMeta.pendingBankPush = true;
    saveEpSyncMeta();
    epSyncState = { status: "error", message: `Lỗi đẩy Tab 9: ${err.message}` };
    if (!silent) M.showToast(`Lỗi đồng bộ Tab 9: ${err.message}`);
    return false;
  }
}

function scheduleEpAutoPush(scope) {
  const sc = scope || "progress";
  clearTimeout(epSyncDebounceTimer);
  if (!M.syncCfg.token || !M.syncCfg.gistId || !M.syncCfg.autoSync) return;
  if (sc === "bank") epSyncMeta.pendingBankPush = true;
  else epSyncMeta.pendingProgressPush = true;
  saveEpSyncMeta();
  if (!navigator.onLine) return;
  epSyncDebounceTimer = setTimeout(() => {
    const target = epSyncMeta.pendingBankPush && epSyncMeta.pendingProgressPush
      ? "all"
      : epSyncMeta.pendingBankPush
      ? "bank"
      : "progress";
    pushEpToGist(true, target);
  }, sc === "bank" ? 900 : 1800);
}

async function pullEpFromGist(gistObj, silent) {
  if (!M.syncCfg.token || !M.syncCfg.gistId || !navigator.onLine) return false;
  try {
    await ExamPrepBank.loadAll();
    const gist = gistObj || (await M.gistRequest(`https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`, "GET"));
    const files = (gist && gist.files) || {};
    const progFile = files[M.EP_GIST_PROGRESS_FILENAME];
    const bankFile = files[M.EP_GIST_BANK_FILENAME];
    const legacyFile = files[M.EP_GIST_FILENAME];

    if (!progFile && !bankFile && !legacyFile) {
      if (getEpLatestBankTimestamp() > 0 || epBankCache.size > 0) {
        return await pushEpToGist(true, "all");
      }
      return false;
    }

    let pulledAny = false;
    let needPushProgress = epSyncMeta.pendingProgressPush;
    let needPushBank = epSyncMeta.pendingBankPush;

    if (progFile || bankFile) {
      if (bankFile) {
        const remoteBank = await readGistFileJson(bankFile);
        if (remoteBank) {
          const rBankTime = remoteBank.updatedAt ? Date.parse(remoteBank.updatedAt) || 0 : 0;
          const lBankTime = getEpOnlyBankTimestamp();
          const rBankCount = remoteBank.banks ? Object.keys(remoteBank.banks).length : 0;
          if (rBankTime > lBankTime || (epBankCache.size === 0 && rBankCount > 0)) {
            await applyEpPayload({ banks: remoteBank.banks, media: remoteBank.media, updatedAt: remoteBank.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
            pulledAny = true;
          } else if (lBankTime > rBankTime) {
            needPushBank = true;
          }
        }
      } else if (epBankCache.size > 0) {
        needPushBank = true;
      }

      if (progFile) {
        const remoteProg = await readGistFileJson(progFile);
        if (remoteProg) {
          const rProgTime = remoteProg.updatedAt ? Date.parse(remoteProg.updatedAt) || 0 : 0;
          const lProgTime = epProgress.updatedAt ? Date.parse(epProgress.updatedAt) || 0 : 0;
          if (rProgTime > lProgTime) {
            await applyEpPayload({ epProgress: remoteProg.epProgress, examPrepCustomDates: remoteProg.examPrepCustomDates, examPrepOptions: remoteProg.examPrepOptions, updatedAt: remoteProg.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
            pulledAny = true;
          } else if (lProgTime > rProgTime) {
            needPushProgress = true;
          }
        }
      } else if (epProgress.updatedAt) {
        needPushProgress = true;
      }
    } else if (legacyFile) {
      const remoteEp = await readGistFileJson(legacyFile);
      if (remoteEp) {
        const remoteTime = remoteEp.updatedAt ? Date.parse(remoteEp.updatedAt) || 0 : 0;
        const localTime = getEpLatestBankTimestamp();
        const remoteBankCount = remoteEp.banks ? Object.keys(remoteEp.banks).length : 0;
        if (remoteTime > localTime || (epBankCache.size === 0 && remoteBankCount > 0)) {
          await applyEpPayload(remoteEp, "merge", { skipAutoPush: true, preserveTimestamp: true });
          pulledAny = true;
        } else if (localTime > remoteTime) {
          needPushProgress = true;
          needPushBank = true;
        }
      }
    }

    if (needPushProgress || needPushBank) {
      const scope = needPushProgress && needPushBank ? "all" : needPushBank ? "bank" : "progress";
      await pushEpToGist(silent, scope);
      return true;
    }

    epSyncMeta.lastSyncedAt = new Date().toISOString();
    saveEpSyncMeta();
    epSyncState = { status: "synced", message: pulledAny ? "Đã tải dữ liệu Tab 9 mới nhất từ Gist" : "Tab 9 đã khớp với Cloud" };
    if (!silent) {
      M.showToast(pulledAny ? "Đã tải bộ câu hỏi & tiến độ Tab 9 từ Cloud!" : "Dữ liệu Tab 9 trên máy đã là bản mới nhất.");
    }
    return true;
  } catch (err) {
    epSyncState = { status: "error", message: `Lỗi tải Tab 9: ${err.message}` };
    if (!silent) M.showToast(`Không thể tải Tab 9 từ Cloud: ${err.message}`);
    return false;
  }
}

async function bytesToDataUrl(bytes, filename) {
  const ext = String(filename || "").split(".").pop().toLowerCase();
  const mimeMap = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
    svg: "image/svg+xml"
  };
  const mime = mimeMap[ext] || "application/octet-stream";
  const blob = new Blob([bytes], { type: mime });
  const origDataUrl = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(blob);
  });
  if (!origDataUrl || !["png", "jpg", "jpeg", "webp"].includes(ext) || typeof document === "undefined") {
    return origDataUrl;
  }
  // Auto-resize >1280px and compress to WebP/JPEG if smaller
  try {
    let bmp = null;
    if (typeof createImageBitmap === "function") {
      bmp = await createImageBitmap(blob);
    }
    const w = bmp ? bmp.width : 0;
    const h = bmp ? bmp.height : 0;
    if (w > 0 && h > 0) {
      const maxDim = 1280;
      const scale = Math.max(w, h) > maxDim ? maxDim / Math.max(w, h) : 1;
      const tw = Math.max(1, Math.round(w * scale));
      const th = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement("canvas");
      canvas.width = tw;
      canvas.height = th;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(bmp, 0, 0, tw, th);
        if (typeof bmp.close === "function") bmp.close();
        const webpUrl = canvas.toDataURL("image/webp", 0.82);
        const candidate = webpUrl.startsWith("data:image/webp") ? webpUrl : canvas.toDataURL("image/jpeg", 0.84);
        if (candidate && candidate.length > 0 && candidate.length < origDataUrl.length) {
          return candidate;
        }
      } else if (typeof bmp.close === "function") {
        bmp.close();
      }
    }
  } catch (_e) {}
  return origDataUrl;
}

async function readZipArchive(arrayBuffer) {
  const view = new DataView(arrayBuffer);
  const bytes = new Uint8Array(arrayBuffer);
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error("File .zip không hợp lệ (không tìm thấy End-of-Central-Directory).");

  const cdCount = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder("utf-8");
  const out = [];

  let ptr = cdOffset;
  for (let i = 0; i < cdCount && ptr + 46 <= bytes.length; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const compression = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);
    const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (name.endsWith("/") || name.startsWith("__MACOSX/")) continue;
    if (localHeaderOffset + 30 > bytes.length || view.getUint32(localHeaderOffset, true) !== 0x04034b50) continue;

    const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
    const compBytes = bytes.subarray(dataStart, dataStart + compSize);

    let fileBytes = null;
    if (compression === 0) {
      fileBytes = compBytes;
    } else if (compression === 8 && typeof DecompressionStream !== "undefined") {
      const ds = new DecompressionStream("deflate-raw");
      const writer = ds.writable.getWriter();
      writer.write(compBytes);
      writer.close();
      const ab = await new Response(ds.readable).arrayBuffer();
      fileBytes = new Uint8Array(ab);
    } else {
      continue;
    }

    const basename = name.split("/").pop().split("\\").pop();
    out.push({ name, basename, bytes: fileBytes });
  }
  return out;
}

function extractImageFilename(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  const m = /<img[^>]+src=["']([^"']+)["']/i.exec(s);
  const target = m ? m[1] : s;
  const base = target.split("/").pop().split("\\").pop().split("?")[0];
  try {
    return decodeURIComponent(base).trim();
  } catch (_e) {
    return base.trim();
  }
}

function splitTsvRows(rawText) {
  const text = String(rawText || "").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell.length === 0) {
      inQuotes = true;
    } else if (ch === "\t") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function parseAnkiTsv(rawText, filename) {
  const allRows = splitTsvRows(rawText);
  const headers = {};
  const dataRows = [];

  for (const r of allRows) {
    if (r.length === 1 && !r[0].trim()) continue;
    if (r[0] && r[0].startsWith("#") && r.length === 1) {
      const idx = r[0].indexOf(":");
      if (idx > 0) {
        headers[r[0].slice(1, idx).trim().toLowerCase()] = r[0].slice(idx + 1).trim();
      }
      continue;
    }
    dataRows.push(r);
  }

  if (!dataRows.length) {
    return { noteType: "unknown", mcqs: [], cards: [], filename };
  }

  let columns = headers.columns ? headers.columns.split(",").map((c) => c.trim()) : null;
  if (!columns && dataRows[0]) {
    const firstLower = dataRows[0].map((c) => c.trim().toLowerCase());
    if (firstLower.includes("question") && firstLower.includes("correct_answer")) {
      columns = dataRows.shift().map((c) => c.trim());
    } else if (firstLower.includes("cau hoi") && firstLower.includes("dap an")) {
      columns = dataRows.shift().map((c) => c.trim());
    }
  }

  const noteHeader = (headers.notetype || "").toLowerCase();
  const colCount = columns ? columns.length : dataRows[0].length;
  const isMcq =
    noteHeader.includes("mcq") ||
    (columns && columns.some((c) => c.toLowerCase() === "correct_answer")) ||
    colCount === 12;
  const isCloze =
    !isMcq &&
    (noteHeader.includes("cloze") ||
      (columns && columns.some((c) => c.toLowerCase() === "cau hoi")) ||
      colCount === 10);

  const mcqs = [];
  const cards = [];
  const defaultColsMcq = ["id", "Question", "A", "B", "C", "D", "E", "Correct_answer", "explanation", "image", "source", "my note"];
  const defaultColsCloze = ["id", "Cau hoi", "Dap an", "Clinical_Note", "Image", "Source", "Giai thich", "Co che", "note", "my note"];

  if (isMcq) {
    const cols = columns || defaultColsMcq;
    const idxMap = Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), i]));
    const get = (r, key, fallbackIdx) => String(r[idxMap[key] ?? fallbackIdx] || "").trim();

    dataRows.forEach((r, rowIdx) => {
      const qText = get(r, "question", 1);
      if (!qText) return;
      const id = get(r, "id", 0) || `mcq_${Date.now()}_${rowIdx}`;
      const options = {};
      ["A", "B", "C", "D", "E"].forEach((k, idx) => {
        const val = get(r, k.toLowerCase(), 2 + idx);
        if (val) options[k] = val;
      });
      const corrRaw = get(r, "correct_answer", 7).toUpperCase().replace(/[^A-E]/g, "");
      const source = get(r, "source", 10);
      const imageRaw = get(r, "image", 9);
      mcqs.push({
        id,
        question: qText,
        options,
        correctAnswer: corrRaw || "A",
        explanation: get(r, "explanation", 8),
        imageRaw,
        imageFile: extractImageFilename(imageRaw),
        source,
        myNote: get(r, "my note", 11),
        deckTag: source ? source.split(">")[0].trim() : filename || "Tất cả"
      });
    });
    return { noteType: "MCQ - KIET", mcqs, cards, filename };
  }

  if (isCloze) {
    const cols = columns || defaultColsCloze;
    const idxMap = Object.fromEntries(cols.map((c, i) => [c.toLowerCase(), i]));
    const get = (r, key, fallbackIdx) => String(r[idxMap[key] ?? fallbackIdx] || "").trim();

    dataRows.forEach((r, rowIdx) => {
      const qText = get(r, "cau hoi", 1);
      if (!qText) return;
      const id = get(r, "id", 0) || `cloze_${Date.now()}_${rowIdx}`;
      const source = get(r, "source", 5);
      const imageRaw = get(r, "image", 4);
      cards.push({
        id,
        question: qText,
        answer: get(r, "dap an", 2),
        clinicalNote: get(r, "clinical_note", 3),
        imageRaw,
        imageFile: extractImageFilename(imageRaw),
        source,
        explanation: get(r, "giai thich", 6),
        mechanism: get(r, "co che", 7),
        note: get(r, "note", 8),
        myNote: get(r, "my note", 9),
        deckTag: source ? source.split(">")[0].trim() : filename || "Tất cả"
      });
    });
    return { noteType: "Cloze card - KIET", mcqs, cards, filename };
  }

  // Generic fallback: 2+ columns -> Front/Back Cloze-style card
  dataRows.forEach((r, rowIdx) => {
    if (!r[0] || !r[0].trim()) return;
    cards.push({
      id: `card_${Date.now()}_${rowIdx}`,
      question: r[0].trim(),
      answer: (r[1] || "").trim(),
      clinicalNote: "",
      imageRaw: "",
      imageFile: "",
      source: (r[2] || "").trim(),
      explanation: "",
      mechanism: "",
      note: "",
      myNote: "",
      deckTag: filename || "Tất cả"
    });
  });
  return { noteType: "Thẻ cơ bản", mcqs, cards, filename };
}

function getSubjectLiveSummary(subject) {
  const sid = typeof subject === "string" ? subject : subject.id;
  const bank = ExamPrepBank.getSubjectData(sid);
  const mcqs = bank.mcqs || [];
  const cards = bank.cards || [];
  const today = M.getTodayISO();

  let doneMcq = 0;
  let correctMcq = 0;
  let wrongMcq = 0;
  let flaggedMcq = 0;
  let notedMcq = 0;
  let dueWrongCount = 0;

  mcqs.forEach((q) => {
    const p = epProgress.qProgress[q.id];
    const hasNote = Boolean((p && p.note) || q.myNote);
    if (hasNote) notedMcq++;
    if (p) {
      if (p.attempts > 0) {
        doneMcq++;
        if (p.lastCorrect) correctMcq++;
        else wrongMcq++;
      }
      if (p.flagged) flaggedMcq++;
      if ((!p.lastCorrect && p.attempts > 0) || p.flagged) {
        if (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today) {
          dueWrongCount++;
        }
      }
    }
  });

  const nowMs = Date.now();
  let dueCardsCount = 0;
  cards.forEach((c) => {
    const cp = epProgress.cProgress[c.id];
    if (!cp || !cp.dueAt || cp.dueAt <= nowMs) dueCardsCount++;
  });

  const avgAcc = doneMcq > 0 ? Math.round((correctMcq / doneMcq) * 100) : 0;
  const sourcesSet = new Set(mcqs.map((q) => q.deckTag).filter(Boolean));
  return {
    totalMcq: mcqs.length,
    totalCards: cards.length,
    totalDecks: sourcesSet.size,
    doneMcq,
    correctMcq,
    wrongMcq,
    flaggedMcq,
    notedMcq,
    dueWrongCount,
    dueCardsCount,
    avgAcc
  };
}

function resolveMcqLessonNum(q, lessons) {
  if (typeof q.lessonNum === "number" && q.lessonNum > 0) return q.lessonNum;
  if (q.skipLessonMatch || q.lessonNum === 0) return 0;
  const hay = `${q.source || ""} ${q.deckTag || ""} ${q.id || ""}`.toLowerCase();
  for (const l of lessons || []) {
    const m = /bài\s*(\d+)/i.exec(l.title);
    if (m && new RegExp(`bài\\s*0?${m[1]}\\b`, "i").test(hay)) return l.num;
    const shortTitle = l.title.replace(/^Bài\s*\d+\.\s*/i, "").trim().toLowerCase();
    if (shortTitle && shortTitle.length >= 6 && hay.includes(shortTitle)) return l.num;
  }
  return 0;
}

function getLessonLiveStats(subject, lesson) {
  const bank = ExamPrepBank.getSubjectData(subject.id);
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  const items = (bank.mcqs || []).filter((q) => resolveMcqLessonNum(q, lessons) === lesson.num);
  let done = 0;
  let correct = 0;
  items.forEach((q) => {
    const p = epProgress.qProgress[q.id];
    if (p && p.attempts > 0) {
      done++;
      if (p.lastCorrect) correct++;
    }
  });
  const total = items.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { total, done, correct, pct };
}

async function assignUnassignedMcqsToLesson(subjectId, lessonNum, onlyUnassigned) {
  const bank = ExamPrepBank.getSubjectData(subjectId);
  const lessons = EXAM_PREP_LESSONS[subjectId] || [];
  const targetNum = Number(lessonNum);
  if (!targetNum) return 0;
  let changed = 0;
  const nextMcqs = (bank.mcqs || []).map((q) => {
    if (q.skipLessonMatch) return q;
    const cur = resolveMcqLessonNum(q, lessons);
    if (!onlyUnassigned || cur === 0) {
      changed++;
      return { ...q, lessonNum: targetNum };
    }
    return q;
  });
  if (changed > 0) {
    await ExamPrepBank.saveSubjectData(subjectId, { mcqs: nextMcqs, cards: bank.cards || [] });
  }
  return changed;
}

function getFilteredMcqPool(subject) {
  const bank = ExamPrepBank.getSubjectData(subject.id);
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  let pool = bank.mcqs || [];
  if (examPrepSource === "by_lesson" && examPrepSelectedLessons.size > 0) {
    pool = pool.filter((q) => examPrepSelectedLessons.has(resolveMcqLessonNum(q, lessons)));
  } else if (examPrepSource === "by_exam" && examPrepSelectedDecks.size > 0) {
    pool = pool.filter((q) => examPrepSelectedDecks.has(q.deckTag || "Bộ câu hỏi khác"));
  }
  if (examPrepSearch && examPrepSearch.trim()) {
    const q = examPrepSearch.trim().toLowerCase();
    pool = pool.filter((item) => `${item.question} ${item.source} ${item.explanation}`.toLowerCase().includes(q));
  }
  return pool;
}

function buildQuizQueue(subject, overridePool) {
  let pool = overridePool ? [...overridePool] : [...getFilteredMcqPool(subject)];
  if (!pool.length) return [];

  const classify = (q) => {
    const p = epProgress.qProgress[q.id];
    const isFlagged = Boolean(p && p.flagged);
    const isLatestWrong = Boolean(p && p.attempts > 0 && !p.lastCorrect);
    const isEverWrong = Boolean(p && p.wrongCount > 0);
    const isMultiWrong = Boolean(p && p.wrongCount >= 2);
    const isUnseen = !p || !p.attempts;

    let flagMatch = false;
    if (examPrepOptions.flaggedRule !== "skip") flagMatch = isFlagged;

    let wrongMatch = false;
    if (examPrepOptions.wrongRule === "latest_wrong") wrongMatch = isLatestWrong;
    else if (examPrepOptions.wrongRule === "ever_wrong") wrongMatch = isEverWrong;
    else if (examPrepOptions.wrongRule === "multi_wrong") wrongMatch = isMultiWrong;

    let unseenMatch = false;
    if (examPrepOptions.unseenRule === "unseen") unseenMatch = isUnseen;

    return { flagMatch, wrongMatch, unseenMatch };
  };

  if (examPrepOptions.prioritizeReview && !overridePool) {
    const tier1 = [];
    const tier2 = [];
    const tier3 = [];
    const rest = [];
    pool.forEach((q) => {
      const c = classify(q);
      if (c.flagMatch) tier1.push(q);
      else if (c.wrongMatch) tier2.push(q);
      else if (c.unseenMatch) tier3.push(q);
      else rest.push(q);
    });
    const shuffleArr = (arr) => {
      if (!examPrepOptions.shuffleQ) return arr;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    pool = examPrepOptions.onlyPriority
      ? [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3)]
      : [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3), ...shuffleArr(rest)];
  } else if (examPrepOptions.shuffleQ) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }
  if (!overridePool && examPrepQuestionLimit > 0 && pool.length > examPrepQuestionLimit) {
    pool = pool.slice(0, examPrepQuestionLimit);
  }
  return pool;
}

function computeExamPrepSelectionStats(subject) {
  const pool = getFilteredMcqPool(subject);
  const poolTotal = pool.length;
  if (!poolTotal) {
    return {
      poolTotal: 0,
      maxAvailable: 0,
      flaggedMatch: 0,
      flaggedTake: 0,
      wrongMatch: 0,
      wrongTake: 0,
      unseenMatch: 0,
      unseenTake: 0,
      selectedCount: 0
    };
  }

  const matchInfo = (q) => {
    const p = epProgress.qProgress[q.id];
    const f = examPrepOptions.flaggedRule !== "skip" && Boolean(p && p.flagged);
    let w = false;
    if (examPrepOptions.wrongRule === "latest_wrong" && p && p.attempts > 0 && !p.lastCorrect) w = true;
    else if (examPrepOptions.wrongRule === "ever_wrong" && p && p.wrongCount > 0) w = true;
    else if (examPrepOptions.wrongRule === "multi_wrong" && p && p.wrongCount >= 2) w = true;
    const u = examPrepOptions.unseenRule === "unseen" && (!p || !p.attempts);
    return { f, w, u };
  };

  let flaggedMatch = 0;
  let wrongMatch = 0;
  let unseenMatch = 0;
  pool.forEach((q) => {
    const m = matchInfo(q);
    if (m.f) flaggedMatch++;
    if (m.w) wrongMatch++;
    if (m.u) unseenMatch++;
  });

  const maxAvailable =
    examPrepOptions.prioritizeReview && examPrepOptions.onlyPriority
      ? pool.filter((q) => {
          const m = matchInfo(q);
          return m.f || m.w || m.u;
        }).length
      : poolTotal;

  const queue = buildQuizQueue(subject, null);
  let flaggedTake = 0;
  let wrongTake = 0;
  let unseenTake = 0;
  queue.forEach((q) => {
    const m = matchInfo(q);
    if (m.f) flaggedTake++;
    else if (m.w) wrongTake++;
    else if (m.u) unseenTake++;
  });

  return {
    poolTotal,
    maxAvailable,
    flaggedMatch,
    flaggedTake,
    wrongMatch,
    wrongTake,
    unseenMatch,
    unseenTake,
    selectedCount: queue.length
  };
}

const SUBJECT_EMBLEMS = {
  thyroid: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="16" cy="5.5" r="2.2" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.3"/>
    <path d="M16 7.8v19.5" stroke="currentColor" stroke-opacity="0.45" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M14.2 10.5h3.6M14.2 22.5h3.6M14.2 25.5h3.6" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.2" stroke-linecap="round"/>
    <path d="M12.2 11.2c-3.4 0-6.2 3.1-6.2 7.2 0 4.1 2.7 7.1 6.1 7.1 2 0 3.1-1.3 3.9-2.9.8 1.6 1.9 2.9 3.9 2.9 3.4 0 6.1-3 6.1-7.1 0-4.1-2.8-7.2-6.2-7.2-2 0-3.1 1.4-3.8 2.8-.7-1.4-1.8-2.8-3.8-2.8z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="16" cy="5.5" r="4.5" stroke="currentColor" stroke-opacity="0.3" stroke-width="1" stroke-dasharray="2 2"/>
  </svg>`,
  nutrition: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M16 9.5c2.2-3.4 5.5-4.3 7.8-4-.2 2.4-1.5 5-5.3 5.2" fill="currentColor" fill-opacity="0.32" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M16 11.2c-1.8-1.1-4.3-.9-6.2.6-2.5 2-3.4 6-1.9 9.7 1.3 3.2 4 5.4 6.4 5.4 1.1 0 1.4-.5 1.7-.5s.6.5 1.7.5c2.4 0 5.1-2.2 6.4-5.4 1.5-3.7.6-7.7-1.9-9.7-1.9-1.5-4.4-1.7-6.2-.6z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="16" cy="18.5" r="3.4" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.2"/>
    <circle cx="16" cy="15.1" r="1.1" fill="currentColor"/>
    <circle cx="19" cy="20.2" r="1.1" fill="currentColor"/>
    <circle cx="13" cy="20.2" r="1.1" fill="currentColor"/>
  </svg>`,
  heart: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M7.5 6.5v5.8a4.5 4.5 0 0 0 9 0V6.5" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M16 26.8s-8.8-5.3-8.8-11.8a5 5 0 0 1 8.8-3.2A5 5 0 0 1 24.8 15c0 6.5-8.8 11.8-8.8 11.8z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M8.8 16.8h3.4l1.4-3.4 2.1 6.2 1.8-4.1 1.2 1.3h4.5" stroke="#ffffff" stroke-opacity="0.92" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  epidemiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="14" cy="16" r="6.2" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.6"/>
    <path d="M14 5.5v4.3M14 22.2v4.3M3.5 16h4.3M20.2 16h4.3M6.7 8.7l3 3M18.3 20.3l3 3M21.3 8.7l-3 3M9.7 20.3l-3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
    <circle cx="14" cy="5.2" r="1.4" fill="currentColor"/>
    <circle cx="25.5" cy="9.5" r="2" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.2"/>
    <circle cx="26.5" cy="21" r="1.8" fill="currentColor" fill-opacity="0.4" stroke="currentColor" stroke-width="1.2"/>
    <path d="M19.5 13l4.2-2.5M19.8 18.2l5 2.1" stroke="currentColor" stroke-opacity="0.7" stroke-width="1.2" stroke-dasharray="2 2"/>
  </svg>`,
  population: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="6" y="21" width="20" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-opacity="0.55" stroke-width="1.1"/>
    <rect x="8.5" y="16.5" width="15" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-opacity="0.65" stroke-width="1.1"/>
    <rect x="11.5" y="12" width="9" height="3.2" rx="1.6" fill="currentColor" fill-opacity="0.38" stroke="currentColor" stroke-opacity="0.75" stroke-width="1.1"/>
    <circle cx="16" cy="7.2" r="2.6" fill="currentColor" fill-opacity="0.35" stroke="currentColor" stroke-width="1.4"/>
    <circle cx="9.2" cy="10.2" r="2" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>
    <circle cx="22.8" cy="10.2" r="2" stroke="currentColor" stroke-opacity="0.8" stroke-width="1.3"/>
  </svg>`,
  surgery: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M7.5 24.5l11.2-11.2 4.6-6.3c.5-.7 1.5-.6 1.8.2.3.8.1 1.8-.6 2.5l-4.2 4.2-9.6 9.6-3.2 1z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>
    <path d="M9.5 9.5l12 12M19 22.5a2.3 2.3 0 1 0 3.3 3.3 2.3 2.3 0 0 0-3.3-3.3z" stroke="currentColor" stroke-opacity="0.85" stroke-width="1.4" stroke-linecap="round"/>
    <path d="M12 20l2.5 2.5M14.5 17.5l2.5 2.5" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`,
  orthopedics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M11.2 6.8a2.6 2.6 0 0 1 4.4 1.6 2.6 2.6 0 0 1 4.5-1.4c1.3 1.3 1 3.4-.5 4.4l-1.4 1v7.2l1.4 1c1.5 1 1.8 3.1.5 4.4a2.6 2.6 0 0 1-4.5-1.4 2.6 2.6 0 0 1-4.4 1.6c-1.4-1.2-1.2-3.4.3-4.5l1.3-.9v-7.6l-1.3-.9c-1.5-1.1-1.7-3.3-.3-4.5z" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>
    <circle cx="16" cy="16" r="2.1" fill="#ffffff" fill-opacity="0.85"/>
  </svg>`,
  cardiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M16 26.5s-8.5-5.2-8.5-11.5a5 5 0 0 1 8.5-3.2A5 5 0 0 1 24.5 15c0 6.3-8.5 11.5-8.5 11.5z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.6"/>
    <path d="M9 16.5h3.5l1.5-3.5 2 6 1.8-4 1.2 1.5H23" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  neurology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M16 7c-4.5 0-8 3.2-8 7.5 0 2.5 1.2 4.7 3 6.1V25h10v-4.4c1.8-1.4 3-3.6 3-6.1C24 10.2 20.5 7 16 7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
    <path d="M16 7v14M11.5 12.5c1.5 0 2.5 1 2.5 2.5M20.5 12.5c-1.5 0-2.5 1-2.5 2.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
  </svg>`,
  pediatrics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="16" cy="11" r="4.5" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="1.5"/>
    <path d="M9 24.5c0-3.9 3.1-7 7-7s7 3.1 7 7" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  obstetrics: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="16" cy="15" r="7.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
    <circle cx="16" cy="15" r="3" stroke="#fff" stroke-opacity="0.8" stroke-width="1.4"/>
  </svg>`,
  pharmacology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="8" y="11" width="16" height="10" rx="5" transform="rotate(-35 16 16)" fill="currentColor" fill-opacity="0.24" stroke="currentColor" stroke-width="1.6"/>
    <path d="M13 12l6 8" stroke="currentColor" stroke-width="1.4"/>
  </svg>`,
  anatomy: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M11 7a2.5 2.5 0 1 1 5 0v18a2.5 2.5 0 1 1-5 0V7z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.5"/>
    <path d="M16 11h6M16 16h6M16 21h6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`,
  physiology: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M5 17h4.5l2.5-7 3.5 12 3-8 2 3H27" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  stethoscope: `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 6.5v6.2a5.2 5.2 0 0 0 10.4 0V6.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M13.2 17.9V20a5.8 5.8 0 0 0 11.6 0v-4.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="24.8" cy="13.5" r="2.4" fill="currentColor" fill-opacity="0.3" stroke="currentColor" stroke-width="1.5"/>
  </svg>`
};

function getExamPrepIconSvg(type) {
  return SUBJECT_EMBLEMS[type] || SUBJECT_EMBLEMS.stethoscope;
}

function renderExamPrepCard(item) {
  const live = getSubjectLiveSummary(item);
  const total = item.isOsce ? item.totalCount || item.cases : live.totalMcq || item.questions || 0;
  const done = item.isOsce ? item.doneCount || 0 : live.doneMcq;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const circumference = 106.8;
  const offset = circumference - (circumference * Math.min(100, pct)) / 100;

  const metaText = item.isOsce
    ? `<strong>${item.cases}</strong> ca &nbsp;<strong>${item.practicedCases}</strong> ca đã luyện<br/><strong>${item.stationTurns}</strong> lượt trạm`
    : `<strong>${live.totalMcq}</strong> câu hỏi &nbsp;<strong>${item.exams || 0}</strong> đề &nbsp;<strong>${live.totalCards}</strong> thẻ Anki`;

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
          <div class="exam-prep-icon">${getExamPrepIconSvg(item.icon)}</div>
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

function renderEndocrineMapSvg(selectedGland) {
  const hl = (id) => (selectedGland === id ? "is-selected" : "");
  // Unified 185x270 viewBox: right-hand 5 rows sit at y = 27, 81, 135, 189, 243 (10%, 30%, 50%, 70%, 90%)
  return `
    <svg class="ep-gland-svg" viewBox="0 0 185 270" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Bản đồ các tuyến nội tiết">
      <g pointer-events="none">
        <!-- Human head, neck & torso silhouette -->
        <path d="M90 16c21 0 35 16 35 36 0 14-7 26-17 31v13c18 6 38 19 44 45l9 58c2 11-5 20-16 20H35c-11 0-18-9-16-20l9-58c6-26 26-39 44-45V83c-10-5-17-17-17-31 0-20 14-36 35-36z" stroke="rgba(148,163,184,0.34)" stroke-width="1.5" fill="rgba(15,23,42,0.22)"/>
        <!-- Subtle kidney anatomical landmarks -->
        <path d="M62 162c0-7 5-12 10-12 5 0 9 5 9 13 0 9-4 17-9 17-6 0-10-6-10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
        <path d="M118 162c0-7-5-12-10-12-5 0-9 5-9 13 0 9 4 17 9 17 6 0 10-6 10-18z" stroke="rgba(148,163,184,0.22)" stroke-width="1.1" fill="rgba(148,163,184,0.06)"/>
      </g>

      <!-- 1. Tuyến yên (Pituitary: base of brain / sella turcica) -> y = 27 -->
      <g class="ep-gland-node ${hl("pituitary")}" data-ep-gland="pituitary" tabindex="0" role="button" aria-label="Tuyến yên: Bài 1, 8">
        <circle cx="90" cy="50" r="8" fill="rgba(52,211,153,0.14)"/>
        <ellipse cx="90" cy="50" rx="5.2" ry="4.2" fill="rgba(52,211,153,0.45)" stroke="#34d399" stroke-width="1.5"/>
        <polyline class="ep-gland-line" points="95,50 132,50 148,27 185,27" stroke="#34d399"/>
        <circle class="ep-gland-anchor" cx="95" cy="50" r="2.5" fill="#34d399"/>
      </g>

      <!-- 2. Tuyến giáp (Thyroid: butterfly bilobed in lower neck) -> y = 81 -->
      <g class="ep-gland-node ${hl("thyroid")}" data-ep-gland="thyroid" tabindex="0" role="button" aria-label="Tuyến giáp: Bài 2, 7, 9, 13">
        <path d="M77 95c-5 0-9 5-9 11s4 11 9 11c3 0 6-2 8-5h10c2 3 5 5 8 5 5 0 9-5 9-11s-4-11-9-11c-3 0-6 2-8 5H85c-2-3-5-5-8-5z" fill="rgba(245,158,11,0.3)" stroke="#f59e0b" stroke-width="1.5"/>
        <polyline class="ep-gland-line" points="112,102 138,102 152,81 185,81" stroke="#f59e0b"/>
        <circle class="ep-gland-anchor" cx="112" cy="102" r="2.5" fill="#f59e0b"/>
      </g>

      <!-- 3. Tuyến cận giáp (Parathyroid: 4 posterior-medial poles) -> y = 135 -->
      <g class="ep-gland-node ${hl("parathyroid")}" data-ep-gland="parathyroid" tabindex="0" role="button" aria-label="Tuyến cận giáp: Bài 5">
        <circle cx="81" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="99" cy="99" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="81" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <circle cx="99" cy="113" r="2.8" fill="#fbbf24" stroke="#1e293b" stroke-width="0.9"/>
        <polyline class="ep-gland-line" points="102,113 136,113 152,135 185,135" stroke="#fbbf24"/>
        <circle class="ep-gland-anchor" cx="102" cy="113" r="2.4" fill="#fbbf24"/>
      </g>

      <!-- 4. Tuyến thượng thận (Adrenal caps on superior renal poles) -> y = 189 -->
      <g class="ep-gland-node ${hl("adrenal")}" data-ep-gland="adrenal" tabindex="0" role="button" aria-label="Tuyến thượng thận: Bài 3, 7, 10, 11, 14">
        <path d="M62 152c2-6 8-9 13-7 5 2 7 6 5 10-4-1-12-1-18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
        <path d="M118 152c-2-6-8-9-13-7-5 2-7 6-5 10 4-1 12-1 18-3z" fill="rgba(56,189,248,0.34)" stroke="#38bdf8" stroke-width="1.4"/>
        <polyline class="ep-gland-line" points="117,151 142,151 156,189 185,189" stroke="#38bdf8"/>
        <circle class="ep-gland-anchor" cx="117" cy="151" r="2.5" fill="#38bdf8"/>
      </g>

      <!-- 5. Tuyến tụy (Pancreas: retroperitoneal oblique organ) -> y = 243 -->
      <g class="ep-gland-node ${hl("pancreas")}" data-ep-gland="pancreas" tabindex="0" role="button" aria-label="Tuyến tụy: Bài 4, 12, 15">
        <path d="M72 184c12-6 33-12 45-7 5 2 4 10-3 12-13 4-32 7-42 3-5-2-5-6 0-8z" fill="rgba(74,222,128,0.32)" stroke="#4ade80" stroke-width="1.4"/>
        <polyline class="ep-gland-line" points="115,184 136,184 156,243 185,243" stroke="#4ade80"/>
        <circle class="ep-gland-anchor" cx="115" cy="184" r="2.5" fill="#4ade80"/>
      </g>
    </svg>
  `;
}

/* ==========================================================================
   TSV / ZIP Importer Modal + Anki Cloze Player + Quiz Player
   ========================================================================== */

let epImportState = {
  open: false,
  subjectId: null,
  mergeMode: "merge", // "merge" | "replace"
  loading: false,
  error: "",
  filesSummary: [],
  mcqs: [],
  cards: [],
  mediaEntries: [] // { filename, dataUrl }
};

function openEpImportModal(subjectId) {
  epImportState = {
    open: true,
    subjectId,
    mergeMode: "merge",
    loading: false,
    error: "",
    filesSummary: [],
    mcqs: [],
    cards: [],
    mediaEntries: []
  };
  renderEpOverlayModal();
}

async function processEpImportFiles(fileList) {
  if (!fileList || !fileList.length) return;
  epImportState.loading = true;
  epImportState.error = "";
  epImportState.filesSummary = [];
  epImportState.mcqs = [];
  epImportState.cards = [];
  epImportState.mediaEntries = [];
  renderEpOverlayModal();

  const decoder = new TextDecoder("utf-8");
  const imgExts = /\.(png|jpe?g|webp|gif|svg)$/i;
  const tsvExts = /\.(tsv|txt)$/i;

  try {
    for (const file of Array.from(fileList)) {
      const lower = file.name.toLowerCase();
      if (lower.endsWith(".zip")) {
        const ab = await file.arrayBuffer();
        const entries = await readZipArchive(ab);
        let zipTsvCount = 0;
        let zipImgCount = 0;
        for (const entry of entries) {
          if (tsvExts.test(entry.basename)) {
            const txt = decoder.decode(entry.bytes);
            const parsed = parseAnkiTsv(txt, entry.basename);
            epImportState.mcqs.push(...parsed.mcqs);
            epImportState.cards.push(...parsed.cards);
            zipTsvCount++;
          } else if (imgExts.test(entry.basename)) {
            const dataUrl = await bytesToDataUrl(entry.bytes, entry.basename);
            if (dataUrl) {
              epImportState.mediaEntries.push({ filename: entry.basename, dataUrl });
              zipImgCount++;
            }
          }
        }
        epImportState.filesSummary.push(`📦 ${file.name} (${zipTsvCount} TSV, ${zipImgCount} ảnh)`);
      } else if (tsvExts.test(lower)) {
        const txt = await file.text();
        const parsed = parseAnkiTsv(txt, file.name);
        epImportState.mcqs.push(...parsed.mcqs);
        epImportState.cards.push(...parsed.cards);
        epImportState.filesSummary.push(`📄 ${file.name} (${parsed.noteType}: ${parsed.mcqs.length} MCQ, ${parsed.cards.length} thẻ)`);
      } else if (imgExts.test(lower)) {
        const ab = await file.arrayBuffer();
        const dataUrl = await bytesToDataUrl(new Uint8Array(ab), file.name);
        if (dataUrl) {
          epImportState.mediaEntries.push({ filename: file.name, dataUrl });
          epImportState.filesSummary.push(`🖼️ ${file.name}`);
        }
      }
    }
    if (!epImportState.mcqs.length && !epImportState.cards.length && !epImportState.mediaEntries.length) {
      epImportState.error = "Không tìm thấy dữ liệu .tsv hoặc ảnh hợp lệ trong file đã chọn.";
    }
  } catch (err) {
    epImportState.error = err && err.message ? err.message : "Không thể đọc file vừa chọn.";
  } finally {
    epImportState.loading = false;
    renderEpOverlayModal();
  }
}

async function commitEpImport() {
  const sid = epImportState.subjectId;
  if (!sid) return;
  const cur = ExamPrepBank.getSubjectData(sid);
  let nextMcqs = epImportState.mergeMode === "replace" && epImportState.mcqs.length ? [] : [...cur.mcqs];
  let nextCards = epImportState.mergeMode === "replace" && epImportState.cards.length ? [] : [...cur.cards];

  const mergeById = (base, incoming) => {
    const map = new Map(base.map((item) => [item.id, item]));
    incoming.forEach((item) => map.set(item.id, item));
    return Array.from(map.values());
  };

  if (epImportState.mcqs.length) {
    const targetLesson = Number(epImportState.targetLessonNum || 0);
    const taggedMcqs = targetLesson > 0
      ? epImportState.mcqs.map((q) => ({ ...q, lessonNum: targetLesson }))
      : epImportState.mcqs;
    nextMcqs = mergeById(nextMcqs, taggedMcqs);
  }
  if (epImportState.cards.length) nextCards = mergeById(nextCards, epImportState.cards);

  await ExamPrepBank.saveMediaBatch(sid, epImportState.mediaEntries);
  await ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: nextCards });

  const addedMsg = `Đã nạp ${epImportState.mcqs.length} câu MCQ, ${epImportState.cards.length} thẻ Anki, ${epImportState.mediaEntries.length} ảnh.`;
  epImportState.open = false;
  renderEpOverlayModal();
  renderExamPrep();
  M.showToast(addedMsg);
}

function renderRichHtmlWithMedia(rawHtml, subjectId, fallbackImgFile) {
  let html = String(rawHtml || "");
  // Rewrite <img src="..."> with cached media DataURLs if available
  html = html.replace(/<img([^>]+)src=["']([^"']+)["']([^>]*)>/gi, (_m, pre, src, post) => {
    const fname = extractImageFilename(src);
    const url = ExamPrepBank.getMediaUrl(subjectId, fname) || src;
    return `<img${pre}src="${M.escapeHtml(url)}" class="ep-inline-img"${post}>`;
  });
  if (fallbackImgFile && !/<img\b/i.test(html)) {
    const url = ExamPrepBank.getMediaUrl(subjectId, fallbackImgFile) || (/^(?:\.\/|\/|https?:|data:)/i.test(fallbackImgFile) ? fallbackImgFile : "");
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

// ---- Anki Cloze Player State ----
let epAnkiSession = null; // { subjectId, subjectTitle, queue: [], idx, revealed, noteDraft, doneCount }

function startAnkiSession(subject, filterTag, mode) {
  const bank = ExamPrepBank.getSubjectData(subject.id);
  const nowMs = Date.now();
  let cards = bank.cards || [];
  if (filterTag && filterTag !== "__all__") {
    cards = cards.filter((c) => (c.deckTag || "Tất cả") === filterTag);
  }
  if (mode === "due") {
    const due = cards.filter((c) => {
      const cp = epProgress.cProgress[c.id];
      return !cp || !cp.dueAt || cp.dueAt <= nowMs;
    });
    if (due.length > 0) cards = due;
  }
  if (!cards.length) {
    M.showToast("Chưa có thẻ Anki nào trong bộ này.");
    return;
  }
  epAnkiSession = {
    subjectId: subject.id,
    subjectTitle: subject.title,
    queue: [...cards],
    idx: 0,
    revealed: false,
    doneCount: 0
  };
  renderEpOverlayModal();
}

function gradeAnkiCard(rating) {
  if (!epAnkiSession) return;
  const card = epAnkiSession.queue[epAnkiSession.idx];
  if (!card) return;
  const prev = epProgress.cProgress[card.id] || { reps: 0, lapses: 0, intervalDays: 0, ease: 2.5, dueAt: 0, note: "" };
  let nextInterval = 1;
  let nextEase = prev.ease || 2.5;
  let nextReps = (prev.reps || 0) + 1;
  let nextLapses = prev.lapses || 0;
  let dueMs = Date.now();

  if (rating === 1) {
    // Quên (<10p)
    nextReps = 0;
    nextLapses += 1;
    nextInterval = 0;
    nextEase = Math.max(1.3, nextEase - 0.2);
    dueMs += 10 * 60 * 1000;
  } else if (rating === 2) {
    // Khó
    nextInterval = prev.intervalDays ? Math.max(1, Math.round(prev.intervalDays * 1.2)) : 1;
    nextEase = Math.max(1.3, nextEase - 0.15);
    dueMs += nextInterval * 86400000;
  } else if (rating === 3) {
    // Tốt
    nextInterval = prev.intervalDays === 0 ? 1 : prev.intervalDays === 1 ? 4 : Math.round(prev.intervalDays * nextEase);
    dueMs += nextInterval * 86400000;
  } else {
    // Dễ
    nextInterval = prev.intervalDays === 0 ? 4 : Math.round((prev.intervalDays || 1) * nextEase * 1.3);
    nextEase = Math.min(3.0, nextEase + 0.15);
    dueMs += nextInterval * 86400000;
  }

  epProgress.cProgress[card.id] = {
    ...prev,
    reps: nextReps,
    lapses: nextLapses,
    intervalDays: nextInterval,
    ease: nextEase,
    dueAt: dueMs,
    updatedAt: new Date().toISOString()
  };
  saveExamPrepProgress();

  epAnkiSession.doneCount++;
  if (rating === 1 && epAnkiSession.queue.length > 1) {
    // Re-queue forgotten card later in session
    epAnkiSession.queue.push(card);
  }
  if (epAnkiSession.idx + 1 >= epAnkiSession.queue.length) {
    const finished = epAnkiSession.doneCount;
    epAnkiSession = null;
    renderEpOverlayModal();
    renderExamPrep();
    M.showToast(`Hoàn thành phiên Anki (${finished} lượt thẻ)!`);
    return;
  }
  epAnkiSession.idx++;
  epAnkiSession.revealed = false;
  renderEpOverlayModal();
}

function renderExamPrepAnkiView(subject) {
  const bank = ExamPrepBank.getSubjectData(subject.id);
  const cards = bank.cards || [];
  const nowMs = Date.now();
  let dueCount = 0;
  let masteredCount = 0;
  const deckMap = new Map();

  cards.forEach((c) => {
    const cp = epProgress.cProgress[c.id];
    const isDue = !cp || !cp.dueAt || cp.dueAt <= nowMs;
    if (isDue) dueCount++;
    if (cp && cp.intervalDays >= 7) masteredCount++;
    const tag = c.deckTag || "Bộ thẻ chung";
    if (!deckMap.has(tag)) deckMap.set(tag, { tag, total: 0, due: 0 });
    const d = deckMap.get(tag);
    d.total++;
    if (isDue) d.due++;
  });

  const decksHtml = Array.from(deckMap.values())
    .map(
      (d) => `
    <div class="ep-anki-deck-row">
      <div class="ep-anki-deck-info">
        <div class="ep-anki-deck-name">${M.escapeHtml(d.tag)}</div>
        <div class="ep-anki-deck-meta mono">${d.total} thẻ · ${d.due} đến hạn</div>
      </div>
      <button type="button" class="btn btn-sm btn-primary" data-ep-anki-start="${M.escapeHtml(d.tag)}">Học bộ này →</button>
    </div>
  `
    )
    .join("");

  return `
    <div class="ep-anki-wrap">
      <div class="ep-ws-card ep-anki-dropzone" id="ep-anki-dropzone">
        <div class="ep-anki-drop-inner">
          <div class="ep-anki-drop-icon" aria-hidden="true">📥</div>
          <div class="ep-anki-drop-copy">
            <strong>Nhập bộ thẻ từ Notion-to-Anki (.tsv hoặc .zip)</strong>
            <span>Kéo–thả file <code>.tsv</code> rời hoặc file <code>.zip</code> (chứa <code>.tsv</code> + thư mục <code>media/</code>) vào đây</span>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="btn-ep-open-import">Chọn file .tsv / .zip</button>
        </div>
      </div>

      ${
        cards.length > 0
          ? `
        <div class="ep-ws-card">
          <div class="ep-sr-hero-row" style="justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
            <div style="display:flex;gap:1.5rem;flex-wrap:wrap;">
              <div>
                <div class="ep-ws-card-title">TỔNG THẺ</div>
                <div class="ep-ws-kpi-val mono">${cards.length}</div>
              </div>
              <div>
                <div class="ep-ws-card-title">ĐẾN HẠN ÔN</div>
                <div class="ep-ws-kpi-val mono" style="color:#fbbf24;">${dueCount}</div>
              </div>
              <div>
                <div class="ep-ws-card-title">ĐÃ THUỘC (≥7 NGÀY)</div>
                <div class="ep-ws-kpi-val mono" style="color:#4ade80;">${masteredCount}</div>
              </div>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary ep-start-btn" data-ep-anki-start="__all__" ${dueCount === 0 && cards.length === 0 ? "disabled" : ""}>
                ▶ Học ${dueCount > 0 ? `${dueCount} thẻ đến hạn` : `tất cả (${cards.length})`}
              </button>
              <button type="button" class="btn btn-sm" id="btn-ep-clear-cards" title="Xóa toàn bộ thẻ Anki của môn này">Xóa thẻ</button>
            </div>
          </div>
        </div>

        <div class="ep-ws-card">
          <div class="ep-ws-card-head">
            <h3 class="ep-ws-card-title">BỘ THẺ THEO BÀI / NGUỒN (${deckMap.size})</h3>
          </div>
          <div class="ep-anki-deck-list">${decksHtml}</div>
        </div>
      `
          : `
        <div class="ep-ws-card" style="text-align:center;padding:28px 20px;">
          ${
            (bank.mcqs || []).length > 0
              ? `<div style="font-size:15px;font-weight:700;margin-bottom:6px;">Đã nạp ${(bank.mcqs || []).length} câu trắc nghiệm (MCQ - KIET)</div>
                 <div style="font-size:13px;color:var(--text-secondary);margin-bottom:14px;">File bạn vừa nhập là bộ câu hỏi trắc nghiệm nên nằm ở mục <strong>Luyện tập</strong> và <strong>Thi thử</strong>. Mục <strong>Anki</strong> dùng cho thẻ điền khuyết (<code>Cloze card - KIET</code>).</div>
                 <button type="button" class="btn btn-primary btn-sm" data-ep-mode="practice">Mở Luyện tập (${(bank.mcqs || []).length} câu) →</button>`
              : `<div style="font-size:15px;font-weight:700;margin-bottom:6px;">Chưa có thẻ Cloze Anki cho ${M.escapeHtml(subject.title)}</div>
                 <div style="font-size:13px;color:var(--text-secondary);">Xuất file <code>.tsv</code> (<code>Cloze card - KIET</code>) hoặc nén kèm thư mục <code>media/</code> thành <code>.zip</code> từ repo <strong>notion-to-anki</strong> rồi thả vào khung phía trên.</div>`
          }
        </div>
      `
      }
    </div>
  `;
}

// ---- Quiz Player State (Practice / Exam / Wrong Review) ----
const EXAM_PREP_DRAFT_KEY = "mymedjourn_ep_draft_v1";
const EP_ERROR_TAGS = [
  "Quên kiến thức",
  "Đọc nhầm đề",
  "Phân vân 2 đáp án",
  "Hiểu sai cơ chế"
];
let epQuizSession = null;
let epQuizTimerId = null;
let epZoomedImageSrc = "";

function saveQuizDraft() {
  if (!epQuizSession || epQuizSession.submitted) return;
  try {
    const payload = {
      subjectId: epQuizSession.subjectId,
      subjectTitle: epQuizSession.subjectTitle,
      mode: epQuizSession.mode,
      idx: epQuizSession.idx,
      startedAtMs: epQuizSession.startedAtMs,
      elapsedSec: epQuizSession.elapsedSec || 0,
      remainingSec: epQuizSession.remainingSec || 0,
      focusMode: Boolean(epQuizSession.focusMode),
      navFilter: epQuizSession.navFilter || "all",
      items: epQuizSession.items.map((it) => ({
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
  if (!epQuizSession) return;
  const clockEl = document.getElementById("ep-quiz-clock");
  if (!clockEl) return;
  if (epQuizSession.mode === "exam") {
    const rem = epQuizSession.remainingSec;
    clockEl.textContent = formatMmSs(rem);
    clockEl.classList.toggle("is-warn", rem > 60 && rem <= 300);
    clockEl.classList.toggle("is-critical", rem <= 60);
  } else {
    clockEl.textContent = formatMmSs(epQuizSession.elapsedSec);
  }
}

function startQuizTimerInterval() {
  if (epQuizTimerId) clearInterval(epQuizTimerId);
  epQuizTimerId = setInterval(() => {
    if (!epQuizSession || epQuizSession.submitted) {
      clearInterval(epQuizTimerId);
      epQuizTimerId = null;
      return;
    }
    if (epQuizSession.mode === "exam") {
      epQuizSession.remainingSec = Math.max(0, epQuizSession.remainingSec - 1);
      syncQuizClockDom();
      if (epQuizSession.remainingSec === 0) {
        submitQuizSession();
      }
    } else {
      epQuizSession.elapsedSec = (epQuizSession.elapsedSec || 0) + 1;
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
  const queue = buildQuizQueue(subject, overridePool);
  if (!queue.length) {
    M.showToast("Chưa có câu hỏi nào phù hợp. Hãy nhập file .tsv / .zip trước.");
    return;
  }

  const items = queue.map((q) => {
    const origKeys = Object.keys(q.options || {});
    let displayKeys = [...origKeys];
    if (examPrepOptions.shuffleA && !shouldLockOptionShuffle(q.options)) {
      for (let i = displayKeys.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [displayKeys[i], displayKeys[j]] = [displayKeys[j], displayKeys[i]];
      }
    }
    const prev = epProgress.qProgress[q.id];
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

  const totalSec = mode === "exam" ? Math.max(60, (examPrepOptions.timeLimit || 60) * 60) : 0;
  epQuizSession = {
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
  epZoomedImageSrc = "";
  saveQuizDraft();
  startQuizTimerInterval();
  runSessionTransition(true, () => {
    renderEpOverlayModal();
  });
}

function recordQuestionAnswer(q, chosenOrigKey, timeSec) {
  const isCorrect = chosenOrigKey === q.correctAnswer;
  const prev = epProgress.qProgress[q.id] || {
    attempts: 0,
    correctCount: 0,
    wrongCount: 0,
    lastCorrect: false,
    lastAnswer: "",
    flagged: false,
    note: q.myNote || "",
    errorTag: "",
    lastTimeSec: 0,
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

  epProgress.qProgress[q.id] = {
    ...prev,
    attempts: (prev.attempts || 0) + 1,
    correctCount: (prev.correctCount || 0) + (isCorrect ? 1 : 0),
    wrongCount: (prev.wrongCount || 0) + (isCorrect ? 0 : 1),
    lastCorrect: isCorrect,
    lastAnswer: chosenOrigKey,
    lastTimeSec: Math.max(1, Math.round(timeSec || 1)),
    updatedAt: new Date().toISOString(),
    srs: nextSrs
  };
  saveExamPrepProgress();
  return isCorrect;
}

function selectQuizOption(origKey) {
  if (!epQuizSession || epQuizSession.submitted) return;
  const item = epQuizSession.items[epQuizSession.idx];
  if (!item) return;
  if (epQuizSession.mode !== "exam" && item.revealed) return;
  if (item.eliminated && item.eliminated[origKey]) {
    delete item.eliminated[origKey];
    saveQuizDraft();
    renderEpOverlayModal();
    return;
  }

  const elapsed = Math.max(1, Math.round((Date.now() - epQuizSession.questionEnterMs) / 1000));
  item.timeSec += elapsed;
  epQuizSession.questionEnterMs = Date.now();
  item.chosenOrigKey = origKey;

  if (epQuizSession.mode !== "exam") {
    item.revealed = true;
    recordQuestionAnswer(item.q, origKey, item.timeSec);
  }
  saveQuizDraft();
  renderEpOverlayModal();
}

function toggleQuizOptionEliminate(origKey) {
  if (!epQuizSession || epQuizSession.submitted) return;
  const item = epQuizSession.items[epQuizSession.idx];
  if (!item || (epQuizSession.mode !== "exam" && item.revealed)) return;
  if (!item.eliminated) item.eliminated = {};
  item.eliminated[origKey] = !item.eliminated[origKey];
  if (item.eliminated[origKey] && item.chosenOrigKey === origKey) {
    item.chosenOrigKey = "";
  }
  saveQuizDraft();
  renderEpOverlayModal();
}

function navigateQuizTo(nextIdx) {
  if (!epQuizSession) return;
  const clamped = Math.max(0, Math.min(epQuizSession.items.length - 1, Number(nextIdx) || 0));
  if (clamped === epQuizSession.idx) return;
  epQuizSession.lastAnimDir = clamped > epQuizSession.idx ? 1 : -1;
  epQuizSession.idx = clamped;
  epQuizSession.questionEnterMs = Date.now();
  saveQuizDraft();
  renderEpOverlayModal();
}

function submitQuizSession(closeAfterSave) {
  if (!epQuizSession) return;
  if (!epQuizSession.submitted) {
    epQuizSession.submitted = true;
    if (epQuizTimerId) {
      clearInterval(epQuizTimerId);
      epQuizTimerId = null;
    }

    let correct = 0;
    let answered = 0;
    const sessItems = [];
    epQuizSession.items.forEach((it) => {
      if (it.chosenOrigKey) {
        answered++;
        const ok = epQuizSession.mode === "exam"
          ? recordQuestionAnswer(it.q, it.chosenOrigKey, it.timeSec || 10)
          : it.chosenOrigKey === it.q.correctAnswer;
        if (ok) correct++;
        sessItems.push({ qid: it.q.id, chosen: it.chosenOrigKey, isCorrect: ok, timeSec: it.timeSec || 10 });
      }
      it.revealed = true;
    });

    const total = epQuizSession.items.length;
    const durationSec = Math.max(1, Math.round((Date.now() - epQuizSession.startedAtMs) / 1000));
    const score10 = total > 0 ? Number(((correct / total) * 10).toFixed(1)) : 0;

    if (answered > 0 || epQuizSession.mode === "exam") {
      epProgress.sessions.unshift({
        id: `sess_${Date.now()}`,
        subjectId: epQuizSession.subjectId,
        mode: epQuizSession.mode,
        dateISO: new Date().toISOString(),
        durationSec,
        total,
        answered,
        correct,
        score10,
        items: sessItems
      });
      if (epProgress.sessions.length > 80) epProgress.sessions.length = 80;
      saveExamPrepProgress();
    }
    clearQuizDraft();
  }

  if (closeAfterSave) {
    epQuizSession = null;
    epZoomedImageSrc = "";
    examPrepMode = "stats";
    runSessionTransition(false, () => {
      renderEpOverlayModal();
      renderExamPrep();
    });
    return;
  }
  renderEpOverlayModal();
  renderExamPrep();
}

function closeQuizSession(skipConfirm) {
  if (!epQuizSession) return;
  const answeredCount = epQuizSession.items.filter((it) => it.chosenOrigKey).length;
  if (!skipConfirm && !epQuizSession.submitted && answeredCount > 0 && answeredCount < epQuizSession.items.length) {
    const ok = confirm(`Bạn đã làm ${answeredCount}/${epQuizSession.items.length} câu. Thoát và lưu tiến độ hiện tại?`);
    if (!ok) return;
  }
  if (epQuizTimerId) {
    clearInterval(epQuizTimerId);
    epQuizTimerId = null;
  }
  if (!epQuizSession.submitted && answeredCount > 0) {
    const answeredItems = epQuizSession.items.filter((it) => it.chosenOrigKey);
    const correct = answeredItems.filter((it) => it.chosenOrigKey === it.q.correctAnswer).length;
    const durationSec = Math.max(1, Math.round((Date.now() - epQuizSession.startedAtMs) / 1000));
    epProgress.sessions.unshift({
      id: `sess_${Date.now()}`,
      subjectId: epQuizSession.subjectId,
      mode: epQuizSession.mode,
      dateISO: new Date().toISOString(),
      durationSec,
      total: epQuizSession.items.length,
      answered: answeredItems.length,
      correct,
      incomplete: true,
      score10: Number(((correct / epQuizSession.items.length) * 10).toFixed(1)),
      items: answeredItems.map((it) => ({
        qid: it.q.id,
        chosen: it.chosenOrigKey,
        isCorrect: it.chosenOrigKey === it.q.correctAnswer,
        timeSec: it.timeSec || 10
      }))
    });
    if (epProgress.sessions.length > 80) epProgress.sessions.length = 80;
    saveExamPrepProgress();
  }
  clearQuizDraft();
  epQuizSession = null;
  epZoomedImageSrc = "";
  runSessionTransition(false, () => {
    renderEpOverlayModal();
    renderExamPrep();
  });
}

function renderEpOverlayModal() {
  let root = document.getElementById("ep-overlay-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "ep-overlay-root";
    document.body.appendChild(root);
  }

  if (epImportState.open) {
    const subj = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === epImportState.subjectId) || { title: "Môn học" };
    const hasData = epImportState.mcqs.length > 0 || epImportState.cards.length > 0;
    root.innerHTML = `
      <div class="ep-modal-backdrop" id="ep-import-backdrop" role="dialog" aria-modal="true" aria-label="Nhập file TSV hoặc ZIP">
        <div class="ep-modal-card">
          <div class="ep-modal-head">
            <div>
              <div class="ep-ws-card-title">NHẬP DỮ LIỆU NOTION-TO-ANKI</div>
              <h3 style="margin:0.15rem 0 0;font-size:1.08rem;">${M.escapeHtml(subj.title)}</h3>
            </div>
            <button type="button" class="btn btn-icon btn-sm" id="btn-ep-import-close" aria-label="Đóng">✕</button>
          </div>

          <label class="ep-import-drop" id="ep-modal-dropzone" for="input-ep-import-files">
            <input type="file" id="input-ep-import-files" accept=".tsv,.txt,.zip,image/*" multiple hidden />
            <div style="font-size:1.6rem;">📂</div>
            <div style="font-weight:700;font-size:0.9rem;">Kéo–thả hoặc bấm để chọn file <code>.tsv</code> / <code>.zip</code></div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">Hỗ trợ cả <code>MCQ - KIET</code> (12 cột), <code>Cloze card - KIET</code> (10 cột) và thư mục <code>media/</code> nén trong <code>.zip</code></div>
          </label>

          ${epImportState.loading ? `<div class="ep-import-status">⏳ Đang đọc và giải nén file…</div>` : ""}
          ${epImportState.error ? `<div class="ep-import-error">⚠️ ${M.escapeHtml(epImportState.error)}</div>` : ""}

          ${
            epImportState.filesSummary.length
              ? `
            <div class="ep-import-preview">
              <div class="ep-ws-card-title" style="margin-bottom:0.4rem;">XEM TRƯỚC DỮ LIỆU</div>
              <ul class="ep-import-file-list">
                ${epImportState.filesSummary.map((s) => `<li>${M.escapeHtml(s)}</li>`).join("")}
              </ul>
              <div class="ep-import-stats-row">
                <span class="pill pill-blue mono">${epImportState.mcqs.length} câu MCQ</span>
                <span class="pill pill-amber mono">${epImportState.cards.length} thẻ Anki Cloze</span>
                <span class="pill pill-emerald mono">${epImportState.mediaEntries.length} ảnh media</span>
              </div>
              ${
                (EXAM_PREP_LESSONS[epImportState.subjectId] || []).length > 0 && epImportState.mcqs.length > 0
                  ? `<div style="margin-bottom:0.7rem;">
                       <label class="ep-ws-card-title" for="select-ep-import-lesson" style="display:block;margin-bottom:0.3rem;">GÁN VÀO BÀI HỌC</label>
                       <select id="select-ep-import-lesson" class="select-control" style="width:100%;">
                         <option value="0">Tự động nhận diện theo cột Source</option>
                         ${(EXAM_PREP_LESSONS[epImportState.subjectId] || [])
                           .map((l) => `<option value="${l.num}" ${Number(epImportState.targetLessonNum || 0) === l.num ? "selected" : ""}>${M.escapeHtml(l.title)}</option>`)
                           .join("")}
                       </select>
                     </div>`
                  : ""
              }
              <div class="ep-import-mode-row">
                <label><input type="radio" name="ep-import-mode" value="merge" ${epImportState.mergeMode === "merge" ? "checked" : ""} /> Gộp thông minh (giữ câu cũ, cập nhật trùng ID)</label>
                <label><input type="radio" name="ep-import-mode" value="replace" ${epImportState.mergeMode === "replace" ? "checked" : ""} /> Thay thế bộ cũ của môn này</label>
              </div>
            </div>
          `
              : ""
          }

          <div class="ep-modal-foot">
            <button type="button" class="btn btn-sm" id="btn-ep-import-cancel">Hủy</button>
            <button type="button" class="btn btn-sm btn-primary" id="btn-ep-import-commit" ${hasData && !epImportState.loading ? "" : "disabled"}>Xác nhận nhập</button>
          </div>
        </div>
      </div>
    `;
    return;
  }

  if (epAnkiSession) {
    const card = epAnkiSession.queue[epAnkiSession.idx];
    const cp = epProgress.cProgress[card.id] || {};
    const frontHtml = renderRichHtmlWithMedia(formatClozeText(card.question, epAnkiSession.revealed), epAnkiSession.subjectId, card.imageFile);
    root.innerHTML = `
      <div class="ep-modal-backdrop" role="dialog" aria-modal="true" aria-label="Học thẻ Anki">
        <div class="ep-player-card">
          <div class="ep-player-head">
            <div>
              <div class="ep-ws-card-title">ANKI CLOZE · ${M.escapeHtml(epAnkiSession.subjectTitle)}</div>
              <div class="mono" style="font-size:0.82rem;color:var(--text-secondary);">Thẻ ${epAnkiSession.idx + 1} / ${epAnkiSession.queue.length}${card.deckTag ? ` · ${M.escapeHtml(card.deckTag)}` : ""}</div>
            </div>
            <button type="button" class="btn btn-sm" id="btn-ep-anki-exit">✕ Thoát</button>
          </div>

          <div class="ep-anki-stage">
            <div class="ep-anki-question">${frontHtml}</div>

            ${
              epAnkiSession.revealed
                ? `
              <div class="ep-anki-back">
                ${card.answer ? `<div class="ep-anki-answer-box"><strong>Đáp án:</strong> ${M.escapeHtml(card.answer)}</div>` : ""}
                ${card.clinicalNote ? `<div class="ep-anki-meta-box is-clinical"><strong>🩺 Clinical Note:</strong><div>${card.clinicalNote}</div></div>` : ""}
                ${card.explanation ? `<div class="ep-anki-meta-box"><strong>💡 Giải thích:</strong><div>${card.explanation}</div></div>` : ""}
                ${card.mechanism ? `<div class="ep-anki-meta-box"><strong>⚙️ Cơ chế:</strong><div>${card.mechanism}</div></div>` : ""}
                ${card.note ? `<div class="ep-anki-meta-box"><strong>📌 Lưu ý:</strong><div>${card.note}</div></div>` : ""}
                ${card.source ? `<div class="ep-anki-source">📚 Nguồn: ${M.escapeHtml(card.source)}</div>` : ""}
                <div class="ep-anki-note-edit">
                  <label class="ep-ws-card-title" for="ep-anki-mynote">GHI CHÚ CÁ NHÂN (MY NOTE)</label>
                  <textarea id="ep-anki-mynote" class="input-control" rows="2" placeholder="Ghi chú riêng cho thẻ này...">${M.escapeHtml(cp.note !== undefined ? cp.note : card.myNote || "")}</textarea>
                </div>
              </div>
            `
                : `<div style="text-align:center;margin-top:1.25rem;"><button type="button" class="btn btn-primary" id="btn-ep-anki-reveal">Hiện đáp án (Space)</button></div>`
            }
          </div>

          ${
            epAnkiSession.revealed
              ? `
            <div class="ep-anki-grade-bar">
              <button type="button" class="ep-grade-btn is-again" data-anki-grade="1"><strong>Quên</strong><span>&lt;10 phút</span></button>
              <button type="button" class="ep-grade-btn is-hard" data-anki-grade="2"><strong>Khó</strong><span>1 ngày</span></button>
              <button type="button" class="ep-grade-btn is-good" data-anki-grade="3"><strong>Tốt</strong><span>4 ngày</span></button>
              <button type="button" class="ep-grade-btn is-easy" data-anki-grade="4"><strong>Dễ</strong><span>7+ ngày</span></button>
            </div>
          `
              : ""
          }
        </div>
      </div>
    `;
    return;
  }

  document.body.classList.toggle("ep-session-active", Boolean(epQuizSession));

  if (epQuizSession) {
    const it = epQuizSession.items[epQuizSession.idx];
    const q = it.q;
    const qp = epProgress.qProgress[q.id] || {};
    const letters = ["A", "B", "C", "D", "E"];
    const modeLabel = epQuizSession.mode === "exam" ? "Thi thử" : epQuizSession.mode === "wrong" ? "Ôn câu sai" : "Luyện tập";
    const totalQ = epQuizSession.items.length;
    const answeredCount = epQuizSession.items.filter((x) => Boolean(x.chosenOrigKey)).length;
    const correctCount = epQuizSession.items.filter((x) => x.chosenOrigKey && x.chosenOrigKey === x.q.correctAnswer).length;
    const wrongCount = Math.max(0, answeredCount - correctCount);
    const remainingCount = Math.max(0, totalQ - answeredCount);
    const completionPct = totalQ > 0 ? Math.round((answeredCount / totalQ) * 100) : 0;
    const correctRatio = totalQ > 0 ? Math.min(1, correctCount / totalQ) : 0;
    const wrongRatio = totalQ > 0 ? Math.min(1 - correctRatio, wrongCount / totalQ) : 0;
    const answeredRatio = totalQ > 0 ? Math.min(1, answeredCount / totalQ) : 0;
    const headRatio = totalQ > 0 ? Math.min(1, (epQuizSession.idx + 1) / totalQ) : 0;

    const isExam = epQuizSession.mode === "exam";
    const timerSec = isExam ? epQuizSession.remainingSec : epQuizSession.elapsedSec;
    const timerCls = isExam && !epQuizSession.submitted
      ? timerSec <= 60 ? "is-critical" : timerSec <= 300 ? "is-warn" : ""
      : "";

    const lessons = EXAM_PREP_LESSONS[epQuizSession.subjectId] || [];
    const lNum = resolveMcqLessonNum(q, lessons);
    const matchedLesson = lNum > 0 ? lessons.find((l) => l.num === lNum) : null;
    const topicLabel = matchedLesson ? matchedLesson.title : (q.source || q.deckTag || "Ngân hàng câu hỏi");

    const prevChipHtml = it.prevAttempt
      ? `<span class="ep-session-prev-chip ${it.prevAttempt.lastCorrect ? "is-ok" : "is-bad"}">Lần trước chọn ${M.escapeHtml(it.prevAttempt.lastAnswer || "?")} (${it.prevAttempt.lastCorrect ? "đúng" : "sai"})</span>`
      : "";

    const stemRawHtml = renderRichHtmlWithMedia(q.question, epQuizSession.subjectId, q.imageFile);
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

    const navFilter = epQuizSession.navFilter || "all";
    const navDotsHtml = epQuizSession.items
      .map((x, idx) => {
        const xQp = epProgress.qProgress[x.q.id] || {};
        if (navFilter === "unanswered" && x.chosenOrigKey) return "";
        if (navFilter === "flagged" && !xQp.flagged) return "";
        let cls = "ep-quiz-nav-dot";
        if (idx === epQuizSession.idx) cls += " is-current";
        if (x.revealed) cls += x.chosenOrigKey === x.q.correctAnswer ? " is-ok" : x.chosenOrigKey ? " is-bad" : "";
        else if (x.chosenOrigKey) cls += " is-answered";
        if (xQp.flagged) cls += " has-flag";
        return `<button type="button" class="${cls}" data-quiz-jump="${idx}" aria-label="Câu ${idx + 1}">${idx + 1}</button>`;
      })
      .join("") || `<div class="ep-nav-empty">Không có câu nào khớp bộ lọc</div>`;

    const isLast = epQuizSession.idx + 1 >= totalQ;
    const primaryNextHtml = isLast
      ? isExam && !epQuizSession.submitted
        ? `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-submit">Nộp bài →</button>`
        : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-finish">Hoàn thành →</button>`
      : `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-quiz-next">Câu tiếp theo →</button>`;

    const showPracticeSegments = !isExam || epQuizSession.submitted;
    const accuracyChipHtml = !isExam && answeredCount > 0
      ? `<span class="ep-prog-acc num-tabular"><span class="ep-prog-acc-dot" aria-hidden="true"></span>${correctCount} đúng · ${wrongCount} sai</span>`
      : "";
    const remainingLabel = remainingCount === 0 ? "Đã xong" : `Còn ${remainingCount} câu`;

    root.innerHTML = `
      <div class="ep-session-shell" role="dialog" aria-modal="true" aria-label="Phiên làm bài">
        <header class="ep-session-topbar">
          <div class="ep-session-top-left">
            <button type="button" class="ep-session-back-btn" id="btn-ep-quiz-exit">← Thoát</button>
            <span class="ep-session-mode-pill">${M.escapeHtml(epQuizSession.subjectTitle)} · ${modeLabel}</span>
          </div>

          <div class="ep-session-top-center">
            <div class="ep-session-prog-pill">
              <div class="ep-session-prog-meta num-tabular">
                <span class="ep-prog-counter">
                  <strong>Câu ${epQuizSession.idx + 1}</strong><span class="ep-prog-total"> / ${totalQ}</span>${epQuizSession.submitted ? `<span class="ep-prog-score"> · ${correctCount}/${totalQ} (${((correctCount / totalQ) * 10).toFixed(1)}đ)</span>` : ""}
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
                      <button type="button" class="ep-session-tool-btn ${epQuizSession.showNoteBox || qp.note ? "is-noted" : ""}" id="btn-ep-quiz-note" title="Ghi chú cá nhân (N)">📝 Ghi chú</button>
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
                    epQuizSession.showNoteBox || qp.note || q.myNote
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
                <button type="button" class="btn btn-sm" id="btn-ep-quiz-prev" ${epQuizSession.idx === 0 ? "disabled" : ""}>← Câu trước</button>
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
                  isExam && !epQuizSession.submitted
                    ? `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-submit">Nộp bài (${answeredCount}/${totalQ})</button>`
                    : `<button type="button" class="btn btn-primary ep-rail-cta" id="btn-ep-quiz-finish">Hoàn thành &amp; Xem thống kê</button>`
                }
              </div>
            </aside>
          </div>
        </div>
        ${
          epZoomedImageSrc
            ? `<div class="ep-img-lightbox" id="ep-img-lightbox" role="dialog" aria-modal="true" aria-label="Phóng to hình ảnh">
                 <img src="${M.escapeHtml(epZoomedImageSrc)}" alt="Hình minh họa phóng to" />
               </div>`
            : ""
        }
      </div>
    `;

    if (epQuizSession.lastAnimDir !== 0 && !M.prefersReducedMotion()) {
      const qWrap = document.getElementById("ep-session-qwrap");
      const dir = epQuizSession.lastAnimDir;
      epQuizSession.lastAnimDir = 0;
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

function renderExamPrepWrongReviewView(subject, lessons) {
  const bank = ExamPrepBank.getSubjectData(subject.id);
  const mcqs = bank.mcqs || [];
  const today = M.getTodayISO();
  const dailyLimit = examPrepOptions.dailyNewLimit || 20;

  let reviewDue = 0;
  let newDue = 0;
  let unseenCount = 0;
  let learningCount = 0;
  let reviewingCount = 0;
  let masteredCount = 0;

  mcqs.forEach((q) => {
    const p = epProgress.qProgress[q.id];
    if (!p || !p.attempts) {
      unseenCount++;
      return;
    }
    if (!p.lastCorrect || p.flagged) {
      const iv = p.srs ? p.srs.intervalDays || 0 : 0;
      if (iv === 0) newDue++;
      else if (!p.srs.dueDate || p.srs.dueDate <= today) reviewDue++;
    }
    const iv = p.srs ? p.srs.intervalDays || 0 : 0;
    if (iv === 0) learningCount++;
    else if (iv < 14) reviewingCount++;
    else masteredCount++;
  });

  newDue = Math.min(newDue, dailyLimit);
  const totalDue = reviewDue + newDue;
  const totalCards = mcqs.length;
  const doneRatio = totalCards > 0 ? Math.min(1, (totalCards - totalDue) / totalCards) : 0;
  const circumference = 276.46;
  const offset = totalDue === 0 ? circumference : circumference * (1 - doneRatio);

  const getShortLessonLabel = (l) => {
    if (/^phụ lục/i.test(l.title)) return "Phụ lục";
    const m = /^(Bài\s*\d+)/i.exec(l.title);
    return m ? m[1] : l.title;
  };

  return `
    <div class="ep-sr-wrap">
      <section class="ep-ws-card ep-sr-hero">
        <div class="ep-sr-ring-wrap">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle class="ep-sr-ring-track" cx="50" cy="50" r="44"></circle>
            <circle class="ep-sr-ring-fill" cx="50" cy="50" r="44" stroke-dasharray="${circumference}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div class="ep-sr-ring-center">
            <strong>${totalDue}</strong>
            <span>còn lại</span>
          </div>
        </div>
        <div class="ep-sr-hero-body">
          <div class="ep-ws-card-title">HÔM NAY</div>
          <p class="ep-sr-headline num-tabular">Hôm nay cần ôn ${totalDue} câu.</p>
          <div class="ep-sr-pills">
            <span class="ep-sr-pill is-blue">${reviewDue} đến hạn ôn lại</span>
            <span class="ep-sr-pill is-amber">${newDue} câu mới · tối đa ${dailyLimit}/ngày</span>
          </div>
          <button type="button" class="btn ep-start-btn" id="btn-ep-start-sr" ${totalDue === 0 ? "disabled" : ""}>Bắt đầu ôn · ${totalDue} câu →</button>
        </div>
      </section>

      <div class="ep-sr-mid-grid">
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">LỊCH ÔN 14 NGÀY TỚI</h3>
          <div class="ep-empty-box" style="margin-top: 0.85rem; padding: 2.2rem 1rem;">
            Chưa có câu nào được hẹn ôn. Ôn xong lượt đầu, lịch các ngày tới sẽ hiện ở đây.
          </div>
        </section>

        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">MỨC ĐỘ NHỚ · 0 CÂU</h3>
          <div class="ep-sr-legend">
            <span><i style="background:#f59e0b"></i> Chưa ôn <strong>0</strong></span>
            <span><i style="background:#f87171"></i> Đang học lại <strong>0</strong></span>
            <span><i style="background:#38bdf8"></i> Đang nhớ <strong>0</strong></span>
            <span><i style="background:#4ade80"></i> Nhớ chắc <strong>0</strong></span>
          </div>
          ${
            lessons.length > 0
              ? `<div class="ep-sr-mem-list">
                  ${lessons
                    .map(
                      (l) => `
                    <div class="ep-sr-mem-row" title="${M.escapeHtml(l.title)} · Chưa ôn: 0, Học lại: 0, Đang nhớ: 0, Nhớ chắc: 0">
                      <span>${M.escapeHtml(getShortLessonLabel(l))}</span>
                      <div class="ep-sr-mem-bar"></div>
                      <span class="num-tabular" style="text-align:right;color:var(--text-muted);">0</span>
                    </div>
                  `
                    )
                    .join("")}
                </div>`
              : `<div class="ep-empty-box">Chưa có danh sách bài học cho môn này.</div>`
          }
        </section>
      </div>

      <section class="ep-ws-card">
        <h3 class="ep-ws-card-title">CÁCH HOẠT ĐỘNG</h3>
        <div class="ep-sr-how-grid">
          <div class="ep-sr-how-item">
            <span class="ep-sr-how-icon" style="color:var(--amber-accent);">⚠</span>
            <div>
              <strong>Sai hoặc đánh dấu là vào hàng</strong>
              <p>Câu bạn làm sai hay đánh dấu ở bất kỳ đâu sẽ vào đây. Mỗi ngày mở thêm một số câu mới để hàng ôn không dồn quá tải.</p>
            </div>
          </div>
          <div class="ep-sr-how-item">
            <span class="ep-sr-how-icon" style="color:#818cf8;">☑</span>
            <div>
              <strong>Làm lại rồi tự chấm</strong>
              <p>Chọn sai thì tính là Quên. Chọn đúng thì bấm mức bạn nhớ: Nhớ một phần, Nhớ có cố gắng hay Rất dễ nhớ. Mỗi nút ghi sẵn bao lâu nữa câu quay lại.</p>
            </div>
          </div>
          <div class="ep-sr-how-item">
            <span class="ep-sr-how-icon" style="color:var(--brand-primary);">〰</span>
            <div>
              <strong>Nhớ càng chắc, lần sau càng xa</strong>
              <p>Khoảng ôn giãn dần, ví dụ 1 ngày, 4 ngày, 2 tuần, 1 tháng, để bạn ôn đúng lúc sắp quên. Làm sai câu đó ở Luyện tập hay Thi thử thì nó đến hạn lại ngay. Môn có ngày thi thì không câu nào hẹn sau ngày thi.</p>
            </div>
          </div>
        </div>
      </section>

      <div class="ep-sr-stepper-bar">
        <strong>Câu mới mỗi ngày</strong>
        <div class="ep-sr-stepper">
          <button type="button" data-ep-daily-step="-5" aria-label="Giảm giới hạn mỗi ngày">−</button>
          <span id="ep-daily-limit-val">${dailyLimit}</span>
          <button type="button" data-ep-daily-step="5" aria-label="Tăng giới hạn mỗi ngày">+</button>
        </div>
        <span>Câu đến hạn ôn lại luôn được ôn hết, không tính vào giới hạn này.</span>
      </div>
    </div>
  `;
}

function renderExamPrepStatsView(subject, lessons) {
  const subTabs = [
    { id: "overview", label: "Tổng quan" },
    { id: "weak", label: "Chỗ yếu" },
    { id: "by_exam", label: "Theo đề" },
    { id: "history", label: "Lịch sử" }
  ];
  const totalQ = Number(subject.questions) || 0;
  const circumference = 276.46;

  let bodyHtml = "";
  if (examPrepStatsSubTab === "overview") {
    bodyHtml = `
      <p class="ep-stats-caption">Tính theo lần làm gần nhất của mỗi câu. Thi thử được ghi điểm sau khi nộp bài, luyện tập được ghi ngay khi chọn đáp án.</p>
      <div class="ep-stats-hero-grid">
        <section class="ep-ws-card ep-stats-ring-card">
          <div class="ep-sr-ring-wrap">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle class="ep-sr-ring-track" cx="50" cy="50" r="44"></circle>
              <circle class="ep-sr-ring-fill" cx="50" cy="50" r="44" stroke-dasharray="${circumference}" stroke-dashoffset="${circumference}"></circle>
            </svg>
            <div class="ep-sr-ring-center"><strong>0%</strong></div>
          </div>
          <div>
            <div class="num-tabular" style="font-size:1.85rem;color:var(--text-primary);">0 <span style="font-size:1rem;color:var(--text-muted);font-weight:600;">/ ${totalQ}</span></div>
            <div style="font-size:0.84rem;color:var(--text-secondary);">câu đã làm</div>
            <div class="num-tabular" style="font-size:0.8rem;color:var(--text-muted);margin-top:0.2rem;font-weight:500;">còn ${totalQ} câu chưa làm</div>
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="ep-stats-mini-grid">
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val" style="color:var(--brand-primary);">0%</div>
              <div class="ep-ws-kpi-label">đúng ở lần gần nhất</div>
            </div>
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val" style="color:var(--rose-accent);">0</div>
              <div class="ep-ws-kpi-label">câu đang sai</div>
            </div>
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val">—</div>
              <div class="ep-ws-kpi-label">điểm TB 5 lần thi gần nhất</div>
            </div>
          </div>

          <section class="ep-ws-card" style="padding:0.95rem 1.1rem;">
            <h3 class="ep-ws-card-title">BÀI CẦN ÔN NHẤT</h3>
            <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.45rem;">Chưa có dữ liệu làm bài. Bấm một bài sau khi làm để luyện ngay các câu chưa đúng.</div>
          </section>
        </div>
      </div>

      <div class="ep-sr-mid-grid">
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">ĐỘ CHÍNH XÁC MỖI LƯỢT CHỌN</h3>
          <div class="ep-stats-3col">
            <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">Hôm nay · đúng 0/0 lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">7 ngày qua · đúng 0/0 lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">-</strong><div class="ep-ws-kpi-label">Từ trước đến nay · 0/0 lượt</div></div>
          </div>
          <div class="ep-lesson-footnote" style="margin-top:0.6rem;">Tính mọi lượt chọn, kể cả làm lại. Theo từng bài: xem mục Chỗ yếu.</div>
        </section>

        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">THỜI GIAN MỖI CÂU</h3>
          <div class="ep-stats-3col">
            <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Trung bình · 0 lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Khi làm đúng · 0 lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">0 giây</strong><div class="ep-ws-kpi-label">Khi làm sai · 0 lượt</div></div>
          </div>
          <div class="ep-lesson-footnote" style="margin-top:0.6rem;">Từ lúc câu hiện ra đến khi chọn đáp án.</div>
        </section>
      </div>
    `;
  } else if (examPrepStatsSubTab === "weak") {
    const metrics = [
      { id: "wrong", label: "Câu đang sai", desc: "Số câu mà lần làm gần nhất bạn trả lời sai." },
      { id: "accuracy", label: "Tỷ lệ đúng", desc: "Tỷ lệ câu trả lời đúng theo từng bài." },
      { id: "turn_acc", label: "Chính xác mỗi lượt", desc: "Tỷ lệ chọn đúng tính trên mọi lượt làm." },
      { id: "time", label: "Thời gian mỗi câu", desc: "Thời gian trung bình mỗi câu theo bài." }
    ];
    const activeMetric = metrics.find((m) => m.id === examPrepWeakMetric) || metrics[0];
    bodyHtml = `
      <section class="ep-ws-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
          <h3 class="ep-ws-card-title">THEO BÀI</h3>
          <div class="ep-filter-pills">
            ${metrics.map((m) => `<button type="button" class="ep-filter-pill ${examPrepWeakMetric === m.id ? "active" : ""}" data-ep-weak-metric="${m.id}">${m.label}</button>`).join("")}
          </div>
        </div>
        <p class="ep-stats-caption" style="margin-top:0.45rem;">${activeMetric.desc}</p>
        ${
          lessons.length > 0
            ? `<div class="ep-lesson-list" style="margin-top:0.65rem;">
                ${lessons
                  .map(
                    (l) => `
                  <div class="ep-lesson-row">
                    <div class="ep-lesson-row-title">${M.escapeHtml(l.title)}</div>
                    <div class="ep-lesson-row-bar"><span style="width:0%"></span></div>
                    <div class="ep-lesson-row-num num-tabular">0</div>
                    <div class="ep-lesson-row-pct num-tabular">${examPrepWeakMetric === "time" ? "0s" : "0%"}</div>
                  </div>
                `
                  )
                  .join("")}
              </div>`
            : `<div class="ep-empty-box" style="margin-top:0.75rem;">Chưa có danh sách bài học cho môn này.</div>`
        }
      </section>

      <div class="ep-sr-mid-grid">
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">CÂU SAI NHIỀU LẦN NHẤT</h3>
          <div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có câu nào sai nhiều lần.</div>
          <button type="button" class="btn btn-primary btn-sm" disabled>Luyện 10 câu này</button>
        </section>
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">CÂU TỐN THỜI GIAN NHẤT</h3>
          <div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có dữ liệu thời gian trả lời câu hỏi.</div>
          <button type="button" class="btn btn-primary btn-sm" disabled>Luyện 10 câu này</button>
        </section>
      </div>
    `;
  } else if (examPrepStatsSubTab === "by_exam") {
    bodyHtml = `
      <section class="ep-ws-card">
        <h3 class="ep-ws-card-title">ĐIỂM CÁC LẦN THI THỬ</h3>
        <div class="ep-empty-box" style="margin-top:0.75rem;padding:2.2rem 1rem;">Chưa có lượt thi thử nào để vẽ biểu đồ điểm (thang 0–10).</div>
      </section>
      <section class="ep-ws-card">
        <h3 class="ep-ws-card-title">THEO ĐỀ</h3>
        <div class="ep-table-wrap" style="margin-top:0.65rem;">
          <table class="ep-table">
            <thead><tr><th>ĐỀ</th><th>SỐ CÂU</th><th>ĐÃ LÀM</th><th>ĐÚNG</th><th></th></tr></thead>
            <tbody><tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.4rem;">Chưa có đề nào cho môn này.</td></tr></tbody>
          </table>
        </div>
      </section>
    `;
  } else {
    bodyHtml = `
      <section class="ep-ws-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
          <div class="ep-filter-pills">
            ${[
              { id: "all", label: "Tất cả (0)" },
              { id: "exam", label: "Thi thử (0)" },
              { id: "practice", label: "Luyện tập (0)" }
            ]
              .map((f) => `<button type="button" class="ep-filter-pill ${examPrepHistoryFilter === f.id ? "active" : ""}" data-ep-hist-filter="${f.id}">${f.label}</button>`)
              .join("")}
          </div>
          <button type="button" class="btn btn-sm" data-ep-quick="import-session">Nhập phiên được chia sẻ</button>
        </div>
        <div class="ep-table-wrap" style="margin-top:0.85rem;">
          <table class="ep-table">
            <thead><tr><th>THỜI GIAN</th><th>LOẠI</th><th>KẾT QUẢ</th><th>LÀM TRONG</th><th></th></tr></thead>
            <tbody><tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.6rem;">Chưa có lịch sử làm bài nào.</td></tr></tbody>
          </table>
        </div>
      </section>
    `;
  }

  return `
    <div class="ep-stats-wrap">
      <div class="ep-stats-subnav" role="tablist" aria-label="Mục thống kê">
        <span class="ep-stats-indicator" aria-hidden="true"></span>
        ${subTabs.map((t) => `<button type="button" class="ep-stats-subtab ${examPrepStatsSubTab === t.id ? "active" : ""}" data-ep-stats-tab="${t.id}">${t.label}</button>`).join("")}
      </div>
      ${bodyHtml}
      ${renderEpBackupCenterHtml(subject)}
    </div>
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
  const lastBackupRel = formatEpRelativeTime(epSyncMeta.lastBackupAt);
  const daysSinceBackup = epSyncMeta.lastBackupAt
    ? (Date.now() - Date.parse(epSyncMeta.lastBackupAt)) / 86400000
    : Infinity;
  const hasAnyData = epBankCache.size > 0 || (epProgress.sessions || []).length > 0 || Object.keys(epProgress.qProgress || {}).length > 0;
  const needsBackupWarn = hasAnyData && (!epSyncMeta.lastBackupAt || daysSinceBackup >= 3 || (epSyncMeta.sessionsSinceBackup || 0) >= 5);

  const hasGist = Boolean(M.syncCfg.token && M.syncCfg.gistId);
  const lastGistRel = formatEpRelativeTime(epSyncMeta.lastSyncedAt);
  const gistStatusText = hasGist
    ? epSyncMeta.pendingPush
      ? "Đang có thay đổi Tab 9 chờ đẩy lên Gist"
      : lastGistRel
      ? `Đã đồng bộ Gist Tab 9 · ${lastGistRel}`
      : `Đã kết nối Gist (${M.EP_GIST_FILENAME})`
    : "Chưa kết nối GitHub Gist (cài đặt tại mục Đồng bộ Cloud)";

  const p = epPendingJsonPreview;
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

  const undoHtml = epUndoSnapshot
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
          ${epSyncMeta.sessionsSinceBackup > 0 ? ` · ${epSyncMeta.sessionsSinceBackup} phiên mới` : ""}
        </span>
      </div>

      <div class="ep-backup-gist-strip">
        <div class="ep-backup-gist-info">
          <span class="ep-backup-gist-dot ${hasGist ? (epSyncMeta.pendingPush ? "is-pending" : "is-ok") : ""}" aria-hidden="true"></span>
          <span class="num-tabular">${M.escapeHtml(gistStatusText)}</span>
        </div>
        ${
          hasGist
            ? `<div class="ep-backup-gist-btns">
                 <button type="button" class="btn btn-sm" id="btn-ep-gist-push">↑ Đẩy Tab 9 lên Cloud</button>
                 <button type="button" class="btn btn-sm" id="btn-ep-gist-pull">↓ Tải Tab 9 từ Cloud</button>
               </div>`
            : ""
        }
      </div>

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
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  const glands = EXAM_PREP_GLANDS[subject.id] || [];
  const live = getSubjectLiveSummary(subject);
  const totalQuestions = subject.isOsce ? subject.cases || 0 : live.totalMcq || subject.questions || 0;
  const totalExams = subject.exams || 0;
  const unitLabel = subject.isOsce ? "ca" : "câu";

  const subtitleText = subject.isOsce
    ? `${examPrepYear} · 0 ca · 0 trạm`
    : `${examPrepYear} · ${totalQuestions} câu · ${totalExams} đề · ${live.totalCards} thẻ Anki`;

  const schedDetail = M.resolveSubjectSchedule(subject);
  const cdDetail = !subject.completed ? schedDetail.countdown : null;
  const isDetailDone = schedDetail.isCompleted;
  const dateBtnLabel = schedDetail.examDateLabel || "Chưa có lịch · Đặt ngày";
  const dateBtnHtml = `<button type="button" class="ep-ws-date-edit-btn" data-ep-edit-date="${M.escapeHtml(subject.id)}" title="Bấm để sửa ngày giờ thi riêng cho Tab 9">${M.escapeHtml(dateBtnLabel)}</button>`;
  const datePopoverHtml =
    examPrepEditingDateSubjectId === subject.id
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
    { id: "anki", icon: "❏", label: "Anki", badge: live.totalCards > 0 ? live.dueCardsCount : undefined },
    { id: "wrong", icon: "↺", label: "Ôn tập câu sai", badge: live.dueWrongCount },
    { id: "exam", icon: "⏱", label: "Thi thử" },
    { id: "stats", icon: "📊", label: "Thống kê" }
  ];

  const modeDescMap = {
    practice: "Luyện tập: chọn xong là hiện đáp án, giải thích và nguồn slide ngay. Đổi chế độ ở thanh tab phía trên.",
    anki: "Anki: ôn thẻ ghi nhớ theo thuật toán lặp lại ngắt quãng.",
    wrong: "Ôn tập câu sai: tập trung các câu làm sai hoặc đã đánh dấu gần đây.",
    exam: "Thi thử: làm hết rồi nộp bài, đáp án hiện một lần lúc chấm điểm. Đổi chế độ ở thanh tab phía trên.",
    stats: "Thống kê: theo dõi tỷ lệ đúng, tốc độ làm bài và tiến độ từng chuyên đề."
  };

  const modeTabsHtml = modeTabs
    .map(
      (m) => `
    <button type="button" class="ep-mode-tab ${examPrepMode === m.id ? "active" : ""}" data-ep-mode="${m.id}">
      <span aria-hidden="true">${m.icon}</span>
      <span>${m.label}</span>
      ${typeof m.badge === "number" ? `<span class="ep-mode-badge mono">${m.badge}</span>` : ""}
    </button>
  `
    )
    .join("");

  const filteredLessons = examPrepSearch.trim()
    ? lessons.filter((l) => l.title.toLowerCase().includes(examPrepSearch.trim().toLowerCase()))
    : lessons;

  const getShortLessonLabel = (l) => {
    if (/^phụ lục/i.test(l.title)) return "Phụ lục";
    const m = /^(Bài\s*\d+)/i.exec(l.title);
    return m ? m[1] : l.title;
  };

  const bankMcqs = ExamPrepBank.getSubjectData(subject.id).mcqs || [];
  const unassignedCount = bankMcqs.filter((q) => !q.skipLessonMatch && resolveMcqLessonNum(q, lessons) === 0).length;
  const lessonStatsMap = new Map(lessons.map((l) => [l.num, getLessonLiveStats(subject, l)]));
  const selectedLessonsTotal = lessons
    .filter((l) => examPrepSelectedLessons.has(l.num))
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
    const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
    const grp = q.examGroup || (/pretest/i.test(deckName) ? "pretest" : /slide/i.test(deckName) ? "slide" : /đề thi|cuối kỳ|giữa kỳ/i.test(deckName) ? "past" : "other");
    const mapKey = `${grp}::${deckName}`;
    if (!allDecksMap.has(mapKey)) {
      allDecksMap.set(mapKey, { key: mapKey, name: deckName, group: grp, lessonNum: q.lessonNum || 0, total: 0, done: 0, correct: 0 });
    }
    const d = allDecksMap.get(mapKey);
    d.total++;
    const qp = epProgress.qProgress[q.id];
    if (qp && qp.attempts > 0) {
      d.done++;
      if (qp.lastCorrect) d.correct++;
    }
  });
  const allDecksList = Array.from(allDecksMap.values()).map((d) => ({
    ...d,
    status: d.done === 0 ? "todo" : d.done >= d.total ? "done" : "doing"
  }));
  const searchQ = (examPrepSearch || "").trim().toLowerCase();
  const visibleDecks = allDecksList.filter((d) => {
    if (examPrepFilter !== "all" && d.status !== examPrepFilter) return false;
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
    .filter((d) => examPrepSelectedDecks.has(d.name))
    .reduce((acc, d) => acc + d.total, 0);

  const step2Html =
    examPrepSource === "by_lesson"
      ? `
      <div class="ep-step-head" style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">
        <div class="ep-step-title-wrap">
          <span class="ep-step-num">2</span>
          <span class="ep-step-title">BÀI</span>
        </div>
        <div style="display:inline-flex;align-items:center;gap:0.65rem;">
          <span class="ep-selection-info num-tabular">${examPrepSelectedLessons.size}/${lessons.length} bài · ${selectedLessonsTotal} câu</span>
          ${lessons.length > 0 ? `<button type="button" class="ep-select-all-link" id="btn-ep-select-all-lessons">${examPrepSelectedLessons.size === lessons.length ? "Bỏ chọn" : "Chọn tất cả"}</button>` : ""}
        </div>
      </div>
      ${assignBarHtml}
      ${
        filteredLessons.length > 0
          ? `<div class="ep-lesson-tiles">
              ${filteredLessons
                .map((l) => {
                  const checked = examPrepSelectedLessons.has(l.num);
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
        <span class="ep-selection-info num-tabular">${examPrepSelectedDecks.size > 0 ? `Đã chọn ${examPrepSelectedDecks.size} đề · ${selectedDecksTotal} câu` : `Chưa chọn đề nào (${allDecksList.length} đề khả dụng)`}</span>
        <div class="ep-search-box">
          <span aria-hidden="true">🔍</span>
          <input type="search" id="ep-ws-search" value="${M.escapeHtml(examPrepSearch)}" placeholder="Tìm đề..." aria-label="Tìm đề" />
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
                `<button type="button" class="ep-filter-pill ${examPrepFilter === f.id ? "active" : ""}" data-ep-filter="${f.id}">${f.label} <span class="mono">${f.count}</span></button>`
            )
            .join("")}
        </div>
        <button type="button" class="ep-select-all-link" id="btn-ep-select-all">${visibleDecks.length > 0 && visibleDecks.every((d) => examPrepSelectedDecks.has(d.name)) ? "Bỏ chọn tất cả" : "Chọn tất cả đề đang hiện"}</button>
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
            const isOpen = Boolean(examPrepOpenGroups[g.id]);
            const missingPretestLessons =
              g.id === "pretest" && subject.id === "y3-co-xuong-khop" && lessons.length > 0
                ? lessons.filter((l) => !groupDecks.some((d) => d.lessonNum === l.num) && (!searchQ || l.title.toLowerCase().includes(searchQ)))
                : [];
            const decksBodyHtml =
              groupDecks.length > 0 || missingPretestLessons.length > 0
                ? `<div class="ep-exam-deck-list">
                    ${groupDecks
                      .map((d) => {
                        const checked = examPrepSelectedDecks.has(d.name);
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
            const allGroupSelected = groupDecks.length > 0 && groupDecks.every((d) => examPrepSelectedDecks.has(d.name));
            const someGroupSelected = groupDecks.some((d) => examPrepSelectedDecks.has(d.name));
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
          <div class="ep-gland-diagram">${renderEndocrineMapSvg(examPrepSelectedGland)}</div>
          <div class="ep-gland-list">
            ${glands
              .map((g) => {
                const active = examPrepSelectedGland === g.id;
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

  const selStats = computeExamPrepSelectionStats(subject);

  return `
    <div class="ep-workspace" data-theme="${M.escapeHtml(subject.theme || "amber")}">
      <div class="ep-ws-header">
        <div class="ep-ws-header-left">
          <button type="button" class="ep-ws-back-btn" id="btn-ep-back" aria-label="Quay lại danh sách môn">‹</button>
          <div class="ep-ws-subject-icon">${getExamPrepIconSvg(subject.icon)}</div>
          <div>
            <h1 class="ep-ws-title">${M.escapeHtml(subject.title)}</h1>
            <div class="ep-ws-subtitle">${M.escapeHtml(subtitleText)}</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
          ${examPrepMode === "anki" ? `<button type="button" class="btn btn-sm" id="btn-ep-header-import" title="Nhập file .tsv hoặc .zip từ Notion-to-Anki">📥 Nhập .tsv / .zip</button>` : ""}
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
        examPrepMode === "wrong"
          ? renderExamPrepWrongReviewView(subject, lessons)
          : examPrepMode === "stats"
            ? renderExamPrepStatsView(subject, lessons)
            : examPrepMode === "anki"
              ? renderExamPrepAnkiView(subject)
              : `

      ${
        examPrepMode === "practice"
          ? `
        <div class="ep-practice-extras is-entering">
          <section class="ep-ws-card">
            <div class="ep-roadmap-head">
              <h2 class="ep-ws-card-title">LỘ TRÌNH TỚI NGÀY THI</h2>
              <span class="ep-roadmap-days-left num-tabular">${isDetailDone ? "✓ Đã thi xong" : cdDetail ? `Còn ${M.escapeHtml(cdDetail.label)}` : "Chưa có lịch thi"}</span>
            </div>
            <div class="ep-roadmap-grid">
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val">0</div>
                <div class="ep-roadmap-label">câu mới hôm nay</div>
              </div>
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val">0</div>
                <div class="ep-roadmap-label">câu đến hạn ôn</div>
              </div>
              <div class="ep-roadmap-box">
                <div class="ep-roadmap-val">0</div>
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
              <button type="button" class="btn ep-roadmap-cta" data-ep-quick="today-roadmap">Làm 0 câu đầu của hôm nay</button>
            </div>
          </section>

          <div>
            <h3 class="ep-quick-heading">LUYỆN NHANH MỘT CHẠM</h3>
            <div class="ep-quick-cards">
              <button type="button" class="ep-quick-card" data-ep-quick="wrong">
                <span class="ep-quick-card-icon is-rose" aria-hidden="true">✕</span>
                <span class="ep-quick-card-body">
                  <strong>Sửa câu đang sai</strong>
                  <small class="num-tabular">0 trong 0 câu đang sai</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
              <button type="button" class="ep-quick-card" data-ep-quick="weakest">
                <span class="ep-quick-card-icon is-amber" aria-hidden="true">⚠</span>
                <span class="ep-quick-card-body">
                  <strong>Bài yếu nhất: —</strong>
                  <small class="num-tabular">Chưa có dữ liệu làm bài</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
              <button type="button" class="ep-quick-card" data-ep-quick="unseen">
                <span class="ep-quick-card-icon is-blue" aria-hidden="true">✦</span>
                <span class="ep-quick-card-body">
                  <strong>Câu chưa làm</strong>
                  <small class="num-tabular">0 trong 0 câu chưa làm</small>
                </span>
                <span class="ep-quick-card-chev" aria-hidden="true">›</span>
              </button>
            </div>
          </div>
        </div>
      `
          : ""
      }

      <div class="ep-ws-grid">
        <div class="ep-ws-col-left">
          <section class="ep-ws-card">
            <div class="ep-ws-card-head">
              <div>
                <h2 class="ep-ws-card-title">TẠO BÀI LÀM</h2>
                <p class="ep-ws-card-desc">${M.escapeHtml(modeDescMap[examPrepMode] || modeDescMap.exam)}</p>
              </div>
              <button type="button" class="btn btn-sm" id="btn-ep-collapse-builder">${examPrepBuilderCollapsed ? "⇄ Mở rộng" : "⇄ Thu gọn"}</button>
            </div>

            ${
              examPrepBuilderCollapsed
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
                  <button type="button" class="ep-source-card ${examPrepSource === "by_lesson" ? "active" : ""}" data-ep-source="by_lesson">
                    <span class="ep-source-icon" aria-hidden="true">◫</span>
                    <span>
                      <strong>Theo bài</strong>
                      <small>Chọn bài, trộn đều câu</small>
                    </span>
                  </button>
                  <button type="button" class="ep-source-card ${examPrepSource === "by_exam" ? "active" : ""}" data-ep-source="by_exam">
                    <span class="ep-source-icon" aria-hidden="true">📄</span>
                    <span>
                      <strong>Theo đề</strong>
                      <small>Làm lại đề đã có</small>
                    </span>
                  </button>
                  <button type="button" class="ep-source-card full ${examPrepSource === "like_real" ? "active" : ""}" data-ep-source="like_real">
                    <span class="ep-source-icon" aria-hidden="true">🎓</span>
                    <span>
                      <strong>Như đề thật</strong>
                      <small>Cùng số câu, cùng tỷ trọng từng bài như đề các khóa trước</small>
                    </span>
                  </button>
                </div>

                <div class="ep-or-divider"><span>Hoặc ôn lại</span></div>

                <div class="ep-quick-review-grid">
                  <button type="button" class="ep-quick-pill is-rose" data-ep-quick="wrong"><span>⊗ Đang sai</span><strong class="num-tabular">0</strong></button>
                  <button type="button" class="ep-quick-pill is-amber" data-ep-quick="flagged"><span>⚑ Đánh dấu</span><strong class="num-tabular">0</strong></button>
                  <button type="button" class="ep-quick-pill is-blue" data-ep-quick="notes"><span>💬 Có ghi chú</span><strong class="num-tabular">0</strong></button>
                  <button type="button" class="ep-quick-pill" data-ep-quick="unseen"><span>🕒 Chưa làm</span><strong class="num-tabular">0</strong></button>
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
                  const curQ = maxQ === 0 ? 0 : examPrepQuestionLimit > 0 ? Math.min(examPrepQuestionLimit, maxQ) : maxQ;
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
                    examPrepMode === "practice"
                      ? ""
                      : `
                    <div class="ep-option-row">
                      <div>
                        <strong>Thời gian làm bài</strong>
                        <small>Để 0 nếu không giới hạn</small>
                      </div>
                      <div class="ep-time-input-wrap">
                        <input type="number" id="ep-opt-time" min="0" max="300" value="${examPrepOptions.timeLimit}" class="input-control num-tabular ep-time-input" aria-label="Thời gian làm bài (phút)" />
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
                    <input type="checkbox" id="ep-opt-shuffle-q" class="switch-input" ${examPrepOptions.shuffleQ ? "checked" : ""} />
                  </label>
                  <label class="ep-option-row ep-option-toggle">
                    <div>
                      <strong>Xáo trộn đáp án</strong>
                      <small>Trừ câu kiểu "A và B đúng"</small>
                    </div>
                    <input type="checkbox" id="ep-opt-shuffle-a" class="switch-input" ${examPrepOptions.shuffleA ? "checked" : ""} />
                  </label>
                  <label class="ep-option-row ep-option-toggle">
                    <div>
                      <strong>Ưu tiên câu cần ôn</strong>
                      <small>Câu sai, đánh dấu, chưa làm lên trước</small>
                    </div>
                    <input type="checkbox" id="ep-opt-prioritize" class="switch-input" ${examPrepOptions.prioritizeReview ? "checked" : ""} />
                  </label>
                </div>

                ${
                  examPrepOptions.prioritizeReview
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
                        const curVal = examPrepOptions[rule.key];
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
                      <input type="checkbox" id="ep-opt-only-priority" class="switch-input" ${examPrepOptions.onlyPriority ? "checked" : ""} />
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
                    <div class="ep-start-sub">${examPrepMode === "practice" ? "Luyện tập · hiện đáp án ngay sau mỗi câu" : `${examPrepMode === "exam" ? "Thi thử" : "Ôn tập"} · ${examPrepOptions.timeLimit > 0 ? `${examPrepOptions.timeLimit} phút` : "Không giới hạn"}`}</div>
                  </div>
                </div>
                <button type="button" class="btn btn-primary ep-start-btn" id="btn-ep-start-quiz" ${selStats.selectedCount === 0 ? "disabled" : ""}>${examPrepMode === "practice" ? "Bắt đầu luyện →" : "Bắt đầu thi →"}</button>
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

  const subjects = EXAM_PREP_CATALOG[examPrepYear] || [];
  if (examPrepActiveSubjectId) {
    const activeSub = subjects.find((s) => s.id === examPrepActiveSubjectId);
    if (activeSub) {
      root.innerHTML = renderExamPrepSubjectDetail(activeSub);
      if (typeof M.syncModeBarIndicator === "function") M.syncModeBarIndicator();
      if (typeof M.syncStatsSubIndicator === "function") M.syncStatsSubIndicator();
      M.ExamCountdownEngine.tick();
      return;
    }
    examPrepActiveSubjectId = null;
  }
  const isSubjectDone = (s) => M.resolveSubjectSchedule(s).isCompleted;
  const activeSubjects = subjects.filter((s) => !isSubjectDone(s));
  const completedSubjects = subjects.filter((s) => isSubjectDone(s));

  const yearPillsHtml = EXAM_PREP_YEARS.map((y) => {
    const count = (EXAM_PREP_CATALOG[y] || []).length;
    const isActive = y === examPrepYear;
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
         <div style="font-weight: 800; color: #f8fafc; font-size: 1.02rem; margin-bottom: 0.35rem;">Chưa có môn ôn tập cho ${M.escapeHtml(examPrepYear)}</div>
         <div style="font-size: 0.87rem; color: var(--text-muted);">Bạn có thể chọn <strong>Y3</strong> hoặc gửi thêm danh sách môn / bộ đề cho ${M.escapeHtml(examPrepYear)}.</div>
       </div>`;

  const completedSectionHtml = completedSubjects.length
    ? `
      <div class="exam-prep-divider-row">
        <button type="button" class="exam-prep-toggle-done" id="btn-ep-toggle-done">
          <span class="exam-prep-chevron ${examPrepShowCompleted ? "open" : ""}">›</span>
          <span>Đã thi xong</span>
        </button>
        <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 700;">${completedSubjects.length} môn</span>
      </div>
      ${examPrepShowCompleted ? `<div class="exam-prep-grid">${completedSubjects.map(renderExamPrepCard).join("")}</div>` : ""}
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
      this.M.state.activeVT = vt;
      const finishVtOpen = () => {
        if (this.M.state.activeVT === vt) this.M.state.activeVT = null;
        document.body.classList.remove("is-morphing-page");
        delete document.documentElement.dataset.vtDir;
        const ws = document.querySelector("#exam-prep-root .ep-workspace");
        if (ws) ws.style.viewTransitionName = "";
      };
      this.M.state.activeTimer = setTimeout(finishVtOpen, 480);
      vt.finished.finally(() => {
        if (this.M.state.activeTimer) {
          clearTimeout(this.M.state.activeTimer);
          this.M.state.activeTimer = null;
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

    this.M.state.prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("is-morphing-page");

    const shell = document.createElement("div");
    shell.className = "ep-flip-shell";
    shell.style.willChange = "transform, opacity";
    shell.innerHTML = `<div class="ep-flip-shell-head">${getExamPrepIconSvg(subject.icon)}<span>${M.escapeHtml(subject.title)}</span></div>`;
    const sx = rect.width / vw;
    const sy = rect.height / vh;
    const initTransform = `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${sx}, ${sy})`;
    shell.style.transform = initTransform;
    document.body.appendChild(shell);
    this.M.state.activeShell = shell;
    void shell.offsetWidth;

    const cleanup = () => {
      if (this.M.state.activeShell === shell) this.M.state.activeShell = null;
      if (this.M.state.activeTimer) {
        clearTimeout(this.M.state.activeTimer);
        this.M.state.activeTimer = null;
      }
      shell.style.willChange = "auto";
      shell.remove();
      document.body.classList.remove("is-morphing-page");
      document.body.style.overflow = this.M.state.prevOverflow || "";
    };
    this.M.state.activeTimer = setTimeout(cleanup, 520);

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (this.M.state.activeShell !== shell) return;
        const anim = shell.animate(
          [
            { transform: initTransform, opacity: 0.96 },
            { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 1 }
          ],
          { duration: 350, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" }
        );
        this.M.state.activeAnim = anim;
        this.M.state.activeRenderTimer = setTimeout(() => {
          this.M.state.activeRenderTimer = null;
          onRender();
          window.scrollTo(0, 0);
          const ws = document.querySelector("#exam-prep-root .ep-workspace");
          if (ws) ws.classList.add("ep-ws-reveal-stagger");
        }, 220);

        anim.onfinish = () => {
          const fade = shell.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-out" });
          this.M.state.activeFade = fade;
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
      this.M.state.activeVT = vt;
      const finishVtClose = () => {
        if (this.M.state.activeVT === vt) this.M.state.activeVT = null;
        document.body.classList.remove("is-morphing-page");
        delete document.documentElement.dataset.vtDir;
        document.querySelectorAll("[style*='ep-morph-shell']").forEach((el) => {
          el.style.viewTransitionName = "";
        });
      };
      this.M.state.activeTimer = setTimeout(finishVtClose, 380);
      vt.finished.finally(() => {
        if (this.M.state.activeTimer) {
          clearTimeout(this.M.state.activeTimer);
          this.M.state.activeTimer = null;
        }
        finishVtClose();
      });
      return;
    }

    this.M.state.prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.body.classList.add("is-morphing-page");
    const fadeOut = ws.animate([{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.985)" }], {
      duration: 90,
      easing: "ease-in"
    });
    this.M.state.activeFade = fadeOut;
    fadeOut.onfinish = () => {
      onRender();
      const targetBtn = document.querySelector(`#exam-prep-root button[data-ep-open="${subjectId}"]`);
      const targetCard = targetBtn ? targetBtn.closest(".exam-prep-card") : null;
      if (!targetCard) {
        document.body.classList.remove("is-morphing-page");
        document.body.style.overflow = this.M.state.prevOverflow || "";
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
      this.M.state.activeShell = shell;
      void shell.offsetWidth;

      const cleanup = () => {
        if (this.M.state.activeShell === shell) this.M.state.activeShell = null;
        if (this.M.state.activeTimer) {
          clearTimeout(this.M.state.activeTimer);
          this.M.state.activeTimer = null;
        }
        shell.style.willChange = "auto";
        shell.remove();
        document.body.classList.remove("is-morphing-page");
        document.body.style.overflow = this.M.state.prevOverflow || "";
      };
      this.M.state.activeTimer = setTimeout(cleanup, 340);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (this.M.state.activeShell !== shell) return;
          const anim = shell.animate(
            [
              { transform: "translate3d(0, 0, 0) scale(1, 1)", opacity: 0.92 },
              { transform: `translate3d(${rect.left}px, ${rect.top}px, 0) scale(${rect.width / vw}, ${rect.height / vh})`, opacity: 0 }
            ],
            { duration: 275, easing: "cubic-bezier(0.32, 0.72, 0, 1)" }
          );
          this.M.state.activeAnim = anim;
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
        examPrepYear = yearBtn.getAttribute("data-ep-year") || "Y3";
        examPrepActiveSubjectId = null;
        renderExamPrep();
        const grid = examPrepRoot.querySelector(".exam-prep-grid");
        if (grid) M.DepthTabPanel.reveal(grid);
        return;
      }
      if (e.target.closest("#btn-ep-toggle-done")) {
        examPrepShowCompleted = !examPrepShowCompleted;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-back")) {
        const prevId = examPrepActiveSubjectId;
        CardPageMorph.close(prevId, () => {
          examPrepActiveSubjectId = null;
          examPrepSelectedGland = null;
          examPrepSearch = "";
          renderExamPrep();
          window.scrollTo(0, 0);
        });
        return;
      }
      const editDateBtn = e.target.closest("[data-ep-edit-date]");
      if (editDateBtn) {
        const sid = editDateBtn.getAttribute("data-ep-edit-date");
        examPrepEditingDateSubjectId = examPrepEditingDateSubjectId === sid ? null : sid;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-cancel-date")) {
        examPrepEditingDateSubjectId = null;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-reset-date")) {
        if (examPrepActiveSubjectId && examPrepCustomDates[examPrepActiveSubjectId]) {
          delete examPrepCustomDates[examPrepActiveSubjectId];
          saveExamPrepCustomDates();
        }
        examPrepEditingDateSubjectId = null;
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
        if (examPrepActiveSubjectId) {
          examPrepCustomDates[examPrepActiveSubjectId] = { date: dVal, time: tVal || "07:30" };
          saveExamPrepCustomDates();
        }
        examPrepEditingDateSubjectId = null;
        renderExamPrep();
        M.showToast("Đã cập nhật ngày giờ thi riêng cho Tab 9.");
        return;
      }
      const modeBtn = e.target.closest("[data-ep-mode]");
      if (modeBtn) {
        examPrepMode = modeBtn.getAttribute("data-ep-mode") || "exam";
        renderExamPrep();
        const viewEl = examPrepRoot.querySelector(".ep-sr-view, .ep-stats-view, .ep-ws-grid, .ep-ws-card");
        if (viewEl) M.DepthTabPanel.reveal(viewEl);
        return;
      }
      const srcBtn = e.target.closest("[data-ep-source]");
      if (srcBtn) {
        examPrepSource = srcBtn.getAttribute("data-ep-source") || "by_exam";
        renderExamPrep();
        return;
      }
      const filterBtn = e.target.closest("[data-ep-filter]");
      if (filterBtn) {
        examPrepFilter = filterBtn.getAttribute("data-ep-filter") || "all";
        renderExamPrep();
        return;
      }
      const groupBtn = e.target.closest("[data-ep-group]");
      if (groupBtn) {
        const gid = groupBtn.getAttribute("data-ep-group");
        if (gid) {
          examPrepOpenGroups[gid] = !examPrepOpenGroups[gid];
          renderExamPrep();
        }
        return;
      }
      const glandBtn = e.target.closest("[data-ep-gland]");
      if (glandBtn) {
        const glandId = glandBtn.getAttribute("data-ep-gland");
        const glands = EXAM_PREP_GLANDS[examPrepActiveSubjectId] || [];
        const found = glands.find((g) => g.id === glandId);
        if (found) {
          if (examPrepSelectedGland === glandId) {
            examPrepSelectedGland = null;
            examPrepSelectedLessons.clear();
          } else {
            examPrepSelectedGland = glandId;
            examPrepSource = "by_lesson";
            examPrepSelectedLessons.clear();
            found.lessons.forEach((n) => examPrepSelectedLessons.add(n));
          }
          renderExamPrep();
        }
        return;
      }
      if (e.target.closest("#btn-ep-collapse-builder")) {
        examPrepBuilderCollapsed = !examPrepBuilderCollapsed;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-select-all-lessons")) {
        const lessons = EXAM_PREP_LESSONS[examPrepActiveSubjectId] || [];
        if (examPrepSelectedLessons.size === lessons.length) {
          examPrepSelectedLessons.clear();
        } else {
          lessons.forEach((l) => examPrepSelectedLessons.add(l.num));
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
        const allSelected = names.every((n) => examPrepSelectedDecks.has(n));
        if (allSelected) names.forEach((n) => examPrepSelectedDecks.delete(n));
        else names.forEach((n) => examPrepSelectedDecks.add(n));
        renderExamPrep();
        return;
      }
      const groupCheckBtn = e.target.closest("[data-ep-group-check]");
      if (groupCheckBtn) {
        e.stopPropagation();
        const gid = groupCheckBtn.getAttribute("data-ep-group-check");
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        if (subject && gid) {
          const bank = ExamPrepBank.getSubjectData(subject.id);
          const groupDeckNames = new Set();
          (bank.mcqs || []).forEach((q) => {
            const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
            const grp = q.examGroup || (/pretest/i.test(deckName) ? "pretest" : /slide/i.test(deckName) ? "slide" : /đề thi|cuối kỳ|giữa kỳ/i.test(deckName) ? "past" : "other");
            if (grp === gid) groupDeckNames.add(deckName);
          });
          const allSelected = groupDeckNames.size > 0 && Array.from(groupDeckNames).every((n) => examPrepSelectedDecks.has(n));
          if (allSelected) groupDeckNames.forEach((n) => examPrepSelectedDecks.delete(n));
          else groupDeckNames.forEach((n) => examPrepSelectedDecks.add(n));
          renderExamPrep();
        }
        return;
      }
      if (e.target.closest("#btn-ep-count-minus") || e.target.closest("#btn-ep-count-plus") || e.target.closest("#btn-ep-count-max")) {
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        if (subject) {
          const st = computeExamPrepSelectionStats(subject);
          const maxQ = st.maxAvailable;
          if (maxQ > 0) {
            const curQ = examPrepQuestionLimit > 0 ? Math.min(examPrepQuestionLimit, maxQ) : maxQ;
            if (e.target.closest("#btn-ep-count-max")) {
              examPrepQuestionLimit = 0;
            } else if (e.target.closest("#btn-ep-count-minus")) {
              const next = Math.max(1, curQ - 1);
              examPrepQuestionLimit = next >= maxQ ? 0 : next;
            } else {
              const next = Math.min(maxQ, curQ + 1);
              examPrepQuestionLimit = next >= maxQ ? 0 : next;
            }
            renderExamPrep();
          }
        }
        return;
      }
      if (e.target.closest("[data-ep-quick]")) {
        M.showToast("Chưa có câu hỏi nào trong mục này.");
        return;
      }
      const dailyStepBtn = e.target.closest("[data-ep-daily-step]");
      if (dailyStepBtn) {
        const delta = Number(dailyStepBtn.getAttribute("data-ep-daily-step")) || 0;
        examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, (examPrepOptions.dailyNewLimit || 20) + delta));
        saveExamPrepPrefs();
        renderExamPrep();
        return;
      }
      const statsTabBtn = e.target.closest("[data-ep-stats-tab]");
      if (statsTabBtn) {
        examPrepStatsSubTab = statsTabBtn.getAttribute("data-ep-stats-tab") || "overview";
        renderExamPrep();
        const statsBody = examPrepRoot.querySelector(".ep-stats-view > :last-child");
        if (statsBody) M.DepthTabPanel.reveal(statsBody);
        return;
      }
      const weakMetricBtn = e.target.closest("[data-ep-weak-metric]");
      if (weakMetricBtn) {
        examPrepWeakMetric = weakMetricBtn.getAttribute("data-ep-weak-metric") || "wrong";
        renderExamPrep();
        return;
      }
      const histFilterBtn = e.target.closest("[data-ep-hist-filter]");
      if (histFilterBtn) {
        examPrepHistoryFilter = histFilterBtn.getAttribute("data-ep-hist-filter") || "all";
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-assign-lesson")) {
        const sel = document.getElementById("ep-assign-lesson-select");
        const lessonNum = sel ? Number(sel.value) : 0;
        if (examPrepActiveSubjectId && lessonNum > 0) {
          assignUnassignedMcqsToLesson(examPrepActiveSubjectId, lessonNum, true).then((count) => {
            examPrepSelectedLessons.add(lessonNum);
            renderExamPrep();
            M.showToast(`Đã đưa ${count} câu vào Bài ${lessonNum}!`);
          });
        }
        return;
      }
      if (e.target.closest("#btn-ep-header-import") || e.target.closest("#btn-ep-open-import")) {
        if (examPrepActiveSubjectId) openEpImportModal(examPrepActiveSubjectId);
        return;
      }
      const ankiStartBtn = e.target.closest("[data-ep-anki-start]");
      if (ankiStartBtn) {
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        if (subject) startAnkiSession(subject, ankiStartBtn.getAttribute("data-ep-anki-start") || "__all__", "due");
        return;
      }
      if (e.target.closest("#btn-ep-clear-cards")) {
        if (examPrepActiveSubjectId && confirm("Xóa toàn bộ thẻ Anki của môn này?")) {
          ExamPrepBank.clearSubject(examPrepActiveSubjectId, "cards").then(() => {
            renderExamPrep();
            M.showToast("Đã xóa thẻ Anki của môn này.");
          });
        }
        return;
      }
      if (e.target.closest("#btn-ep-start-sr")) {
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        if (subject) {
          const bank = ExamPrepBank.getSubjectData(subject.id);
          const today = M.getTodayISO();
          const duePool = (bank.mcqs || []).filter((q) => {
            const p = epProgress.qProgress[q.id];
            return p && ((!p.lastCorrect && p.attempts > 0) || p.flagged) && (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today);
          });
          startQuizSession(subject, "wrong", duePool);
        }
        return;
      }
      if (e.target.closest("#btn-ep-start-quiz")) {
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        if (subject) {
          startQuizSession(subject, examPrepMode === "exam" ? "exam" : "practice", null);
        }
        return;
      }
      const openBtn = e.target.closest("button[data-ep-open]");
      const cardEl = e.target.closest(".exam-prep-card");
      if (e.target.closest("#btn-ep-gist-push")) {
        pushEpToGist(false, "all");
        return;
      }
      if (e.target.closest("#btn-ep-gist-pull")) {
        pullEpFromGist(null, false);
        return;
      }
      if (e.target.closest("#btn-ep-export-all-json") || e.target.closest("#btn-ep-export-subj-json")) {
        const isSubj = Boolean(e.target.closest("#btn-ep-export-subj-json"));
        const sid = isSubj ? examPrepActiveSubjectId : null;
        ExamPrepBank.loadAll().then(async () => {
          const payload = buildEpSyncPayload(sid);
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
          epSyncMeta.lastBackupAt = new Date().toISOString();
          epSyncMeta.sessionsSinceBackup = 0;
          saveEpSyncMeta();
          renderExamPrep();
          M.showToast(isSubj ? "Đã xuất file JSON (nén gọn) cho môn này!" : "Đã xuất file sao lưu Tab 9 (.json nén gọn)!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-copy-all-json")) {
        ExamPrepBank.loadAll().then(async () => {
          const text = await M.compressEpJsonString(JSON.stringify(buildEpSyncPayload(null)));
          try {
            await navigator.clipboard.writeText(text);
            epSyncMeta.lastBackupAt = new Date().toISOString();
            epSyncMeta.sessionsSinceBackup = 0;
            saveEpSyncMeta();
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
            const stats = summarizeEpBackup(parsed);
            if (!stats) {
              M.showToast("Mã JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
              return;
            }
            epPendingJsonPreview = { raw: parsed, stats, filename: "Mã JSON dán trực tiếp" };
            renderExamPrep();
          })
          .catch(() => {
            M.showToast("Mã JSON sai cú pháp hoặc không giải nén được.");
          });
        return;
      }
      if (e.target.closest("#btn-ep-json-cancel")) {
        epPendingJsonPreview = null;
        renderExamPrep();
        return;
      }
      if (e.target.closest("#btn-ep-json-apply-merge") && epPendingJsonPreview) {
        const raw = epPendingJsonPreview.raw;
        epPendingJsonPreview = null;
        applyEpPayload(raw, "merge", { saveUndo: true }).then(() => {
          M.showToast("Đã gộp thông minh dữ liệu Tab 9 thành công!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-json-apply-replace") && epPendingJsonPreview) {
        if (!window.confirm("Ghi đè dữ liệu hiện tại bằng file JSON này? (Bạn vẫn có thể bấm Hoàn tác ngay sau đó)")) {
          return;
        }
        const raw = epPendingJsonPreview.raw;
        epPendingJsonPreview = null;
        applyEpPayload(raw, "replace", { saveUndo: true }).then(() => {
          M.showToast("Đã ghi đè dữ liệu Tab 9 từ file JSON!");
        });
        return;
      }
      if (e.target.closest("#btn-ep-json-undo") && epUndoSnapshot && epUndoSnapshot.payload) {
        const snap = epUndoSnapshot.payload;
        epUndoSnapshot = null;
        applyEpPayload(snap, "replace", { saveUndo: false }).then(() => {
          M.showToast("Đã hoàn tác về trạng thái trước khi nhập!");
        });
        return;
      }

      const targetBtn = openBtn || (cardEl ? cardEl.querySelector("button[data-ep-open]") : null);
      if (targetBtn) {
        const id = targetBtn.getAttribute("data-ep-open");
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === id);
        if (subject) {
          const originCard = cardEl || targetBtn.closest(".exam-prep-card");
          CardPageMorph.open(originCard, subject, () => {
            examPrepActiveSubjectId = subject.id;
            examPrepSelectedGland = null;
            examPrepSelectedLessons.clear();
            examPrepSelectedDecks.clear();
            examPrepQuestionLimit = 0;
            examPrepSearch = "";
            examPrepBuilderCollapsed = false;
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
            const stats = summarizeEpBackup(parsed);
            if (!stats) {
              M.showToast("File JSON không hợp lệ hoặc không phải bản sao lưu Tab 9.");
              return;
            }
            epPendingJsonPreview = { raw: parsed, stats, filename: file.name };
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
        examPrepSearch = e.target.value || "";
        const pos = e.target.selectionStart || 0;
        renderExamPrep();
        const nextInp = document.getElementById("ep-ws-search");
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      } else if (e.target.id === "ep-opt-time") {
        examPrepOptions.timeLimit = Math.max(0, Math.min(300, Number(e.target.value) || 0));
        saveExamPrepPrefs();
        const sub = examPrepRoot.querySelector(".ep-start-sub");
        if (sub) {
          sub.textContent = `${examPrepMode === "exam" ? "Thi thử" : "Luyện tập"} · ${examPrepOptions.timeLimit > 0 ? `${examPrepOptions.timeLimit} phút` : "Không giới hạn"}`;
        }
      } else if (e.target.id === "ep-count-range") {
        const maxQ = Number(e.target.max) || 0;
        const val = Math.max(1, Math.min(maxQ, Number(e.target.value) || 1));
        examPrepQuestionLimit = val >= maxQ ? 0 : val;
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
        if (e.target.checked) examPrepSelectedLessons.add(num);
        else examPrepSelectedLessons.delete(num);
        renderExamPrep();
      } else if (e.target.matches("[data-ep-deck-pick]")) {
        const name = e.target.getAttribute("data-ep-deck-pick");
        if (name) {
          if (e.target.checked) examPrepSelectedDecks.add(name);
          else examPrepSelectedDecks.delete(name);
          renderExamPrep();
        }
      } else if (e.target.matches("[data-ep-rule-select]")) {
        const key = e.target.getAttribute("data-ep-rule-select");
        if (key) {
          examPrepOptions[key] = e.target.value;
          saveExamPrepPrefs();
          renderExamPrep();
        }
      } else if (e.target.id === "ep-opt-shuffle-q") {
        examPrepOptions.shuffleQ = e.target.checked;
        saveExamPrepPrefs();
      } else if (e.target.id === "ep-opt-shuffle-a") {
        examPrepOptions.shuffleA = e.target.checked;
        saveExamPrepPrefs();
      } else if (e.target.id === "ep-opt-prioritize") {
        examPrepOptions.prioritizeReview = e.target.checked;
        saveExamPrepPrefs();
        renderExamPrep();
      } else if (e.target.id === "ep-opt-only-priority") {
        examPrepOptions.onlyPriority = e.target.checked;
        saveExamPrepPrefs();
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
      const target = e.target.closest("[data-ep-gland], .ep-ws-kpi.is-actionable");
      if (!target) return;
      e.preventDefault();
      target.click();
    });
  }


  // Global delegation for TSV/ZIP Importer, Anki Cloze Player & Quiz Player
  document.addEventListener("click", (e) => {
    if (e.target.id === "ep-import-backdrop" || e.target.closest("#btn-ep-import-close") || e.target.closest("#btn-ep-import-cancel")) {
      epImportState.open = false;
      renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#btn-ep-import-commit")) {
      commitEpImport();
      return;
    }
    if (e.target.closest("#btn-ep-anki-exit")) {
      epAnkiSession = null;
      renderEpOverlayModal();
      renderExamPrep();
      return;
    }
    if (e.target.closest("#btn-ep-anki-reveal")) {
      if (epAnkiSession) {
        epAnkiSession.revealed = true;
        renderEpOverlayModal();
      }
      return;
    }
    const gradeBtn = e.target.closest("[data-anki-grade]");
    if (gradeBtn) {
      gradeAnkiCard(Number(gradeBtn.getAttribute("data-anki-grade")));
      return;
    }
    if (e.target.closest("#btn-ep-quiz-exit")) {
      closeQuizSession();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-submit")) {
      submitQuizSession(false);
      return;
    }
    if (e.target.closest("#btn-ep-quiz-finish")) {
      submitQuizSession(true);
      return;
    }
    const navFilterBtn = e.target.closest("[data-quiz-nav-filter]");
    if (navFilterBtn && epQuizSession) {
      epQuizSession.navFilter = navFilterBtn.getAttribute("data-quiz-nav-filter") || "all";
      renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#ep-img-lightbox")) {
      epZoomedImageSrc = "";
      renderEpOverlayModal();
      return;
    }
    const zoomImg = e.target.closest(".ep-session-shell .ep-inline-img");
    if (zoomImg) {
      epZoomedImageSrc = zoomImg.getAttribute("src") || "";
      renderEpOverlayModal();
      return;
    }
    if (e.target.closest("#btn-ep-quiz-prev")) {
      if (epQuizSession && epQuizSession.idx > 0) {
        navigateQuizTo(epQuizSession.idx - 1);
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-next")) {
      if (epQuizSession && epQuizSession.idx + 1 < epQuizSession.items.length) {
        navigateQuizTo(epQuizSession.idx + 1);
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-flag")) {
      if (epQuizSession) {
        const q = epQuizSession.items[epQuizSession.idx]?.q;
        if (q) {
          const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
          epProgress.qProgress[q.id] = { ...prev, flagged: !prev.flagged, updatedAt: new Date().toISOString() };
          saveExamPrepProgress();
          renderEpOverlayModal();
        }
      }
      return;
    }
    if (e.target.closest("#btn-ep-quiz-note")) {
      if (epQuizSession) {
        epQuizSession.showNoteBox = !epQuizSession.showNoteBox;
        renderEpOverlayModal();
      }
      return;
    }
    const errTagBtn = e.target.closest("[data-quiz-errtag]");
    if (errTagBtn && epQuizSession) {
      const q = epQuizSession.items[epQuizSession.idx]?.q;
      if (q) {
        const tagVal = errTagBtn.getAttribute("data-quiz-errtag") || "";
        const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false, note: "" };
        epProgress.qProgress[q.id] = { ...prev, errorTag: prev.errorTag === tagVal ? "" : tagVal, updatedAt: new Date().toISOString() };
        saveExamPrepProgress();
        renderEpOverlayModal();
      }
      return;
    }
    const elimBtn = e.target.closest("[data-quiz-elim]");
    if (elimBtn) {
      toggleQuizOptionEliminate(elimBtn.getAttribute("data-quiz-elim"));
      return;
    }
    const optBtn = e.target.closest("[data-quiz-opt]");
    if (optBtn) {
      selectQuizOption(optBtn.getAttribute("data-quiz-opt"));
      return;
    }
    const jumpBtn = e.target.closest("[data-quiz-jump]");
    if (jumpBtn && epQuizSession) {
      navigateQuizTo(Number(jumpBtn.getAttribute("data-quiz-jump")) || 0);
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.id === "input-ep-import-files") {
      processEpImportFiles(e.target.files);
    } else if (e.target.name === "ep-import-mode") {
      epImportState.mergeMode = e.target.value === "replace" ? "replace" : "merge";
    } else if (e.target.id === "select-ep-import-lesson") {
      epImportState.targetLessonNum = Number(e.target.value) || 0;
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "ep-anki-mynote" && epAnkiSession) {
      const card = epAnkiSession.queue[epAnkiSession.idx];
      if (card) {
        const prev = epProgress.cProgress[card.id] || { reps: 0, lapses: 0, intervalDays: 0, ease: 2.5, dueAt: 0 };
        epProgress.cProgress[card.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
        saveExamPrepProgress();
      }
    } else if (e.target.id === "ep-quiz-mynote" && epQuizSession) {
      const q = epQuizSession.items[epQuizSession.idx]?.q;
      if (q) {
        const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false };
        epProgress.qProgress[q.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
        saveExamPrepProgress();
      }
    }
  });

  document.addEventListener("dragover", (e) => {
    const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
    if (drop) {
      e.preventDefault();
      drop.classList.add("is-dragover");
    }
  });

  document.addEventListener("dragleave", (e) => {
    const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
    if (drop) drop.classList.remove("is-dragover");
  });

  document.addEventListener("drop", (e) => {
    const drop = e.target.closest("#ep-anki-dropzone, #ep-modal-dropzone");
    if (!drop) return;
    e.preventDefault();
    drop.classList.remove("is-dragover");
    const files = e.dataTransfer ? e.dataTransfer.files : null;
    if (!files || !files.length) return;
    if (drop.id === "ep-anki-dropzone" && examPrepActiveSubjectId) {
      openEpImportModal(examPrepActiveSubjectId);
    }
    processEpImportFiles(files);
  });

  document.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable;
    if (epImportState.open && e.key === "Escape") {
      epImportState.open = false;
      renderEpOverlayModal();
      return;
    }
    if (epAnkiSession) {
      if (e.key === "Escape") {
        epAnkiSession = null;
        renderEpOverlayModal();
        renderExamPrep();
        return;
      }
      if (isTyping) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!epAnkiSession.revealed) {
          epAnkiSession.revealed = true;
          renderEpOverlayModal();
        }
        return;
      }
      if (epAnkiSession.revealed && ["1", "2", "3", "4"].includes(e.key)) {
        gradeAnkiCard(Number(e.key));
      }
      return;
    }
    if (epQuizSession) {
      if (e.key === "Escape") {
        if (epZoomedImageSrc) {
          epZoomedImageSrc = "";
          renderEpOverlayModal();
        } else {
          closeQuizSession();
        }
        return;
      }
      if (isTyping) return;
      const curItem = epQuizSession.items[epQuizSession.idx];
      if (["1", "2", "3", "4", "5"].includes(e.key) && curItem) {
        const origKey = curItem.displayKeys[Number(e.key) - 1];
        if (origKey) selectQuizOption(origKey);
      } else if (["a", "b", "c", "d", "e"].includes(e.key.toLowerCase()) && curItem) {
        const idx = ["a", "b", "c", "d", "e"].indexOf(e.key.toLowerCase());
        const origKey = curItem.displayKeys[idx];
        if (origKey) selectQuizOption(origKey);
      } else if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (epQuizSession.idx + 1 < epQuizSession.items.length) {
          navigateQuizTo(epQuizSession.idx + 1);
        } else if (epQuizSession.mode === "exam" && !epQuizSession.submitted) {
          submitQuizSession(false);
        } else {
          submitQuizSession(true);
        }
      } else if (e.key === "ArrowRight" && epQuizSession.idx + 1 < epQuizSession.items.length) {
        navigateQuizTo(epQuizSession.idx + 1);
      } else if (e.key === "ArrowLeft" && epQuizSession.idx > 0) {
        navigateQuizTo(epQuizSession.idx - 1);
      } else if (e.key.toLowerCase() === "f") {
        document.getElementById("btn-ep-quiz-flag")?.click();
      } else if (e.key.toLowerCase() === "n") {
        epQuizSession.showNoteBox = !epQuizSession.showNoteBox;
        renderEpOverlayModal();
      }
    }
  });

  document.addEventListener("contextmenu", (e) => {
    if (!epQuizSession) return;
    const optBtn = e.target.closest("[data-quiz-opt]");
    if (optBtn) {
      e.preventDefault();
      toggleQuizOptionEliminate(optBtn.getAttribute("data-quiz-opt"));
    }
  });
  }

  M.EXAM_PREP_CATALOG = EXAM_PREP_CATALOG;
  M.EXAM_PREP_LESSONS = EXAM_PREP_LESSONS;
  M.ExamPrepBank = ExamPrepBank;
  M.CardPageMorph = CardPageMorph;
  M.loadExamPrepPrefs = loadExamPrepPrefs;
  M.renderExamPrep = renderExamPrep;
  M.pushEpToGist = pushEpToGist;
  M.pullEpFromGist = pullEpFromGist;
  M.bindExamPrepEvents = bindExamPrepEvents;
  M.getExamPrepCustomDates = () => examPrepCustomDates;
  M.getEpBankCache = () => epBankCache;
})(window.MMJ = window.MMJ || {});
