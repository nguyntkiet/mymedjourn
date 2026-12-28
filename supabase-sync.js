/* ==========================================================================
   MyMedJourn — Supabase Cloud Sync (Tab 9 ExamPrep Questions & Images)
   Offloads heavy question banks & images from GitHub Gist to Supabase Storage
   ========================================================================== */

(function (M) {
  "use strict";

  const SUPABASE_URL = "https://zlzbsgqvppqtioilrzuf.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_btQnwmI4uWsQFluUqlIsvg_M58AYytk";
  const BUCKET_NAME = "question-images";
  const BANK_MANIFEST_NAME = "ep_bank_manifest.json.gz";
  const UPLOADED_CACHE_KEY = "mmj_sb_uploaded_paths_v1";
  const CONCURRENCY = 4;

  let sbClient = null;
  let initAuthPromise = null;
  let pullInFlight = null;
  let pushInFlight = null;

  const sbState = {
    user: null,
    userEmail: "",
    status: "idle", // "idle" | "syncing" | "synced" | "error"
    message: "Chưa đăng nhập Supabase",
    lastSyncedAt: ""
  };

  function getClient() {
    if (sbClient) return sbClient;
    if (window.supabase && typeof window.supabase.createClient === "function") {
      sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    }
    return sbClient;
  }

  function sbIsLoggedIn() {
    return Boolean(sbState.user && sbState.user.id);
  }

  function getSbState() {
    return sbState;
  }

  function loadUploadedCache(uid) {
    try {
      const raw = localStorage.getItem(`${UPLOADED_CACHE_KEY}:${uid}`);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object") return obj;
      }
    } catch (_) {}
    return {};
  }

  function saveUploadedCache(uid, mapObj) {
    try {
      localStorage.setItem(`${UPLOADED_CACHE_KEY}:${uid}`, JSON.stringify(mapObj));
    } catch (_) {}
  }

  // Fast lightweight fingerprint so unchanged images aren't re-uploaded every push
  function quickDataSig(str) {
    const s = String(str || "");
    return `${s.length}:${s.slice(0, 24)}:${s.slice(-24)}`;
  }

  async function runWithConcurrency(items, limit, workerFn) {
    const arr = Array.from(items || []);
    if (arr.length === 0) return;
    let idx = 0;
    const workers = [];
    const count = Math.min(Math.max(1, limit), arr.length);
    for (let i = 0; i < count; i++) {
      workers.push(
        (async () => {
          while (idx < arr.length) {
            const current = idx++;
            await workerFn(arr[current], current);
          }
        })()
      );
    }
    await Promise.all(workers);
  }

  function dataUrlToBlob(dataUrl) {
    const parts = String(dataUrl || "").split(",");
    if (parts.length < 2) return null;
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : "image/webp";
    const bin = atob(parts[1]);
    const len = bin.length;
    const u8 = new Uint8Array(len);
    for (let i = 0; i < len; i++) u8[i] = bin.charCodeAt(i);
    return new Blob([u8], { type: mime });
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(reader.error || new Error("Không đọc được blob ảnh"));
      reader.readAsDataURL(blob);
    });
  }

  function sanitizeStorageSegment(str) {
    return String(str || "item").replace(/[^a-zA-Z0-9._-]/g, "_");
  }

  // Normalize media payload to flat list of { key: "subjId::filename", subjId, filename, dataUrl }
  // Supports both MMJ's flat format { "subj::file": dataUrl } and legacy nested { subj: { file: dataUrl } }
  function flattenMediaEntries(media) {
    const out = [];
    if (!media || typeof media !== "object") return out;
    for (const [k, val] of Object.entries(media)) {
      if (typeof val === "string" && val.startsWith("data:")) {
        const sep = k.indexOf("::");
        if (sep > 0) {
          out.push({
            key: k,
            subjId: k.slice(0, sep),
            filename: k.slice(sep + 2),
            dataUrl: val
          });
        }
      } else if (val && typeof val === "object") {
        for (const [filename, dataUrl] of Object.entries(val)) {
          if (typeof dataUrl === "string" && dataUrl.startsWith("data:")) {
            out.push({
              key: `${k}::${filename}`,
              subjId: k,
              filename,
              dataUrl
            });
          }
        }
      }
    }
    return out;
  }

  // Normalize manifest.mediaRefs to flat list of { key: "subjId::filename", sbPath, mime }
  function flattenMediaRefs(mediaRefs) {
    const out = [];
    if (!mediaRefs || typeof mediaRefs !== "object") return out;
    for (const [k, val] of Object.entries(mediaRefs)) {
      if (!val || typeof val !== "object") continue;
      if (typeof val.sbPath === "string") {
        out.push({ key: k, sbPath: val.sbPath, mime: val.mime || "image/webp" });
      } else {
        for (const [filename, ref] of Object.entries(val)) {
          if (ref && typeof ref.sbPath === "string") {
            out.push({
              key: `${k}::${filename}`,
              sbPath: ref.sbPath,
              mime: ref.mime || "image/webp"
            });
          }
        }
      }
    }
    return out;
  }

  async function initSupabaseAuth() {
    if (initAuthPromise) return initAuthPromise;
    initAuthPromise = (async () => {
      const client = getClient();
      if (!client) return null;
      try {
        const { data } = await client.auth.getSession();
        sbState.user = data && data.session ? data.session.user : null;
        if (sbState.user) {
          sbState.userEmail = sbState.user.email || "";
          sbState.status = "synced";
          sbState.message = `Đã kết nối: ${sbState.userEmail || "Supabase"}`;
        } else {
          sbState.userEmail = "";
          sbState.status = "idle";
          sbState.message = "Chưa đăng nhập Supabase";
        }
        client.auth.onAuthStateChange((_event, session) => {
          sbState.user = session ? session.user : null;
          if (sbState.user) {
            sbState.userEmail = sbState.user.email || "";
            if (sbState.status === "idle") {
              sbState.status = "synced";
              sbState.message = `Đã kết nối: ${sbState.userEmail || "Supabase"}`;
            }
          } else {
            sbState.userEmail = "";
            sbState.status = "idle";
            sbState.message = "Chưa đăng nhập Supabase";
          }
          if (typeof M.renderExamPrepIfActive === "function") {
            M.renderExamPrepIfActive();
          }
        });
      } catch (err) {
        console.warn("Supabase init warning:", err);
      }
      return sbState.user;
    })();
    return initAuthPromise;
  }

  async function sbLogin(email, password) {
    const client = getClient();
    if (!client) throw new Error("Thư viện Supabase chưa tải xong. Vui lòng thử lại.");
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    sbState.user = data.user;
    sbState.userEmail = (data.user && data.user.email) || "";
    sbState.status = "synced";
    sbState.message = `Đã kết nối: ${sbState.userEmail || "Supabase"}`;
    return data.user;
  }

  async function sbLogout() {
    const client = getClient();
    if (!client) return;
    await client.auth.signOut();
    sbState.user = null;
    sbState.userEmail = "";
    sbState.status = "idle";
    sbState.message = "Đã đăng xuất Supabase";
  }

  async function sbPushEpBank(payload, silent, options) {
    if (pushInFlight) return pushInFlight;
    const forceUploadAll = Boolean(options && options.forceMedia);

    pushInFlight = (async () => {
      const client = getClient();
      if (!client || !sbIsLoggedIn()) return false;
      if (!navigator.onLine) {
        sbState.status = "idle";
        sbState.message = "Đang offline — chờ có mạng để đẩy Supabase";
        return false;
      }

      sbState.status = "syncing";
      sbState.message = "Đang đồng bộ câu hỏi & ảnh lên Supabase...";
      if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();

      try {
        const uid = sbState.user.id;
        const banks = (payload && payload.banks) || {};
        const entries = flattenMediaEntries(payload && payload.media);
        const uploadedCache = loadUploadedCache(uid);
        const mediaRefs = {};
        const toUpload = [];

        for (const item of entries) {
          const safeSubj = sanitizeStorageSegment(item.subjId);
          const safeName = sanitizeStorageSegment(item.filename);
          const storagePath = `${uid}/ep_media/${safeSubj}/${safeName}`;
          const mimeMatch = item.dataUrl.match(/:(.*?);/);
          const mime = mimeMatch ? mimeMatch[1] : "image/webp";
          mediaRefs[item.key] = { sbPath: storagePath, mime };

          const sig = quickDataSig(item.dataUrl);
          if (forceUploadAll || uploadedCache[storagePath] !== sig) {
            toUpload.push({ ...item, storagePath, sig, mime });
          }
        }

        // Upload only new/changed images in parallel batches of 4
        if (toUpload.length > 0) {
          let doneCount = 0;
          await runWithConcurrency(toUpload, CONCURRENCY, async (item) => {
            const blob = dataUrlToBlob(item.dataUrl);
            if (!blob) return;
            const { error: upErr } = await client.storage
              .from(BUCKET_NAME)
              .upload(item.storagePath, blob, {
                contentType: item.mime || blob.type || "image/webp",
                upsert: true
              });
            if (upErr) throw upErr;
            uploadedCache[item.storagePath] = item.sig;
            doneCount++;
            if (toUpload.length > 4 && doneCount % 4 === 0) {
              sbState.message = `Đang tải ảnh lên Supabase (${doneCount}/${toUpload.length})...`;
              if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
            }
          });
          saveUploadedCache(uid, uploadedCache);
        }

        // Compress & upload bank JSON manifest (questions + lightweight image pointers)
        const manifestObj = {
          version: 2,
          updatedAt: (payload && payload.updatedAt) || new Date().toISOString(),
          banks,
          mediaRefs
        };
        const compressedStr = await M.compressEpJsonString(JSON.stringify(manifestObj));
        const manifestBlob = new Blob([compressedStr], { type: "application/json" });
        const manifestPath = `${uid}/ep_sync/${BANK_MANIFEST_NAME}`;

        const { error: manErr } = await client.storage
          .from(BUCKET_NAME)
          .upload(manifestPath, manifestBlob, {
            contentType: "application/json",
            upsert: true
          });
        if (manErr) throw manErr;

        sbState.status = "synced";
        sbState.lastSyncedAt = new Date().toISOString();
        sbState.message = `Đã lưu câu hỏi & ảnh lên Supabase (${sbState.userEmail || ""})`;
        if (!silent) {
          M.showToast(
            toUpload.length > 0
              ? `Đã đẩy bộ câu hỏi & ${toUpload.length} ảnh mới lên Supabase!`
              : "Đã đồng bộ bộ câu hỏi lên Supabase (ảnh không đổi)!"
          );
        }
        if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
        return true;
      } catch (err) {
        sbState.status = "error";
        sbState.message = `Lỗi Supabase: ${err.message || err}`;
        if (!silent) M.showToast(`Lỗi đẩy Supabase: ${err.message || err}`);
        if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
        return false;
      }
    })();

    try {
      return await pushInFlight;
    } finally {
      pushInFlight = null;
    }
  }

  async function sbPullEpBank(silent, options) {
    if (pullInFlight) return pullInFlight;
    const localBankTs = options && options.localBankTs ? Number(options.localBankTs) || 0 : 0;
    const force = Boolean(options && options.force);

    pullInFlight = (async () => {
      const client = getClient();
      if (!client || !sbIsLoggedIn() || !navigator.onLine) return null;

      sbState.status = "syncing";
      sbState.message = "Đang kiểm tra câu hỏi & ảnh từ Supabase...";
      if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();

      try {
        const uid = sbState.user.id;
        const manifestPath = `${uid}/ep_sync/${BANK_MANIFEST_NAME}`;
        const { data: blob, error: dlErr } = await client.storage
          .from(BUCKET_NAME)
          .download(manifestPath);

        if (dlErr) {
          const errMsg = String(dlErr.message || "").toLowerCase();
          if (errMsg.includes("not found") || Number(dlErr.statusCode) === 404 || Number(dlErr.status) === 404) {
            sbState.status = "synced";
            sbState.message = `Đã kết nối: ${sbState.userEmail || "Supabase"} (chưa có dữ liệu trên Cloud)`;
            if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
            return null;
          }
          throw dlErr;
        }

        const rawText = await blob.text();
        const manifest = await M.parseEpJsonFlexible(rawText);
        if (!manifest || typeof manifest !== "object") return null;

        const remoteBankTs = manifest.updatedAt ? Date.parse(manifest.updatedAt) || 0 : 0;
        const refs = flattenMediaRefs(manifest.mediaRefs);
        const hasLocalFn = typeof M.hasEpMediaKey === "function" ? M.hasEpMediaKey : () => false;

        // Fast path: if local bank is already up-to-date and all referenced images are cached locally, skip downloads
        const missingRefs = force ? refs : refs.filter((r) => !hasLocalFn(r.key));
        if (!force && remoteBankTs > 0 && localBankTs >= remoteBankTs && missingRefs.length === 0) {
          sbState.status = "synced";
          sbState.lastSyncedAt = new Date().toISOString();
          sbState.message = `Đã đồng bộ từ Supabase (${sbState.userEmail || ""})`;
          if (!silent) M.showToast("Bộ câu hỏi & ảnh trên máy đã là bản mới nhất.");
          if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
          return {
            banks: manifest.banks || {},
            media: {},
            updatedAt: manifest.updatedAt || "",
            skippedMedia: true
          };
        }

        // Download only missing images in parallel batches of 4, returning FLAT { "subjId::filename": dataUrl }
        const media = {};
        if (missingRefs.length > 0) {
          let dlCount = 0;
          await runWithConcurrency(missingRefs, CONCURRENCY, async (ref) => {
            const { data: imgBlob, error: imgErr } = await client.storage
              .from(BUCKET_NAME)
              .download(ref.sbPath);
            if (!imgErr && imgBlob) {
              media[ref.key] = await blobToDataUrl(imgBlob);
            }
            dlCount++;
            if (missingRefs.length > 4 && dlCount % 4 === 0) {
              sbState.message = `Đang tải ảnh từ Supabase (${dlCount}/${missingRefs.length})...`;
              if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
            }
          });
        }

        sbState.status = "synced";
        sbState.lastSyncedAt = new Date().toISOString();
        sbState.message = `Đã đồng bộ từ Supabase (${sbState.userEmail || ""})`;
        if (!silent) {
          M.showToast(
            missingRefs.length > 0
              ? `Đã tải bộ câu hỏi & ${Object.keys(media).length} ảnh từ Supabase!`
              : "Đã cập nhật bộ câu hỏi từ Supabase!"
          );
        }
        if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();

        return {
          banks: manifest.banks || {},
          media,
          updatedAt: manifest.updatedAt || ""
        };
      } catch (err) {
        sbState.status = "error";
        sbState.message = `Lỗi tải Supabase: ${err.message || err}`;
        if (!silent) M.showToast(`Lỗi tải Supabase: ${err.message || err}`);
        if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
        return null;
      }
    })();

    try {
      return await pullInFlight;
    } finally {
      pullInFlight = null;
    }
  }

  M.initSupabaseAuth = initSupabaseAuth;
  M.sbIsLoggedIn = sbIsLoggedIn;
  M.getSbState = getSbState;
  M.sbLogin = sbLogin;
  M.sbLogout = sbLogout;
  M.sbPushEpBank = sbPushEpBank;
  M.sbPullEpBank = sbPullEpBank;
})(window.MMJ = window.MMJ || {});
