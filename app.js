const config = window.MELPISCAN_CONFIG || {};
const home = document.querySelector("#home");
const reader = document.querySelector("#reader");
const episodeList = document.querySelector("#episode-list");
const seriesFeature = document.querySelector("#series-feature");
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
const passwordRecoveryButton = document.querySelector("#forgot-password-link");
const passwordResetForm = document.querySelector("#password-reset-form");
const passwordResetStatus = document.querySelector("#password-reset-status");
const discordLoginButton = document.querySelector("#discord-login-button");
const googleLoginButton = document.querySelector("#google-login-button");
const linkDiscordButton = document.querySelector("#link-discord-button");
const nicknameDisplay = document.querySelector("#nickname-display");
const nicknameModal = document.querySelector("#nickname-modal");
const nicknameForm = document.querySelector("#nickname-form");
const nicknameInput = document.querySelector("#nickname-input");
const nicknameSave = document.querySelector("#nickname-save");
const nicknameCancel = document.querySelector("#nickname-cancel");
const NICKNAME_KEY = "melpiscan-nickname";
let nicknameResolve = null;
const readerTitle = document.querySelector("#reader-title");
const pageList = document.querySelector("#page-list");
const episodeLibrary = document.querySelector("#episode-library");
const readerStatus = document.querySelector("#reader-status");
const progressBar = document.querySelector("#progress-bar");
const themePicker = document.querySelector("#theme-picker");
const languagePicker = document.querySelector("#language-picker");
const allowedThemes = new Set(
  Array.from(themePicker.options, (option) => option.value)
);

const translations = {
  th: {
    pageTitle: "MelpiScan — เว็บอ่านเว็บตูน",
    brandLabel: "MelpiScan หน้าหลัก",
    themeLabel: "เปลี่ยนสี",
    themePurple: "ม่วงเข้ม",
    themeBlack: "ดำ",
    themeWhite: "ขาว",
    themePink: "ชมพู",
    themeBlue: "น้ำเงิน",
    themeGreen: "เขียว",
    themeRed: "แดง",
    themeOrange: "ส้ม",
    languageLabel: "เปลี่ยนภาษา",
    nicknameLabel: "ชื่อเล่น",
    nicknamePrompt: "ชื่อเล่นใหม่",
    setNickname: "ตั้งชื่อเล่น",
    homeLabel: "รายการตอน",
    episodeLibraryLabel: "ตอนที่เผยแพร่",
    signIn: "เข้าสู่ระบบ",
    signOut: "ออกจากระบบ",
    connectDiscord: "เชื่อม Discord",
    uploadTitle: "เผยแพร่ตอนใหม่",
    episodeTitleLabel: "ชื่อตอน",
    choosePng: "เลือกไฟล์รูป (PNG/JPG/WebP)",
  chooseImages: "เลือกไฟล์รูป (PNG/JPG/WebP)",
    noFile: "ยังไม่ได้เลือกไฟล์",
    publishEpisode: "เผยแพร่ตอน",
    readEpisode: "อ่านตอน",
    delete: "ลบ",
    homeButton: "หน้าหลัก",
    loginTitle: "เข้าสู่ระบบ",
    emailLabel: "อีเมล",
    passwordLabel: "รหัสผ่าน",
    forgotPassword: "ลืมรหัสผ่าน?",
    recoveryEmailRequired: "กรอกอีเมลเจ้าของก่อนขอลิงก์รีเซ็ตรหัสผ่าน",
    recoveryEmailSent: "ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว กรุณาตรวจอีเมล",
    recoveryEmailError: "ส่งลิงก์รีเซ็ตรหัสผ่านไม่สำเร็จ",
    resetPasswordTitle: "ตั้งรหัสผ่านใหม่",
    newPasswordLabel: "รหัสผ่านใหม่",
    confirmPasswordLabel: "ยืนยันรหัสผ่านใหม่",
    passwordMismatch: "รหัสผ่านทั้งสองช่องไม่ตรงกัน",
    saveNewPassword: "บันทึกรหัสผ่านใหม่",
    passwordResetInProgress: "กำลังบันทึกรหัสผ่าน...",
    passwordResetError: "เปลี่ยนรหัสผ่านไม่สำเร็จ",
    passwordUpdated: "เปลี่ยนรหัสผ่านแล้ว ตอนนี้เข้าสู่ระบบด้วยรหัสผ่านใหม่ได้",
    cancel: "ยกเลิก",
    signInDiscord: "เข้าสู่ระบบด้วย Discord",
    discordSetupHint: "ครั้งแรกให้เข้าสู่ระบบด้วยอีเมล แล้วกด “เชื่อม Discord” ก่อน",
    privacyNote: "ตอนที่เผยแพร่จะแสดงให้ทุกคนอ่านได้",
    loadEpisodesError: "โหลดตอนที่เผยแพร่ไม่สำเร็จ",
    connectionError: "เชื่อมต่อระบบคลังตอนไม่สำเร็จ กรุณาลองใหม่ภายหลัง",
    readerError: "เปิดตอนไม่สำเร็จ",
    imageError: "โหลดภาพตอนนี้ไม่สำเร็จ",
    ownerOnly: "บัญชีนี้ไม่มีสิทธิ์จัดการตอน",
    loginRequired: "กรุณาเข้าสู่ระบบก่อนอ่านตอน",
    invalidPng: "กรุณาเลือกไฟล์ PNG ที่ถูกต้อง",
    titleRequired: "กรุณากรอกชื่อตอน",
    uploading: "กำลังอัปโหลดตอน...",
    publishSuccess: "เผยแพร่ตอนแล้ว",
    deleteConfirm: "ลบ “{title}” ออกจาก MelpiScan หรือไม่?",
    deleteSuccess: "ลบ “{title}” แล้ว",
    deleteCleanupError: "นำตอนออกแล้ว แต่ลบไฟล์บนคลาวด์ไม่สำเร็จ",
    loginInProgress: "กำลังตรวจสอบบัญชี...",
    loginError: "เข้าสู่ระบบไม่สำเร็จ",
    signUp: "สมัครสมาชิก",
    noAccountHint: "ยังไม่มีบัญชี ? ลงทะเบียนเพื่อเข้าสู่ระบบ",
    signUpError: "สมัครสมาชิกไม่สำเร็จ",
    signUpSuccess: "สมัครสมาชิกแล้ว กรุณายืนยันอีเมล",
    unauthorizedLogin: "บัญชีนี้ไม่ได้รับสิทธิ์เจ้าของ",
    discordRedirect: "กำลังเชื่อมต่อ Discord...",
    signInGoogle: "เข้าสู่ระบบด้วย Google",
    discordLinkRequired: "เข้าสู่ระบบด้วยบัญชีเจ้าของก่อน แล้วเชื่อม Discord",
    discordNotLinked: "Discord นี้ยังไม่เชื่อมกับบัญชีเจ้าของ",
    discordLinkSuccess: "เชื่อม Discord แล้ว",
    discordProviderError: "เข้าสู่ระบบด้วย Discord ไม่สำเร็จ",
    logoutError: "ออกจากระบบไม่สำเร็จ",
    cloudCleanupError: "ไฟล์บนคลาวด์ลบไม่สำเร็จ"
  },
  en: {
    pageTitle: "MelpiScan — Webtoon Reader",
    brandLabel: "MelpiScan home",
    themeLabel: "Color theme",
    themePurple: "Dark purple",
    themeBlack: "Black",
    themeWhite: "White",
    themePink: "Pink",
    themeBlue: "Blue",
    themeGreen: "Green",
    themeRed: "Red",
    themeOrange: "Orange",
    languageLabel: "Language",
    nicknameLabel: "Nickname",
    nicknamePrompt: "New nickname",
    setNickname: "Set nickname",
    homeLabel: "Episodes",
    episodeLibraryLabel: "Published episodes",
    signIn: "Sign in",
    signOut: "Sign out",
    connectDiscord: "Connect Discord",
    uploadTitle: "Publish a new episode",
    episodeTitleLabel: "Episode title",
    choosePng: "Choose tall PNG",
    noFile: "No file selected",
    publishEpisode: "Publish episode",
    readEpisode: "Read episode",
    delete: "Delete",
    homeButton: "Home",
    loginTitle: "Sign in",
    emailLabel: "Email",
    passwordLabel: "Password",
    forgotPassword: "Forgot password?",
    recoveryEmailRequired: "Enter the owner email to request a password reset link",
    recoveryEmailSent: "Password reset link sent. Check your email.",
    recoveryEmailError: "Could not send the password reset link",
    resetPasswordTitle: "Set a new password",
    newPasswordLabel: "New password",
    confirmPasswordLabel: "Confirm new password",
    passwordMismatch: "The passwords do not match",
    saveNewPassword: "Save new password",
    passwordResetInProgress: "Saving password...",
    passwordResetError: "Could not change the password",
    passwordUpdated: "Password changed. You can now sign in with the new password.",
    cancel: "Cancel",
    signInDiscord: "Continue with Discord",
    discordSetupHint: "First sign in with your owner email, then select “Connect Discord”.",
    privacyNote: "Published episodes are public for everyone to read",
    loadEpisodesError: "Could not load published episodes",
    connectionError: "Could not connect to episode storage. Please try again later.",
    readerError: "Could not open this episode",
    imageError: "Could not load this episode image",
    ownerOnly: "This account cannot manage episodes",
    loginRequired: "Please sign in before reading this episode",
    invalidPng: "Choose a valid PNG file",
    titleRequired: "Enter an episode title",
    uploading: "Uploading episode...",
    publishSuccess: "Episode published",
    deleteConfirm: "Delete “{title}” from MelpiScan?",
    deleteSuccess: "Deleted “{title}”",
    deleteCleanupError: "Episode removed, but cloud file cleanup failed",
    loginInProgress: "Checking account...",
    loginError: "Sign-in failed",
    signUp: "Sign up",
    noAccountHint: "No account yet? Register to sign in",
    signUpError: "Sign-up failed",
    signUpSuccess: "Signed up. Please confirm your email.",
    unauthorizedLogin: "This account is not the site owner",
    discordRedirect: "Connecting to Discord...",
    signInGoogle: "Continue with Google",
    discordLinkRequired: "Sign in as the owner first, then connect Discord",
    discordNotLinked: "This Discord account is not linked to the owner",
    discordLinkSuccess: "Discord connected",
    discordProviderError: "Discord sign-in failed",
    logoutError: "Sign-out failed",
    cloudCleanupError: "Cloud file deletion failed"
  }
};

let client = null;
let currentUser = null;
let passwordRecoveryActive = false;
let recoverySession = null;
let currentLanguage = "th";

function t(key, values = {}) {
  let text = translations[currentLanguage][key] || translations.th[key] || key;
  for (const [name, value] of Object.entries(values)) {
    text = text.replaceAll(`{${name}}`, value);
  }
  return text;
}

function setLanguage(language) {
  currentLanguage = Object.hasOwn(translations, language) ? language : "th";
  document.documentElement.lang = currentLanguage;
  document.title = t("pageTitle");
  languagePicker.value = currentLanguage;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
    element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel));
  });
  if (!episodeFile.files?.length) selectedFileName.textContent = t("noFile");
  localStorage.setItem("melpiscan-language", currentLanguage);
}

function setTheme(theme) {
  const selectedTheme = allowedThemes.has(theme) ? theme : "purple";
  document.documentElement.dataset.theme = selectedTheme;
  themePicker.value = selectedTheme;
  localStorage.setItem("melpiscan-theme", selectedTheme);
}

function isOwner(user) {
  return Boolean(user?.id && config.ownerId && user.id === config.ownerId);
}

function hasDiscordIdentity(user) {
  return Boolean(user?.identities?.some((identity) => identity.provider === "discord"));
}

function updateOwnerControls(user) {
  currentUser = user;
  document.body.classList.toggle("logged-in", Boolean(user));
  const owner = isOwner(user);
  ownerPanel.hidden = !owner;
  signInButton.hidden = Boolean(user) || !client;
  signOutButton.hidden = !user;
  linkDiscordButton.hidden = !owner || hasDiscordIdentity(user);
  if (!user) {
    episodeLibrary.hidden = true;
    seriesFeature.hidden = true;
    pageList.replaceChildren();
    readerTitle.textContent = "";
    readerStatus.textContent = "";
  }
  renderNickname();
}

function getNickname() {
  try {
    return localStorage.getItem(NICKNAME_KEY) || "";
  } catch (e) {
    return "";
  }
}

let nicknameForced = false;

async function openNicknameModal(forced = false) {
  nicknameForced = forced;
  const current = getNickname();
  nicknameForm.reset();
  nicknameInput.value = current || "";
  nicknameInput.placeholder = "";
  nicknameModal.showModal();
  for (;;) {
    const next = await new Promise((resolve) => {
      nicknameResolve = resolve;
      nicknameInput.focus();
    });
    nicknameModal.close();
    if (!nicknameForced) {
      const trimmed = (next || "").trim();
      try {
        if (trimmed) localStorage.setItem(NICKNAME_KEY, trimmed);
        else localStorage.removeItem(NICKNAME_KEY);
      } catch (e) {
      }
      renderNickname();
      return;
    }
    const trimmed = (next || "").trim();
    if (trimmed) {
      localStorage.setItem(NICKNAME_KEY, trimmed);
      nicknameForced = false;
      renderNickname();
      return;
    }
    nicknameModal.showModal();
  }
}

function renderNickname() {
  if (!currentUser) {
    nicknameDisplay.hidden = true;
    return;
  }
  const name = getNickname();
  nicknameDisplay.textContent = name || t("setNickname");
  nicknameDisplay.hidden = false;
}

nicknameDisplay.addEventListener("click", () => {
  void openNicknameModal(false);
});

nicknameCancel.addEventListener("click", () => {
  nicknameResolve(null);
  nicknameModal.close();
});

nicknameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  nicknameResolve(nicknameInput.value);
  nicknameModal.close();
});

function showPageError(error) {
  pageStatus.textContent = `${t("loadEpisodesError")}: ${error.message || String(error)}`;
}

function showOwnerError(error) {
  ownerStatus.textContent = error.message || String(error);
}

function showReaderError(error) {
  readerStatus.textContent = `${t("readerError")}: ${error.message || String(error)}`;
}

async function isImage(file) {
  if (!file || file.size < 8) return false;
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  // PNG: 137 80 78 71 13 10 26 10
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((b, i) => signature[i] === b)) return true;
  // JPEG: 255 216 255
  if (signature[0] === 255 && signature[1] === 216 && signature[2] === 255) return true;
  // WebP: RIFF....WEBP
  if (signature[0] === 82 && signature[1] === 73 && signature[2] === 70 && signature[3] === 70) {
    const webp = new Uint8Array(await file.slice(8, 12).arrayBuffer());
    if (webp[0] === 87 && webp[1] === 69 && webp[2] === 66 && webp[3] === 80) return true;
  }
  return false;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(img.src);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(img.src);
      reject(new Error("ไม่สามารถโหลดภาพเพื่อปรับขนาดได้"));
    };
  });
}

function stitchImages(images, maxWidth = 4000, quality = 0.95) {
  return new Promise((resolve, reject) => {
    if (!images.length) {
      reject(new Error("ไม่มีรูปให้ต่อ"));
      return;
    }
    // ใช้ resolution เดิมของภาพ ไม่ย่อจนแตก — ปรับเฉพาะเมื่อเกินขีดจำกัดจริงของเบราว์เซอร์เท่านั้น
    // Chrome: พื้นที่สูงสุด ~268M px, ด้านสูงสุด 65535 px
    const MAX_WIDTH = Math.min(maxWidth, 4000);
    const MAX_HEIGHT = 65535;
    const MAX_AREA = 268435456;

    const widths = images.map((img) => img.width || 1);
    const heights = images.map((img) => img.height || 1);
    const naturalMaxWidth = Math.max(...widths);
    const widthRatio = naturalMaxWidth > MAX_WIDTH ? MAX_WIDTH / naturalMaxWidth : 1;

    // แต่ละรูปคงสัดส่วนเดิม (กว้างของตัวเอง ไม่ยืด)
    const base = images.map((img, i) => ({
      width: widths[i] * widthRatio,
      height: heights[i] * widthRatio
    }));
    const baseTotalHeight = base.reduce((sum, r) => sum + r.height, 0) || 1;
    const baseMaxWidth = Math.max(...base.map((r) => r.width));

    // ปรับ scale เฉพาะเมื่อเกินขีดจำกัดเท่านั้น (ถ้าไม่�เกิน = scale 1 = คงคุณภาพเต็ม)
    let scale = 1;
    if (baseTotalHeight > MAX_HEIGHT) scale = Math.min(scale, MAX_HEIGHT / baseTotalHeight);
    if (baseMaxWidth * baseTotalHeight * scale * scale > MAX_AREA) {
      scale = Math.min(scale, Math.sqrt(MAX_AREA / (baseMaxWidth * baseTotalHeight)));
    }

    const canvasWidth = Math.max(1, Math.round(baseMaxWidth * scale));
    const canvasHeight = Math.max(1, Math.round(baseTotalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("ไม่สามารถสร้าง canvas ได้"));
      return;
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // วาดแต่ละรูปด้วยความกว้างของตัวเอง (ไม่ยืด) วางกลางแนวนอน
    let y = 0;
    for (let i = 0; i < base.length; i++) {
      const w = Math.max(1, Math.round(base[i].width * scale));
      const h = Math.max(1, Math.round(base[i].height * scale));
      const x = Math.round((canvasWidth - w) / 2);
      ctx.drawImage(images[i], x, y, w, h);
      y += h;
    }

    const encode = (mime, attempt) => {
      canvas.toBlob((blob) => {
        if (blob) {
          // PNG สูญเสียคุณภาพไม่ได้ แต่ถ้าใหญ่เกิน 40MB ให้ถอดเป็น JPEG คุณภาพสูงแทน
          if (mime === "image/png" && blob.size > 40 * 1024 * 1024) {
            encode("image/jpeg", attempt);
            return;
          }
          resolve(blob);
          return;
        }
        if (attempt < 3) {
          const shrink = 0.7;
          canvas.width = Math.max(1, Math.round(canvas.width * shrink));
          canvas.height = Math.max(1, Math.round(canvas.height * shrink));
          const c2 = canvas.getContext("2d");
          c2.fillStyle = "#ffffff";
          c2.fillRect(0, 0, canvas.width, canvas.height);
          let yy = 0;
          const s2 = canvas.height / baseTotalHeight;
          for (let i = 0; i < base.length; i++) {
            const w = Math.max(1, Math.round(base[i].width * s2));
            const h = Math.max(1, Math.round(base[i].height * s2));
            const x = Math.round((canvas.width - w) / 2);
            c2.drawImage(images[i], x, yy, w, h);
            yy += h;
          }
          encode(mime, attempt + 1);
        } else {
          reject(new Error("ไม่สามารถสร้างภาพได้"));
        }
      }, mime, quality);
    };
    encode("image/png", 0);
  });
}

async function renderEpisodes(episodes) {
  episodeList.replaceChildren();
  seriesFeature.hidden = episodes.length === 0;
  if (!episodes.length) return;

  // ใช้ภาพสุดท้ายของตอน (ปก) — parse storage_path ที่เป็น JSON array หรือ path เดียว
  const coverPaths = episodes.map((ep) => {
    try {
      const parsed = JSON.parse(ep.storage_path);
      if (Array.isArray(parsed)) return parsed[parsed.length - 1];
      return ep.storage_path;
    } catch (error) {
      return ep.storage_path;
    }
  });

  // สร้าง signed URL ของปกทั้งหมดในครั้งเดียว
  let coverUrls = [];
  try {
    const { data } = await client.storage
      .from("episodes")
      .createSignedUrls(coverPaths, 60 * 60 * 24);
    coverUrls = (data || []).map((d) => (d && d.signedUrl) || "");
  } catch (error) {
    coverUrls = [];
  }

  episodes.forEach((episode, index) => {
    const card = document.createElement("article");
    card.className = "episode-card";

    const header = document.createElement("div");
    header.className = "episode-header";

    if (coverUrls[index]) {
      const cover = document.createElement("img");
      cover.className = "episode-cover";
      cover.src = coverUrls[index];
      cover.alt = episode.title;
      cover.loading = "lazy";
      cover.decoding = "async";
      header.append(cover);
    }

    const title = document.createElement("h2");
    title.className = "episode-title";
    title.textContent = episode.title;
    header.append(title);

    const actions = document.createElement("div");
    actions.className = "episode-actions";

    const openButton = document.createElement("button");
    openButton.className = "button button-primary";
    openButton.type = "button";
    openButton.dataset.i18n = "readEpisode";
    openButton.textContent = t("readEpisode");
    openButton.addEventListener("click", () => openEpisode(episode));
    actions.append(openButton);

    if (isOwner(currentUser)) {
      const deleteButton = document.createElement("button");
      deleteButton.className = "button button-secondary";
      deleteButton.type = "button";
      deleteButton.dataset.i18n = "delete";
      deleteButton.textContent = t("delete");
      deleteButton.addEventListener("click", () => {
        void deleteEpisode(episode).catch(showOwnerError);
      });
      actions.append(deleteButton);
    }

    card.append(header, actions);
    episodeList.append(card);
  });
}

function configureBookTilt() {
  const scene = document.querySelector("[data-book-scene]");
  const book = document.querySelector("[data-book-object]");
  if (!scene || !book || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  let targetX = 0;
  let targetY = 0;
  let rotationX = 0;
  let rotationY = 0;
  let frame = 0;
  let lastFrameTime = 0;

  function animate(timestamp) {
    frame = 0;
    const elapsed = lastFrameTime ? Math.min(timestamp - lastFrameTime, 50) : 16;
    const follow = 1 - Math.exp(-elapsed / 100);
    lastFrameTime = timestamp;
    rotationX += (targetX - rotationX) * follow;
    rotationY += (targetY - rotationY) * follow;
    book.style.setProperty("--book-tilt-x", `${rotationX}deg`);
    book.style.setProperty("--book-tilt-y", `${rotationY}deg`);

    if (
      Math.abs(targetX - rotationX) > 0.02 ||
      Math.abs(targetY - rotationY) > 0.02
    ) {
      frame = window.requestAnimationFrame(animate);
    } else {
      rotationX = targetX;
      rotationY = targetY;
      lastFrameTime = 0;
      book.style.setProperty("--book-tilt-x", `${rotationX}deg`);
      book.style.setProperty("--book-tilt-y", `${rotationY}deg`);
    }
  }

  function scheduleAnimation() {
    if (!frame) frame = window.requestAnimationFrame(animate);
  }

  scene.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    targetX = (0.5 - y) * 16;
    targetY = (x - 0.5) * 22;
    book.style.setProperty("--gloss-x", `${x * 100}%`);
    book.style.setProperty("--gloss-y", `${y * 100}%`);
    scheduleAnimation();
  });

  scene.addEventListener("pointerleave", () => {
    targetX = 0;
    targetY = 0;
    scheduleAnimation();
  });
}

async function loadEpisodes() {
  if (!client) return;
  if (!currentUser) {
    loginStatus.textContent = t("loginRequired");
    passwordResetForm.hidden = true;
    loginForm.hidden = false;
    loginDialog.showModal();
    return;
  }

  const { data, error } = await client
    .from("episodes")
    .select("id, title, storage_path, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;

  // ลบตอนซ้ำที่มีชื่อเดียวกัน (เก็บตอนล่าสุด) — ล้างซ้ำจากการกดอัปโหลดหลายครั้ง
  const seenTitles = new Set();
  const unique = [];
  const dupIds = [];
  const dupPaths = [];
  for (const ep of data) {
    if (seenTitles.has(ep.title)) {
      dupIds.push(ep.id);
      try {
        const p = JSON.parse(ep.storage_path);
        if (Array.isArray(p)) dupPaths.push(...p);
        else dupPaths.push(ep.storage_path);
      } catch (e) {
        dupPaths.push(ep.storage_path);
      }
    } else {
      seenTitles.add(ep.title);
      unique.push(ep);
    }
  }
  if (dupIds.length) {
    await client.from("episodes").delete().in("id", dupIds);
    if (dupPaths.length) await client.storage.from("episodes").remove(dupPaths);
  }

  pageStatus.textContent = "";
  await renderEpisodes(unique);
  episodeLibrary.hidden = false;
}

async function openEpisode(episode) {
  if (!currentUser) {
    loginStatus.textContent = t("loginRequired");
    passwordResetForm.hidden = true;
    loginForm.hidden = false;
    loginDialog.showModal();
    return;
  }

  readerTitle.textContent = episode.title;
  pageList.replaceChildren();
  readerStatus.textContent = "";
  progressBar.style.width = "0%";

  // storage_path อาจเป็น JSON array ของหลายไฟล์ (ใหม่) หรือ path เดียว (เก่า)
  let paths;
  try {
    const parsed = JSON.parse(episode.storage_path);
    paths = Array.isArray(parsed) ? parsed : [episode.storage_path];
  } catch (error) {
    paths = [episode.storage_path];
  }

  // สร้าง signed URL ทั้งหมดในครั้งเดียว (batch) แทนการวนทีละอัน = เร็วมาก
  const { data, error } = await client.storage
    .from("episodes")
    .createSignedUrls(paths, 60 * 60 * 24); // 24 hours
  if (error) {
    showReaderError(error);
    return;
  }

  let imageFailed = false;
  for (const item of (data || [])) {
    if (!item || !item.signedUrl) continue;
    const image = document.createElement("img");
    image.alt = episode.title;
    image.decoding = "async";
    image.loading = "lazy";
    image.addEventListener("error", () => {
      if (!imageFailed) {
        imageFailed = true;
        readerStatus.textContent = t("imageError");
      }
    }, { once: true });
    image.addEventListener("load", updateProgress, { once: true });
    image.src = item.signedUrl;
    pageList.append(image);
  }

  home.hidden = true;
  reader.hidden = false;
  window.scrollTo({ top: 0, behavior: "instant" });
}

async function publishEpisode(event) {
  event.preventDefault();
  if (!client || !isOwner(currentUser)) {
    ownerStatus.textContent = t("ownerOnly");
    return;
  }

  const files = Array.from(episodeFile.files || []);
  if (!files.length) {
    ownerStatus.textContent = t("invalidPng");
    return;
  }
  for (const file of files) {
    if (!(await isImage(file))) {
      ownerStatus.textContent = t("invalidPng");
      return;
    }
  }

  const title = episodeTitle.value.trim();
  if (!title) {
    ownerStatus.textContent = t("titleRequired");
    return;
  }

  publishButton.disabled = true;
  ownerStatus.textContent = t("uploading");

  try {
    // อัปโหลดแต่ละไฟล์ต้นฉบับตรงๆ (ไม่บีบ ไม่ย่อ ไม่ต่อ) แล้วเก็บ path ทั้งหมดเป็น JSON array
    const paths = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      ownerStatus.textContent = `กำลังอัปโหลด ${i + 1}/${files.length}...`;
      const contentType = file.type || "image/png";
      const ext = contentType.includes("jpeg") ? "jpg" : contentType.includes("webp") ? "webp" : "png";
      const storagePath = `${currentUser.id}/${crypto.randomUUID()}.${ext}`;
      const { error: uploadError } = await client.storage
        .from("episodes")
        .upload(storagePath, file, { contentType, upsert: false });
      if (uploadError) throw uploadError;
      paths.push(storagePath);
    }

    // ป้องกันตอนซ้ำ: ลบตอนเดิมที่มีชื่อเดียวกันก่อน แล้วค่อยเพิ่มใหม่ (อัปโหลดทับ)
    const { data: existing } = await client
      .from("episodes")
      .select("id, storage_path")
      .eq("title", title);
    if (existing && existing.length) {
      const oldPaths = [];
      for (const ex of existing) {
        try {
          const p = JSON.parse(ex.storage_path);
          if (Array.isArray(p)) oldPaths.push(...p);
          else oldPaths.push(ex.storage_path);
        } catch (e) {
          oldPaths.push(ex.storage_path);
        }
        await client.from("episodes").delete().eq("id", ex.id);
      }
      if (oldPaths.length) await client.storage.from("episodes").remove(oldPaths);
    }

    const storagePathValue = JSON.stringify(paths);
    const { error: insertError } = await client
      .from("episodes")
      .insert({ title, storage_path: storagePathValue });

    if (insertError) {
      const { error: cleanupError } = await client.storage
        .from("episodes")
        .remove(paths);
      if (cleanupError) {
        throw new Error(
          `บันทึกข้อมูลตอนไม่สำเร็จ (${insertError.message}) และลบไฟล์ที่อัปโหลดไว้ไม่สำเร็จ (${cleanupError.message})`
        );
      }
      throw insertError;
    }

    uploadForm.reset();
    selectedFileName.textContent = t("noFile");
    await loadEpisodes();
    ownerStatus.textContent = t("publishSuccess");
  } finally {
    publishButton.disabled = false;
  }
}

async function deleteEpisode(episode) {
  if (!isOwner(currentUser)) {
    throw new Error(t("ownerOnly"));
  }
  if (!window.confirm(t("deleteConfirm", { title: episode.title }))) return;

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
    ? `${t("deleteCleanupError")}: ${fileError.message}`
    : t("deleteSuccess", { title: episode.title });
}

async function signIn(event) {
  event.preventDefault();
  const email = document.querySelector("#login-email").value.trim();
  const password = document.querySelector("#login-password").value;

  loginStatus.textContent = t("loginInProgress");
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = `${t("loginError")}: ${error.message}`;
    return;
  }
  if (!isOwner(data.user)) {
    await client.auth.signOut();
    loginStatus.textContent = t("unauthorizedLogin");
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

async function sendPasswordRecovery() {
  const emailInput = document.querySelector("#login-email");
  const email = emailInput.value.trim();
  if (!email || !emailInput.validity.valid) {
    loginStatus.textContent = t("recoveryEmailRequired");
    emailInput.focus();
    return;
  }

  loginStatus.textContent = t("loginInProgress");
  const { error } = await client.auth.resetPasswordForEmail(email, {
    redirectTo: getOAuthRedirectUrl()
  });
  if (error) throw error;
  loginStatus.textContent = t("recoveryEmailSent");
}

function showPasswordResetForm() {
  passwordRecoveryActive = true;
  loginForm.hidden = true;
  passwordResetForm.hidden = false;
  passwordResetStatus.textContent = "";
  passwordResetForm.reset();
  if (!loginDialog.open) loginDialog.showModal();
}

function getRecoveryTokensFromUrl() {
  const sources = [window.location.hash.slice(1), window.location.search.slice(1)];
  for (const source of sources) {
    const params = new URLSearchParams(source);
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    if (access_token && refresh_token) return { access_token, refresh_token };
  }
  return null;
}

async function updatePassword(event) {
  event.preventDefault();
  const password = document.querySelector("#new-password").value;
  const confirmation = document.querySelector("#confirm-password").value;
  if (password !== confirmation) {
    passwordResetStatus.textContent = t("passwordMismatch");
    return;
  }

  passwordResetStatus.textContent = t("passwordResetInProgress");
  const { data: sessionData } = await client.auth.getSession();
  let session = sessionData?.session;
  if (!session) {
    let tokens = null;
    if (recoverySession?.access_token && recoverySession.refresh_token) {
      tokens = {
        access_token: recoverySession.access_token,
        refresh_token: recoverySession.refresh_token
      };
    } else {
      tokens = getRecoveryTokensFromUrl();
    }
    if (tokens) {
      const restored = await client.auth.setSession(tokens);
      session = restored?.data?.session;
    }
  }
  if (!session) {
    passwordResetStatus.textContent = "ลิงก์รีเซ็ตรหัสผ่านหมดอายุหรือถูกใช้ไปแล้ว กรุณาขอลิงก์ใหม่";
    return;
  }
  const { error } = await client.auth.updateUser({ password });
  if (error) {
    passwordResetStatus.textContent = `${t("passwordResetError")}: ${error.message}`;
    return;
  }

  passwordRecoveryActive = false;
  recoverySession = null;
  try {
    sessionStorage.removeItem("melpiscan-recovery");
  } catch (error) {
    void error;
  }
  clearAuthRedirectUrl();
  passwordResetForm.reset();
  passwordResetForm.hidden = true;
  loginForm.hidden = false;
  loginDialog.close();
  if (isOwner(currentUser)) {
    ownerStatus.textContent = t("passwordUpdated");
  } else {
    pageStatus.textContent = t("passwordUpdated");
  }
}

function clearAuthRedirectUrl() {
  const cleanUrl = new URL("./", window.location.href);
  window.history.replaceState({}, document.title, cleanUrl);
}

function getOAuthRedirectUrl() {
  return new URL("./", window.location.href).href;
}

async function signInWithGoogle() {
  loginStatus.textContent = t("discordRedirect");
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getOAuthRedirectUrl(),
      skipBrowserRedirect: true
    }
  });
  if (error) throw error;
  if (!data.url) throw new Error("Supabase did not return a Google authorization URL");
  window.location.assign(data.url);
}

async function signInWithDiscord() {
  loginStatus.textContent = t("discordRedirect");
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "discord",
    options: {
      redirectTo: getOAuthRedirectUrl(),
      skipBrowserRedirect: true
    }
  });
  if (error) throw error;
  if (!data.url) throw new Error("Supabase did not return a Discord authorization URL");
  window.location.assign(data.url);
}

async function linkDiscordIdentity() {
  if (!isOwner(currentUser)) {
    throw new Error(t("discordLinkRequired"));
  }
  if (hasDiscordIdentity(currentUser)) {
    linkDiscordButton.hidden = true;
    return;
  }

  ownerStatus.textContent = t("discordRedirect");
  const { data, error } = await client.auth.linkIdentity({
    provider: "discord",
    options: {
      redirectTo: getOAuthRedirectUrl(),
      skipBrowserRedirect: true
    }
  });
  if (error) throw error;
  if (!data.url) throw new Error("Supabase did not return a Discord authorization URL");
  window.location.assign(data.url);
}

function handleAuthSession(session) {
  const user = session?.user || null;
  updateOwnerControls(user);
  if (user && !getNickname()) {
    void openNicknameModal(true);
  }
  if (user) {
    void loadEpisodes().catch(showPageError);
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

function isRecoveryFlow() {
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const searchParams = new URLSearchParams(window.location.search);
  let stored = false;
  try {
    stored = sessionStorage.getItem("melpiscan-recovery") === "1";
  } catch (error) {
    stored = false;
  }
  return (
    hashParams.get("type") === "recovery" ||
    searchParams.get("type") === "recovery" ||
    stored
  );
}

function handleUrlAuthError() {
  const params = new URLSearchParams(window.location.search);
  const error = params.get("error");
  const errorCode = params.get("error_code");
  const errorDesc = params.get("error_description");

  if (!error && !errorCode) return;

  let message = "";
  if (errorCode === "identity_already_exists") {
    message = "บัญชี Discord นี้ถูกผูกกับบัญชีผู้ใช้งานอื่นแล้ว กรุณาเข้าสู่ระบบด้วยอีเมล/รหัสผ่านเดิม หรือติดต่อผู้ดูแลระบบ";
  } else if (error) {
    message = `เกิดข้อผิดพลาดจากระบบยืนยันตัวตน: ${errorCode || error}${errorDesc ? " — " + errorDesc : ""}`;
  }

  if (pageStatus) pageStatus.textContent = message;
  if (loginStatus) loginStatus.textContent = message;

  const cleanUrl = new URL("./", window.location.href);
  window.history.replaceState({}, document.title, cleanUrl);
}

function configureSupabase() {
  const configured = Boolean(
    config.supabaseUrl &&
    config.supabaseAnonKey &&
    config.ownerId
  );
  if (!configured) return;
  if (!window.supabase?.createClient) {
    pageStatus.textContent = t("connectionError");
    return;
  }

  client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
  signInButton.hidden = false;
  discordLoginButton.hidden = false;
  client.auth.onAuthStateChange((event, session) => {
    handleAuthSession(session);
    if (event === "PASSWORD_RECOVERY") {
      passwordRecoveryActive = true;
      recoverySession = session;
      try {
        sessionStorage.setItem("melpiscan-recovery", "1");
      } catch (error) {
        void error;
      }
      showPasswordResetForm();
    }
  });
}

themePicker.addEventListener("change", (event) => {
  setTheme(event.currentTarget.value);
});

languagePicker.addEventListener("change", (event) => {
  setLanguage(event.currentTarget.value);
});

signInButton.addEventListener("click", () => {
  loginStatus.textContent = "";
  passwordResetForm.hidden = true;
  loginForm.hidden = false;
  loginDialog.showModal();
});

passwordRecoveryButton.addEventListener("click", (e) => {
  e.preventDefault();
  void sendPasswordRecovery().catch((error) => {
    loginStatus.textContent = `${t("recoveryEmailError")}: ${error.message || String(error)}`;
  });
});

googleLoginButton.addEventListener("click", () => {
  void signInWithGoogle().catch((error) => {
    loginStatus.textContent = `${t("discordProviderError")}: ${error.message || String(error)}`;
  });
});

discordLoginButton.addEventListener("click", () => {
  void signInWithDiscord().catch((error) => {
    loginStatus.textContent = `${t("discordProviderError")}: ${error.message || String(error)}`;
  });
});

linkDiscordButton.addEventListener("click", () => {
  void linkDiscordIdentity().catch((error) => {
    ownerStatus.textContent = `${t("discordProviderError")}: ${error.message || String(error)}`;
  });
});

signOutButton.addEventListener("click", async () => {
  try {
    const { error } = await client.auth.signOut();
    if (error) throw error;
    updateOwnerControls(null);
  } catch (error) {
    ownerStatus.textContent = `${t("logoutError")}: ${error.message || String(error)}`;
  }
});

document.querySelector("#close-login").addEventListener("click", () => {
  loginDialog.close();
});

loginForm.addEventListener("submit", (event) => {
  void signIn(event).catch((error) => {
    loginStatus.textContent = `${t("loginError")}: ${error.message || String(error)}`;
  });
});

passwordResetForm.addEventListener("submit", (event) => {
  void updatePassword(event).catch((error) => {
    passwordResetStatus.textContent = `${t("passwordResetError")}: ${error.message || String(error)}`;
  });
});

episodeFile.addEventListener("change", () => {
  const files = Array.from(episodeFile.files || []);
  if (files.length === 0) {
    selectedFileName.textContent = t("noFile");
    return;
  }
  if (files.length === 1) {
    selectedFileName.textContent = files[0].name;
  } else {
    selectedFileName.textContent = `${files.length} ไฟล์`;
  }
  if (files.length === 1 && !episodeTitle.value.trim()) {
    episodeTitle.value = files[0].name.replace(/\.(png|jpe?g|webp)$/i, "");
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
setLanguage(localStorage.getItem("melpiscan-language") || "th");
configureBookTilt();
configureSupabase();
if (isRecoveryFlow()) passwordRecoveryActive = true;
handleUrlAuthError();

if (client) {
  void client.auth.getSession()
    .then(({ data, error }) => {
      if (error) throw error;
      handleAuthSession(data.session);
    })
    .catch(showPageError);
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);

// ซ่อน/แสดง toolbar ตอนเลื่อนบนมือถือ (เลื่อนลง=ซ่อน, เลื่อนขึ้น=แสดง)
(() => {
  const toolbar = document.querySelector(".reader-toolbar");
  if (!toolbar) return;
  const topbar = document.querySelector(".topbar");
  // ปรับ top ของ toolbar ให้พอดีกับความสูงจริงของ topbar (มือถือ wrap ได้)
  const syncTop = () => {
    if (topbar) toolbar.style.top = `${topbar.offsetHeight}px`;
  };
  syncTop();
  window.addEventListener("resize", syncTop);
  if (window.ResizeObserver && topbar) {
    new ResizeObserver(syncTop).observe(topbar);
  }

  let lastY = window.scrollY;
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const delta = y - lastY;
      if (reader.hidden) {
        topbar && topbar.classList.remove("is-hidden");
        toolbar.classList.remove("is-hidden");
        lastY = y;
        ticking = false;
        return;
      }
      if (y < 40) {
        topbar && topbar.classList.remove("is-hidden");
        toolbar.classList.remove("is-hidden");
      } else if (delta > 6) {
        topbar && topbar.classList.add("is-hidden");
        toolbar.classList.add("is-hidden");
      } else if (delta < -6) {
        topbar && topbar.classList.remove("is-hidden");
        toolbar.classList.remove("is-hidden");
      }
      lastY = y;
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
})();
