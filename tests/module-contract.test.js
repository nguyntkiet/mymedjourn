const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const MODULE_FILES = [
  "app.js",
  "gist-sync.js",
  "supabase-sync.js",
  "tab5-calendar.js",
  "tab-study.js",
  "tab9-data.js",
  "tab9-assets.js",
  "tab9-storage.js",
  "tab9-stats.js",
  "tab9-player.js",
  "tab9-examprep.js",
  "atmosphere.js"
];

function collectExportedMMJKeys() {
  const exported = new Set(["state", "curriculumOpenBlocks", "bsntOpenSubjects", "EXAM_PREP_CATALOG"]);
  for (const file of MODULE_FILES) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    // Object.assign(MMJ|M, { ... })
    for (const m of code.matchAll(/Object\.assign\(\s*(?:MMJ|M)\s*,\s*\{([\s\S]*?)\}\s*\)/g)) {
      for (const line of m[1].split("\n")) {
        const clean = line.replace(/\/\/.*$/, "").trim();
        const keyMatch = clean.match(/^(?:get\s+|set\s+)?([A-Za-z0-9_$]+)\s*(?::|,|$)/);
        if (keyMatch) exported.add(keyMatch[1]);
      }
    }
    // MMJ.foo = ... or M.foo = ...
    for (const m of code.matchAll(/\b(?:MMJ|M)\.([A-Za-z0-9_$]+)\s*=/g)) {
      exported.add(m[1]);
    }
  }
  return exported;
}

test("all MMJ/M method calls across modules are exported and zero chained .M. corruptions exist", () => {
  const exported = collectExportedMMJKeys();
  const missing = [];
  const chained = [];
  for (const file of MODULE_FILES) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    for (const m of code.matchAll(/\b(?:MMJ|M)\.([A-Za-z0-9_$]+)\s*\(/g)) {
      const sym = m[1];
      if (!exported.has(sym)) {
        missing.push(`${file}: ${sym}`);
      }
    }
    for (const m of code.matchAll(/[A-Za-z0-9_$]\.M\.[A-Za-z0-9_$]+/g)) {
      chained.push(`${file}: ${m[0]}`);
    }
  }
  assert.deepEqual([...new Set(missing)], [], "Unexported MMJ methods called");
  assert.deepEqual(chained, [], "Accidental chained .M. property accesses");
});

test("all module & lazy-loaded scripts are precached in sw.js", () => {
  const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  const scriptSrcs = [
    ...[...html.matchAll(/<script\s+src="(\.\/[^"?]+)(?:\?[^"]*)?"/g)].map((m) => m[1]),
    "./bsnt-data.js",
    "./cxk-pretest-data.js",
    "./nt-pretest-data.js"
  ];
  assert.ok(scriptSrcs.length >= 11, "Expected modular + lazy scripts");
  for (const src of scriptSrcs) {
    assert.ok(sw.includes(`"${src}`), `sw.js ASSETS is missing ${src}`);
  }
});

test("tab9-data.js parses Anki TSV rows and extracts image filenames", () => {
  const code = fs.readFileSync(path.join(ROOT, "tab9-data.js"), "utf8");
  const sandbox = { window: { MMJ: {} } };
  vm.runInNewContext(code, sandbox);
  const M = sandbox.window.MMJ;

  assert.equal(M.extractImageFilename('<img src="ecg_lead.png" alt="ecg">'), "ecg_lead.png");
  assert.equal(M.extractImageFilename("ecg_lead.png"), "ecg_lead.png");

  const tsv = [
    "#separator:tab",
    "#html:true",
    "id\tQuestion\tA\tB\tC\tD\tE\tCorrect_answer\texplanation\timage\tsource\tmy note",
    "q1\tTuyến nào tiết TSH?\tTuyến yên trước\tTuyến giáp\tTuyến cận giáp\tTuyến thượng thận\t\tA\tGiải thích chi tiết\t<img src=\"pituitary.webp\">\tBài 1\t"
  ].join("\n");

  const parsed = M.parseAnkiTsv(tsv, "noi_tiet_test.tsv");
  assert.equal(parsed.noteType, "MCQ - KIET");
  assert.equal(parsed.mcqs.length, 1);
  assert.equal(parsed.mcqs[0].correctAnswer, "A");
  assert.equal(parsed.mcqs[0].imageFile, "pituitary.webp");
  assert.equal(parsed.mcqs[0].source, "Bài 1");
});

test("tab5-calendar.js getExamCountdown computes GMT+7 countdown accurately", () => {
  const code = fs.readFileSync(path.join(ROOT, "tab5-calendar.js"), "utf8");
  const sandbox = {
    window: { MMJ: { state: { events: [] }, getTodayISO: () => "2026-12-27" } },
    document: { querySelectorAll: () => [], getElementById: () => null },
    Date,
    Math,
    Map,
    Set
  };
  vm.runInNewContext(code, sandbox);
  const M = sandbox.window.MMJ;

  const ts = M.buildEventTimestampISO({ date: "2027-01-17", start: "14:00" });
  assert.equal(ts, "2027-01-17T14:00:00+07:00");

  const pastCd = M.getExamCountdown("2020-01-01T08:00:00+07:00");
  assert.equal(pastCd.isDone, true);
  assert.equal(pastCd.tier, "is-done");

  const futureMs = Date.now() + 3 * 86400000 + 2 * 3600000 + 15 * 60000;
  const futureIso = new Date(futureMs).toISOString();
  const futureCd = M.getExamCountdown(futureIso);
  assert.equal(futureCd.isDone, false);
  assert.match(futureCd.label, /3 ngày/);
  assert.equal(futureCd.tier, "is-urgent");
});

test("all T9.* method calls across Tab 9 modules are exported on T9", () => {
  const t9Files = ["tab9-assets.js", "tab9-storage.js", "tab9-stats.js", "tab9-player.js", "tab9-examprep.js"];
  const exported = new Set();
  const missing = [];
  for (const file of t9Files) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    for (const m of code.matchAll(/Object\.assign\(\s*T9\s*,\s*\{([\s\S]*?)\}\s*\)/g)) {
      for (const tok of m[1].split(/[,\s]+/)) if (tok) exported.add(tok.trim());
    }
    for (const m of code.matchAll(/\bT9\.([A-Za-z0-9_$]+)\s*=/g)) {
      exported.add(m[1]);
    }
  }
  for (const file of t9Files) {
    const code = fs.readFileSync(path.join(ROOT, file), "utf8");
    for (const m of code.matchAll(/\bT9\.([A-Za-z0-9_$]+)\s*\(/g)) {
      if (!exported.has(m[1])) missing.push(`${file}: T9.${m[1]}()`);
    }
  }
  assert.deepEqual(missing, [], `Missing T9 exports: ${missing.join(", ")}`);
});
