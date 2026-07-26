# KSE Chapter 11 Support Map — прототип (фронтенд + бекенд-заглушка)

## Запуск бекенду (заглушка з мок-даними)

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API буде доступне на `http://localhost:8000/api/...`

## Запуск фронтенду

Відкрити `frontend/index.html` через будь-який локальний static-сервер (не подвійним кліком,
бо fetch до `http://localhost:8000` краще працює з http://, а не file://):

```bash
cd frontend
python3 -m http.server 5500
```

Потім відкрити `http://localhost:5500`.

## Що зроблено зараз

- `index.html` — головна: hero, графік (перемикач Thematic category / Product / EU Regulation),
  блок Projects (картка статистики, чіпи фільтрів, сітка карток проєктів, пагінація).
  Панель фільтрів зверстана за макетом, розкривається по кліку, **без логіки фільтрації**
  (за домовленістю — цей компонент ще в розробці).
- `project.html` — сторінка окремого проєкту, дані підтягуються по `?id=`.
- `backend/app/main.py` — стаб FastAPI: `/api/stats`, `/api/dashboard`, `/api/projects`,
  `/api/projects/{id}`, `/api/filters`. Контракт відповідей узгоджений із тим, що вже
  використовує фронтенд — при переході на реальну БД міняється тільки вміст ендпоінтів.

## Наступні кроки

1. Узгодити фінальний перелік значень для довідників фільтрів.
2. Підключити реальну БД (SQLAlchemy) замість мок-даних у `backend/app/main.py`.
3. Реалізувати логіку фільтрації на фронтенді (panel зараз лише UI).
4. Форма реєстрації (`form.html`) + Telegram-бот.
