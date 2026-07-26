/* ==========================================================================
   Chapter 11 Support Map — index page logic
   Усі дані тягнуться через fetch() з бекенду (зараз — заглушка з мок-даними,
   контракт відповідей той самий, що буде і в реальному API).
   ========================================================================== */

const state = {
  groupBy: "thematic_category",
  page: 1,
  pageSize: 6,
};

document.addEventListener("DOMContentLoaded", () => {
  loadChart(state.groupBy);
  loadStats();
  loadProjects(state.page);
  bindToggleGroup();
  bindFilterAccordion();
  bindResetAll();
});

/* ---------------------------------------------------------------------- */
/* Chart                                                                   */
/* ---------------------------------------------------------------------- */

function bindToggleGroup() {
  const buttons = document.querySelectorAll(".toggle-group button");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.groupBy = btn.dataset.group;
      loadChart(state.groupBy);
    });
  });
}

async function loadChart(groupBy) {
  const rowsEl = document.getElementById("chartRows");
  rowsEl.innerHTML = "<p style='color:#666;font-size:13px;'>Завантаження…</p>";
  try {
    const res = await fetch(`${API_BASE}/dashboard?group_by=${groupBy}`);
    const data = await res.json();
    renderChart(data.items);
  } catch (err) {
    rowsEl.innerHTML = "<p style='color:#c00;font-size:13px;'>Не вдалося завантажити дані графіку.</p>";
    console.error(err);
  }
}

function renderChart(items) {
  const max = Math.max(...items.flatMap((i) => [i.ongoing, i.completed]), 1);
  const rowsEl = document.getElementById("chartRows");
  rowsEl.innerHTML = "";

  items.forEach((item) => {
    const row = document.createElement("div");
    row.className = "chart-row";
    row.innerHTML = `
      <div class="row-label">${item.label}</div>
      <div class="chart-bars">
        <div class="bar-track">
          <div class="bar-fill ongoing" style="width:${(item.ongoing / max) * 100}%">
            <span class="bar-value">${item.ongoing}</span>
          </div>
        </div>
        <div class="bar-track">
          <div class="bar-fill completed" style="width:${(item.completed / max) * 100}%">
            <span class="bar-value">${item.completed}</span>
          </div>
        </div>
      </div>`;
    rowsEl.appendChild(row);
  });

  const scaleEl = document.querySelector(".chart-axis .scale");
  scaleEl.innerHTML = "";
  const step = Math.ceil(max / 7) || 1;
  for (let v = 0; v <= max + step; v += step) {
    const s = document.createElement("span");
    s.textContent = v;
    scaleEl.appendChild(s);
  }
}

/* ---------------------------------------------------------------------- */
/* Stats card                                                              */
/* ---------------------------------------------------------------------- */

async function loadStats() {
  try {
    const res = await fetch(`${API_BASE}/stats`);
    const data = await res.json();
    document.getElementById("statTotal").textContent = data.total;
    document.getElementById("statOngoing").textContent = data.ongoing;
    document.getElementById("statCompleted").textContent = data.completed;
  } catch (err) {
    console.error(err);
  }
}

/* ---------------------------------------------------------------------- */
/* Project cards + pagination                                             */
/* ---------------------------------------------------------------------- */

async function loadProjects(page) {
  const grid = document.getElementById("cardsGrid");
  grid.innerHTML = "<p style='color:#666;font-size:13px;'>Завантаження проєктів…</p>";
  try {
    const res = await fetch(`${API_BASE}/projects?page=${page}&page_size=${state.pageSize}`);
    const data = await res.json();
    renderProjects(data);
  } catch (err) {
    grid.innerHTML = "<p style='color:#c00;font-size:13px;'>Не вдалося завантажити проєкти.</p>";
    console.error(err);
  }
}

function renderProjects(data) {
  const grid = document.getElementById("cardsGrid");
  grid.innerHTML = "";
  data.items.forEach((p) => {
    const card = document.createElement("article");
    card.className = "project-card";
    card.innerHTML = `
      <div class="card-top">
        <span class="status-badge ${p.status}">${p.status === "ongoing" ? "Ongoing" : "Completed"}</span>
        <a class="card-link" href="project.html?id=${p.id}">LINK →</a>
      </div>
      <h3>${p.title}</h3>
      <p>${p.description}</p>`;
    grid.appendChild(card);
  });

  renderPagination(data);
}

function renderPagination(data) {
  const totalPages = Math.max(Math.ceil(data.total / data.page_size), 1);
  const pag = document.getElementById("pagination");
  pag.innerHTML = `
    <button id="prevPage" ${data.page <= 1 ? "disabled" : ""} aria-label="Попередня сторінка">←</button>
    <button id="nextPage" class="active" ${data.page >= totalPages ? "disabled" : ""} aria-label="Наступна сторінка">→</button>
  `;
  document.getElementById("prevPage").addEventListener("click", () => {
    if (state.page > 1) { state.page -= 1; loadProjects(state.page); }
  });
  document.getElementById("nextPage").addEventListener("click", () => {
    if (state.page < totalPages) { state.page += 1; loadProjects(state.page); }
  });
}

/* ---------------------------------------------------------------------- */
/* Filters panel — UI only for now (accordion open/close).                */
/* Реальна фільтрація буде підключена, коли компонент фільтрів перейде     */
/* з прототипу в робочий стан (за словами команди — окремий етап).        */
/* ---------------------------------------------------------------------- */

function bindFilterAccordion() {
  document.querySelectorAll(".filter-item").forEach((item) => {
    item.addEventListener("click", () => item.classList.toggle("open"));
  });
}

function bindResetAll() {
  const btn = document.getElementById("resetAll");
  if (!btn) return;
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-item.open").forEach((i) => i.classList.remove("open"));
    document.querySelectorAll(".stats-chips .chip").forEach((c) => c.remove());
  });
}
