"use strict";

const fs = require("node:fs");
const path = require("node:path");

function getVietnamDate() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    stamp: `${values.day}${values.month}${values.year.slice(-2)}`,
    label: `${values.day}/${values.month}/${values.year}`,
  };
}

function stampToNumber(ddmmyy) {
  if (!/^\d{6}$/.test(ddmmyy)) {
    throw new Error(`Invalid ddmmyy date stamp: ${ddmmyy}`);
  }
  const dd = Number(ddmmyy.slice(0, 2));
  const mm = Number(ddmmyy.slice(2, 4));
  const yy = Number(ddmmyy.slice(4, 6));
  return (2000 + yy) * 10000 + mm * 100 + dd;
}

function stampToLabel(ddmmyy) {
  return `${ddmmyy.slice(0, 2)}/${ddmmyy.slice(2, 4)}/20${ddmmyy.slice(4, 6)}`;
}

function getDate(versionDate) {
  if (!versionDate) return getVietnamDate();
  if (!/^\d{6}$/.test(versionDate)) {
    throw new Error("VERSION_DATE must use ddmmyy format.");
  }
  return {
    stamp: versionDate,
    label: stampToLabel(versionDate),
  };
}

function bumpVersion(previousVersion, dateStamp) {
  const match = /^(\d+)\.(\d+)\.(\d{6})$/.exec(previousVersion);
  if (!match) throw new Error(`Unsupported app version: ${previousVersion}`);
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const prevStamp = match[3];

  // Không bao giờ lùi ngày phiên bản nếu đồng hồ runner bị chậm hơn phiên bản trước
  const effectiveStamp =
    stampToNumber(dateStamp) < stampToNumber(prevStamp) ? prevStamp : dateStamp;

  // Sang ngày mới: bắt đầu lại từ 1.0.ddmmyy
  if (effectiveStamp !== prevStamp) {
    return `1.0.${effectiveStamp}`;
  }
  // Cùng ngày: 1.0 -> 1.1 -> ... -> 1.9 -> 2.0 -> 2.1 ...
  if (minor >= 9) {
    return `${major + 1}.0.${effectiveStamp}`;
  }
  return `${major}.${minor + 1}.${effectiveStamp}`;
}

function bumpAppVersion(rootDir) {
  const paths = {
    app: path.join(rootDir, "app.js"),
    html: path.join(rootDir, "index.html"),
    css: path.join(rootDir, "styles.css"),
    serviceWorker: path.join(rootDir, "sw.js"),
  };
  const files = Object.fromEntries(
    Object.entries(paths).map(([key, filePath]) => [key, fs.readFileSync(filePath, "utf8")])
  );

  const currentVersion = /const VERSION_HISTORY = \[\s*\{\s*version:\s*"(\d+\.\d+\.\d{6})"/.exec(
    files.app
  )?.[1];
  if (!currentVersion) throw new Error("Could not find the latest VERSION_HISTORY entry.");

  const { stamp } = getDate(process.env.VERSION_DATE);
  const nextVersion = bumpVersion(currentVersion, stamp);
  const effectiveStamp = nextVersion.slice(-6);
  const effectiveLabel = stampToLabel(effectiveStamp);
  const releaseNote =
    (process.env.RELEASE_NOTE || "Cập nhật tính năng và giao diện")
      .split(/\r?\n/, 1)[0]
      .trim()
      .slice(0, 180) || "Cập nhật tính năng và giao diện";
  const releaseTitle =
    (process.env.RELEASE_TITLE || releaseNote)
      .split(/\r?\n/, 1)[0]
      .trim()
      .slice(0, 80) || releaseNote;
  const releaseItemTitle =
    (process.env.RELEASE_ITEM_TITLE || releaseTitle)
      .split(/\r?\n/, 1)[0]
      .trim()
      .slice(0, 100) || releaseTitle;
  const releaseType = ["new", "improve", "fix"].includes(process.env.RELEASE_TYPE)
    ? process.env.RELEASE_TYPE
    : "improve";
  const releaseEntry = [
    "    {",
    `      version: ${JSON.stringify(nextVersion)},`,
    `      date: ${JSON.stringify(effectiveLabel)},`,
    `      title: ${JSON.stringify(releaseTitle)},`,
    "      items: [",
    `        { type: ${JSON.stringify(releaseType)}, title: ${JSON.stringify(releaseItemTitle)}, detail: ${JSON.stringify(releaseNote)} },`,
    "      ],",
    "    },",
    "",
  ].join("\n");
  const historyAnchor = "  const VERSION_HISTORY = [\n";
  if (!files.app.includes(historyAnchor)) {
    throw new Error("Could not find the VERSION_HISTORY insertion point.");
  }
  files.app = files.app.replace(historyAnchor, `${historyAnchor}${releaseEntry}`);

  for (const key of ["html", "css", "serviceWorker"]) {
    if (!files[key].includes(currentVersion)) {
      throw new Error(`Could not find version ${currentVersion} in ${paths[key]}.`);
    }
    files[key] = files[key].replaceAll(currentVersion, nextVersion);
  }

  for (const [key, filePath] of Object.entries(paths)) {
    fs.writeFileSync(filePath, files[key]);
  }
  return { currentVersion, nextVersion };
}

if (require.main === module) {
  const result = bumpAppVersion(process.argv[2] || process.cwd());
  console.log(`Updated app version ${result.currentVersion} -> ${result.nextVersion}`);
}

module.exports = { bumpAppVersion, bumpVersion };
