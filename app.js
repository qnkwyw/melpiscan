const episodePicker = document.querySelector("#episode-picker");
const filePicker = document.querySelector("#file-picker");
const folderPicker = document.querySelector("#folder-picker");
const welcome = document.querySelector("#welcome");
const reader = document.querySelector("#reader");
const episodeLibrary = document.querySelector("#episode-library");
const episodeList = document.querySelector("#episode-list");
const libraryStatus = document.querySelector("#library-status");
const readerStatus = document.querySelector("#reader-status");
const libraryButton = document.querySelector("#library-button");
const chapterPicker = document.querySelector("#chapter-picker");
const pageList = document.querySelector("#page-list");
const emptyChapter = document.querySelector("#empty-chapter");
const progressBar = document.querySelector("#progress-bar");

const state = {
  chapters: [],
  objectUrls: [],
  currentChapter: 0,
  chapterRenderId: 0,
  library: []
};

let databasePromise;
const naturalSort = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base"
});

function getDatabase() {
  if (databasePromise) return databasePromise;
  databasePromise = new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error("เบราว์เซอร์นี้ไม่รองรับคลังตอนในเครื่อง"));
      return;
    }

    const request = window.indexedDB.open("panel-webtoon-reader", 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("episodes")) {
        request.result.createObjectStore("episodes", { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("เปิดคลังตอนในเครื่องไม่สำเร็จ"));
  });
  return databasePromise;
}

function requestResult(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("อ่านข้อมูลจากคลังไม่สำเร็จ"));
  });
}

function transactionComplete(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("บันทึกคลังตอนไม่สำเร็จ"));
    transaction.onabort = () => reject(transaction.error || new Error("การเปลี่ยนแปลงคลังตอนถูกยกเลิก"));
  });
}

async function getEpisodes() {
  const database = await getDatabase();
  const transaction = database.transaction("episodes", "readonly");
  return requestResult(transaction.objectStore("episodes").getAll());
}

async function getEpisode(id) {
  const database = await getDatabase();
  const transaction = database.transaction("episodes", "readonly");
  return requestResult(transaction.objectStore("episodes").get(id));
}

function isImage(file) {
  return file.type.startsWith("image/");
}

async function isPng(file) {
  if (file.size < 8) return false;
  const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => signature[index] === byte);
}

function getChapterName(file) {
  const relativePath = file.webkitRelativePath;
  if (!relativePath) return { id: "selected-files", name: "ตอนที่เลือก" };

  const folderPath = relativePath.split("/").slice(0, -1).join("/");
  const name = folderPath.split("/").at(-1) || "ตอนที่เลือก";
  return { id: folderPath || "selected-files", name };
}

function createChapters(files) {
  const images = Array.from(files).filter(isImage);
  const grouped = new Map();

  for (const file of images) {
    const { id, name } = getChapterName(file);
    if (!grouped.has(id)) grouped.set(id, { name, pages: [] });
    grouped.get(id).pages.push(file);
  }

  return [...grouped.values()]
    .map(({ name, pages }) => ({
      name,
      pages: pages.sort((a, b) => naturalSort.compare(a.name, b.name))
    }))
    .sort((a, b) => naturalSort.compare(a.name, b.name));
}

function releaseObjectUrls() {
  for (const objectUrl of state.objectUrls) URL.revokeObjectURL(objectUrl);
  state.objectUrls = [];
}

function showLibraryError(error) {
  libraryStatus.textContent = `คลังตอนมีปัญหา: ${error.message || String(error)}`;
}

function showReaderError(error) {
  readerStatus.textContent = `เปิดตอนไม่สำเร็จ: ${error.message || String(error)}`;
}

async function renderEpisodeLibrary() {
  const episodes = await getEpisodes();
  state.library = episodes.sort((a, b) => naturalSort.compare(a.title, b.title));
  episodeList.replaceChildren();
  episodeLibrary.hidden = state.library.length === 0;

  for (const episode of state.library) {
    const row = document.createElement("div");
    row.className = "episode-row";

    const name = document.createElement("span");
    name.className = "episode-name";
    name.textContent = episode.title;

    const actions = document.createElement("div");
    actions.className = "episode-actions";

    const openButton = document.createElement("button");
    openButton.className = "episode-action";
    openButton.type = "button";
    openButton.textContent = "อ่าน";
    openButton.addEventListener("click", () => {
      void openSavedEpisode(episode.id).catch(showReaderError);
    });

    const removeButton = document.createElement("button");
    removeButton.className = "episode-action episode-action-danger";
    removeButton.type = "button";
    removeButton.textContent = "ลบ";
    removeButton.addEventListener("click", () => {
      void removeEpisode(episode).catch(showLibraryError);
    });

    actions.append(openButton, removeButton);
    row.append(name, actions);
    episodeList.append(row);
  }
}

async function saveEpisodeFiles(fileList) {
  const validFiles = [];
  const invalidFiles = [];
  for (const file of fileList) {
    (await isPng(file) ? validFiles : invalidFiles).push(file);
  }

  if (validFiles.length === 0) {
    libraryStatus.textContent = "เลือกไฟล์ PNG ที่สร้างจาก combind ก่อน";
    return;
  }

  const database = await getDatabase();
  const transaction = database.transaction("episodes", "readwrite");
  const store = transaction.objectStore("episodes");
  for (const file of validFiles) {
    store.add({
      id: crypto.randomUUID(),
      title: file.name,
      image: file,
      addedAt: Date.now()
    });
  }
  await transactionComplete(transaction);
  await renderEpisodeLibrary();

  const rejectedMessage = invalidFiles.length > 0
    ? ` ข้ามไฟล์ที่ไม่ใช่ PNG ที่ถูกต้อง ${invalidFiles.length} ไฟล์`
    : "";
  libraryStatus.textContent = `เพิ่ม ${validFiles.length} ตอนในคลังแล้ว${rejectedMessage}`;
}

async function removeEpisode(episode) {
  if (!window.confirm(`ลบ "${episode.title}" ออกจากคลังตอนในเบราว์เซอร์นี้หรือไม่?`)) return;
  const database = await getDatabase();
  const transaction = database.transaction("episodes", "readwrite");
  transaction.objectStore("episodes").delete(episode.id);
  await transactionComplete(transaction);
  await renderEpisodeLibrary();
  libraryStatus.textContent = `ลบ "${episode.title}" ออกจากคลังแล้ว`;
}

function loadFiles(fileList) {
  const chapters = createChapters(fileList);
  if (chapters.length === 0) {
    window.alert("ไม่พบไฟล์ภาพที่รองรับ กรุณาเลือกไฟล์รูปภาพอีกครั้ง");
    return;
  }

  releaseObjectUrls();
  state.chapters = chapters;
  state.currentChapter = 0;
  welcome.hidden = true;
  reader.hidden = false;
  renderChapterPicker();
  void showChapter(0).catch(showReaderError);
}

async function openSavedEpisode(id) {
  const index = state.library.findIndex((episode) => episode.id === id);
  if (index < 0) throw new Error("ไม่พบตอนนี้ในคลัง");

  state.chapters = state.library.map((episode) => ({
    id: episode.id,
    name: episode.title,
    saved: true
  }));
  welcome.hidden = true;
  reader.hidden = false;
  renderChapterPicker();
  await showChapter(index);
}

function renderChapterPicker() {
  chapterPicker.replaceChildren();

  state.chapters.forEach((chapter, index) => {
    const option = document.createElement("option");
    option.value = String(index);
    const pageCount = chapter.saved ? 1 : chapter.pages.length;
    option.textContent = `${chapter.name} · ${pageCount} หน้า`;
    chapterPicker.append(option);
  });
}

async function showChapter(index) {
  if (index < 0 || index >= state.chapters.length) return;

  const renderId = ++state.chapterRenderId;
  releaseObjectUrls();
  state.currentChapter = index;
  chapterPicker.value = String(index);
  pageList.replaceChildren();
  progressBar.style.width = "0%";
  readerStatus.textContent = "";

  const chapter = state.chapters[index];
  let pages = chapter.pages;
  if (chapter.saved) {
    const episode = await getEpisode(chapter.id);
    if (renderId !== state.chapterRenderId) return;
    if (!episode) throw new Error("ไฟล์ตอนนี้ไม่มีอยู่ในคลังแล้ว");
    pages = [episode.image];
  }
  emptyChapter.hidden = pages.length > 0;

  for (const file of pages) {
    const image = document.createElement("img");
    const objectUrl = URL.createObjectURL(file);
    state.objectUrls.push(objectUrl);
    image.src = objectUrl;
    image.alt = chapter.saved ? chapter.name : `${chapter.name} — ${file.name}`;
    image.loading = "lazy";
    image.addEventListener("load", updateProgress, { once: true });
    image.addEventListener("error", () => {
      readerStatus.textContent = `เปิดภาพ "${chapter.name}" ไม่สำเร็จ`;
    }, { once: true });
    pageList.append(image);
  }

  document.querySelectorAll(
    "#previous-chapter, #previous-chapter-bottom"
  ).forEach((button) => {
    button.disabled = index === 0;
  });
  document.querySelectorAll(
    "#next-chapter, #next-chapter-bottom"
  ).forEach((button) => {
    button.disabled = index === state.chapters.length - 1;
  });

  window.scrollTo({ top: 0, behavior: "instant" });
}

function updateProgress() {
  if (reader.hidden) return;

  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? (window.scrollY / scrollableHeight) * 100 : 100;
  progressBar.style.width = `${Math.max(0, Math.min(progress, 100))}%`;
}

episodePicker.addEventListener("change", (event) => {
  const files = Array.from(event.currentTarget.files);
  event.currentTarget.value = "";
  void saveEpisodeFiles(files).catch(showLibraryError);
});

filePicker.addEventListener("change", (event) => {
  loadFiles(event.currentTarget.files);
  event.currentTarget.value = "";
});

folderPicker.addEventListener("change", (event) => {
  loadFiles(event.currentTarget.files);
  event.currentTarget.value = "";
});

chapterPicker.addEventListener("change", (event) => {
  void showChapter(Number(event.currentTarget.value)).catch(showReaderError);
});

libraryButton.addEventListener("click", () => {
  releaseObjectUrls();
  reader.hidden = true;
  welcome.hidden = false;
});

document.querySelectorAll("#previous-chapter, #previous-chapter-bottom").forEach((button) => {
  button.addEventListener("click", () => {
    void showChapter(state.currentChapter - 1).catch(showReaderError);
  });
});

document.querySelectorAll("#next-chapter, #next-chapter-bottom").forEach((button) => {
  button.addEventListener("click", () => {
    void showChapter(state.currentChapter + 1).catch(showReaderError);
  });
});

void renderEpisodeLibrary().catch(showLibraryError);
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
window.addEventListener("beforeunload", releaseObjectUrls);
