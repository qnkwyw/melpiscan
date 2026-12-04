const config = window.MELPISCAN_CONFIG || {};
const home = document.querySelector("#home");
const reader = document.querySelector("#reader");
const episodeList = document.querySelector("#episode-list");
const pageStatus = document.querySelector("#page-status");
const ownerPanel = document.querySelector("#owner-panel");
const uploadForm = document.querySelector("#episode-upload-form");
const episodeFile = document.querySelector("#episode-file");
const episodeTitle = document.querySelector("#episode-title");
const selectedFileName = document.querySelector("#selected-file-name");
const ownerStatus = document.querySelector("#owner-status");
const publishButton = document.querySelector("#publish-button");
const signInButton = document.querySelector("#sign-in-button");
const signOutButton = document.querySelector("#sign-out-button");
const loginDialog = document.querySelector("#login-dialog");
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");
const readerTitle = document.querySelector("#reader-title");
const pageList = document.querySelector("#page-list");
const readerStatus = document.querySelector("#reader-status");
const progressBar = document.querySelector("#progress-bar");
const themePicker = document.querySelector("#theme-picker");
const allowedThemes = new Set(
  Array.from(themePicker.options, (option) => option.value)
);

let client = null;
let currentUser = null;

function setTheme(theme) {
  const selectedTheme = allowedThemes.has(theme) ? theme : "purple";
  document.documentElement.dataset.theme = selectedTheme;
  themePicker.value = selectedTheme;
  localStorage.setItem("melpiscan-theme", selectedTheme);
}

function isOwner(user) {
  return Boolean(user?.id && config.ownerId && user.id === config.ownerId);
}

function updateOwnerControls(user) {
  currentUser = user;
  const owner = isOwner(user);
  ownerPanel.hidden = !owner;
  signInButton.hidden = owner || !client;
  signOutButton.hidden = !owner;
}

function showPageError(error) {
  pageStatus.textContent = `โหลดตอนที่เผยแพร่ไม่สำเร็จ: ${error.message || String(error)}`;
}

function showOwnerError(error) {
  ownerStatus.textContent = error.message || String(error);
}

function showReaderError(error) {
  readerStatus.textContent = `เปิดตอนไม่สำเร็จ: ${error.message || String(error)}`;
}

async function isPng(file) {
  if (!file || file.size < 8) return false;
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return [137, 80, 78, 71, 13, 10, 26, 10].every(
    (byte, index) => signature[index] === byte
  );
}

function renderEpisodes(episodes) {
  episodeList.replaceChildren();

  for (const episode of episodes) {
    const card = document.createElement("article");
    card.className = "episode-card";

    const title = document.createElement("h2");
    title.className = "episode-title";
    title.textContent = episode.title;

    const actions = document.createElement("div");
    actions.className = "episode-actions";

    const openButton = document.createElement("button");
    openButton.className = "button button-primary";
    openButton.type = "button";
    openButton.textContent = "อ่านตอน";
    openButton.addEventListener("click", () => openEpisode(episode));
    actions.append(openButton);

    if (isOwner(currentUser)) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "button button-secondary";
      deleteButton.type = "button";
      deleteButton.textContent = "ลบ";
      deleteButton.addEventListener("click", () => {
        void deleteEpisode(episode).catch(showOwnerError);
      });
      actions.append(deleteButton);
    }

    card.append(title, actions);
    episodeList.append(card);
  }
}

async function loadEpisodes() {
  if (!client) return;

  const { data, error } = await client
    .from("episodes")
    .select("id, title, storage_path, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  pageStatus.textContent = "";
  renderEpisodes(data);
}

function openEpisode(episode) {
  readerTitle.textContent = episode.title;
  pageList.replaceChildren();
  readerStatus.textContent = "";
  progressBar.style.width = "0%";

  const { data, error } = client.storage
    .from("episodes")
    .getPublicUrl(episode.storage_path);
  if (error) {
    showReaderError(error);
    return;
  }

  const image = document.createElement("img");
  image.src = data.publicUrl;
  image.alt = episode.title;
  image.addEventListener("error", () => {
    readerStatus.textContent = "โหลดภาพตอนนี้ไม่สำเร็จ";
  }, { once: true });
  image.addEventListener("load", updateProgress, { once: true });
  pageList.append(image);

  home.hidden = true;
  reader.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

async function publishEpisode(event) {
  event.preventDefault();
  if (!client || !isOwner(currentUser)) {
    ownerStatus.textContent = "บัญชีนี้ไม่มีสิทธิ์เผยแพร่ตอน";
    return;
  }

  const file = episodeFile.files?.[0];
  if (!(await isPng(file))) {
    ownerStatus.textContent = "กรุณาเลือกไฟล์ PNG ที่ถูกต้อง";
    return;
  }

  const title = episodeTitle.value.trim();
  if (!title) {
    ownerStatus.textContent = "กรุณากรอกชื่อตอน";
    return;
  }

  publishButton.disabled = true;
  ownerStatus.textContent = "กำลังอัปโหลดตอน...";
  const storagePath = `${currentUser.id}/${crypto.randomUUID()}.png`;

  try {
    const { error: uploadError } = await client.storage
      .from("episodes")
      .upload(storagePath, file, { contentType: "image/png", upsert: false });
    if (uploadError) throw uploadError;

    const { error: insertError } = await client
      .from("episodes")
      .insert({ title, storage_path: storagePath });

    if (insertError) {
      const { error: cleanupError } = await client.storage
        .from("episodes")
        .remove([storagePath]);
      if (cleanupError) {
        throw new Error(
          `บันทึกข้อมูลตอนไม่สำเร็จ (${insertError.message}) และลบไฟล์ที่อัปโหลดไว้ไม่สำเร็จ (${cleanupError.message})`
        );
      }
      throw insertError;
    }

    uploadForm.reset();
    selectedFileName.textContent = "ยังไม่ได้เลือกไฟล์";
    await loadEpisodes();
    ownerStatus.textContent = "เผยแพร่ตอนแล้ว";
  } finally {
    publishButton.disabled = false;
  }
}

async function deleteEpisode(episode) {
  if (!isOwner(currentUser)) {
    throw new Error("บัญชีนี้ไม่มีสิทธิ์ลบตอน");
  }
  if (!window.confirm(`ลบ "${episode.title}" ออกจาก MelpiScan หรือไม่?`)) return;

  const { error: rowError } = await client
    .from("episodes")
    .delete()
    .eq("id", episode.id);
  if (rowError) throw rowError;

  const { error: fileError } = await client.storage
    .from("episodes")
    .remove([episode.storage_path]);

  await loadEpisodes();
  ownerStatus.textContent = fileError
    ? `ตอนถูกนำออกแล้ว แต่ไฟล์บนคลาวด์ลบไม่สำเร็จ: ${fileError.message}`
    : `ลบ "${episode.title}" แล้ว`;
}

async function signIn(event) {
  event.preventDefault();
  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;

  loginStatus.textContent = "กำลังตรวจสอบบัญชี...";
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = `เข้าสู่ระบบไม่สำเร็จ: ${error.message}`;
    return;
  }
  if (!isOwner(data.user)) {
    await client.auth.signOut();
    loginStatus.textContent = "บัญชีนี้ไม่มีสิทธิ์เข้าระบบเจ้าของ";
    return;
  }

  updateOwnerControls(data.user);
  loginForm.reset();
  loginStatus.textContent = "";
  loginDialog.close();
  try {
    await loadEpisodes();
  } catch (error) {
    showPageError(error);
  }
}

function updateProgress() {
  if (reader.hidden) return;
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0
    ? (window.scrollY / scrollableHeight) * 100
    : 100;
  progressBar.style.width = `${Math.max(0, Math.min(progress, 100))}%`;
}

function configureSupabase() {
  const configured = Boolean(
    config.supabaseUrl &&
    config.supabaseAnonKey &&
    config.ownerId
  );
  if (!configured) return;
  if (!window.supabase?.createClient) {
    pageStatus.textContent = "เชื่อมต่อระบบคลังตอนไม่สำเร็จ กรุณาลองใหม่ภายหลัง";
    return;
  }

  client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
  signInButton.hidden = false;
  client.auth.onAuthStateChange((_event, session) => {
    updateOwnerControls(session?.user || null);
  });
}

themePicker.addEventListener("change", (event) => {
  setTheme(event.currentTarget.value);
});

signInButton.addEventListener("click", () => {
  loginStatus.textContent = "";
  loginDialog.showModal();
});

signOutButton.addEventListener("click", async () => {
  try {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    updateOwnerControls(null);
  } catch (error) {
    ownerStatus.textContent = `ออกจากระบบไม่สำเร็จ: ${error.message || String(error)}`;
  }
});

document.querySelector("#close-login").addEventListener("click", () => {
  loginDialog.close();
});

loginForm.addEventListener("submit", (event) => {
  void signIn(event).catch((error) => {
    loginStatus.textContent = `เข้าสู่ระบบไม่สำเร็จ: ${error.message || String(error)}`;
  });
});

episodeFile.addEventListener("change", () => {
  const file = episodeFile.files?.[0];
  selectedFileName.textContent = file?.name || "ยังไม่ได้เลือกไฟล์";
  if (file && !episodeTitle.value.trim()) {
    episodeTitle.value = file.name.replace(/\.png$/i, "");
  }
});

uploadForm.addEventListener("submit", (event) => {
  void publishEpisode(event).catch(showOwnerError);
});

function showHome() {
  reader.hidden = true;
  home.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.querySelector("#library-button").addEventListener("click", showHome);
document.querySelector("#home-link").addEventListener("click", showHome);

setTheme(localStorage.getItem("melpiscan-theme") || "purple");
configureSupabase();

if (client) {
  void client.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      updateOwnerControls(data.session?.user || null);
      return loadEpisodes();
    })
    .catch(showPageError);
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
