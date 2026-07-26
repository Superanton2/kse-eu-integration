document.addEventListener("DOMContentLoaded", () => {
  const id = new URLSearchParams(window.location.search).get("id") || 1;
  loadProject(id);
});

async function loadProject(id) {
  try {
    const res = await fetch(`${API_BASE}/projects/${id}`);
    const p = await res.json();

    document.title = `${p.title} | KSE Institute`;
    document.querySelector(".breadcrumb .current").textContent = p.title;
    document.getElementById("projectTitle").textContent = p.title;
    document.getElementById("tagStatus").textContent = p.status === "ongoing" ? "Ongoing" : "Completed";
    document.getElementById("tagPeriod").textContent = p.period;
    document.getElementById("projectDescription").textContent = p.description_full || p.description;

    const link = document.getElementById("projectWebsite");
    if (p.website) {
      link.href = p.website;
    } else {
      link.style.display = "none";
    }
  } catch (err) {
    document.getElementById("projectDescription").textContent = "Не вдалося завантажити дані проєкту.";
    console.error(err);
  }
}
