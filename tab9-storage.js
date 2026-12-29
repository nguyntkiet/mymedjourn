/* ==========================================================================
   MyMedJourn — Tab 9 Storage: IndexedDB Bank, Progress, Prefs & Cloud Sync
   ========================================================================== */

(function (M) {
  "use strict";
  const T9 = (M._t9 = M._t9 || {});
  const { EXAM_PREP_CATALOG } = M;

  const EXAM_PREP_CUSTOM_DATES_KEY = "mymedjourn_ep_exam_dates_v1";

  T9.s = T9.s || {
    examPrepYear: "Y3",
    examPrepShowCompleted: false,
    examPrepActiveSubjectId: null,
    examPrepMode: "practice",
    examPrepSource: "by_lesson",
    examPrepFilter: "all",
    examPrepSearch: "",
    examPrepSelectedGland: null,
    examPrepSelectedLessons: new Set(),
    examPrepSelectedDecks: new Set(),
    examPrepQuestionLimit: 0,
    examPrepBuilderCollapsed: false,
    examPrepStatsSubTab: "overview",
    examPrepWeakMetric: "wrong",
    examPrepHistoryFilter: "all",
    examPrepOpenGroups: { past: true, pretest: true, slide: false, other: true },
    examPrepOptions: {
      timeLimit: 60,
      shuffleQ: true,
      shuffleA: true,
      prioritizeReview: true,
      onlyPriority: false,
      flaggedRule: "priority",
      wrongRule: "latest_wrong",
      unseenRule: "unseen",
      dailyNewLimit: 20
    },
    examPrepCustomDates: {},
    examPrepEditingDateSubjectId: null,
    epProgress: { qProgress: {}, cProgress: {}, sessions: [], updatedAt: "" },
    epSyncMeta: {
      lastSyncAt: "",
      lastFileHash: "",
      lastFileAt: "",
      lastFileName: "",
      lastProgressAt: "",
      sessionsSinceBackup: 0,
      gistId: "",
      lastGistSyncAt: ""
    },
    epSyncState: { status: "idle", message: "" },
    epPendingJsonPreview: null,
    epUndoSnapshot: null,
    epImportState: {
      open: false,
      subjectId: null,
      sourceGroup: "by_lesson",
      targetLessonNum: 0,
      mergeMode: "merge",
      conflictInfo: null,
      loading: false,
      error: "",
      filesSummary: [],
      mcqs: [],
      cards: [],
      mediaEntries: []
    },
    epQuizSession: null,
    epQuizTimerId: null,
    epZoomedImageSrc: ""
  };

function loadExamPrepPrefs() {
  try {
    const rawDates = localStorage.getItem(EXAM_PREP_CUSTOM_DATES_KEY);
    if (rawDates) {
      const parsed = JSON.parse(rawDates);
      if (parsed && typeof parsed === "object") T9.s.examPrepCustomDates = parsed;
    }
  } catch (_e) {}
  try {
    const raw = localStorage.getItem(EXAM_PREP_PREFS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (typeof p.timeLimit === "number") T9.s.examPrepOptions.timeLimit = p.timeLimit;
    if (typeof p.shuffleQ === "boolean") T9.s.examPrepOptions.shuffleQ = p.shuffleQ;
    if (typeof p.shuffleA === "boolean") T9.s.examPrepOptions.shuffleA = p.shuffleA;
    if (typeof p.prioritizeReview === "boolean") T9.s.examPrepOptions.prioritizeReview = p.prioritizeReview;
    if (typeof p.onlyPriority === "boolean") T9.s.examPrepOptions.onlyPriority = p.onlyPriority;
    if (p.flaggedRule) T9.s.examPrepOptions.flaggedRule = p.flaggedRule;
    if (p.wrongRule) T9.s.examPrepOptions.wrongRule = p.wrongRule;
    if (p.unseenRule) T9.s.examPrepOptions.unseenRule = p.unseenRule;
    if (typeof p.dailyNewLimit === "number") T9.s.examPrepOptions.dailyNewLimit = Math.max(0, Math.min(200, p.dailyNewLimit));
  } catch (_e) {}
}

let _epPrefsSaveTimer = null;
function saveExamPrepPrefs() {
  if (_epPrefsSaveTimer) clearTimeout(_epPrefsSaveTimer);
  _epPrefsSaveTimer = setTimeout(() => {
    _epPrefsSaveTimer = null;
    try {
      localStorage.setItem(EXAM_PREP_PREFS_KEY, JSON.stringify(T9.s.examPrepOptions));
    } catch (_e) {}
  }, 200);
}

function saveExamPrepCustomDates(options) {
  try {
    localStorage.setItem(EXAM_PREP_CUSTOM_DATES_KEY, JSON.stringify(T9.s.examPrepCustomDates));
  } catch (_e) {}
  if (!options || !options.skipAutoPush) {
    T9.s.epProgress.updatedAt = new Date().toISOString();
    saveExamPrepProgress({ preserveTimestamp: true });
  }
}

/* ==========================================================================
   ExamPrep Bank (IndexedDB) + Progress/SRS + ZipReader + Anki TSV Parser
   ========================================================================== */

const EXAM_PREP_PROGRESS_KEY = "mymedjourn_ep_progress_v1";
const epBankCache = new Map(); // subjectId -> { mcqs: [], cards: [], updatedAt }
const epMediaCache = new Map(); // `${subjectId}::${filename}` -> dataUrl
let epSyncDebounceTimer = null;

function loadEpSyncMeta() {
  try {
    const raw = localStorage.getItem(M.EP_SYNC_META_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object") {
      T9.s.epSyncMeta.lastSyncedAt = parsed.lastSyncedAt || "";
      T9.s.epSyncMeta.pendingProgressPush = Boolean(parsed.pendingProgressPush || parsed.pendingPush);
      T9.s.epSyncMeta.pendingBankPush = Boolean(parsed.pendingBankPush || parsed.pendingPush);
      T9.s.epSyncMeta.pendingPush = T9.s.epSyncMeta.pendingProgressPush || T9.s.epSyncMeta.pendingBankPush;
      T9.s.epSyncMeta.lastBackupAt = parsed.lastBackupAt || "";
      T9.s.epSyncMeta.sessionsSinceBackup = Number(parsed.sessionsSinceBackup) || 0;
    }
  } catch (_e) {}
}

function saveEpSyncMeta() {
  T9.s.epSyncMeta.pendingPush = Boolean(T9.s.epSyncMeta.pendingProgressPush || T9.s.epSyncMeta.pendingBankPush);
  try {
    localStorage.setItem(M.EP_SYNC_META_KEY, JSON.stringify(T9.s.epSyncMeta));
  } catch (_e) {}
}

loadEpSyncMeta();

function loadExamPrepProgress() {
  try {
    const raw = localStorage.getItem(EXAM_PREP_PROGRESS_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p && typeof p === "object") {
      T9.s.epProgress.qProgress = p.qProgress && typeof p.qProgress === "object" ? p.qProgress : {};
      T9.s.epProgress.cProgress = p.cProgress && typeof p.cProgress === "object" ? p.cProgress : {};
      T9.s.epProgress.sessions = Array.isArray(p.sessions) ? p.sessions : [];
      T9.s.epProgress.updatedAt = p.updatedAt || "";
    }
  } catch (_e) {}
}

function saveExamPrepProgress(options) {
  const prevSessLen = T9.s.epProgress.sessions ? T9.s.epProgress.sessions.length : 0;
  if (!options || !options.preserveTimestamp) {
    T9.s.epProgress.updatedAt = new Date().toISOString();
  }
  try {
    localStorage.setItem(EXAM_PREP_PROGRESS_KEY, JSON.stringify(T9.s.epProgress));
  } catch (_e) {}
  if (options && options.addedSession) {
    T9.s.epSyncMeta.sessionsSinceBackup = (T9.s.epSyncMeta.sessionsSinceBackup || 0) + 1;
    saveEpSyncMeta();
  } else if (T9.s.epProgress.sessions && T9.s.epProgress.sessions.length > prevSessLen) {
    T9.s.epSyncMeta.sessionsSinceBackup = (T9.s.epSyncMeta.sessionsSinceBackup || 0) + (T9.s.epProgress.sessions.length - prevSessLen);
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
      if (typeof T9.renderExamPrep === "function") T9.renderExamPrep();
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
  let latest = T9.s.epProgress.updatedAt ? Date.parse(T9.s.epProgress.updatedAt) || 0 : 0;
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

  let scopedProgress = T9.s.epProgress;
  let scopedCustomDates = T9.s.examPrepCustomDates;
  let scopeTitle = null;
  if (scopeSubjectId) {
    const subj = Object.values(EXAM_PREP_CATALOG).flat().find((s) => s.id === scopeSubjectId);
    scopeTitle = subj ? subj.title : scopeSubjectId;
    const qProgress = {};
    const cProgress = {};
    Object.entries(T9.s.epProgress.qProgress || {}).forEach(([qid, val]) => {
      if (subjectQids.has(qid) || qid.includes(scopeSubjectId)) qProgress[qid] = val;
    });
    Object.entries(T9.s.epProgress.cProgress || {}).forEach(([cid, val]) => {
      if (subjectQids.has(cid) || cid.includes(scopeSubjectId)) cProgress[cid] = val;
    });
    const sessions = (T9.s.epProgress.sessions || []).filter((s) => s && s.subjectId === scopeSubjectId);
    scopedProgress = { qProgress, cProgress, sessions, updatedAt: T9.s.epProgress.updatedAt || "" };
    scopedCustomDates = T9.s.examPrepCustomDates[scopeSubjectId] ? { [scopeSubjectId]: T9.s.examPrepCustomDates[scopeSubjectId] } : {};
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
    examPrepOptions: scopeSubjectId ? undefined : T9.s.examPrepOptions,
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
    T9.s.epUndoSnapshot = {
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
      Object.assign(T9.s.epProgress.qProgress, rProg.qProgress || {});
      Object.assign(T9.s.epProgress.cProgress, rProg.cProgress || {});
      const otherSessions = (T9.s.epProgress.sessions || []).filter((s) => s && s.subjectId !== sid);
      T9.s.epProgress.sessions = [...(Array.isArray(rProg.sessions) ? rProg.sessions : []), ...otherSessions]
        .sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));
      if (rDates[sid]) T9.s.examPrepCustomDates[sid] = rDates[sid];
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
      T9.s.epProgress = {
        qProgress: rProg.qProgress && typeof rProg.qProgress === "object" ? { ...rProg.qProgress } : {},
        cProgress: rProg.cProgress && typeof rProg.cProgress === "object" ? { ...rProg.cProgress } : {},
        sessions: Array.isArray(rProg.sessions) ? [...rProg.sessions] : [],
        updatedAt: remote.updatedAt || new Date().toISOString()
      };
      T9.s.examPrepCustomDates = { ...rDates };
      if (rOpts) {
        Object.assign(T9.s.examPrepOptions, rOpts);
        saveExamPrepPrefs();
      }
    }
  } else {
    // Smart Merge
    const lq = T9.s.epProgress.qProgress || (T9.s.epProgress.qProgress = {});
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

    const lc = T9.s.epProgress.cProgress || (T9.s.epProgress.cProgress = {});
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
    (T9.s.epProgress.sessions || []).forEach((s) => { if (s) sessMap.set(getSessKey(s), s); });
    (Array.isArray(rProg.sessions) ? rProg.sessions : []).forEach((s) => {
      if (s && !sessMap.has(getSessKey(s))) sessMap.set(getSessKey(s), s);
    });
    T9.s.epProgress.sessions = Array.from(sessMap.values()).sort((a, b) => (b.startedAtMs || 0) - (a.startedAtMs || 0));

    T9.s.examPrepCustomDates = { ...examPrepCustomDates, ...rDates };
    if (rOpts && !remote.scopeSubjectId) {
      Object.assign(T9.s.examPrepOptions, rOpts);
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
  T9.renderExamPrep();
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
    updatedAt: T9.s.epProgress.updatedAt || new Date().toISOString(),
    epProgress: T9.s.epProgress,
    examPrepCustomDates: T9.s.examPrepCustomDates,
    examPrepOptions: T9.s.examPrepOptions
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
    if (targetScope === "progress" || targetScope === "all") T9.s.epSyncMeta.pendingProgressPush = true;
    if (targetScope === "bank" || targetScope === "all") T9.s.epSyncMeta.pendingBankPush = true;
    saveEpSyncMeta();
    T9.s.epSyncState = { status: "pending", message: "Đang offline — Tab 9 sẽ tự đồng bộ khi có mạng" };
    return false;
  }
  T9.s.epSyncState = { status: "syncing", message: "Đang nén & đẩy dữ liệu Tab 9 lên Cloud..." };
  try {
    await ExamPrepBank.loadAll();
    const files = {};
    const pushProgress = targetScope === "progress" || targetScope === "all" || T9.s.epSyncMeta.pendingProgressPush;
    const pushBank = targetScope === "bank" || targetScope === "all" || T9.s.epSyncMeta.pendingBankPush;

    if (pushProgress && hasGist) {
      const pContent = await M.compressEpJsonString(JSON.stringify(buildEpProgressPayload()));
      files[M.EP_GIST_PROGRESS_FILENAME] = { content: pContent };
    }
    if (pushBank) {
      if (hasSb) {
        const sbOk = await M.sbPushEpBank(buildEpBankPayload(), true);
        if (!sbOk) {
          T9.s.epSyncMeta.pendingBankPush = true;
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

    if (pushProgress && hasGist) T9.s.epSyncMeta.pendingProgressPush = false;
    if (pushBank && (!hasSb || (typeof M.getSbState === "function" && M.getSbState().status !== "error"))) {
      T9.s.epSyncMeta.pendingBankPush = false;
    }
    T9.s.epSyncMeta.lastSyncedAt = new Date().toISOString();
    saveEpSyncMeta();
    T9.s.epSyncState = {
      status: hasSb && typeof M.getSbState === "function" && M.getSbState().status === "error" ? "error" : "synced",
      message: hasSb ? "Đã đồng bộ câu hỏi & ảnh lên Supabase" : "Đã đồng bộ Tab 9 lên Gist"
    };
    if (!silent) {
      M.showToast(
        T9.s.epSyncState.status === "error"
          ? `Lỗi đẩy Supabase: ${M.getSbState().message}`
          : hasSb
          ? "Đã đẩy câu hỏi & ảnh lên Supabase!"
          : "Đã nén & đẩy dữ liệu Tab 9 lên Cloud!"
      );
    }
    if (M.state.activeTab === "exam_prep") T9.renderExamPrep();
    return T9.s.epSyncState.status !== "error";
  } catch (err) {
    if (targetScope === "progress" || targetScope === "all") T9.s.epSyncMeta.pendingProgressPush = true;
    if (targetScope === "bank" || targetScope === "all") T9.s.epSyncMeta.pendingBankPush = true;
    saveEpSyncMeta();
    T9.s.epSyncState = { status: "error", message: `Lỗi đẩy Tab 9: ${err.message}` };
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
  if (sc === "bank") T9.s.epSyncMeta.pendingBankPush = true;
  else T9.s.epSyncMeta.pendingProgressPush = true;
  saveEpSyncMeta();
  if (!navigator.onLine) return;
  epSyncDebounceTimer = setTimeout(() => {
    const target = T9.s.epSyncMeta.pendingBankPush && T9.s.epSyncMeta.pendingProgressPush
      ? "all"
      : T9.s.epSyncMeta.pendingBankPush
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
      let needPushProgress = T9.s.epSyncMeta.pendingProgressPush;
      let needPushBank = T9.s.epSyncMeta.pendingBankPush;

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

    if (hasSb && (bankFile || legacyFile) && !T9.s.epSyncMeta.cleanedGistBank) {
      const cleanupFiles = {};
      if (bankFile) cleanupFiles[M.EP_GIST_BANK_FILENAME] = null;
      if (legacyFile) cleanupFiles[M.EP_GIST_FILENAME] = null;
      M.gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
        "PATCH",
        { files: cleanupFiles }
      )
        .then(() => {
          T9.s.epSyncMeta.cleanedGistBank = true;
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
          const lProgTime = T9.s.epProgress.updatedAt ? Date.parse(T9.s.epProgress.updatedAt) || 0 : 0;
          if (rProgTime > lProgTime) {
            await applyEpPayload({ epProgress: remoteProg.epProgress, examPrepCustomDates: remoteProg.examPrepCustomDates, examPrepOptions: remoteProg.examPrepOptions, updatedAt: remoteProg.updatedAt }, "merge", { skipAutoPush: true, preserveTimestamp: true });
            pulledAny = true;
          } else if (lProgTime > rProgTime) {
            needPushProgress = true;
          }
        }
      } else if (T9.s.epProgress.updatedAt) {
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

    T9.s.epSyncMeta.lastSyncedAt = new Date().toISOString();
    saveEpSyncMeta();
    T9.s.epSyncState = { status: "synced", message: pulledAny ? "Đã tải dữ liệu Tab 9 mới nhất từ Gist" : "Tab 9 đã khớp với Cloud" };
    if (!silent) {
      M.showToast(pulledAny ? "Đã tải bộ câu hỏi & tiến độ Tab 9 từ Cloud!" : "Dữ liệu Tab 9 trên máy đã là bản mới nhất.");
    }
      return true;
    } catch (err) {
      T9.s.epSyncState = { status: "error", message: `Lỗi tải Tab 9: ${err.message}` };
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


  T9.epBankCache = epBankCache;
  T9.epMediaCache = epMediaCache;

  Object.assign(T9, {
    loadExamPrepPrefs, saveExamPrepPrefs, saveExamPrepCustomDates,
    loadEpSyncMeta, saveEpSyncMeta, loadExamPrepProgress, saveExamPrepProgress,
    ExamPrepBank, getEpLatestBankTimestamp, buildEpSyncPayload, summarizeEpBackup,
    applyEpPayload, getEpOnlyBankTimestamp, buildEpProgressPayload, buildEpBankPayload,
    pushEpToGist, scheduleEpAutoPush, pullEpFromGist, bytesToDataUrl, readZipArchive
  });

  M.ExamPrepBank = ExamPrepBank;
  M.loadExamPrepPrefs = loadExamPrepPrefs;
  M.pushEpToGist = pushEpToGist;
  M.pullEpFromGist = pullEpFromGist;
  M.getExamPrepCustomDates = () => T9.s.examPrepCustomDates;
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
