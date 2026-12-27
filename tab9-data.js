/* ==========================================================================
   MyMedJourn — Tab 9: Exam Prep Data Catalog, Lessons & Anki TSV Parser
   ========================================================================== */

(function (M) {
  "use strict";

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


  Object.assign(M, {
    EXAM_PREP_YEARS,
    EXAM_PREP_CATALOG,
    EXAM_PREP_LESSONS,
    EXAM_PREP_GLANDS,
    EXAM_PREP_RULE_CONFIG,
    extractImageFilename,
    splitTsvRows,
    parseAnkiTsv
  });
})(window.MMJ = window.MMJ || {});
