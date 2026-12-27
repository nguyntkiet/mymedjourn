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

  let sbClient = null;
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

  async function initSupabaseAuth() {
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
          sbState.status = "synced";
          sbState.message = `Đã kết nối: ${sbState.userEmail || "Supabase"}`;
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

  function sanitizeStorageSegment(str) {
    return String(str || "item").replace(/[^a-zA-Z0-9._-]/g, "_");
  }

  async function sbPushEpBank(payload, silent) {
    const client = getClient();
    if (!client || !sbIsLoggedIn()) return false;
    if (!navigator.onLine) {
      sbState.status = "idle";
      sbState.message = "Đang offline — chờ có mạng để đẩy Supabase";
      return false;
    }

    sbState.status = "syncing";
    sbState.message = "Đang tải câu hỏi & ảnh lên Supabase...";
    if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();

    try {
      const uid = sbState.user.id;
      const banks = (payload && payload.banks) || {};
      const media = (payload && payload.media) || {};
      const mediaRefs = {};

      // Upload each image as a separate binary file into question-images/<uid>/ep_media/...
      const mediaEntries = Object.entries(media);
      for (const [subjId, fileMap] of mediaEntries) {
        if (!fileMap || typeof fileMap !== "object") continue;
        mediaRefs[subjId] = {};
        for (const [filename, dataUrl] of Object.entries(fileMap)) {
          if (!dataUrl || typeof dataUrl !== "string") continue;
          const safeSubj = sanitizeStorageSegment(subjId);
          const safeName = sanitizeStorageSegment(filename);
          const storagePath = `${uid}/ep_media/${safeSubj}/${safeName}`;
          const blob = dataUrlToBlob(dataUrl);
          if (blob) {
            const { error: upErr } = await client.storage
              .from(BUCKET_NAME)
              .upload(storagePath, blob, {
                contentType: blob.type || "image/webp",
                upsert: true
              });
            if (upErr) throw upErr;
            mediaRefs[subjId][filename] = { sbPath: storagePath, mime: blob.type || "image/webp" };
          }
        }
      }

      // Compress & upload bank JSON manifest (questions + lightweight image pointers)
      const manifestObj = {
        version: 1,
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
      sbState.message = `Đã lưu câu hỏi & ảnh lên Supabase (${sbState.user.email || ""})`;
      if (!silent) M.showToast("Đã đồng bộ bộ câu hỏi & ảnh lên Supabase!");
      if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
      return true;
    } catch (err) {
      sbState.status = "error";
      sbState.message = `Lỗi Supabase: ${err.message || err}`;
      if (!silent) M.showToast(`Lỗi đẩy Supabase: ${err.message || err}`);
      if (typeof M.renderExamPrepIfActive === "function") M.renderExamPrepIfActive();
      return false;
    }
  }

  async function sbPullEpBank(silent) {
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
        // First time: manifest doesn't exist yet on Supabase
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

      const media = {};
      const mediaRefs = manifest.mediaRefs || {};
      for (const [subjId, refMap] of Object.entries(mediaRefs)) {
        if (!refMap || typeof refMap !== "object") continue;
        media[subjId] = {};
        for (const [filename, ref] of Object.entries(refMap)) {
          if (!ref || !ref.sbPath) continue;
          const { data: imgBlob, error: imgErr } = await client.storage
            .from(BUCKET_NAME)
            .download(ref.sbPath);
          if (!imgErr && imgBlob) {
            media[subjId][filename] = await blobToDataUrl(imgBlob);
          }
        }
      }

      sbState.status = "synced";
      sbState.lastSyncedAt = new Date().toISOString();
      sbState.message = `Đã đồng bộ từ Supabase (${sbState.user.email || ""})`;
      if (!silent) M.showToast("Đã tải bộ câu hỏi & ảnh từ Supabase!");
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
  }

  M.initSupabaseAuth = initSupabaseAuth;
  M.sbIsLoggedIn = sbIsLoggedIn;
  M.getSbState = getSbState;
  M.sbLogin = sbLogin;
  M.sbLogout = sbLogout;
  M.sbPushEpBank = sbPushEpBank;
  M.sbPullEpBank = sbPullEpBank;
})(window.MMJ = window.MMJ || {});
