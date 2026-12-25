"use strict";

const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");

const scriptPath = path.join(__dirname, "..", "scripts", "bump-version.js");

const { bumpVersion } = require(scriptPath);

test("increments 1.0..1.9 -> 2.0 on same day, resets to 1.0.ddmmyy on new day, and never regresses date", () => {
  assert.equal(bumpVersion("1.0.251226", "251226"), "1.1.251226");
  assert.equal(bumpVersion("1.8.251226", "251226"), "1.9.251226");
  assert.equal(bumpVersion("1.9.251226", "251226"), "2.0.251226");
  assert.equal(bumpVersion("2.0.251226", "251226"), "2.1.251226");
  assert.equal(bumpVersion("2.9.251226", "251226"), "3.0.251226");
  assert.equal(bumpVersion("1.9.251226", "261226"), "1.0.261226");
  assert.equal(bumpVersion("2.3.251226", "261226"), "1.0.261226");
  assert.equal(bumpVersion("1.1.251226", "241226"), "1.2.251226");
  assert.equal(bumpVersion("2.1.311226", "010127"), "1.0.010127");
});

test("increments MINOR and syncs the displayed version and cache references", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mymedjourn-version-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));

  fs.writeFileSync(
    path.join(root, "app.js"),
    '  const VERSION_HISTORY = [\n    {\n      version: "1.1.251226",\n      date: "25/12/2026",\n    },\n  ];\n'
  );
  fs.writeFileSync(
    path.join(root, "index.html"),
    '<span>Phiên bản 1.1.251226</span><script src="./app.js?v=1.1.251226.1"></script>\n'
  );
  fs.writeFileSync(path.join(root, "styles.css"), 'url("./bg.jpg?v=1.1.251226.1")\n');
  fs.writeFileSync(
    path.join(root, "sw.js"),
    'const CACHE_NAME = "mymedjourn-pwa-1.1.251226-r1";\n' +
      'const ASSETS = ["./styles.css?v=1.1.251226.1"];\n'
  );

  const runBump = (note, versionDate = "251226") =>
    spawnSync(process.execPath, [scriptPath, root], {
      encoding: "utf8",
      env: {
        ...process.env,
        RELEASE_NOTE: note,
        VERSION_DATE: versionDate,
      },
    });

  const first = runBump("First PR update", "241226");
  assert.equal(first.status, 0, first.stderr);
  const second = runBump("Second PR update", "251226");
  assert.equal(second.status, 0, second.stderr);

  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "styles.css"), "utf8");
  const serviceWorker = fs.readFileSync(path.join(root, "sw.js"), "utf8");

  assert.match(app, /version: "1\.3\.251226"/);
  assert.match(app, /version: "1\.2\.251226"/);
  assert.match(app, /version: "1\.1\.251226"/);
  assert.doesNotMatch(app, /241226|24\/12\/2026/);
  assert.match(app, /Second PR update/);
  assert.match(html, /Phiên bản 1\.3\.251226/);
  assert.match(html, /app\.js\?v=1\.3\.251226\.1/);
  assert.match(css, /bg\.jpg\?v=1\.3\.251226\.1/);
  assert.match(serviceWorker, /mymedjourn-pwa-1\.3\.251226-r1/);
  assert.match(serviceWorker, /styles\.css\?v=1\.3\.251226\.1/);
});
