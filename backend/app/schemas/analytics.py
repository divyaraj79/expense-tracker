from pydantic import BaseModel


class SummaryResponse(BaseModel):
    total_income: float
    total_expense: float
    balance: float
    savings_rate: float
    top_expense_category: str | None = None


class MonthlyTrendItem(BaseModel):
    month: str
    income: float
    expense: float
    net: float


class CategoryBreakdownItem(BaseModel):
    category: str
    total: float
    pct: float


class DailySpendItem(BaseModel):
    date: str
    amount: float


class CashflowItem(BaseModel):
    month: str
    cumulative_balance: float