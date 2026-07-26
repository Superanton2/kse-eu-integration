"""
STUB backend.

Ціль цього файлу — підняти API з правильною формою відповідей (contract),
щоб фронтенд можна було верстати і тестувати проти реальних fetch-запитів
вже зараз. Дані — статичні/мокові. Коли перейдемо до Кроку 2 (реальна БД),
ендпоінти будуть замінені на справжні SQLAlchemy-запити, а контракт
(поля у відповідях) залишиться тим самим — фронтенд міняти не доведеться.

Запуск:
    cd backend
    pip install -r requirements.txt
    uvicorn app.main:app --reload --port 8000
"""

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional

app = FastAPI(title="KSE Chapter 11 Support Map API (stub)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # на проді звузити до домену nginx
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# MOCK DATA
# ---------------------------------------------------------------------------

DASHBOARD_DATA = {
    "thematic_category": [
        {"label": "Policy Impact Assessment, Analytical Capacity, and Evidence-Based Decision Support", "ongoing": 14, "completed": 5},
        {"label": "Product Standards, Food Safety, Quality Policy, and Trade Facilitation Systems", "ongoing": 12, "completed": 2},
        {"label": "Governance, Institutional Capacity, Financial Management, and Administrative Systems", "ongoing": 10, "completed": 2},
        {"label": "Agricultural Administration, Control, Compliance, and Monitoring Systems", "ongoing": 12, "completed": 2},
        {"label": "Agricultural Support Measures, Rural Development, and Sectoral Intervention Policies", "ongoing": 12, "completed": 2},
    ],
    "product": [
        {"label": "Arable crops", "ongoing": 9, "completed": 4},
        {"label": "Livestock", "ongoing": 6, "completed": 3},
        {"label": "Horticulture", "ongoing": 5, "completed": 1},
        {"label": "Seeds and propagating material", "ongoing": 4, "completed": 1},
        {"label": "Organic production", "ongoing": 3, "completed": 1},
    ],
    "eu_regulation": [
        {"label": "No specific EU legal act", "ongoing": 8, "completed": 3},
        {"label": "CAP Strategic Plans Regulation", "ongoing": 5, "completed": 2},
        {"label": "Horizontal Regulation", "ongoing": 4, "completed": 1},
        {"label": "CMO Regulation", "ongoing": 3, "completed": 1},
        {"label": "Quality Schemes Regulation", "ongoing": 2, "completed": 1},
    ],
}

STATUSES = ["ongoing", "completed"]

MOCK_PROJECTS = [
    {
        "id": i,
        "title": f"Project {i}",
        "status": STATUSES[i % 2],
        "description": (
            "This central hub for monitoring activities under Cluster 5, Chapter 11, "
            "showcasing how initiatives contribute to these strategic benchmarks..."
        ),
        "link": "https://example.org",
    }
    for i in range(1, 30)
]

PROJECT_DETAIL_TEMPLATE = {
    "cluster": "Cluster 5",
    "chapter": "Chapter 11",
    "period": "2025 – 2027",
    "description_full": (
        "Будь ласка, надайте короткий опис проєкту, який відображатиметься на картці "
        "проєкту, а також посилання на вебсайт проєкту, звіти, публікації та інші "
        "релевантні матеріали."
    ),
    "website": "https://example.org",
}


# ---------------------------------------------------------------------------
# ENDPOINTS
# ---------------------------------------------------------------------------

@app.get("/api/stats")
def get_stats():
    ongoing = sum(1 for p in MOCK_PROJECTS if p["status"] == "ongoing")
    completed = sum(1 for p in MOCK_PROJECTS if p["status"] == "completed")
    return {"total": len(MOCK_PROJECTS), "ongoing": ongoing, "completed": completed}


@app.get("/api/dashboard")
def get_dashboard(group_by: str = Query("thematic_category", enum=list(DASHBOARD_DATA.keys()))):
    return {"group_by": group_by, "items": DASHBOARD_DATA[group_by]}


@app.get("/api/projects")
def get_projects(
    page: int = 1,
    page_size: int = 6,
    status: Optional[str] = None,
):
    items = MOCK_PROJECTS
    if status:
        items = [p for p in items if p["status"] == status]

    start = (page - 1) * page_size
    end = start + page_size
    return {
        "items": items[start:end],
        "total": len(items),
        "page": page,
        "page_size": page_size,
    }


@app.get("/api/projects/{project_id}")
def get_project(project_id: int):
    base = next((p for p in MOCK_PROJECTS if p["id"] == project_id), MOCK_PROJECTS[0])
    return {**base, **PROJECT_DETAIL_TEMPLATE}


@app.get("/api/filters")
def get_filters():
    """Заглушка переліків для сайдбару фільтрів (поки не використовується для реальної фільтрації)."""
    return {
        "project_status": ["Ongoing", "Completed"],
        "product": ["All agricultural commodities", "Livestock", "Arable crops",
                    "Seeds and propagating material", "Horticulture", "Animal feed",
                    "Processed products", "Organic production", "Other agricultural commodities"],
        "thematic_category": [d["label"] for d in DASHBOARD_DATA["thematic_category"]],
        "eu_legal_act": ["No specific EU legal act"],
        "npaa_measure": ["No specific NPAA measure"],
        "geographic_coverage": ["National", "Multi-regional", "Regional", "Oblast level", "Hromada (ATC) level", "Other"],
        "support_type": ["Legislative drafting", "Legal approximation to the EU acquis", "Institutional development",
                          "Capacity building", "Technical assistance", "Data collection and statistical systems",
                          "Policy impact assessment", "Economic modelling and forecasting",
                          "Digital and IT systems development", "Infrastructure investment", "Pilot implementation",
                          "Communication and stakeholder engagement", "Monitoring, evaluation, and learning", "Other"],
        "beneficiaries": ["Central government institutions", "Parliament", "Regional and local authorities",
                           "Small Farmers", "Agricultural businesses", "Producer organisations", "Cooperatives",
                           "Research and academic institutions", "Advisory services", "Civil society organisations",
                           "Consumers", "Other"],
        "implementing_organization": [],
        "funding_organization": ["European Union – Horizon Europe Programme"],
    }
