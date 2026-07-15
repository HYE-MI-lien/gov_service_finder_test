/* ===== 안내서비스 데이터 (안내서비스_목록.json) ===== */
const SERVICES = [
  { id: "A001", name: "주민등록 발급 안내", field: "민원", org: "국토교통부", online: "가능", tel: "1374" },
  { id: "A002", name: "전입신고 안내", field: "민원", org: "보건복지부", online: "가능", tel: "1352" },
  { id: "A003", name: "인감증명 안내", field: "민원", org: "국토교통부", online: "가능", tel: "1313" },
  { id: "A004", name: "민원접수 안내", field: "민원", org: "교육부", online: "가능", tel: "1341" },
  { id: "A005", name: "정부24 이용 안내", field: "민원", org: "국토교통부", online: "가능", tel: "1356" },
  { id: "A006", name: "기초연금 안내", field: "복지", org: "행정안전부", online: "불가", tel: "1386" },
  { id: "A007", name: "복지급여 안내", field: "복지", org: "고용노동부", online: "가능", tel: "1319" },
  { id: "A008", name: "장애인지원 안내", field: "복지", org: "보건복지부", online: "가능", tel: "1337" },
  { id: "A009", name: "아동수당 안내", field: "복지", org: "지자체", online: "가능", tel: "1326" },
  { id: "A010", name: "지방세 납부 안내", field: "세금", org: "보건복지부", online: "가능", tel: "1357" },
  { id: "A011", name: "취득세 안내", field: "세금", org: "국토교통부", online: "가능", tel: "1341" },
  { id: "A012", name: "재산세 안내", field: "세금", org: "지자체", online: "가능", tel: "1317" },
  { id: "A013", name: "자동차등록 안내", field: "교통", org: "국토교통부", online: "가능", tel: "1399" },
  { id: "A014", name: "운전면허 안내", field: "교통", org: "보건복지부", online: "불가", tel: "1357" },
  { id: "A015", name: "주정차단속 안내", field: "교통", org: "국토교통부", online: "가능", tel: "1367" },
  { id: "A016", name: "재난지원금 안내", field: "재난", org: "행정안전부", online: "불가", tel: "1356" },
  { id: "A017", name: "대피소 안내", field: "재난", org: "국세청", online: "가능", tel: "1359" },
  { id: "A018", name: "안전신고 안내", field: "재난", org: "국세청", online: "가능", tel: "1357" },
  { id: "A019", name: "국민취업지원 안내", field: "일자리", org: "지자체", online: "가능", tel: "1386" },
  { id: "A020", name: "구직급여 안내", field: "일자리", org: "국토교통부", online: "불가", tel: "1350" },
  { id: "A021", name: "청년일자리 안내", field: "일자리", org: "지자체", online: "가능", tel: "1392" },
  { id: "A022", name: "평생교육 안내", field: "교육", org: "국토교통부", online: "가능", tel: "1379" },
  { id: "A023", name: "학자금 안내", field: "교육", org: "지자체", online: "가능", tel: "1324" },
  { id: "A024", name: "교육비지원 안내", field: "교육", org: "행정안전부", online: "가능", tel: "1368" }
];

/* ===== 상태 ===== */
let currentSearch = "";
let currentField = "전체";

/* ===== DOM 참조 ===== */
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");
const filterChipsEl = document.getElementById("filterChips");
const resultCountEl = document.getElementById("resultCount");
const listBodyEl = document.getElementById("serviceList");
const emptyStateEl = document.getElementById("emptyState");
const resetBtn = document.getElementById("resetBtn");

/* ===== 안내분야 목록 (데이터 순서 기준으로 자동 추출) ===== */
const FIELDS = ["전체", ...Array.from(new Set(SERVICES.map(s => s.field)))];

/* ===== 필터 칩 렌더링 ===== */
function renderChips() {
  filterChipsEl.innerHTML = "";
  FIELDS.forEach(field => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (field === currentField ? " active" : "");
    btn.dataset.field = field;
    if (field !== "전체") {
      btn.style.setProperty("--chip-color", `var(--c-${field})`);
    }
    btn.innerHTML = (field !== "전체" ? '<span class="dot"></span>' : "") + escapeHtml(field);
    btn.addEventListener("click", () => {
      currentField = field;
      renderChips();
      render();
    });
    filterChipsEl.appendChild(btn);
  });
}

/* ===== 목록 렌더링 ===== */
function render() {
  const keyword = currentSearch.trim().toLowerCase();

  const filtered = SERVICES.filter(s => {
    const matchesField = currentField === "전체" || s.field === currentField;
    const matchesKeyword = keyword === "" || s.name.toLowerCase().includes(keyword);
    return matchesField && matchesKeyword;
  });

  resultCountEl.innerHTML = `전체 <strong>${filtered.length}</strong>건 표시 중 <span style="color:var(--ink-faint);">(전체 ${SERVICES.length}건 중)</span>`;

  listBodyEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyStateEl.hidden = false;
    return;
  }
  emptyStateEl.hidden = true;

  const frag = document.createDocumentFragment();
  filtered.forEach(s => {
    const row = document.createElement("div");
    row.className = "row";
    row.setAttribute("role", "row");

    const isOnline = s.online === "가능";

    row.innerHTML = `
      <span class="cell-name">${highlightMatch(s.name, keyword)}<span class="sid">${escapeHtml(s.id)}</span></span>
      <span class="field-tag field-${s.field}">
        <span class="dot" style="background:var(--c-${s.field});"></span>${escapeHtml(s.field)}
      </span>
      <span class="cell-org">${escapeHtml(s.org)}</span>
      <span class="online-badge ${isOnline ? "on" : "off"}">
        <span class="dot"></span>${escapeHtml(s.online)}
      </span>
      <span class="cell-tel">${escapeHtml(s.tel)}</span>
    `;
    frag.appendChild(row);
  });
  listBodyEl.appendChild(frag);
}

/* ===== 검색어 하이라이트 ===== */
function highlightMatch(text, keyword) {
  if (!keyword) return escapeHtml(text);
  const idx = text.toLowerCase().indexOf(keyword);
  if (idx === -1) return escapeHtml(text);
  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + keyword.length);
  const after = text.slice(idx + keyword.length);
  return `${escapeHtml(before)}<mark style="background:var(--amber-tint); color:var(--amber); border-radius:3px; padding:0 2px;">${escapeHtml(match)}</mark>${escapeHtml(after)}`;
}

/* ===== XSS 방지용 이스케이프 ===== */
function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ===== 이벤트 바인딩 ===== */
searchInput.addEventListener("input", (e) => {
  currentSearch = e.target.value;
  clearSearchBtn.hidden = currentSearch.length === 0;
  render();
});

clearSearchBtn.addEventListener("click", () => {
  currentSearch = "";
  searchInput.value = "";
  clearSearchBtn.hidden = true;
  searchInput.focus();
  render();
});

resetBtn.addEventListener("click", () => {
  currentSearch = "";
  currentField = "전체";
  searchInput.value = "";
  clearSearchBtn.hidden = true;
  renderChips();
  render();
});

/* ===== 초기 렌더링 ===== */
renderChips();
render();
