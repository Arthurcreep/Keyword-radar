cat > README.md <<'EOF'
# 🚀 Keyword Radar

Keyword Radar — это инструмент для поиска прибыльных ниш через анализ ключевых слов и их структуры.

## 📌 Что делает проект

- собирает keywords через Google Suggest
- считает:
  - commercialScore
  - competitionScore
  - opportunityScore
- строит ranking
- группирует в micro-niches
- выделяет базовые темы (baseTopic) и модификаторы

---

## ⚙️ Стек

- Node.js
- Express
- PostgreSQL
- Sequelize
- Axios
- Cheerio

---

## 🚀 Быстрый старт

### 1. Установка

```bash
npm install