/* ==========================================================================
   MyMedJourn — Tab 9 Stats: Unified Selectors, SRS & Analytics Views
   ========================================================================== */

(function (M) {
  "use strict";
  const T9 = (M._t9 = M._t9 || {});
  const { EXAM_PREP_CATALOG, EXAM_PREP_LESSONS } = M;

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
  const bank = T9.ExamPrepBank.getSubjectData(sid);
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
    const p = T9.s.epProgress.qProgress[q.id];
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

  const submittedExams = (T9.s.epProgress.sessions || [])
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

  const sourcesSet = new Set();
  mcqs.forEach((q) => {
    const grp = resolveMcqDeckGroup(q, lessons);
    if (!grp) return;
    const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
    sourcesSet.add(`${grp}::${deckName}`);
  });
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
  const bank = T9.ExamPrepBank.getSubjectData(subject.id);
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  const items = (bank.mcqs || []).filter((q) => resolveMcqLessonNum(q, lessons) === lesson.num);
  let done = 0;
  let correct = 0;
  items.forEach((q) => {
    const p = T9.s.epProgress.qProgress[q.id];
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
  const bank = T9.ExamPrepBank.getSubjectData(subjectId);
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
    await T9.ExamPrepBank.saveSubjectData(subjectId, { mcqs: nextMcqs, cards: bank.cards || [] });
  }
  return changed;
}

function getFilteredMcqPool(subject) {
  const bank = T9.ExamPrepBank.getSubjectData(subject.id);
  const lessons = EXAM_PREP_LESSONS[subject.id] || [];
  let pool = bank.mcqs || [];
  if (T9.s.examPrepSource === "by_lesson" && T9.s.examPrepSelectedLessons.size > 0) {
    pool = pool.filter((q) => T9.s.examPrepSelectedLessons.has(resolveMcqLessonNum(q, lessons)));
  } else if (T9.s.examPrepSource === "by_exam" && T9.s.examPrepSelectedDecks.size > 0) {
    pool = pool.filter((q) => resolveMcqDeckGroup(q, lessons) !== null && T9.s.examPrepSelectedDecks.has(q.deckTag || q.source || "Bộ câu hỏi khác"));
  }
  if (T9.s.examPrepSearch && T9.s.examPrepSearch.trim()) {
    const q = T9.s.examPrepSearch.trim().toLowerCase();
    pool = pool.filter((item) => `${item.question} ${item.source} ${item.explanation}`.toLowerCase().includes(q));
  }
  return pool;
}

function buildQuizQueue(subject, overridePool) {
  let pool = overridePool ? [...overridePool] : [...getFilteredMcqPool(subject)];
  if (!pool.length) return [];

  const classify = (q) => {
    const p = T9.s.epProgress.qProgress[q.id];
    const isFlagged = Boolean(p && p.flagged);
    const isLatestWrong = Boolean(p && p.attempts > 0 && !p.lastCorrect);
    const isEverWrong = Boolean(p && p.wrongCount > 0);
    const isMultiWrong = Boolean(p && p.wrongCount >= 2);
    const isUnseen = !p || !p.attempts;

    let flagMatch = false;
    if (T9.s.examPrepOptions.flaggedRule !== "skip") flagMatch = isFlagged;

    let wrongMatch = false;
    if (T9.s.examPrepOptions.wrongRule === "latest_wrong") wrongMatch = isLatestWrong;
    else if (T9.s.examPrepOptions.wrongRule === "ever_wrong") wrongMatch = isEverWrong;
    else if (T9.s.examPrepOptions.wrongRule === "multi_wrong") wrongMatch = isMultiWrong;

    let unseenMatch = false;
    if (T9.s.examPrepOptions.unseenRule === "unseen") unseenMatch = isUnseen;

    return { flagMatch, wrongMatch, unseenMatch };
  };

  if (T9.s.examPrepOptions.prioritizeReview && !overridePool) {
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
      if (!T9.s.examPrepOptions.shuffleQ) return arr;
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };
    pool = T9.s.examPrepOptions.onlyPriority
      ? [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3)]
      : [...shuffleArr(tier1), ...shuffleArr(tier2), ...shuffleArr(tier3), ...shuffleArr(rest)];
  } else if (T9.s.examPrepOptions.shuffleQ) {
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
  }
  if (!overridePool && T9.s.examPrepQuestionLimit > 0 && pool.length > T9.s.examPrepQuestionLimit) {
    pool = pool.slice(0, T9.s.examPrepQuestionLimit);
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
    const p = T9.s.epProgress.qProgress[q.id];
    const f = T9.s.examPrepOptions.flaggedRule !== "skip" && Boolean(p && p.flagged);
    let w = false;
    if (T9.s.examPrepOptions.wrongRule === "latest_wrong" && p && p.attempts > 0 && !p.lastCorrect) w = true;
    else if (T9.s.examPrepOptions.wrongRule === "ever_wrong" && p && p.wrongCount > 0) w = true;
    else if (T9.s.examPrepOptions.wrongRule === "multi_wrong" && p && p.wrongCount >= 2) w = true;
    const u = T9.s.examPrepOptions.unseenRule === "unseen" && (!p || !p.attempts);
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
    T9.s.examPrepOptions.prioritizeReview && T9.s.examPrepOptions.onlyPriority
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

function renderExamPrepWrongReviewView(subject, lessons) {
  const bank = T9.ExamPrepBank.getSubjectData(subject.id);
  const mcqs = bank.mcqs || [];
  const today = M.getTodayISO();
  const dailyLimit = T9.s.examPrepOptions.dailyNewLimit || 20;

  let reviewDue = 0;
  let newDue = 0;
  let unseenCount = 0;
  let learningCount = 0;
  let reviewingCount = 0;
  let masteredCount = 0;

  mcqs.forEach((q) => {
    const p = T9.s.epProgress.qProgress[q.id];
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

  const schedule14 = [];
  const [ty, tm, td] = today.split("-").map(Number);
  const todayUtcMs = Date.UTC(ty, tm - 1, td);
  for (let i = 0; i < 14; i++) {
    const iso = new Date(todayUtcMs + i * 86400000).toISOString().slice(0, 10);
    schedule14.push({ iso, label: i === 0 ? "HN" : iso.slice(8, 10), count: 0 });
  }
  mcqs.forEach((q) => {
    const p = T9.s.epProgress.qProgress[q.id];
    if (!p || !p.attempts) return;
    if ((!p.lastCorrect || p.flagged) && p.srs && p.srs.dueDate) {
      if (p.srs.dueDate <= today) {
        schedule14[0].count++;
      } else {
        const hit = schedule14.find((d) => d.iso === p.srs.dueDate);
        if (hit) hit.count++;
      }
    }
  });
  const totalScheduled14 = schedule14.reduce((s, d) => s + d.count, 0);
  const maxSched14 = Math.max(1, ...schedule14.map((d) => d.count));

  const lessonMemRows = lessons.map((l) => {
    const items = mcqs.filter((q) => resolveMcqLessonNum(q, lessons) === l.num);
    let lu = 0; let ll = 0; let lr = 0; let lm = 0;
    items.forEach((q) => {
      const p = T9.s.epProgress.qProgress[q.id];
      if (!p || !p.attempts) { lu++; return; }
      const iv = p.srs ? p.srs.intervalDays || 0 : 0;
      if (iv === 0) ll++;
      else if (iv < 14) lr++;
      else lm++;
    });
    return { l, total: items.length, lu, ll, lr, lm };
  });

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
          ${
            totalScheduled14 > 0
              ? `<div style="display:flex;align-items:flex-end;gap:0.35rem;height:130px;padding:1rem 0.2rem 0.2rem;margin-top:0.5rem;">
                  ${schedule14.map((d) => {
                    const hPct = d.count > 0 ? Math.max(10, Math.round((d.count / maxSched14) * 100)) : 4;
                    return `
                      <div style="flex:1;min-width:14px;display:flex;flex-direction:column;align-items:center;gap:0.25rem;height:100%;justify-content:flex-end;" title="${d.iso}: ${d.count} câu">
                        <span class="mono" style="font-size:0.68rem;color:${d.count > 0 ? "var(--text-primary)" : "transparent"};">${d.count}</span>
                        <div style="width:100%;height:${hPct}%;border-radius:5px 5px 2px 2px;background:${d.count > 0 ? "linear-gradient(180deg,#38bdf8,rgba(56,189,248,0.35))" : "rgba(148,163,184,0.14)"};"></div>
                        <span class="mono" style="font-size:0.65rem;color:var(--text-muted);">${d.label}</span>
                      </div>
                    `;
                  }).join("")}
                </div>`
              : `<div class="ep-empty-box" style="margin-top: 0.85rem; padding: 2.2rem 1rem;">
                  Chưa có câu nào được hẹn ôn. Ôn xong lượt đầu, lịch các ngày tới sẽ hiện ở đây.
                </div>`
          }
        </section>

        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">MỨC ĐỘ NHỚ · ${totalCards} CÂU</h3>
          <div class="ep-sr-legend">
            <span><i style="background:#f59e0b"></i> Chưa ôn <strong>${unseenCount}</strong></span>
            <span><i style="background:#f87171"></i> Đang học lại <strong>${learningCount}</strong></span>
            <span><i style="background:#38bdf8"></i> Đang nhớ <strong>${reviewingCount}</strong></span>
            <span><i style="background:#4ade80"></i> Nhớ chắc <strong>${masteredCount}</strong></span>
          </div>
          ${
            lessonMemRows.length > 0
              ? `<div class="ep-sr-mem-list">
                  ${lessonMemRows
                    .map(({ l, total, lu, ll, lr, lm }) => {
                      const pct = (v) => (total > 0 ? ((v / total) * 100).toFixed(1) : 0);
                      return `
                    <div class="ep-sr-mem-row" title="${M.escapeHtml(l.title)} · Chưa ôn: ${lu}, Học lại: ${ll}, Đang nhớ: ${lr}, Nhớ chắc: ${lm}">
                      <span>${M.escapeHtml(getShortLessonLabel(l))}</span>
                      <div class="ep-sr-mem-bar" style="display:flex;overflow:hidden;">
                        ${lm > 0 ? `<span style="width:${pct(lm)}%;background:#4ade80;height:100%;"></span>` : ""}
                        ${lr > 0 ? `<span style="width:${pct(lr)}%;background:#38bdf8;height:100%;"></span>` : ""}
                        ${ll > 0 ? `<span style="width:${pct(ll)}%;background:#f87171;height:100%;"></span>` : ""}
                        ${lu > 0 ? `<span style="width:${pct(lu)}%;background:#f59e0b;height:100%;opacity:0.45;"></span>` : ""}
                      </div>
                      <span class="num-tabular" style="text-align:right;color:var(--text-muted);">${total}</span>
                    </div>
                  `;
                    })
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
  if (T9.s.examPrepStatsSubTab === "overview") {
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
  } else if (T9.s.examPrepStatsSubTab === "weak") {
    const metrics = [
      { id: "wrong", label: "Câu đang sai", desc: "Số câu mà lần làm gần nhất bạn trả lời sai." },
      { id: "accuracy", label: "Tỷ lệ đúng", desc: "Tỷ lệ câu trả lời đúng theo từng bài." },
      { id: "turn_acc", label: "Chính xác mỗi lượt", desc: "Tỷ lệ chọn đúng tính trên mọi lượt làm." },
      { id: "time", label: "Thời gian mỗi câu", desc: "Thời gian trung bình mỗi câu theo bài." }
    ];
    const activeMetric = metrics.find((m) => m.id === T9.s.examPrepWeakMetric) || metrics[0];
    const bank = T9.ExamPrepBank.getSubjectData(subject.id);
    const mcqs = bank.mcqs || [];
    const qProgress = T9.s.epProgress.qProgress || {};

    const lessonRows = lessons.map((l) => {
      const items = mcqs.filter((q) => resolveMcqLessonNum(q, lessons) === l.num);
      let attempted = 0;
      let correctLatest = 0;
      let wrongLatest = 0;
      let turnCorrect = 0;
      let turnTotal = 0;
      let timeSumMs = 0;
      let timeCount = 0;
      items.forEach((q) => {
        const p = qProgress[q.id];
        if (!p) return;
        const hist = Array.isArray(p.history) ? p.history : null;
        const attempts = Math.max(Number(p.attempts) || 0, hist ? hist.length : 0);
        if (attempts > 0) {
          attempted++;
          const latestOk = hist && hist.length > 0 ? Boolean(hist[hist.length - 1].ok) : Boolean(p.lastCorrect);
          if (latestOk) correctLatest++;
          else wrongLatest++;
        }
        if (hist && hist.length > 0) {
          hist.forEach((h) => {
            turnTotal++;
            if (h && h.ok) turnCorrect++;
            if (h && typeof h.durationMs === "number" && h.durationMs >= 300 && h.durationMs <= 600000) {
              timeSumMs += h.durationMs;
              timeCount++;
            }
          });
        } else if (attempts > 0) {
          turnTotal += attempts;
          turnCorrect += Math.min(attempts, Number(p.correctCount) || 0);
        }
      });
      const accuracyPct = attempted > 0 ? Math.round((correctLatest / attempted) * 100) : null;
      const turnAccPct = turnTotal > 0 ? Math.round((turnCorrect / turnTotal) * 100) : null;
      const avgTimeSec = timeCount > 0 ? timeSumMs / timeCount / 1000 : 0;
      return {
        ...l,
        total: items.length,
        attempted,
        correctLatest,
        wrongLatest,
        accuracyPct,
        turnCorrect,
        turnTotal,
        turnAccPct,
        avgTimeSec,
        timeCount
      };
    });
    const maxAvgSec = Math.max(1, ...lessonRows.map((r) => r.avgTimeSec));

    const mostWrongList = mcqs
      .map((q) => ({ q, wrongCount: Number((qProgress[q.id] || {}).wrongCount) || 0 }))
      .filter((x) => x.wrongCount > 0)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 10);

    const slowestList = mcqs
      .map((q) => {
        const p = qProgress[q.id];
        if (!p) return { q, avgMs: 0 };
        const hist = Array.isArray(p.history) ? p.history : [];
        const valid = hist.filter((h) => h && typeof h.durationMs === "number" && h.durationMs >= 300 && h.durationMs <= 600000);
        const avgMs = valid.length > 0
          ? valid.reduce((s, h) => s + h.durationMs, 0) / valid.length
          : (p.lastTimeSec > 0 && p.lastTimeSec <= 600 ? p.lastTimeSec * 1000 : 0);
        return { q, avgMs };
      })
      .filter((x) => x.avgMs > 0)
      .sort((a, b) => b.avgMs - a.avgMs)
      .slice(0, 10);

    bodyHtml = `
      <section class="ep-ws-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
          <h3 class="ep-ws-card-title">THEO BÀI</h3>
          <div class="ep-filter-pills">
            ${metrics.map((m) => `<button type="button" class="ep-filter-pill ${T9.s.examPrepWeakMetric === m.id ? "active" : ""}" data-ep-weak-metric="${m.id}">${m.label}</button>`).join("")}
          </div>
        </div>
        <p class="ep-stats-caption" style="margin-top:0.45rem;">${activeMetric.desc}</p>
        ${
          lessonRows.length > 0
            ? `<div class="ep-lesson-list" style="margin-top:0.65rem;">
                ${lessonRows
                  .map((l) => {
                    let barPct = 0;
                    let numLabel = "0";
                    let pctLabel = "—";
                    if (T9.s.examPrepWeakMetric === "wrong") {
                      barPct = l.total > 0 ? Math.round((l.wrongLatest / l.total) * 100) : 0;
                      numLabel = `${l.wrongLatest}`;
                      pctLabel = l.accuracyPct !== null ? `${l.accuracyPct}%` : "—";
                    } else if (T9.s.examPrepWeakMetric === "accuracy") {
                      barPct = l.accuracyPct ?? 0;
                      numLabel = `${l.correctLatest}/${l.attempted}`;
                      pctLabel = l.accuracyPct !== null ? `${l.accuracyPct}%` : "—";
                    } else if (T9.s.examPrepWeakMetric === "turn_acc") {
                      barPct = l.turnAccPct ?? 0;
                      numLabel = `${l.turnCorrect}/${l.turnTotal}`;
                      pctLabel = l.turnAccPct !== null ? `${l.turnAccPct}%` : "—";
                    } else {
                      barPct = l.avgTimeSec > 0 ? Math.round((l.avgTimeSec / maxAvgSec) * 100) : 0;
                      numLabel = `${l.timeCount} lượt`;
                      pctLabel = l.avgTimeSec > 0 ? `${Math.round(l.avgTimeSec)}s` : "0s";
                    }
                    return `
                  <div class="ep-lesson-row">
                    <div class="ep-lesson-row-title">${M.escapeHtml(l.title)}</div>
                    <div class="ep-lesson-row-bar"><span style="width:${barPct}%"></span></div>
                    <div class="ep-lesson-row-num num-tabular">${numLabel}</div>
                    <div class="ep-lesson-row-pct num-tabular">${pctLabel}</div>
                  </div>
                `;
                  })
                  .join("")}
              </div>`
            : `<div class="ep-empty-box" style="margin-top:0.75rem;">Chưa có danh sách bài học cho môn này.</div>`
        }
      </section>

      <div class="ep-sr-mid-grid">
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">CÂU SAI NHIỀU LẦN NHẤT</h3>
          ${
            mostWrongList.length > 0
              ? `<div class="ep-lesson-list" style="margin:0.75rem 0;">
                  ${mostWrongList.slice(0, 5).map(({ q, wrongCount }) => `
                    <div class="ep-lesson-row">
                      <div class="ep-lesson-row-title">${M.escapeHtml(String(q.question || "").replace(/<[^>]+>/g, "").slice(0, 72))}</div>
                      <div class="ep-lesson-row-num num-tabular" style="color:var(--rose-accent);">${wrongCount} lần sai</div>
                    </div>
                  `).join("")}
                </div>`
              : `<div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có câu nào sai nhiều lần.</div>`
          }
          <button type="button" class="btn btn-primary btn-sm" data-ep-quick="most_wrong" ${mostWrongList.length === 0 ? "disabled" : ""}>Luyện ${mostWrongList.length || 10} câu này</button>
        </section>
        <section class="ep-ws-card">
          <h3 class="ep-ws-card-title">CÂU TỐN THỜI GIAN NHẤT</h3>
          ${
            slowestList.length > 0
              ? `<div class="ep-lesson-list" style="margin:0.75rem 0;">
                  ${slowestList.slice(0, 5).map(({ q, avgMs }) => `
                    <div class="ep-lesson-row">
                      <div class="ep-lesson-row-title">${M.escapeHtml(String(q.question || "").replace(/<[^>]+>/g, "").slice(0, 72))}</div>
                      <div class="ep-lesson-row-num num-tabular">${formatDurationMs(avgMs)}</div>
                    </div>
                  `).join("")}
                </div>`
              : `<div class="ep-empty-box" style="margin:0.75rem 0;">Chưa có dữ liệu thời gian trả lời câu hỏi.</div>`
          }
          <button type="button" class="btn btn-primary btn-sm" data-ep-quick="slowest" ${slowestList.length === 0 ? "disabled" : ""}>Luyện ${slowestList.length || 10} câu này</button>
        </section>
      </div>
    `;
  } else if (T9.s.examPrepStatsSubTab === "by_exam") {
    const bank = T9.ExamPrepBank.getSubjectData(subject.id);
    const mcqs = bank.mcqs || [];
    const qProgress = T9.s.epProgress.qProgress || {};
    const examSessions = (T9.s.epProgress.sessions || [])
      .filter((s) => s && s.subjectId === subject.id && s.mode === "exam" && !s.incomplete)
      .slice(0, 10)
      .reverse();

    const chartHtml = examSessions.length > 0
      ? `<div style="display:flex;align-items:flex-end;gap:0.65rem;height:140px;padding:1rem 0.4rem 0.2rem;margin-top:0.5rem;">
          ${examSessions.map((s, idx) => {
            const sc = Math.max(0, Math.min(10, Number(s.score10) || 0));
            const hPct = Math.max(8, Math.round((sc / 10) * 100));
            return `
              <div style="flex:1;min-width:26px;display:flex;flex-direction:column;align-items:center;gap:0.28rem;height:100%;justify-content:flex-end;">
                <span class="mono" style="font-size:0.74rem;font-weight:700;color:var(--text-primary);">${sc}</span>
                <div style="width:100%;max-width:34px;height:${hPct}%;border-radius:8px 8px 4px 4px;background:linear-gradient(180deg,var(--ep-accent,#38bdf8),rgba(56,189,248,0.35));"></div>
                <span class="mono" style="font-size:0.68rem;color:var(--text-muted);">#${idx + 1}</span>
              </div>
            `;
          }).join("")}
        </div>`
      : `<div class="ep-empty-box" style="margin-top:0.75rem;padding:2.2rem 1rem;">Chưa có lượt thi thử nào để vẽ biểu đồ điểm (thang 0–10).</div>`;

    const deckMap = new Map();
    mcqs.forEach((q) => {
      const deckName = q.deckTag || q.source || "Bộ câu hỏi khác";
      if (!deckMap.has(deckName)) {
        deckMap.set(deckName, { name: deckName, total: 0, done: 0, correct: 0 });
      }
      const d = deckMap.get(deckName);
      d.total++;
      const p = qProgress[q.id];
      if (p && p.attempts > 0) {
        d.done++;
        if (p.lastCorrect) d.correct++;
      }
    });
    const deckRows = Array.from(deckMap.values());

    bodyHtml = `
      <section class="ep-ws-card">
        <h3 class="ep-ws-card-title">ĐIỂM CÁC LẦN THI THỬ</h3>
        ${chartHtml}
      </section>
      <section class="ep-ws-card">
        <h3 class="ep-ws-card-title">THEO ĐỀ</h3>
        <div class="ep-table-wrap" style="margin-top:0.65rem;">
          <table class="ep-table">
            <thead><tr><th>ĐỀ</th><th>SỐ CÂU</th><th>ĐÃ LÀM</th><th>ĐÚNG</th><th></th></tr></thead>
            <tbody>
              ${
                deckRows.length > 0
                  ? deckRows.map((d) => `
                    <tr>
                      <td>${M.escapeHtml(d.name)}</td>
                      <td class="num-tabular">${d.total}</td>
                      <td class="num-tabular">${d.done}</td>
                      <td class="num-tabular">${d.correct} (${d.done > 0 ? Math.round((d.correct / d.done) * 100) : 0}%)</td>
                      <td style="text-align:right;white-space:nowrap;">
                        <button type="button" class="btn btn-sm" data-ep-practice-deck="${M.escapeHtml(d.name)}">Luyện</button>
                        ${lessons.length > 0 ? `<button type="button" class="btn btn-sm" data-ep-move-deck="${M.escapeHtml(d.name)}" title="Chuyển bộ câu hỏi này sang bài khác">📁</button>` : ""}
                        <button type="button" class="btn btn-sm" data-ep-del-deck="${M.escapeHtml(d.name)}" title="Xóa bộ câu hỏi này">🗑️</button>
                      </td>
                    </tr>
                  `).join("")
                  : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.4rem;">Chưa có đề nào cho môn này.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  } else {
    const allSess = (T9.s.epProgress.sessions || []).filter((s) => s && s.subjectId === subject.id);
    const examSessCount = allSess.filter((s) => s.mode === "exam").length;
    const practiceSessCount = allSess.filter((s) => s.mode !== "exam").length;
    const visibleSess = allSess.filter((s) => {
      if (T9.s.examPrepHistoryFilter === "exam") return s.mode === "exam";
      if (T9.s.examPrepHistoryFilter === "practice") return s.mode !== "exam";
      return true;
    });
    const formatSessTime = (iso) => {
      if (!iso) return "—";
      const dt = new Date(iso);
      if (Number.isNaN(dt.getTime())) return "—";
      const shifted = new Date(dt.getTime() + 7 * 3600 * 1000);
      const dd = String(shifted.getUTCDate()).padStart(2, "0");
      const mm = String(shifted.getUTCMonth() + 1).padStart(2, "0");
      const hh = String(shifted.getUTCHours()).padStart(2, "0");
      const mi = String(shifted.getUTCMinutes()).padStart(2, "0");
      return `${dd}/${mm} ${hh}:${mi}`;
    };

    bodyHtml = `
      <section class="ep-ws-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.65rem;">
          <div class="ep-filter-pills">
            ${[
              { id: "all", label: `Tất cả (${allSess.length})` },
              { id: "exam", label: `Thi thử (${examSessCount})` },
              { id: "practice", label: `Luyện tập (${practiceSessCount})` }
            ]
              .map((f) => `<button type="button" class="ep-filter-pill ${T9.s.examPrepHistoryFilter === f.id ? "active" : ""}" data-ep-hist-filter="${f.id}">${f.label}</button>`)
              .join("")}
          </div>
          <button type="button" class="btn btn-sm" data-ep-quick="import-session">Nhập phiên được chia sẻ</button>
        </div>
        <div class="ep-table-wrap" style="margin-top:0.85rem;">
          <table class="ep-table">
            <thead><tr><th>THỜI GIAN</th><th>LOẠI</th><th>KẾT QUẢ</th><th>LÀM TRONG</th><th></th></tr></thead>
            <tbody>
              ${
                visibleSess.length > 0
                  ? visibleSess.map((s) => {
                    const modeName = s.mode === "exam" ? "Thi thử" : s.mode === "wrong" ? "Ôn câu sai" : "Luyện tập";
                    return `
                    <tr>
                      <td class="num-tabular">${formatSessTime(s.dateISO)}</td>
                      <td>${modeName}${s.incomplete ? ` <small style="color:var(--text-muted);">(dở)</small>` : ""}</td>
                      <td class="num-tabular">${s.correct}/${s.total} · <strong>${s.score10}đ</strong></td>
                      <td class="num-tabular">${formatDurationMs((Number(s.durationSec) || 0) * 1000)}</td>
                      <td style="text-align:right;"><button type="button" class="btn btn-sm" data-ep-review-session="${M.escapeHtml(s.id)}">Xem lại</button></td>
                    </tr>
                  `;
                  }).join("")
                  : `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:1.6rem;">Chưa có lịch sử làm bài nào.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  return `
    <div class="ep-stats-wrap">
      <div class="ep-stats-subnav" role="tablist" aria-label="Mục thống kê">
        <span class="ep-stats-indicator" aria-hidden="true"></span>
        ${subTabs.map((t) => `<button type="button" class="ep-stats-subtab ${T9.s.examPrepStatsSubTab === t.id ? "active" : ""}" data-ep-stats-tab="${t.id}">${t.label}</button>`).join("")}
      </div>
      ${bodyHtml}
      ${T9.renderEpBackupCenterHtml(subject)}
    </div>
  `;
}

function computeExamPrepRoadmap(subject, schedDetail) {
  const sid = typeof subject === "string" ? subject : subject.id;
  const bank = T9.ExamPrepBank.getSubjectData(sid);
  const mcqs = bank.mcqs || [];
  const today = M.getTodayISO();
  const qProgress = T9.s.epProgress.qProgress || {};

  const unseenPool = [];
  const duePool = [];
  mcqs.forEach((q) => {
    const p = qProgress[q.id];
    if (!p || !p.attempts) {
      unseenPool.push(q);
    } else if (((!p.lastCorrect && p.attempts > 0) || p.flagged) && (!p.srs || !p.srs.dueDate || p.srs.dueDate <= today)) {
      duePool.push(q);
    }
  });

  let daysLeft = 0;
  if (schedDetail && schedDetail.date && !schedDetail.isCompleted) {
    const todayMs = Date.parse(`${today}T00:00:00Z`) || 0;
    const examMs = Date.parse(`${schedDetail.date}T00:00:00Z`) || 0;
    if (examMs >= todayMs) {
      daysLeft = Math.max(1, Math.round((examMs - todayMs) / 86400000));
    }
  }

  let newTodayCount = 0;
  if (unseenPool.length > 0) {
    if (daysLeft > 0) {
      const studyDays = daysLeft > 2 ? daysLeft - 2 : daysLeft;
      newTodayCount = Math.min(unseenPool.length, Math.max(1, Math.ceil(unseenPool.length / studyDays)));
    } else {
      const limit = Number(T9.s.examPrepOptions.dailyNewLimit) || 20;
      newTodayCount = Math.min(unseenPool.length, limit);
    }
  }

  const todayRoadmapPool = [...duePool, ...unseenPool.slice(0, newTodayCount)];
  return {
    newTodayCount,
    dueCount: duePool.length,
    unseenCount: unseenPool.length,
    daysLeft,
    todayTotal: todayRoadmapPool.length,
    firstBatchCount: Math.min(todayRoadmapPool.length, 20),
    todayRoadmapPool
  };
}

function getExamPrepQuickPool(subject, kind) {
  const sid = typeof subject === "string" ? subject : subject.id;
  const bank = T9.ExamPrepBank.getSubjectData(sid);
  const mcqs = bank.mcqs || [];
  const lessons = EXAM_PREP_LESSONS[sid] || [];
  const qProgress = T9.s.epProgress.qProgress || {};

  if (kind === "wrong") {
    return mcqs.filter((q) => {
      const p = qProgress[q.id];
      return p && p.attempts > 0 && !p.lastCorrect;
    });
  }
  if (kind === "flagged") {
    return mcqs.filter((q) => {
      const p = qProgress[q.id];
      return Boolean(p && p.flagged);
    });
  }
  if (kind === "notes") {
    return mcqs.filter((q) => {
      const p = qProgress[q.id];
      return Boolean((p && p.note && p.note.trim()) || (q.myNote && q.myNote.trim()));
    });
  }
  if (kind === "unseen") {
    return mcqs.filter((q) => {
      const p = qProgress[q.id];
      return !p || !p.attempts;
    });
  }
  if (kind === "weakest") {
    const stats = computeTab9Stats(sid);
    const weakest = stats.weakestLessons && stats.weakestLessons[0];
    if (!weakest) return [];
    const lessonMcqs = mcqs.filter((q) => resolveMcqLessonNum(q, lessons) === weakest.num);
    const wrong = lessonMcqs.filter((q) => {
      const p = qProgress[q.id];
      return p && p.attempts > 0 && !p.lastCorrect;
    });
    return wrong.length > 0 ? wrong : lessonMcqs;
  }
  if (kind === "most_wrong") {
    return mcqs
      .filter((q) => ((qProgress[q.id] || {}).wrongCount || 0) > 0)
      .sort((a, b) => ((qProgress[b.id] || {}).wrongCount || 0) - ((qProgress[a.id] || {}).wrongCount || 0))
      .slice(0, 10);
  }
  if (kind === "slowest") {
    return mcqs
      .map((q) => {
        const p = qProgress[q.id];
        if (!p) return { q, avgMs: 0 };
        const hist = Array.isArray(p.history) ? p.history : [];
        const valid = hist.filter((h) => h && typeof h.durationMs === "number" && h.durationMs >= 300 && h.durationMs <= 600000);
        const avgMs = valid.length > 0
          ? valid.reduce((s, h) => s + h.durationMs, 0) / valid.length
          : (p.lastTimeSec > 0 && p.lastTimeSec <= 600 ? p.lastTimeSec * 1000 : 0);
        return { q, avgMs };
      })
      .filter((x) => x.avgMs > 0)
      .sort((a, b) => b.avgMs - a.avgMs)
      .slice(0, 10)
      .map((x) => x.q);
  }
  if (kind === "today-roadmap") {
    const schedDetail = M.resolveSubjectSchedule(subject);
    return computeExamPrepRoadmap(subject, schedDetail).todayRoadmapPool;
  }
  return [];
}

  Object.assign(T9, {
    toGmt7DateKey, getLast7Gmt7DateKeys, formatDurationMs, computeTab9Stats,
    getSubjectLiveSummary, normalizeViTitle, matchLessonNumByFilename,
    resolveMcqLessonNum, resolveMcqDeckGroup, getLessonLiveStats,
    assignUnassignedMcqsToLesson, getFilteredMcqPool, buildQuizQueue,
    computeExamPrepSelectionStats, computeExamPrepRoadmap, getExamPrepQuickPool,
    renderExamPrepWrongReviewView, renderExamPrepStatsView
  });
  M.computeTab9Stats = computeTab9Stats;
})(window.MMJ = window.MMJ || {});
