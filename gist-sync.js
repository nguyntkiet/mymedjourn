/* ==========================================================================
   MyMedJourn — GitHub Gist Sync & Gzip Compression Module
   ========================================================================== */

(function (M) {
  "use strict";

  const syncStateObj = {
    status: "idle", // "idle" | "synced" | "syncing" | "pending" | "error"
    msg: "Chưa kết nối đồng bộ đám mây",
    pendingConflictRemote: null
  };
  let syncDebounceTimer = null;

function uint8ToBase64(bytes) {
  let bin = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(bin);
}

function base64ToUint8(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function compressEpJsonString(jsonStr) {
  if (typeof CompressionStream === "undefined" || !jsonStr || jsonStr.length < 512) return jsonStr;
  try {
    const stream = new Blob([jsonStr]).stream().pipeThrough(new CompressionStream("gzip"));
    const buf = await new Response(stream).arrayBuffer();
    const wrapped = JSON.stringify({ __epGzip: 1, data: uint8ToBase64(new Uint8Array(buf)) });
    return wrapped.length < jsonStr.length ? wrapped : jsonStr;
  } catch (_e) {
    return jsonStr;
  }
}

async function parseEpJsonFlexible(rawStr) {
  if (!rawStr) return null;
  const parsed = JSON.parse(rawStr);
  if (parsed && typeof parsed === "object" && parsed.__epGzip && typeof parsed.data === "string") {
    if (typeof DecompressionStream === "undefined") {
      throw new Error("Trình duyệt không hỗ trợ giải nén Gzip (DecompressionStream).");
    }
    const bytes = base64ToUint8(parsed.data);
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
    const txt = await new Response(stream).text();
    return JSON.parse(txt);
  }
  return parsed;
}

function updateSyncUI() {
  const headerDot = document.getElementById("header-sync-dot");
  const headerLabel = document.getElementById("header-sync-label");
  const modalDot = document.getElementById("modal-sync-dot");
  const statusText = document.getElementById("sync-status-text");
  const statusSub = document.getElementById("sync-status-sub");

  const dotClass = syncStateObj.status === "idle" ? "" : syncStateObj.status;
  if (headerDot) headerDot.className = `sync-dot ${dotClass}`;
  if (modalDot) modalDot.className = `sync-dot ${dotClass}`;

  if (headerLabel) {
    if (!M.syncCfg.token || !M.syncCfg.gistId) {
      headerLabel.textContent = "☁ Đồng bộ";
    } else if (syncStateObj.status === "syncing") {
      headerLabel.textContent = "Đang đồng bộ...";
    } else if (syncStateObj.status === "pending") {
      headerLabel.textContent = "Chờ mạng...";
    } else if (syncStateObj.status === "error") {
      headerLabel.textContent = "Lỗi đồng bộ";
    } else {
      headerLabel.textContent = "Đã đồng bộ";
    }
  }

  if (statusText) statusText.textContent = syncStateObj.msg || syncStateObj.statusMsg || "";
  if (statusSub) {
    if (!M.syncCfg.token || !M.syncCfg.gistId) {
      statusSub.textContent = "Đang lưu cục bộ (localStorage). Kết nối GitHub Gist để tự động đồng bộ iPad ↔ Laptop.";
    } else if (M.syncCfg.lastSyncedAt) {
      statusSub.textContent = `Lần đồng bộ gần nhất: ${M.formatTimeShort(M.syncCfg.lastSyncedAt)} · Gist ID: ${M.syncCfg.gistId.slice(0, 10)}…`;
    } else {
      statusSub.textContent = `Đã cấu hình Gist ID: ${M.syncCfg.gistId.slice(0, 10)}…`;
    }
  }
}

function setSyncState(status, msg) {
  syncStateObj.status = status;
  syncStateObj.msg = msg;
  syncStateObj.statusMsg = msg;
  updateSyncUI();
}

const GIST_TIMEOUT_MS = 15000;
let gistWriteQueue = Promise.resolve();
let pullInFlightPromise = null;
let pushInFlightPromise = null;
let pushQueuedAfterInFlight = false;

function isAbortLikeError(err) {
  if (!err) return false;
  if (err.name === "AbortError") return true;
  const msg = String(err.message || "").toLowerCase();
  return msg.includes("aborted") || msg.includes("cancelled") || msg.includes("load failed");
}

function isTransientHttpStatus(status) {
  return status === 408 || status === 429 || status >= 500;
}

async function fetchWithTimeout(url, opts, timeoutMs) {
  if (typeof AbortController === "undefined") {
    return fetch(url, opts);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs || GIST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...opts, signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function enqueueGistWrite(fn) {
  const next = gistWriteQueue.then(fn, fn);
  gistWriteQueue = next.catch(() => {});
  return next;
}

async function gistRequest(url, method, body, extraOpts) {
  const doRequest = async () => {
    let finalUrl = url;
    if (method === "GET") {
      const sep = finalUrl.includes("?") ? "&" : "?";
      finalUrl += `${sep}_t=${Date.now()}`;
    }
    const bodyStr = body ? JSON.stringify(body) : undefined;
    // Browsers reject fetch keepalive if body exceeds 64KB
    const canKeepalive = Boolean(extraOpts && extraOpts.keepalive && (!bodyStr || bodyStr.length < 60000));
    const maxAttempts = method === "GET" || !canKeepalive ? 2 : 1;

    let lastErr = null;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await fetchWithTimeout(
          finalUrl,
          {
            method,
            cache: "no-store",
            keepalive: canKeepalive,
            headers: {
              Authorization: `Bearer ${M.syncCfg.token}`,
              Accept: "application/vnd.github+json",
              "Content-Type": "application/json"
            },
            body: bodyStr
          },
          canKeepalive ? 8000 : GIST_TIMEOUT_MS
        );
        if (!res.ok) {
          let detail = `HTTP ${res.status}`;
          try {
            const errJson = await res.json();
            if (errJson && errJson.message) detail = errJson.message;
          } catch (e) {
            // ignore
          }
          const err = new Error(detail);
          err.status = res.status;
          if (attempt < maxAttempts && isTransientHttpStatus(res.status)) {
            lastErr = err;
            await new Promise((r) => setTimeout(r, 900 * attempt));
            continue;
          }
          throw err;
        }
        return await res.json();
      } catch (err) {
        lastErr = err;
        const canRetry =
          attempt < maxAttempts &&
          (!err.status || isTransientHttpStatus(err.status)) &&
          !(extraOpts && extraOpts.quietOnAbort && document.visibilityState === "hidden");
        if (canRetry && navigator.onLine) {
          await new Promise((r) => setTimeout(r, 900 * attempt));
          continue;
        }
        throw err;
      }
    }
    throw lastErr || new Error("Yêu cầu GitHub Gist thất bại.");
  };

  if (method === "PATCH" || method === "POST" || method === "DELETE") {
    return enqueueGistWrite(doRequest);
  }
  return doRequest();
}

async function pushToGist(silent, extraOpts) {
  if (!M.syncCfg.token) return false;
  clearTimeout(syncDebounceTimer);
  if (!navigator.onLine) {
    M.syncCfg.pendingPush = true;
    M.saveSyncConfig();
    setSyncState("pending", "Đang offline — sẽ tự đẩy lên Cloud khi có mạng");
    return false;
  }

  if (pushInFlightPromise) {
    pushQueuedAfterInFlight = true;
    return pushInFlightPromise;
  }

  const quietOnAbort = Boolean(extraOpts && extraOpts.quietOnAbort);
  setSyncState("syncing", "Đang đẩy dữ liệu lên GitHub Gist...");

  pushInFlightPromise = (async () => {
    try {
      M.touchCurrentDevice({ markSynced: true, online: true });
      const content = JSON.stringify(M.buildPersistPayload());
      if (!M.syncCfg.gistId) {
        const created = await gistRequest(
          "https://api.github.com/gists",
          "POST",
          {
            description: "MyMedJourn Auto-Sync Data (Private)",
            public: false,
            files: {
              [M.GIST_FILENAME]: { content }
            }
          },
          extraOpts
        );
        M.syncCfg.gistId = created.id;
        const gistInput = document.getElementById("sync-gist-id-input");
        if (gistInput) gistInput.value = created.id;
      } else {
        await gistRequest(
          `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
          "PATCH",
          {
            files: {
              [M.GIST_FILENAME]: { content }
            }
          },
          extraOpts
        );
      }

      lastDeviceHeartbeatMs = Date.now();
      M.syncCfg.lastSyncedAt = new Date().toISOString();
      M.syncCfg.baseUpdatedAt = M.state.updatedAt || M.syncCfg.lastSyncedAt;
      M.syncCfg.pendingPush = false;
      M.saveSyncConfig();
      setSyncState("synced", "Đã đồng bộ thành công với GitHub Gist");
      if (!silent) M.showToast("Đã đẩy dữ liệu lên Cloud thành công!");
      return true;
    } catch (err) {
      M.syncCfg.pendingPush = true;
      M.saveSyncConfig();
      // Background tab / pagehide abort is normal on mobile/desktop; keep pending quietly
      if (quietOnAbort && (isAbortLikeError(err) || document.visibilityState === "hidden")) {
        setSyncState("pending", "Chờ đồng bộ lại khi mở ứng dụng");
        return false;
      }
      setSyncState("error", `Lỗi đẩy Cloud: ${err.message}`);
      if (!silent) M.showToast(`Lỗi đồng bộ: ${err.message}`);
      return false;
    }
  })();

  try {
    return await pushInFlightPromise;
  } finally {
    pushInFlightPromise = null;
    if (pushQueuedAfterInFlight && navigator.onLine) {
      pushQueuedAfterInFlight = false;
      syncDebounceTimer = setTimeout(() => {
        pushToGist(true);
      }, 350);
    }
  }
}

let lastDeviceHeartbeatMs = 0;
async function syncDeviceHeartbeatToGist(forceHeartbeat) {
  if (!M.syncCfg.token || !M.syncCfg.gistId || !M.syncCfg.autoSync || !navigator.onLine) return false;
  if (pushInFlightPromise || pullInFlightPromise) return false;
  const now = Date.now();
  // Throttle heartbeats to 5 min to avoid GitHub Gist secondary rate limits
  if (!forceHeartbeat && now - lastDeviceHeartbeatMs < 300000) return false;
  lastDeviceHeartbeatMs = now;
  M.touchCurrentDevice({ markSynced: true, online: true });
  M.renderDevices();
  try {
    const content = JSON.stringify(M.buildPersistPayload());
    await gistRequest(
      `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
      "PATCH",
      { files: { [M.GIST_FILENAME]: { content } } }
    );
    M.syncCfg.lastSyncedAt = new Date().toISOString();
    M.saveSyncConfig();
    return true;
  } catch (_) {
    return false;
  }
}

function summarizePayloadStats(payload) {
  const courses = Array.isArray(payload.courses) ? payload.courses : [];
  const doneCourses = courses.filter((c) => c.status === "completed").length;
  const todos = Array.isArray(payload.todos) ? payload.todos : [];
  const pendingTodos = todos.filter((t) => !t.done).length;
  const events = Array.isArray(payload.events) ? payload.events : [];
  const drl = Array.isArray(payload.drlActivities) ? payload.drlActivities : [];
  const sv5t = Array.isArray(payload.sv5tActivities) ? payload.sv5tActivities : [];
  return `• Môn đã học: <strong>${doneCourses}</strong> môn<br>• Todolist: <strong>${todos.length}</strong> việc (${pendingTodos} chưa xong)<br>• Lịch: <strong>${events.length}</strong> sự kiện · ĐRL: <strong>${drl.length}</strong> · SV5T: <strong>${sv5t.length}</strong>`;
}

function applyRemotePayload(remote) {
  if (Array.isArray(remote.courses)) {
    M.state.courses = M.normalizeCourses(remote.courses);
  }
  if (Array.isArray(remote.events)) {
    M.state.events = M.normalizeEvents(remote.events);
  }
  if (Array.isArray(remote.todos)) {
    M.state.todos = M.normalizeTodos(remote.todos);
  }
  if (Array.isArray(remote.drlActivities)) {
    M.state.drlActivities = M.normalizeDrl(remote.drlActivities);
  }
  if (Array.isArray(remote.sv5tActivities)) {
    M.state.sv5tActivities = M.normalizeSv5tActivities(remote.sv5tActivities);
  }
  if (remote.sv5tChecks && typeof remote.sv5tChecks === "object") {
    M.state.sv5tChecks = remote.sv5tChecks;
  }
  if (remote.bsntProgress && typeof remote.bsntProgress === "object") {
    M.state.bsntProgress = remote.bsntProgress;
  }
  if (remote.bsntTopicData && typeof remote.bsntTopicData === "object") {
    M.state.bsntTopicData = remote.bsntTopicData;
  }
  if (Array.isArray(remote.devices)) {
    M.state.devices = M.mergeDevicesList(M.state.devices, remote.devices);
  }
  M.touchCurrentDevice(true);
  if (remote.gcalCfg && typeof remote.gcalCfg === "object" && remote.gcalCfg.url) {
    M.gcalCfg.url = remote.gcalCfg.url;
    M.gcalCfg.key = remote.gcalCfg.key || "";
    M.gcalCfg.defaultType = remote.gcalCfg.defaultType === "class" ? "class" : "event";
    M.gcalCfg.autoSync = remote.gcalCfg.autoSync !== false;
    M.gcalCfg.twoWay = remote.gcalCfg.twoWay !== false;
    M.saveGcalConfig();
    M.updateGcalUI();
  }
  if (typeof remote.hideMorningClinical === "boolean") {
    M.state.hideMorningClinical = remote.hideMorningClinical;
  }
  M.state.updatedAt = remote.updatedAt || new Date().toISOString();
  M.saveState({ skipAutoPush: true, preserveTimestamp: true });
  M.renderAll();
  M.syncCfg.lastSyncedAt = new Date().toISOString();
  M.syncCfg.baseUpdatedAt = M.state.updatedAt;
  M.syncCfg.pendingPush = false;
  M.saveSyncConfig();
  setSyncState("synced", "Đã tải bản mới nhất từ Cloud");
}

function openSyncConflictModal(remote) {
  syncStateObj.pendingConflictRemote = remote;
  const modal = document.getElementById("modal-sync-conflict");
  if (!modal) return;

  document.getElementById("conflict-local-time").textContent = M.formatTimeShort(M.state.updatedAt) || "Vừa sửa";
  document.getElementById("conflict-remote-time").textContent = M.formatTimeShort(remote.updatedAt) || "Mới hơn";
  document.getElementById("conflict-local-summary").innerHTML = summarizePayloadStats(M.buildPersistPayload());
  document.getElementById("conflict-remote-summary").innerHTML = summarizePayloadStats(remote);
  modal.classList.add("open");
}

let lastAutoEpPullMs = 0;

async function pullFromGist(options) {
  const force = Boolean(options && options.force);
  const silent = Boolean(options && options.silent);
  if (!M.syncCfg.token || !M.syncCfg.gistId) return false;
  if (!navigator.onLine) {
    setSyncState(M.syncCfg.pendingPush ? "pending" : "idle", "Đang dùng dữ liệu offline trên thiết bị");
    return false;
  }

  if (pullInFlightPromise) {
    return pullInFlightPromise;
  }

  setSyncState("syncing", "Đang kiểm tra dữ liệu từ GitHub Gist...");
  pullInFlightPromise = (async () => {
    try {
      const gist = await gistRequest(
        `https://api.github.com/gists/${encodeURIComponent(M.syncCfg.gistId)}`,
        "GET"
      );
      const fileObj = gist.files && (gist.files[M.GIST_FILENAME] || Object.values(gist.files)[0]);
      if (!fileObj || !fileObj.content) {
        throw new Error("Không tìm thấy file dữ liệu trong Gist.");
      }
      if (typeof M.pullEpFromGist === "function") {
        const nowMs = Date.now();
        if (force || !silent || nowMs - lastAutoEpPullMs > 45000) {
          lastAutoEpPullMs = nowMs;
          M.pullEpFromGist(gist, true).catch(() => {});
        }
      }

      const remote = JSON.parse(fileObj.content);
      const remoteTime = remote.updatedAt ? Date.parse(remote.updatedAt) : 0;
      const localTime = M.state.updatedAt ? Date.parse(M.state.updatedAt) : 0;
      const baseTime = M.syncCfg.baseUpdatedAt ? Date.parse(M.syncCfg.baseUpdatedAt) : 0;

      // True conflict: both local (pending offline edits) and remote changed since last agreed sync
      const isConflict =
        !force &&
        M.syncCfg.pendingPush &&
        baseTime > 0 &&
        remoteTime > baseTime &&
        remote.updatedAt !== M.state.updatedAt;

      if (isConflict) {
        setSyncState("pending", "Phát hiện xung đột đồng bộ — chờ bạn chọn bản giữ lại");
        openSyncConflictModal(remote);
        return false;
      }

      if (force || remoteTime > localTime) {
        applyRemotePayload(remote);
        if (!silent) M.showToast("Đã cập nhật dữ liệu mới nhất từ Cloud!");
        return true;
      } else if (M.syncCfg.pendingPush) {
        return await pushToGist(silent);
      } else if (localTime > remoteTime && (!remoteTime || remoteTime <= baseTime)) {
        return await pushToGist(silent);
      } else if (localTime > remoteTime && remoteTime > baseTime) {
        applyRemotePayload(remote);
        if (!silent) M.showToast("Đã cập nhật dữ liệu mới nhất từ Cloud!");
        return true;
      } else {
        if (Array.isArray(remote.devices)) {
          M.state.devices = M.mergeDevicesList(M.state.devices, remote.devices);
        }
        M.touchCurrentDevice({ markSynced: true, online: true });
        M.renderDevices();
        M.syncCfg.lastSyncedAt = new Date().toISOString();
        M.syncCfg.baseUpdatedAt = M.state.updatedAt || M.syncCfg.baseUpdatedAt;
        M.saveSyncConfig();
        setSyncState("synced", "Dữ liệu đã khớp với Cloud");
        if (!silent) M.showToast("Dữ liệu trên máy đã là bản mới nhất.");
        return true;
      }
    } catch (err) {
      setSyncState("error", `Lỗi tải Cloud: ${err.message}`);
      if (!silent) M.showToast(`Không thể tải từ Cloud: ${err.message}`);
      return false;
    }
  })();

  try {
    return await pullInFlightPromise;
  } finally {
    pullInFlightPromise = null;
  }
}

function scheduleAutoPush() {
  clearTimeout(syncDebounceTimer);
  M.syncCfg.pendingPush = true;
  M.saveSyncConfig();
  if (!navigator.onLine) {
    setSyncState("pending", "Đang offline — sẽ tự đồng bộ khi có mạng");
    return;
  }
  setSyncState("syncing", "Đang chuẩn bị đồng bộ thay đổi...");
  syncDebounceTimer = setTimeout(() => {
    pushToGist(true);
  }, 600);
}

  M.uint8ToBase64 = uint8ToBase64;
  M.base64ToUint8 = base64ToUint8;
  M.compressEpJsonString = compressEpJsonString;
  M.parseEpJsonFlexible = parseEpJsonFlexible;
  M.updateSyncUI = updateSyncUI;
  M.setSyncState = setSyncState;
  M.gistRequest = gistRequest;
  M.pushToGist = pushToGist;
  M.syncDeviceHeartbeatToGist = syncDeviceHeartbeatToGist;
  M.summarizePayloadStats = summarizePayloadStats;
  M.applyRemotePayload = applyRemotePayload;
  M.openSyncConflictModal = openSyncConflictModal;
  M.pullFromGist = pullFromGist;
  M.scheduleAutoPush = scheduleAutoPush;
  M.getSyncState = () => syncStateObj;
  M.clearPendingConflict = () => { syncStateObj.pendingConflictRemote = null; };
})(window.MMJ = window.MMJ || {});
