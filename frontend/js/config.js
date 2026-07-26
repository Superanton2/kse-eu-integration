// Локальний бекенд-стаб. На проді nginx проксіює /api/* до контейнера FastAPI,
// тож тут достатньо лишити відносний шлях.
const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
  ? "http://localhost:8000/api"
  : "/api";
