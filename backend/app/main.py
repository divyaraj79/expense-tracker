# expense-tracker/
# │
# ├── backend/
# │   ├── app/
# │   │   ├── main.py
# │   │   ├── config.py
# │   │   ├── database.py
# │   │   │
# │   │   ├── models/
# │   │   │   ├── user.py
# │   │   │   ├── transaction.py
# │   │   │   ├── category.py
# │   │   │   └── budget.py
# │   │   │
# │   │   ├── schemas/
# │   │   │   ├── auth.py
# │   │   │   ├── transaction.py
# │   │   │   ├── category.py
# │   │   │   ├── budget.py
# │   │   │   ├── analytics.py
# │   │   │   └── insight.py
# │   │   │
# │   │   ├── routers/
# │   │   │   ├── auth.py
# │   │   │   ├── transactions.py
# │   │   │   ├── categories.py
# │   │   │   ├── budgets.py
# │   │   │   ├── analytics.py
# │   │   │   └── insights.py
# │   │   │
# │   │   ├── services/
# │   │   │   ├── auth_service.py
# │   │   │   ├── transaction_service.py
# │   │   │   └── insights_service.py
# │   │   │
# │   │   ├── core/
# │   │   │   ├── security.py
# │   │   │   └── dependencies.py
# │   │   │
# │   │   └── seed/
# │   │       └── categories.py
# │   │
# │   ├── requirements.txt
# │   ├── .env
# │   ├── .gitignore
# │   └── README.md
# │
# ├── frontend/
# │   ├── src/
# │   │   ├── api/
# │   │   │   └── client.js
# │   │   │
# │   │   ├── pages/
# │   │   │   ├── Login.jsx
# │   │   │   ├── Register.jsx
# │   │   │   ├── Dashboard.jsx
# │   │   │   ├── Transactions.jsx
# │   │   │   └── Budgets.jsx
# │   │   │
# │   │   ├── components/
# │   │   │   ├── TransactionForm.jsx
# │   │   │   ├── TransactionCard.jsx
# │   │   │   ├── BudgetCard.jsx
# │   │   │   ├── InsightCard.jsx
# │   │   │   │
# │   │   │   └── charts/
# │   │   │       ├── MonthlyBarChart.jsx
# │   │   │       ├── CategoryPieChart.jsx
# │   │   │       └── DailySpendChart.jsx
# │   │   │
# │   │   ├── hooks/
# │   │   │   ├── useAuth.js
# │   │   │   └── useTransactions.js
# │   │   │
# │   │   ├── store/
# │   │   │   └── authStore.js
# │   │   │
# │   │   ├── App.jsx
# │   │   ├── main.jsx
# │   │   └── index.css
# │   │
# │   ├── package.json
# │   ├── vite.config.js
# │   └── .gitignore
# │
# ├── .gitignore
# └── README.md