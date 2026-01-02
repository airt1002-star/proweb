function getData(){
  const el = document.getElementById("portfolio-data");
  try { return JSON.parse(el.textContent); }
  catch { return { heroVideoId:"", videos:[] }; }
}

function ytThumb(id){
  // 고화질 썸네일(없으면 자동으로 낮은 해상도로 폴백됨)
  return `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
}
function ytEmbed(id){
  return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
}

const data = getData();
const grid = document.getElementById("grid");
const heroPlayer = document.getElementById("heroPlayer");
const tabs = document.querySelectorAll(".tab");
const searchInput = document.getElementById("searchInput");

document.getElementById("year").textContent = String(new Date().getFullYear());

// ===== HERO: heroVideoId가 있으면 상단에 대표 영상 노출 =====
function renderHero(){
  const id = data.heroVideoId || (data.videos?.[0]?.id ?? "");
  if (!id) return;
  heroPlayer.innerHTML = `
    <div class="ratio">
      <iframe src="${ytEmbed(id)}"
        title="INSTARFILM Highlight"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen></iframe>
    </div>`;
}
renderHero();

// ===== GRID: 카드 생성 =====
function cardHTML(v){
  const title = v.title || "INSTARFILM Portfolio";
  const type = v.type || "film";
  const tag = type === "short" ? "Shorts" : "Film";
  return `
    <button class="cardMedia" data-id="${v.id}" data-type="${type}" aria-label="Play ${title}">
      <img src="${ytThumb(v.id)}" alt="${title}" loading="lazy"
           onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${v.id}/hqdefault.jpg';">
      <div class="cardMedia__cap">
        <p class="cardMedia__title">${escapeHtml(title)}</p>
        <p class="cardMedia__tag">${tag}</p>
      </div>
      <div class="badge">▶</div>
    </button>
  `;
}

function escapeHtml(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#39;");
}

let currentFilter = "all";
let currentQuery = "";

function renderGrid(){
  const list = (data.videos || [])
    .filter(v => v?.id)
    .filter(v => currentFilter === "all" ? true : (v.type || "film") === currentFilter)
    .filter(v => {
      if (!currentQuery) return true;
      const t = (v.title || "").toLowerCase();
      return t.includes(currentQuery);
    });

  grid.innerHTML = list.map(cardHTML).join("");

  grid.querySelectorAll(".cardMedia").forEach(btn => {
    btn.addEventListener("click", () => openModal(btn.dataset.id));
  });
}
renderGrid();

// ===== Tabs =====
tabs.forEach(t => t.addEventListener("click", () => {
  currentFilter = t.dataset.filter;
  tabs.forEach(x => x.classList.toggle("isActive", x === t));
  renderGrid();
}));

// ===== Search =====
searchInput.addEventListener("input", (e) => {
  currentQuery = e.target.value.trim().toLowerCase();
  renderGrid();
});

// ===== Modal =====
const modal = document.getElementById("modal");
const modalStage = document.getElementById("modalStage");
const modalClose = document.getElementById("modalClose");

function openModal(id){
  modalStage.innerHTML = `
    <div class="ratio">
      <iframe src="${ytEmbed(id)}"
        title="Portfolio video"
        allow="autoplay; fullscreen; picture-in-picture"
        allowfullscreen></iframe>
    </div>`;
  modal.classList.add("isOpen");
  modal.setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
}
function closeModal(){
  modal.classList.remove("isOpen");
  modal.setAttribute("aria-hidden","true");
  modalStage.innerHTML = "";
  document.body.style.overflow = "";
}
modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target?.dataset?.close === "true") closeModal();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("isOpen")) closeModal();
});
