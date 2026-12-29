/* ==========================================================================
   MyMedJourn — Tab 9: Exam Prep, Importer, Anki, Quiz Player & Backup Center
   ========================================================================== */

(function (M) {
  "use strict";

/* ==========================================================================
   Tab 9: Ôn tập và làm đề (MedHub-style Year & Subject Card Grid)
   ========================================================================== */

/* Data & TSV parser loaded from tab9-data.js via window.MMJ */
const {
  EXAM_PREP_YEARS,
  EXAM_PREP_CATALOG,
  EXAM_PREP_LESSONS,
  EXAM_PREP_GLANDS,
  EXAM_PREP_RULE_CONFIG,
  extractImageFilename,
  splitTsvRows,
  parseAnkiTsv
} = M;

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

let _epPrefsSaveTimer = null;
function saveExamPrepPrefs() {
  if (_epPrefsSaveTimer) clearTimeout(_epPrefsSaveTimer);
  _epPrefsSaveTimer = setTimeout(() => {
    _epPrefsSaveTimer = null;
    try {
      localStorage.setItem(EXAM_PREP_PREFS_KEY, JSON.stringify(examPrepOptions));
    } catch (_e) {}
  }, 200);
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
      const preserveTs = Boolean(options && options.preserveTimestamp);
      const maxTs = Math.max(lTime, rTime);
      const newerAt = preserveTs && maxTs > 0
        ? new Date(maxTs).toISOString()
        : new Date(Math.max(maxTs, Date.now())).toISOString();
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
  const hasGist = Boolean(M.syncCfg.token && M.syncCfg.gistId);
  const hasSb = Boolean(typeof M.sbIsLoggedIn === "function" && M.sbIsLoggedIn());
  if (!hasGist && !hasSb) {
    if (!silent) M.showToast("Chưa kết nối GitHub Gist hoặc Supabase Cloud.");
    return false;
  }
  if (!navigator.onLine) {
    if (targetScope === "progress" || targetScope === "all") epSyncMeta.pendingProgressPush = true;
    if (targetScope === "bank" || targetScope === "all") epSyncMeta.pendingBankPush = true;
    saveEpSyncMeta();
    epSyncState = { status: "pending", message: "Đang offline — Tab 9 sẽ tự đồng bộ khi có mạng" };
    return false;
  }
  epSyncState = { status: "syncing", message: "Đang nén & đẩy dữ liệu Tab 9 lên Cloud..." };
  try {
    await ExamPrepBank.loadAll();
    const files = {};
    const pushProgress = targetScope === "progress" || targetScope === "all" || epSyncMeta.pendingProgressPush;
    const pushBank = targetScope === "bank" || targetScope === "all" || epSyncMeta.pendingBankPush;

    if (pushProgress && hasGist) {
      const pContent = await M.compressEpJsonString(JSON.stringify(buildEpProgressPayload()));
      files[M.EP_GIST_PROGRESS_FILENAME] = { content: pContent };
    }
    if (pushBank) {
      if (hasSb) {
        const sbOk = await M.sbPushEpBank(buildEpBankPayload(), true);
        if (!sbOk) {
          epSyncMeta.pendingBankPush = true;
        }
      } else if (hasGist) {
        const bContent = await M.compressEpJsonString(JSON.stringify(buildEpBankPayload()));
        files[M.EP_GIST_BANK_FILENAME] = { content: bContent };
      }
    }

    if (hasGist && Object.keys(files).length > 0) {
      await M.gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
        "PATCH",
        { files }
      );
    }

    if (pushProgress && hasGist) epSyncMeta.pendingProgressPush = false;
    if (pushBank && (!hasSb || (typeof M.getSbState === "function" && M.getSbState().status !== "error"))) {
      epSyncMeta.pendingBankPush = false;
    }
    epSyncMeta.lastSyncedAt = new Date().toISOString();
    saveEpSyncMeta();
    epSyncState = {
      status: hasSb && typeof M.getSbState === "function" && M.getSbState().status === "error" ? "error" : "synced",
      message: hasSb ? "Đã đồng bộ câu hỏi & ảnh lên Supabase" : "Đã đồng bộ Tab 9 lên Gist"
    };
    if (!silent) {
      M.showToast(
        epSyncState.status === "error"
          ? `Lỗi đẩy Supabase: ${M.getSbState().message}`
          : hasSb
          ? "Đã đẩy câu hỏi & ảnh lên Supabase!"
          : "Đã nén & đẩy dữ liệu Tab 9 lên Cloud!"
      );
    }
    if (M.state.activeTab === "exam_prep") renderExamPrep();
    return epSyncState.status !== "error";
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
  const hasGist = Boolean(M.syncCfg.token && M.syncCfg.gistId && M.syncCfg.autoSync);
  const hasSb = Boolean(typeof M.sbIsLoggedIn === "function" && M.sbIsLoggedIn());
  if (!hasGist && !hasSb) return;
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

let epPullInFlightPromise = null;

async function pullEpFromGist(gistObj, silent) {
  const hasGist = Boolean(M.syncCfg.token && M.syncCfg.gistId);
  const hasSb = Boolean(typeof M.sbIsLoggedIn === "function" && M.sbIsLoggedIn());
  if ((!hasGist && !hasSb) || !navigator.onLine) return false;
  if (epPullInFlightPromise) return epPullInFlightPromise;

  epPullInFlightPromise = (async () => {
    try {
      await ExamPrepBank.loadAll();
      let pulledAny = false;
      let needPushProgress = epSyncMeta.pendingProgressPush;
      let needPushBank = epSyncMeta.pendingBankPush;

      if (hasSb) {
        const localBankTs = getEpOnlyBankTimestamp();
        const sbRemote = await M.sbPullEpBank(true, { localBankTs, force: false });
        if (sbRemote) {
          const rBankTime = sbRemote.updatedAt ? Date.parse(sbRemote.updatedAt) || 0 : 0;
          const rBankCount = sbRemote.banks ? Object.keys(sbRemote.banks).length : 0;
          if (!sbRemote.skippedMedia && (rBankTime > localBankTs || (epBankCache.size === 0 && rBankCount > 0) || Object.keys(sbRemote.media || {}).length > 0)) {
            await applyEpPayload({ banks: sbRemote.banks, media: sbRemote.media, updatedAt: sbRemote.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
            pulledAny = true;
          } else if (localBankTs > rBankTime) {
            needPushBank = true;
          }
        } else if (epBankCache.size > 0) {
          needPushBank = true;
        }
      }

    if (!hasGist) {
      if (needPushBank && hasSb) {
        await M.sbPushEpBank(buildEpBankPayload(), silent);
      }
      if (!silent) {
        M.showToast(pulledAny ? "Đã tải bộ câu hỏi & ảnh từ Supabase!" : "Dữ liệu trên máy đã khớp với Supabase.");
      }
      return true;
    }

    const gist = gistObj || (await M.gistRequest(`https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`, "GET"));
    const files = (gist && gist.files) || {};
    const progFile = files[M.EP_GIST_PROGRESS_FILENAME];
    const bankFile = files[M.EP_GIST_BANK_FILENAME];
    const legacyFile = files[M.EP_GIST_FILENAME];

    if (hasSb && (bankFile || legacyFile) && !epSyncMeta.cleanedGistBank) {
      const cleanupFiles = {};
      if (bankFile) cleanupFiles[M.EP_GIST_BANK_FILENAME] = null;
      if (legacyFile) cleanupFiles[M.EP_GIST_FILENAME] = null;
      M.gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
        "PATCH",
        { files: cleanupFiles }
      )
        .then(() => {
          epSyncMeta.cleanedGistBank = true;
          saveEpSyncMeta();
        })
        .catch(() => {});
    }

    if (!progFile && !bankFile && !legacyFile) {
      if (!hasSb && (getEpLatestBankTimestamp() > 0 || epBankCache.size > 0)) {
        return await pushEpToGist(true, "all");
      }
      if (needPushBank && hasSb) {
        await M.sbPushEpBank(buildEpBankPayload(), silent);
      }
      return pulledAny;
    }

    if (progFile || bankFile) {
      if (!hasSb) {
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
  })();

  try {
    return await epPullInFlightPromise;
  } finally {
    epPullInFlightPromise = null;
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

function toGmt7DateKey(input) {
  const dt = input ? new Date(input) : new Date();
  if (Number.isNaN(dt.getTime())) return "";
  const shifted = new Date(dt.getTime() + 7 * 3600 * 1000);
  return shifted.toISOString().slice(0, 10);
}

function getLast7Gmt7DateKeys(todayKey) {
  const keys = new Set();
  if (!todayKey) return keys;
  const [y, m, d] = todayKey.split("-").map(Number);
  const baseMs = Date.UTC(y, m - 1, d);
  for (let i = 0; i < 7; i++) {
    keys.add(new Date(baseMs - i * 86400000).toISOString().slice(0, 10));
  }
  return keys;
}

function formatDurationMs(avgMs) {
  if (!Number.isFinite(avgMs) || avgMs <= 0) return "0 giây";
  const sec = Math.round(avgMs / 1000);
  if (sec >= 60) {
    const mins = Math.floor(sec / 60);
    const remSec = sec % 60;
    return `${mins}m ${remSec}s`;
  }
  return `${sec} giây`;
}

function computeTab9Stats(subjectId) {
  const sid = typeof subjectId === "string" ? subjectId : subjectId && subjectId.id ? subjectId.id : "";
  const allSubjects = Object.values(EXAM_PREP_CATALOG).flat();
  const subject = allSubjects.find((s) => s.id === sid) || null;
  const lessons = EXAM_PREP_LESSONS[sid] || [];
  const bank = ExamPrepBank.getSubjectData(sid);
  const mcqs = bank.mcqs || [];
  const cards = bank.cards || [];
  const today = M.getTodayISO();

  let attemptedCount = 0;
  let correctLatestCount = 0;
  let wrongLatestCount = 0;
  let flaggedCount = 0;
  let notedCount = 0;
  let dueWrongCount = 0;

  const lessonMap = new Map();
  lessons.forEach((l) => {
    lessonMap.set(l.num, {
      num: l.num,
      title: l.title,
      total: 0,
      attempted: 0,
      correctLatest: 0,
      wrongLatest: 0,
      latestAccuracyPct: null
    });
  });

  const allAttempts = [];
  const todayGmt7 = toGmt7DateKey(Date.now());
  const last7Gmt7 = getLast7Gmt7DateKeys(todayGmt7);

  mcqs.forEach((q) => {
    const p = epProgress.qProgress[q.id];
    const hasNote = Boolean((p && p.note) || q.myNote);
    if (hasNote) notedCount++;

    const hist = p && Array.isArray(p.history) ? p.history : null;
    const hasHist = Boolean(hist && hist.length > 0);
    const totalAttemptsForQ = p ? Math.max(Number(p.attempts) || 0, hasHist ? hist.length : 0) : 0;

    let isAttempted = false;
    let isLatestCorrect = false;
    if (p && totalAttemptsForQ > 0) {
      isAttempted = true;
      attemptedCount++;
      isLatestCorrect = hasHist ? Boolean(hist[hist.length - 1].ok) : Boolean(p.lastCorrect);
      if (isLatestCorrect) correctLatestCount++;
      else wrongLatestCount++;
    }

    if (p && p.flagged) flaggedCount++;
    if (p && ((!isLatestCorrect && isAttempted) || p.flagged)) {
      if (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today) {
        dueWrongCount++;
      }
    }

    const lNum = resolveMcqLessonNum(q, lessons);
    if (lNum > 0 && lessonMap.has(lNum)) {
      const lb = lessonMap.get(lNum);
      lb.total++;
      if (isAttempted) {
        lb.attempted++;
        if (isLatestCorrect) lb.correctLatest++;
        else lb.wrongLatest++;
      }
    }

    if (hasHist) {
      let histCorrect = 0;
      hist.forEach((h) => {
        const ok = Boolean(h && h.ok);
        if (ok) histCorrect++;
        allAttempts.push({
          ts: h && h.ts ? h.ts : p.updatedAt || "",
          ok,
          durationMs: h && typeof h.durationMs === "number" && Number.isFinite(h.durationMs) ? h.durationMs : null
        });
      });
      const legacyCount = Math.max(0, totalAttemptsForQ - hist.length);
      if (legacyCount > 0) {
        const legacyCorrect = Math.max(0, Math.min(legacyCount, (Number(p.correctCount) || 0) - histCorrect));
        for (let i = 0; i < legacyCount; i++) {
          allAttempts.push({ ts: p.updatedAt || "", ok: i < legacyCorrect, durationMs: null });
        }
      }
    } else if (isAttempted) {
      const legacyCorrect = Math.max(0, Math.min(totalAttemptsForQ, Number(p.correctCount) || (isLatestCorrect ? totalAttemptsForQ : 0)));
      for (let i = 0; i < totalAttemptsForQ; i++) {
        allAttempts.push({ ts: p.updatedAt || "", ok: i < legacyCorrect, durationMs: null });
      }
    }
  });

  const totalQuestions = mcqs.length;
  const remainingCount = Math.max(0, totalQuestions - attemptedCount);
  const progressPct = totalQuestions > 0 ? Math.round((attemptedCount / totalQuestions) * 100) : 0;
  const latestAccuracyPct = attemptedCount > 0 ? Math.round((correctLatestCount / attemptedCount) * 100) : null;

  const submittedExams = (epProgress.sessions || [])
    .filter((s) => s && s.subjectId === sid && s.mode === "exam" && !s.incomplete)
    .sort((a, b) => (Date.parse(b.dateISO) || 0) - (Date.parse(a.dateISO) || 0));
  const recentExams = submittedExams.slice(0, 5);
  const examAvg5 = recentExams.length > 0
    ? Number((recentExams.reduce((acc, s) => acc + (Number(s.score10) || 0), 0) / recentExams.length).toFixed(1))
    : null;

  const weakestLessons = Array.from(lessonMap.values())
    .map((lb) => ({
      ...lb,
      latestAccuracyPct: lb.attempted > 0 ? Math.round((lb.correctLatest / lb.attempted) * 100) : null
    }))
    .filter((lb) => lb.wrongLatest > 0)
    .sort((a, b) => {
      if (b.wrongLatest !== a.wrongLatest) return b.wrongLatest - a.wrongLatest;
      return (a.latestAccuracyPct ?? 101) - (b.latestAccuracyPct ?? 101);
    });

  const bucketStats = (arr) => {
    const total = arr.length;
    const correct = arr.filter((a) => a.ok).length;
    return { correct, total, pct: total > 0 ? Math.round((correct / total) * 100) : null };
  };
  const todayAttempts = [];
  const last7Attempts = [];
  allAttempts.forEach((a) => {
    const dk = a.ts ? toGmt7DateKey(a.ts) : "";
    if (dk && dk === todayGmt7) todayAttempts.push(a);
    if (dk && last7Gmt7.has(dk)) last7Attempts.push(a);
  });

  const timingStats = (arr) => {
    const valid = arr.filter((a) => typeof a.durationMs === "number" && Number.isFinite(a.durationMs) && a.durationMs >= 300 && a.durationMs <= 600000);
    const count = valid.length;
    const avgMs = count > 0 ? valid.reduce((sum, a) => sum + a.durationMs, 0) / count : 0;
    return { count, avgMs, label: formatDurationMs(avgMs) };
  };

  const sourcesSet = new Set(mcqs.map((q) => q.deckTag).filter(Boolean));
  return {
    subjectId: sid,
    totalQuestions,
    attemptedCount,
    remainingCount,
    progressPct,
    correctLatestCount,
    wrongLatestCount,
    latestAccuracyPct,
    flaggedCount,
    notedCount,
    dueWrongCount,
    examAvg5,
    weakestLessons,
    attemptAccuracy: {
      today: bucketStats(todayAttempts),
      last7d: bucketStats(last7Attempts),
      allTime: bucketStats(allAttempts)
    },
    timing: {
      avg: timingStats(allAttempts),
      correct: timingStats(allAttempts.filter((a) => a.ok)),
      wrong: timingStats(allAttempts.filter((a) => !a.ok))
    },
    totalCards: cards.length,
    totalDecks: sourcesSet.size,
    subjectQuestionsFallback: subject && subject.questions ? Number(subject.questions) || 0 : 0
  };
}

function getSubjectLiveSummary(subject) {
  const sid = typeof subject === "string" ? subject : subject.id;
  const s = computeTab9Stats(sid);
  return {
    totalMcq: s.totalQuestions,
    totalCards: s.totalCards,
    totalDecks: s.totalDecks,
    doneMcq: s.attemptedCount,
    correctMcq: s.correctLatestCount,
    wrongMcq: s.wrongLatestCount,
    flaggedMcq: s.flaggedCount,
    notedMcq: s.notedCount,
    dueWrongCount: s.dueWrongCount,
    dueCardsCount: 0,
    avgAcc: s.latestAccuracyPct !== null ? s.latestAccuracyPct : 0
  };
}

function normalizeViTitle(str) {
  return String(str || "")
    .replace(/\.(md|tsv|txt|zip)$/i, "")
    .replace(/[đĐ]/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[–—\-_:.,/\\()[\]]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function matchLessonNumByFilename(filename, lessons) {
  const hayNorm = normalizeViTitle(filename);
  if (!hayNorm || hayNorm.length < 4) return 0;
  for (const l of lessons || []) {
    const m = /bài\s*(\d+)/i.exec(l.title);
    if (m && new RegExp(`\\bbai\\s*0?${m[1]}\\b`, "i").test(hayNorm)) return l.num;
    const stripped = l.title.replace(/^Bài\s*\d+\.\s*/i, "").trim();
    const strippedNorm = normalizeViTitle(stripped);
    if (strippedNorm && strippedNorm.length >= 6 && (hayNorm.includes(strippedNorm) || strippedNorm.includes(hayNorm))) {
      return l.num;
    }
    const parts = stripped.split(/[–—\-:]/).map((p) => normalizeViTitle(p)).filter((p) => p.length >= 6);
    if (parts.some((p) => hayNorm.includes(p) || (hayNorm.length >= 8 && p.includes(hayNorm)))) {
      return l.num;
    }
  }
  return 0;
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
  const byDeck = matchLessonNumByFilename(q.deckTag || "", lessons);
  if (byDeck > 0) return byDeck;
  const bySource = matchLessonNumByFilename(q.source || "", lessons);
  if (bySource > 0) return bySource;
  return 0;
}

function resolveMcqDeckGroup(q, lessons) {
  const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
  if (q.examGroup === "past" || q.examGroup === "pretest" || q.examGroup === "slide") {
    return q.examGroup;
  }
  if (q.examGroup === "by_lesson" || resolveMcqLessonNum(q, lessons) > 0) {
    return null;
  }
  if (q.examGroup === "other") return "other";
  if (/pretest/i.test(deckName)) return "pretest";
  if (/slide/i.test(deckName)) return "slide";
  if (/đề thi|cuối kỳ|giữa kỳ/i.test(deckName)) return "past";
  return "other";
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
      return { ...q, lessonNum: targetNum, examGroup: "by_lesson" };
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
    pool = pool.filter((q) => resolveMcqDeckGroup(q, lessons) !== null && examPrepSelectedDecks.has(q.deckTag || q.source || "Bộ câu hỏi khác"));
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
  thyroid: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-thy-trach" x1="22" y1="8" x2="42" y2="8" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.55"/>
        <stop offset="45%" stop-color="#e2e8f0" stop-opacity="0.9"/>
        <stop offset="100%" stop-color="#64748b" stop-opacity="0.5"/>
      </linearGradient>
      <radialGradient id="em-thy-lobe-l" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="35%" stop-color="#f59e0b"/>
        <stop offset="80%" stop-color="#c2410c"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </radialGradient>
      <radialGradient id="em-thy-lobe-r" cx="62%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="35%" stop-color="#f59e0b"/>
        <stop offset="80%" stop-color="#c2410c"/>
        <stop offset="100%" stop-color="#7c2d12"/>
      </radialGradient>
      <linearGradient id="em-thy-isth" x1="20" y1="30" x2="44" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#d97706"/>
        <stop offset="50%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#b45309"/>
      </linearGradient>
    </defs>
    <!-- Translucent tracheal cartilage column & rings -->
    <rect x="25.5" y="7" width="13" height="50" rx="6.5" fill="url(#em-thy-trach)" stroke="#cbd5e1" stroke-opacity="0.4" stroke-width="0.9"/>
    <path d="M26 12.5c3.5 1.3 8.5 1.3 12 0M26 17.5c3.5 1.3 8.5 1.3 12 0M26 22.5c3.5 1.3 8.5 1.3 12 0M26 42.5c3.5 1.3 8.5 1.3 12 0M26 47.5c3.5 1.3 8.5 1.3 12 0M26 52.5c3.5 1.3 8.5 1.3 12 0" stroke="#f8fafc" stroke-opacity="0.55" stroke-width="1.4" stroke-linecap="round"/>
    <!-- Thyroid cartilage notch -->
    <path d="M23.5 11.5c2.5-2.2 5.5-2.2 8.5-.4 3-1.8 6-1.8 8.5.4-.5 4.2-2.2 6.8-8.5 6.8s-8-2.6-8.5-6.8z" fill="#cbd5e1" fill-opacity="0.35" stroke="#e2e8f0" stroke-opacity="0.55" stroke-width="1"/>
    <!-- Left & Right Thyroid Lobes + Isthmus -->
    <path d="M24 27c2.4 1.6 5.5 2 8 2s5.6-.4 8-2v10.5c-2.5-1.2-5.3-1.6-8-1.6s-5.5.4-8 1.6V27z" fill="url(#em-thy-isth)"/>
    <path d="M25.5 21.5c-1.8-2.5-5.6-3.2-9.2-1.2-4.6 2.5-7.8 9.2-7.3 16.2.4 6 3.5 11.2 8.2 12.2 3.8.8 7.5-1.8 8.8-6.4 1.2-4.4 1.4-10.2.8-15.6-.2-2-.6-3.8-1.3-5.2z" fill="url(#em-thy-lobe-l)"/>
    <path d="M38.5 21.5c1.8-2.5 5.6-3.2 9.2-1.2 4.6 2.5 7.8 9.2 7.3 16.2-.4 6-3.5 11.2-8.2 12.2-3.8.8-7.5-1.8-8.8-6.4-1.2-4.4-1.4-10.2-.8-15.6.2-2 .6-3.8 1.3-5.2z" fill="url(#em-thy-lobe-r)"/>
    <!-- Specular highlights & subtle vascular accents -->
    <path d="M16.2 25.5c-2.4 2.8-3.8 7.4-3.3 12.2" stroke="#fef9c3" stroke-opacity="0.72" stroke-width="2" stroke-linecap="round"/>
    <path d="M47.8 25.5c2.4 2.8 3.8 7.4 3.3 12.2" stroke="#fef9c3" stroke-opacity="0.58" stroke-width="2" stroke-linecap="round"/>
    <path d="M20.5 31c-1.6 3-2.2 6.5-1.6 9.8M43.5 31c1.6 3 2.2 6.5 1.6 9.8" stroke="#991b1b" stroke-opacity="0.35" stroke-width="1.1" stroke-linecap="round"/>
    <circle cx="32" cy="8.5" r="2.2" fill="#fde047" fill-opacity="0.85"/>
  </svg>`,
  nutrition: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-nut-apple" cx="34%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#bbf7d0"/>
        <stop offset="32%" stop-color="#4ade80"/>
        <stop offset="72%" stop-color="#16a34a"/>
        <stop offset="100%" stop-color="#14532d"/>
      </radialGradient>
      <linearGradient id="em-nut-leaf" x1="30" y1="7" x2="50" y2="21" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#86efac"/>
        <stop offset="55%" stop-color="#22c55e"/>
        <stop offset="100%" stop-color="#15803d"/>
      </linearGradient>
      <radialGradient id="em-nut-slice" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="75%" stop-color="#dcfce7"/>
        <stop offset="100%" stop-color="#4ade80"/>
      </radialGradient>
    </defs>
    <!-- Glossy apple body -->
    <path d="M32 19.5c-3.8-2.6-9.5-2.2-13.8 1.4-5.5 4.6-7.4 13.8-4.1 22.2 2.9 7.4 8.8 12.4 14 12.4 2.3 0 3.1-1.1 3.9-1.1s1.6 1.1 3.9 1.1c5.2 0 11.1-5 14-12.4 3.3-8.4 1.4-17.6-4.1-22.2-4.3-3.6-10-4-13.8-1.4z" fill="url(#em-nut-apple)"/>
    <!-- Specular shine -->
    <path d="M18.5 26.5c-2.5 3.6-3.1 9-1.7 13.6" stroke="#ffffff" stroke-opacity="0.65" stroke-width="2.6" stroke-linecap="round"/>
    <!-- Stem & fresh emerald leaf -->
    <path d="M32 20c-.3-4.6 1.3-8.4 4.2-11" stroke="#a16207" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M33.2 16.5c2.2-6.8 8.8-10.2 15.8-8.8-.8 6.8-6.4 11.4-13.8 10.6" fill="url(#em-nut-leaf)"/>
    <path d="M35.5 15.8c3.6-2.8 7.5-4.4 11.2-5.4" stroke="#dcfce7" stroke-opacity="0.7" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Sliced metabolic fruit accent -->
    <circle cx="43.5" cy="41.5" r="10.5" fill="url(#em-nut-slice)" stroke="#16a34a" stroke-width="1.6"/>
    <circle cx="43.5" cy="41.5" r="7.5" fill="#fefce8" fill-opacity="0.7"/>
    <ellipse cx="41.5" cy="41" rx="1.1" ry="1.8" transform="rotate(-15 41.5 41)" fill="#713f12"/>
    <ellipse cx="45.5" cy="41" rx="1.1" ry="1.8" transform="rotate(15 45.5 41)" fill="#713f12"/>
    <!-- Luminous metabolic sparkle -->
    <path d="M16 14l1.2 3 3 1.2-3 1.2-1.2 3-1.2-3-3-1.2 3-1.2 1.2-3z" fill="#86efac"/>
  </svg>`,
  heart: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-hrt-glow" cx="38%" cy="34%" r="65%">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="40%" stop-color="#22d3ee"/>
        <stop offset="85%" stop-color="#0891b2"/>
        <stop offset="100%" stop-color="#155e75"/>
      </radialGradient>
      <linearGradient id="em-hrt-steel" x1="12" y1="8" x2="52" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="45%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
      <radialGradient id="em-hrt-bell" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="45%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#334155"/>
      </radialGradient>
    </defs>
    <!-- Glowing cyan-teal heart backdrop -->
    <path d="M33 50.5S15 39.6 15 26.2a10.2 10.2 0 0 1 18-6.5 10.2 10.2 0 0 1 18 6.5c0 13.4-18 24.3-18 24.3z" fill="url(#em-hrt-glow)" fill-opacity="0.88"/>
    <path d="M20.5 23.5c-1.8 2-2.4 5-1.4 7.8" stroke="#ecfeff" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>
    <!-- ECG Trace -->
    <path d="M17.5 32.5h6.2l2.6-6.8 3.8 12.2 3.2-8.2 2.2 2.8h9" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Metallic Stethoscope binaurals & braided dark tubing -->
    <path d="M15 9.5v10.2a9 9 0 0 0 18 0V9.5" stroke="url(#em-hrt-steel)" stroke-width="2.8" stroke-linecap="round"/>
    <circle cx="15" cy="9" r="2.2" fill="#f1f5f9"/>
    <circle cx="33" cy="9" r="2.2" fill="#f1f5f9"/>
    <path d="M24 28.8v11.5a11.5 11.5 0 0 0 23 0v-6.5" stroke="#1e293b" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M24 28.8v11.5a11.5 11.5 0 0 0 23 0v-6.5" stroke="#64748b" stroke-opacity="0.55" stroke-width="1.4" stroke-dasharray="2 2" stroke-linecap="round"/>
    <!-- Glossy silver chestpiece -->
    <circle cx="47" cy="31" r="6.8" fill="url(#em-hrt-bell)" stroke="#e2e8f0" stroke-width="1.2"/>
    <circle cx="47" cy="31" r="3.6" fill="#0e7490" stroke="#67e8f9" stroke-width="1"/>
  </svg>`,
  orthopedics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ort-bone" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="38%" stop-color="#e2e8f0"/>
        <stop offset="78%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
      <radialGradient id="em-ort-rim" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#c7d2fe" stop-opacity="0.65"/>
        <stop offset="100%" stop-color="#4f46e5" stop-opacity="0.1"/>
      </radialGradient>
    </defs>
    <!-- Subtle indigo ambient joint glow -->
    <circle cx="32" cy="32" r="24" fill="url(#em-ort-rim)"/>
    <!-- 3D Ivory-shaded Femur / Humerus bone -->
    <g transform="rotate(-32 32 32)">
      <path d="M24.5 11.5a5.5 5.5 0 0 1 7.5 2.1 5.5 5.5 0 0 1 7.5-2.1c2.8 1.6 3.5 5.4 1.5 8l-2.6 3.2v18.6l2.6 3.2c2 2.6 1.3 6.4-1.5 8a5.5 5.5 0 0 1-7.5-2.1 5.5 5.5 0 0 1-7.5 2.1c-2.8-1.6-3.5-5.4-1.5-8l2.6-3.2V22.7l-2.6-3.2c-2-2.6-1.3-6.4 1.5-8z" fill="url(#em-ort-bone)" stroke="#c7d2fe" stroke-opacity="0.5" stroke-width="0.9"/>
      <!-- Cortical bone sheen -->
      <path d="M28.8 22v20" stroke="#ffffff" stroke-opacity="0.78" stroke-width="2.2" stroke-linecap="round"/>
      <!-- Articular cartilage highlights -->
      <path d="M24.5 13.5c1.5-1.2 3.5-1 4.8.4M35 13.9c1.3-1.4 3.3-1.6 4.8-.4" stroke="#a5b4fc" stroke-opacity="0.85" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M24.5 50.5c1.5 1.2 3.5 1 4.8-.4M35 50.1c1.3 1.4 3.3 1.6 4.8.4" stroke="#818cf8" stroke-opacity="0.75" stroke-width="1.5" stroke-linecap="round"/>
    </g>
  </svg>`,
  epidemiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-epi-core" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#bae6fd"/>
        <stop offset="35%" stop-color="#38bdf8"/>
        <stop offset="78%" stop-color="#2563eb"/>
        <stop offset="100%" stop-color="#1e3a8a"/>
      </radialGradient>
      <linearGradient id="em-epi-spike" x1="10" y1="10" x2="50" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#7dd3fc"/>
        <stop offset="100%" stop-color="#1d4ed8"/>
      </linearGradient>
    </defs>
    <!-- Spikes -->
    <path d="M30 8v9M30 47v9M6 32h9M45 32h9M13 15l6.5 6.5M40.5 42.5L47 49M47 15l-6.5 6.5M19.5 42.5L13 49" stroke="url(#em-epi-spike)" stroke-width="3" stroke-linecap="round"/>
    <circle cx="30" cy="8" r="3.2" fill="#93c5fd"/>
    <circle cx="30" cy="56" r="3.2" fill="#3b82f6"/>
    <circle cx="6" cy="32" r="3.2" fill="#93c5fd"/>
    <circle cx="54" cy="32" r="3.2" fill="#3b82f6"/>
    <circle cx="13" cy="15" r="2.8" fill="#bae6fd"/>
    <circle cx="47" cy="49" r="2.8" fill="#2563eb"/>
    <circle cx="47" cy="15" r="2.8" fill="#60a5fa"/>
    <circle cx="13" cy="49" r="2.8" fill="#3b82f6"/>
    <!-- 3D Virion Globe -->
    <circle cx="30" cy="32" r="15.5" fill="url(#em-epi-core)" stroke="#bae6fd" stroke-opacity="0.45" stroke-width="1"/>
    <!-- Specular & surface proteins -->
    <ellipse cx="24" cy="25" rx="5.5" ry="3.2" transform="rotate(-28 24 25)" fill="#ffffff" fill-opacity="0.38"/>
    <circle cx="35" cy="28" r="2.6" fill="#1e40af" fill-opacity="0.45"/>
    <circle cx="26" cy="37" r="3.2" fill="#1e40af" fill-opacity="0.38"/>
    <circle cx="36" cy="38" r="1.8" fill="#93c5fd" fill-opacity="0.55"/>
    <!-- Satellite micro-virion -->
    <circle cx="52" cy="15" r="4.2" fill="url(#em-epi-core)"/>
    <circle cx="53.5" cy="47" r="3.2" fill="url(#em-epi-core)"/>
  </svg>`,
  population: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-pop-bar1" x1="10" y1="44" x2="54" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="50%" stop-color="#f43f5e"/>
        <stop offset="100%" stop-color="#be123c"/>
      </linearGradient>
      <linearGradient id="em-pop-bar2" x1="15" y1="35" x2="49" y2="43" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fed7aa"/>
        <stop offset="50%" stop-color="#fb923c"/>
        <stop offset="100%" stop-color="#ea580c"/>
      </linearGradient>
      <linearGradient id="em-pop-bar3" x1="21" y1="26" x2="43" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="55%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#d97706"/>
      </linearGradient>
      <radialGradient id="em-pop-head" cx="38%" cy="32%" r="65%">
        <stop offset="0%" stop-color="#fff1f2"/>
        <stop offset="50%" stop-color="#fb7185"/>
        <stop offset="100%" stop-color="#9f1239"/>
      </radialGradient>
    </defs>
    <!-- Layered 3D age pyramid -->
    <rect x="10" y="45" width="44" height="7.5" rx="3.75" fill="url(#em-pop-bar1)"/>
    <rect x="15.5" y="35.5" width="33" height="7.5" rx="3.75" fill="url(#em-pop-bar2)"/>
    <rect x="21.5" y="26" width="21" height="7.5" rx="3.75" fill="url(#em-pop-bar3)"/>
    <!-- Top specular lines -->
    <path d="M13 46.8h38M18.5 37.3h27M24.5 27.8h15" stroke="#ffffff" stroke-opacity="0.4" stroke-width="1.1" stroke-linecap="round"/>
    <!-- Sculpted community figures -->
    <circle cx="32" cy="14.5" r="5" fill="url(#em-pop-head)"/>
    <circle cx="19" cy="18.5" r="3.8" fill="url(#em-pop-head)" fill-opacity="0.88"/>
    <circle cx="45" cy="18.5" r="3.8" fill="url(#em-pop-head)" fill-opacity="0.88"/>
  </svg>`,
  surgery: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-srg-steel" x1="10" y1="10" x2="54" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="40%" stop-color="#cbd5e1"/>
        <stop offset="80%" stop-color="#64748b"/>
        <stop offset="100%" stop-color="#334155"/>
      </linearGradient>
      <linearGradient id="em-srg-blade" x1="36" y1="10" x2="54" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="60%" stop-color="#e2e8f0"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
      <linearGradient id="em-srg-crimson" x1="14" y1="14" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="60%" stop-color="#f43f5e"/>
        <stop offset="100%" stop-color="#9f1239"/>
      </linearGradient>
    </defs>
    <!-- Anatomical Forceps / Scissors -->
    <path d="M16 14l26 26" stroke="url(#em-srg-steel)" stroke-width="3.6" stroke-linecap="round"/>
    <path d="M14 17l24 24" stroke="url(#em-srg-crimson)" stroke-opacity="0.7" stroke-width="1.6" stroke-linecap="round"/>
    <circle cx="44.5" cy="44.5" r="5.2" stroke="url(#em-srg-steel)" stroke-width="3"/>
    <circle cx="37" cy="49" r="4.2" stroke="url(#em-srg-crimson)" stroke-width="2.6"/>
    <!-- Metallic Surgical Scalpel -->
    <path d="M12.5 50.5l22.5-22.5 3.6 3.6-20 20c-1.8 1.8-4.5 1.5-6.1-1.1z" fill="url(#em-srg-steel)" stroke="#f8fafc" stroke-opacity="0.4" stroke-width="0.8"/>
    <!-- Beveled razor blade -->
    <path d="M35 28l11.5-15c1.2-1.5 3.5-1.2 4 .6.5 1.8-.3 4.2-2.2 6.1L38.6 31.6 35 28z" fill="url(#em-srg-blade)" stroke="#ffffff" stroke-opacity="0.7" stroke-width="0.8"/>
    <!-- Knurled grip ridges & crimson accent -->
    <path d="M19.5 43.5l3.5 3.5M23 40l3.5 3.5M26.5 36.5l3.5 3.5" stroke="#fb7185" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`,
  cardiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-car-hrt" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fda4af"/>
        <stop offset="45%" stop-color="#e11d48"/>
        <stop offset="100%" stop-color="#881337"/>
      </radialGradient>
    </defs>
    <path d="M32 53S11 40.5 11 25.5a11.5 11.5 0 0 1 21-6.8 11.5 11.5 0 0 1 21 6.8C53 40.5 32 53 32 53z" fill="url(#em-car-hrt)"/>
    <path d="M17.5 23c-1.8 2-2.5 5-1.5 8" stroke="#ffe4e6" stroke-opacity="0.65" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M15 33h7.5l3.2-7.5 4.3 13 3.8-8.8 2.5 3.3H49" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  neurology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-neu-brain" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#ddd6fe"/>
        <stop offset="45%" stop-color="#8b5cf6"/>
        <stop offset="100%" stop-color="#4c1d95"/>
      </radialGradient>
    </defs>
    <path d="M32 12c-10 0-17.5 7-17.5 16.5 0 5.5 2.6 10.2 6.6 13.4V51h21.8v-9.1c4-3.2 6.6-7.9 6.6-13.4C49.5 19 42 12 32 12z" fill="url(#em-neu-brain)"/>
    <path d="M32 12v31M22 24c3.2 0 5.5 2.2 5.5 5.5M42 24c-3.2 0-5.5 2.2-5.5 5.5M23 35c3 0 5-1.5 5-4M41 35c-3 0-5-1.5-5-4" stroke="#ede9fe" stroke-opacity="0.75" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`,
  pediatrics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-ped-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="50%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#b45309"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="21" r="9.5" fill="url(#em-ped-grad)"/>
    <path d="M16 50c0-8.8 7.2-16 16-16s16 7.2 16 16" fill="url(#em-ped-grad)" fill-opacity="0.88"/>
    <path d="M27.5 17.5c1.5-1.5 3.5-2 5.5-1.5" stroke="#fffbeb" stroke-opacity="0.7" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  obstetrics: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="em-obs-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fbcfe8"/>
        <stop offset="50%" stop-color="#ec4899"/>
        <stop offset="100%" stop-color="#9d174d"/>
      </radialGradient>
    </defs>
    <circle cx="32" cy="30" r="16" fill="url(#em-obs-grad)"/>
    <circle cx="32" cy="30" r="6.5" fill="#fdf2f8" fill-opacity="0.85"/>
  </svg>`,
  pharmacology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-pha-cap1" x1="16" y1="16" x2="36" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#a5f3fc"/>
        <stop offset="100%" stop-color="#0284c7"/>
      </linearGradient>
      <linearGradient id="em-pha-cap2" x1="28" y1="28" x2="48" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="100%" stop-color="#94a3b8"/>
      </linearGradient>
    </defs>
    <g transform="rotate(-35 32 32)">
      <rect x="13" y="21" width="38" height="22" rx="11" fill="url(#em-pha-cap2)"/>
      <path d="M24 21h8v22h-8a11 11 0 0 1 0-22z" fill="url(#em-pha-cap1)"/>
      <path d="M18 26.5h26" stroke="#ffffff" stroke-opacity="0.55" stroke-width="2.4" stroke-linecap="round"/>
    </g>
  </svg>`,
  anatomy: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ana-grad" x1="20" y1="10" x2="44" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="55%" stop-color="#cbd5e1"/>
        <stop offset="100%" stop-color="#64748b"/>
      </linearGradient>
    </defs>
    <rect x="24" y="10" width="9" height="44" rx="4.5" fill="url(#em-ana-grad)"/>
    <path d="M33 18c8 0 13 3 13 6M33 28c9 0 14 3 14 6M33 38c8 0 12 2.5 12 5.5" stroke="#e2e8f0" stroke-width="4" stroke-linecap="round"/>
  </svg>`,
  physiology: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-phy-grad" x1="8" y1="32" x2="56" y2="32" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#67e8f9"/>
        <stop offset="50%" stop-color="#38bdf8"/>
        <stop offset="100%" stop-color="#818cf8"/>
      </linearGradient>
    </defs>
    <path d="M8 34h10l5-16 7 28 6-18 4 6h16" stroke="url(#em-phy-grad)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  stethoscope: `<svg viewBox="0 0 64 64" width="46" height="46" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <linearGradient id="em-ste-grad" x1="14" y1="10" x2="50" y2="54" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#f8fafc"/>
        <stop offset="50%" stop-color="#94a3b8"/>
        <stop offset="100%" stop-color="#475569"/>
      </linearGradient>
    </defs>
    <path d="M16 12v13a11 11 0 0 0 22 0V12" stroke="url(#em-ste-grad)" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M27 36v5a11.5 11.5 0 0 0 23 0v-9" stroke="#334155" stroke-width="4" stroke-linecap="round"/>
    <circle cx="50" cy="27" r="5.5" fill="url(#em-ste-grad)" stroke="#e2e8f0" stroke-width="1.2"/>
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
  sourceGroup: "by_lesson", // "by_lesson" | "slide" | "pretest" | "past" | "other"
  targetLessonNum: 0,
  mergeMode: "merge", // "merge" | "replace_file" | "replace"
  conflictInfo: null,
  loading: false,
  error: "",
  filesSummary: [],
  mcqs: [],
  cards: [],
  mediaEntries: [] // { filename, dataUrl }
};

function openEpImportModal(subjectId, presetLessonNum) {
  const preselectedLesson = Number(presetLessonNum || 0) > 0
    ? Number(presetLessonNum)
    : (examPrepSelectedLessons.size === 1 ? Number(Array.from(examPrepSelectedLessons)[0]) || 0 : 0);
  epImportState = {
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
  const cur = ExamPrepBank.getSubjectData(subjectId);
  const lessons = EXAM_PREP_LESSONS[subjectId] || [];
  const incomingNames = new Set(
    incomingMcqs.map((q) => normalizeViTitle(q.deckTag || q.source || "")).filter(Boolean)
  );
  if (!incomingNames.size) return null;
  let existingCount = 0;
  const matchedNames = new Set();
  (cur.mcqs || []).forEach((q) => {
    const qName = normalizeViTitle(q.deckTag || q.source || "");
    if (!qName || !incomingNames.has(qName)) return;
    if (sourceGroup === "by_lesson") {
      const qLesson = resolveMcqLessonNum(q, lessons);
      if (targetLessonNum > 0 ? qLesson === targetLessonNum : qLesson > 0) {
        existingCount++;
        matchedNames.add(q.deckTag || q.source || qName);
      }
    } else {
      const qGrp = resolveMcqDeckGroup(q, lessons);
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
  epImportState.loading = true;
  epImportState.error = "";
  epImportState.conflictInfo = null;
  epImportState.filesSummary = [];
  epImportState.mcqs = [];
  epImportState.cards = [];
  epImportState.mediaEntries = [];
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
        const entries = await readZipArchive(ab);
        let zipTsvCount = 0;
        let zipImgCount = 0;
        for (const entry of entries) {
          if (tsvExts.test(entry.basename)) {
            const txt = decoder.decode(entry.bytes);
            const parsed = parseAnkiTsv(txt, entry.basename);
            epImportState.mcqs.push(...parsed.mcqs);
            epImportState.cards.push(...parsed.cards);
            parsedFilenames.push(entry.basename);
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
        parsedFilenames.push(file.name);
        epImportState.filesSummary.push(`📄 ${file.name} (${parsed.noteType}: ${parsed.mcqs.length} MCQ)`);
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
    } else {
      const lessons = EXAM_PREP_LESSONS[epImportState.subjectId] || [];
      if (epImportState.sourceGroup === "by_lesson" && Number(epImportState.targetLessonNum || 0) === 0 && parsedFilenames.length > 0) {
        const autoLesson = matchLessonNumByFilename(parsedFilenames[0], lessons);
        if (autoLesson > 0) epImportState.targetLessonNum = autoLesson;
      }
      epImportState.conflictInfo = getImportFileConflict(
        epImportState.subjectId,
        epImportState.sourceGroup,
        Number(epImportState.targetLessonNum || 0),
        epImportState.mcqs
      );
      if (!epImportState.conflictInfo) {
        epImportState.loading = false;
        await commitEpImport();
        return;
      }
    }
  } catch (err) {
    epImportState.error = err && err.message ? err.message : "Không thể đọc file vừa chọn.";
  } finally {
    epImportState.loading = false;
    if (epImportState.open) renderEpOverlayModal();
  }
}

async function commitEpImport() {
  const sid = epImportState.subjectId;
  if (!sid) return;
  const cur = ExamPrepBank.getSubjectData(sid);
  const lessons = EXAM_PREP_LESSONS[sid] || [];
  const group = epImportState.sourceGroup || "by_lesson";
  const targetLesson = group === "by_lesson" ? Number(epImportState.targetLessonNum || 0) : 0;

  let nextMcqs = epImportState.mergeMode === "replace" && epImportState.mcqs.length ? [] : [...cur.mcqs];
  let nextCards = epImportState.mergeMode === "replace" && epImportState.cards.length ? [] : [...cur.cards];

  if (epImportState.mergeMode === "replace_file" && epImportState.mcqs.length) {
    const incomingNames = new Set(
      epImportState.mcqs.map((q) => normalizeViTitle(q.deckTag || q.source || "")).filter(Boolean)
    );
    nextMcqs = nextMcqs.filter((q) => {
      const qName = normalizeViTitle(q.deckTag || q.source || "");
      if (!qName || !incomingNames.has(qName)) return true;
      if (group === "by_lesson") {
        const qLesson = resolveMcqLessonNum(q, lessons);
        return targetLesson > 0 ? qLesson !== targetLesson : qLesson === 0;
      }
      return resolveMcqDeckGroup(q, lessons) !== group;
    });
  }

  const mergeById = (base, incoming) => {
    const map = new Map(base.map((item) => [item.id, item]));
    incoming.forEach((item) => map.set(item.id, item));
    return Array.from(map.values());
  };

  if (epImportState.mcqs.length) {
    const taggedMcqs = epImportState.mcqs.map((q) => {
      if (group !== "by_lesson") {
        return { ...q, examGroup: group, lessonNum: 0, skipLessonMatch: true };
      }
      const resolvedLesson = targetLesson > 0 ? targetLesson : resolveMcqLessonNum(q, lessons);
      return {
        ...q,
        examGroup: resolvedLesson > 0 ? "by_lesson" : "other",
        lessonNum: resolvedLesson,
        skipLessonMatch: false
      };
    });
    nextMcqs = mergeById(nextMcqs, taggedMcqs);
  }
  if (epImportState.cards.length) nextCards = mergeById(nextCards, epImportState.cards);

  await ExamPrepBank.saveMediaBatch(sid, epImportState.mediaEntries);
  await ExamPrepBank.saveSubjectData(sid, { mcqs: nextMcqs, cards: nextCards });

  const addedMsg = `Đã nạp ${epImportState.mcqs.length} câu MCQ, ${epImportState.mediaEntries.length} ảnh.`;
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

function recordQuestionAnswer(q, chosenOrigKey, timeSec, durationMs, mode) {
  const isCorrect = chosenOrigKey === q.correctAnswer;
  const nowIso = new Date().toISOString();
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

  epProgress.qProgress[q.id] = {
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

  const rawElapsedMs = epQuizSession.questionEnterMs ? Math.max(0, Date.now() - epQuizSession.questionEnterMs) : 0;
  const elapsed = Math.max(1, Math.round(rawElapsedMs / 1000));
  item.timeSec += elapsed;
  item.durationMs = (item.durationMs || 0) + rawElapsedMs;
  epQuizSession.questionEnterMs = Date.now();
  item.chosenOrigKey = origKey;

  if (epQuizSession.mode !== "exam") {
    item.revealed = true;
    recordQuestionAnswer(item.q, origKey, item.timeSec, item.durationMs, epQuizSession.mode);
    renderExamPrep();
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
          ? recordQuestionAnswer(it.q, it.chosenOrigKey, it.timeSec || 10, it.durationMs, "exam")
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
    const lessons = EXAM_PREP_LESSONS[epImportState.subjectId] || [];
    const hasData = epImportState.mcqs.length > 0 || epImportState.cards.length > 0 || epImportState.mediaEntries.length > 0;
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
                ${sourceGroups.map((g) => `<option value="${g.id}" ${epImportState.sourceGroup === g.id ? "selected" : ""}>${g.label}</option>`).join("")}
              </select>
            </div>
            ${
              epImportState.sourceGroup === "by_lesson" && lessons.length > 0
                ? `<div>
                     <label class="ep-ws-card-title" for="select-ep-import-lesson" style="display:block;margin-bottom:0.3rem;">2. BÀI HỌC ĐÍCH</label>
                     <select id="select-ep-import-lesson" class="select-control" style="width:100%;">
                       <option value="0">Tự động nhận diện theo tên file / Source</option>
                       ${lessons
                         .map((l) => `<option value="${l.num}" ${Number(epImportState.targetLessonNum || 0) === l.num ? "selected" : ""}>${M.escapeHtml(l.title)}</option>`)
                         .join("")}
                     </select>
                   </div>`
                : ""
            }
          </div>

          <label class="ep-import-drop" id="ep-modal-dropzone" for="input-ep-import-files">
            <input type="file" id="input-ep-import-files" accept=".tsv,.txt,.zip,image/*" multiple hidden />
            <div style="font-size:1.6rem;">📂</div>
            <div style="font-weight:700;font-size:0.9rem;">${epImportState.sourceGroup === "by_lesson" && lessons.length > 0 ? "3." : "2."} Kéo–thả hoặc bấm để chọn file <code>.tsv</code> / <code>.zip</code></div>
            <div style="font-size:0.78rem;color:var(--text-secondary);">Chọn xong sẽ tự động nạp thẳng vào đích đã chọn (trừ khi trùng tên file cần xác nhận)</div>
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
                <span class="pill pill-emerald mono">${epImportState.mediaEntries.length} ảnh media</span>
              </div>
              ${
                epImportState.conflictInfo
                  ? `<div style="margin:0.6rem 0;padding:0.65rem 0.8rem;border-radius:10px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.32);font-size:0.82rem;color:var(--text-primary);">
                       Đã có <strong>${epImportState.conflictInfo.existingCount} câu</strong> từ file <code>${M.escapeHtml(epImportState.conflictInfo.filenames.join(", "))}</code> trong mục đích. Chọn cách xử lý:
                     </div>`
                  : ""
              }
              <div class="ep-import-mode-row">
                <label><input type="radio" name="ep-import-mode" value="merge" ${epImportState.mergeMode === "merge" ? "checked" : ""} /> Gộp thêm câu mới (giữ câu cũ, cập nhật trùng ID)</label>
                ${
                  epImportState.conflictInfo
                    ? `<label><input type="radio" name="ep-import-mode" value="replace_file" ${epImportState.mergeMode === "replace_file" ? "checked" : ""} /> Thay thế bộ câu hỏi cũ của file này</label>`
                    : `<label><input type="radio" name="ep-import-mode" value="replace" ${epImportState.mergeMode === "replace" ? "checked" : ""} /> Thay thế toàn bộ câu hỏi của môn này</label>`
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
                ? `<button type="button" class="btn btn-sm btn-primary" id="btn-ep-import-commit" ${!epImportState.loading ? "" : "disabled"}>Xác nhận nhập</button>`
                : ""
            }
          </div>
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
  const stats = computeTab9Stats(subject.id);
  const totalQ = stats.totalQuestions;
  const circumference = 276.46;
  const ringOffset = Number((circumference * (1 - stats.progressPct / 100)).toFixed(2));

  let bodyHtml = "";
  if (examPrepStatsSubTab === "overview") {
    const accToday = stats.attemptAccuracy.today;
    const acc7d = stats.attemptAccuracy.last7d;
    const accAll = stats.attemptAccuracy.allTime;
    const weakLessonsHtml = stats.weakestLessons.length > 0
      ? `<div class="ep-lesson-list" style="margin-top:0.55rem;">
          ${stats.weakestLessons.slice(0, 4).map((l) => `
            <button type="button" class="ep-lesson-row" data-ep-weak-lesson="${l.num}" style="width:100%;text-align:left;cursor:pointer;background:transparent;border:none;color:inherit;font:inherit;">
              <div class="ep-lesson-row-title">${M.escapeHtml(l.title)}</div>
              <div class="ep-lesson-row-bar"><span style="width:${l.latestAccuracyPct ?? 0}%"></span></div>
              <div class="ep-lesson-row-num num-tabular" style="color:var(--rose-accent);">${l.wrongLatest} sai</div>
              <div class="ep-lesson-row-pct num-tabular">${l.latestAccuracyPct !== null ? `${l.latestAccuracyPct}%` : "—"}</div>
            </button>
          `).join("")}
        </div>`
      : `<div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.45rem;">Chưa có dữ liệu làm bài. Bấm một bài sau khi làm để luyện ngay các câu chưa đúng.</div>`;

    bodyHtml = `
      <p class="ep-stats-caption">Tính theo lần làm gần nhất của mỗi câu. Thi thử được ghi điểm sau khi nộp bài, luyện tập được ghi ngay khi chọn đáp án.</p>
      <div class="ep-stats-hero-grid">
        <section class="ep-ws-card ep-stats-ring-card">
          <div class="ep-sr-ring-wrap">
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle class="ep-sr-ring-track" cx="50" cy="50" r="44"></circle>
              <circle class="ep-sr-ring-fill" cx="50" cy="50" r="44" stroke-dasharray="${circumference}" stroke-dashoffset="${ringOffset}"></circle>
            </svg>
            <div class="ep-sr-ring-center"><strong>${stats.progressPct}%</strong></div>
          </div>
          <div>
            <div class="num-tabular" style="font-size:1.85rem;color:var(--text-primary);">${stats.attemptedCount} <span style="font-size:1rem;color:var(--text-muted);font-weight:600;">/ ${totalQ}</span></div>
            <div style="font-size:0.84rem;color:var(--text-secondary);">câu đã làm</div>
            <div class="num-tabular" style="font-size:0.8rem;color:var(--text-muted);margin-top:0.2rem;font-weight:500;">còn ${stats.remainingCount} câu chưa làm</div>
          </div>
        </section>

        <div style="display:flex;flex-direction:column;gap:0.85rem;">
          <div class="ep-stats-mini-grid">
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val" style="color:var(--brand-primary);">${stats.latestAccuracyPct !== null ? `${stats.latestAccuracyPct}%` : "—"}</div>
              <div class="ep-ws-kpi-label">đúng ở lần gần nhất</div>
            </div>
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val" style="color:var(--rose-accent);">${stats.wrongLatestCount}</div>
              <div class="ep-ws-kpi-label">câu đang sai</div>
            </div>
            <div class="ep-stats-mini-card">
              <div class="ep-stats-mini-val">${stats.examAvg5 !== null ? stats.examAvg5 : "—"}</div>
              <div class="ep-ws-kpi-label">điểm TB 5 lần thi gần nhất</div>
            </div>
          </div>

          <section class="ep-ws-card" style="padding:0.95rem 1.1rem;">
            <h3 class="ep-ws-card-title">BÀI CẦN ÔN NHẤT</h3>
            ${weakLessonsHtml}
          </section>
        </div>
      </div>

      <div class="ep-sr-mid-grid">
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">ĐỘ CHÍNH XÁC MỖI LƯỢT CHỌN</h3>
          <div class="ep-stats-3col">
            <div class="ep-stats-subbox"><strong class="num-tabular">${accToday.pct !== null ? `${accToday.pct}%` : "—"}</strong><div class="ep-ws-kpi-label">Hôm nay · đúng ${accToday.correct}/${accToday.total} lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">${acc7d.pct !== null ? `${acc7d.pct}%` : "—"}</strong><div class="ep-ws-kpi-label">7 ngày qua · đúng ${acc7d.correct}/${acc7d.total} lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">${accAll.pct !== null ? `${accAll.pct}%` : "—"}</strong><div class="ep-ws-kpi-label">Từ trước đến nay · ${accAll.correct}/${accAll.total} lượt</div></div>
          </div>
          <div class="ep-lesson-footnote" style="margin-top:0.6rem;">Tính mọi lượt chọn, kể cả làm lại. Theo từng bài: xem mục Chỗ yếu.</div>
        </section>

        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">THỜI GIAN MỖI CÂU</h3>
          <div class="ep-stats-3col">
            <div class="ep-stats-subbox"><strong class="num-tabular">${stats.timing.avg.label}</strong><div class="ep-ws-kpi-label">Trung bình · ${stats.timing.avg.count} lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">${stats.timing.correct.label}</strong><div class="ep-ws-kpi-label">Khi làm đúng · ${stats.timing.correct.count} lượt</div></div>
            <div class="ep-stats-subbox"><strong class="num-tabular">${stats.timing.wrong.label}</strong><div class="ep-ws-kpi-label">Khi làm sai · ${stats.timing.wrong.count} lượt</div></div>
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
          dotCls = hasGist ? (epSyncMeta.pendingPush ? "is-pending" : "is-ok") : "";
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
  if (examPrepMode === "anki") examPrepMode = "practice";
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  const glands = EXAM_PREP_GLANDS[subject.id] || [];
  const live = getSubjectLiveSummary(subject);
  const totalQuestions = subject.isOsce ? subject.cases || 0 : live.totalMcq || subject.questions || 0;
  const totalExams = subject.exams || 0;
  const unitLabel = subject.isOsce ? "ca" : "câu";

  const subtitleText = subject.isOsce
    ? `${examPrepYear} · 0 ca · 0 trạm`
    : `${examPrepYear} · ${totalQuestions} câu · ${totalExams} đề`;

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
    const grp = resolveMcqDeckGroup(q, lessons);
    if (!grp) return;
    const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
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
        examPrepMode === "wrong"
          ? renderExamPrepWrongReviewView(subject, lessons)
          : examPrepMode === "stats"
            ? renderExamPrepStatsView(subject, lessons)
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
    shell.innerHTML = `<div class="ep-flip-shell-head">${getExamPrepIconSvg(subject.icon)}<span>${M.escapeHtml(subject.title)}</span></div>`;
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
      const groupBtn = !e.target.closest("[data-ep-group-check]") ? e.target.closest("[data-ep-group]") : null;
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
          const lessons = EXAM_PREP_LESSONS[subject.id] || [];
          const groupDeckNames = new Set();
          (bank.mcqs || []).forEach((q) => {
            const grp = resolveMcqDeckGroup(q, lessons);
            if (grp === gid) {
              groupDeckNames.add(q.deckTag || q.source || "Bộ câu hỏi khác");
            }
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
      const weakLessonBtn = e.target.closest("[data-ep-weak-lesson]");
      if (weakLessonBtn) {
        const subject = (EXAM_PREP_CATALOG[examPrepYear] || []).find((s) => s.id === examPrepActiveSubjectId);
        const lessonNum = Number(weakLessonBtn.getAttribute("data-ep-weak-lesson")) || 0;
        if (subject && lessonNum > 0) {
          const lessons = EXAM_PREP_LESSONS[subject.id] || [];
          const bank = ExamPrepBank.getSubjectData(subject.id);
          const lessonMcqs = (bank.mcqs || []).filter((q) => resolveMcqLessonNum(q, lessons) === lessonNum);
          const wrongPool = lessonMcqs.filter((q) => {
            const p = epProgress.qProgress[q.id];
            return p && p.attempts > 0 && !p.lastCorrect;
          });
          const unmasteredPool = wrongPool.length > 0
            ? wrongPool
            : lessonMcqs.filter((q) => {
                const p = epProgress.qProgress[q.id];
                return !p || p.attempts === 0 || !p.lastCorrect;
              });
          startQuizSession(subject, "practice", unmasteredPool);
        }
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
        ExamPrepBank.loadAll().then(async () => {
          if (typeof M.sbPushEpBank === "function") {
            await M.sbPushEpBank(buildEpBankPayload(), false);
          }
        });
        return;
      }
      if (e.target.closest("#btn-ep-sb-pull")) {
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
      const target = e.target.closest("[data-ep-gland], .ep-ws-kpi.is-actionable, [data-ep-group]");
      if (!target || (target.hasAttribute("data-ep-group") && e.target.closest("button"))) return;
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
      const val = e.target.value;
      epImportState.mergeMode = val === "replace" || val === "replace_file" ? val : "merge";
    } else if (e.target.id === "select-ep-import-group") {
      epImportState.sourceGroup = e.target.value || "by_lesson";
      if (epImportState.mcqs.length) {
        epImportState.conflictInfo = getImportFileConflict(
          epImportState.subjectId,
          epImportState.sourceGroup,
          Number(epImportState.targetLessonNum || 0),
          epImportState.mcqs
        );
      }
      renderEpOverlayModal();
    } else if (e.target.id === "select-ep-import-lesson") {
      epImportState.targetLessonNum = Number(e.target.value) || 0;
      if (epImportState.mcqs.length) {
        epImportState.conflictInfo = getImportFileConflict(
          epImportState.subjectId,
          epImportState.sourceGroup,
          epImportState.targetLessonNum,
          epImportState.mcqs
        );
        renderEpOverlayModal();
      }
    }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "ep-quiz-mynote" && epQuizSession) {
      const q = epQuizSession.items[epQuizSession.idx]?.q;
      if (q) {
        const prev = epProgress.qProgress[q.id] || { attempts: 0, correctCount: 0, wrongCount: 0, lastCorrect: false, flagged: false };
        epProgress.qProgress[q.id] = { ...prev, note: e.target.value, updatedAt: new Date().toISOString() };
        saveExamPrepProgress();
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
          await pullEpFromGist(null, true);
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

  M.EXAM_PREP_CATALOG = EXAM_PREP_CATALOG;
  M.EXAM_PREP_LESSONS = EXAM_PREP_LESSONS;
  M.ExamPrepBank = ExamPrepBank;
  M.CardPageMorph = CardPageMorph;
  M.loadExamPrepPrefs = loadExamPrepPrefs;
  M.renderExamPrep = renderExamPrep;
  M.renderExamPrepIfActive = () => {
    if (M.state && M.state.activeTab === "exam_prep") renderExamPrep();
  };
  M.pushEpToGist = pushEpToGist;
  M.pullEpFromGist = pullEpFromGist;
  M.bindExamPrepEvents = bindExamPrepEvents;
  M.getExamPrepCustomDates = () => examPrepCustomDates;
  M.getEpBankCache = () => epBankCache;
  M.hasEpMediaKey = (key) => {
    if (!key) return false;
    if (epMediaCache.has(key)) return true;
    const sep = String(key).indexOf("::");
    if (sep > 0) {
      return epMediaCache.has(`${key.slice(0, sep)}::${key.slice(sep + 2).toLowerCase()}`);
    }
    return false;
  };
})(window.MMJ = window.MMJ || {});
