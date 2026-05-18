from datetime import datetime, timezone
from collections import defaultdict

from fastapi import (
    APIRouter,
    Depends,
)

from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.core.dependencies import (
    get_db,
    get_current_user,
)

from app.models.user import User
from app.models.transaction import Transaction
from app.models.category import Category

from app.schemas.analytics import (
    SummaryResponse,
    MonthlyTrendItem,
    CategoryBreakdownItem,
    DailySpendItem,
)


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"],
)


@router.get(
    "/summary",
    response_model=SummaryResponse,
)
def get_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)

    income = (
        db.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "income",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .scalar()
    )

    expense = (
        db.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .scalar()
    )

    top_category = (
        db.query(
            Category.id,
            Category.name,
            func.sum(Transaction.amount).label("total"),
        )
        .select_from(Transaction)
        .outerjoin(
            Category,
            Transaction.category_id == Category.id,
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .group_by(
            Category.id,
            Category.name,
        )
        .order_by(func.sum(Transaction.amount).desc())
        .first()
    )

    balance = income - expense

    savings_rate = 0

    if income > 0:
        savings_rate = float(
            (balance / income) * 100
        )

    return {
        "total_income": float(income),
        "total_expense": float(expense),
        "balance": float(balance),
        "savings_rate": round(savings_rate, 2),
        "top_expense_category": (
            (top_category.name or "Uncategorized")
            if top_category
            else None
        ),
    }


@router.get(
    "/monthly-trend",
    response_model=list[MonthlyTrendItem],
)
def get_monthly_trend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    rows = (
        db.query(
            extract("year", Transaction.date).label("year"),
            extract("month", Transaction.date).label("month"),
            Transaction.type,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == current_user.id,
        )
        .group_by(
            "year",
            "month",
            Transaction.type,
        )
        .order_by(
            "year",
            "month",
        )
        .all()
    )

    grouped = defaultdict(
        lambda: {
            "income": 0,
            "expense": 0,
        }
    )

    for row in rows:
        month_key = (
            f"{int(row.year)}-{int(row.month):02d}"
        )

        grouped[month_key][row.type] = float(row.total)

    result = []

    for month, values in grouped.items():
        income = values["income"]
        expense = values["expense"]

        result.append({
            "month": month,
            "income": income,
            "expense": expense,
            "net": income - expense,
        })

    return result


@router.get(
    "/by-category",
    response_model=list[CategoryBreakdownItem],
)
def get_category_breakdown(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)

    rows = (
        db.query(
            Category.id,
            Category.name,
            func.sum(Transaction.amount).label("total"),
        )
        .select_from(Transaction)
        .outerjoin(
            Category,
            Transaction.category_id == Category.id,
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .group_by(
            Category.id,
            Category.name,
        )
        .order_by(func.sum(Transaction.amount).desc())
        .all()
    )

    grand_total = sum(
        float(row.total)
        for row in rows
    )

    result = []

    for row in rows:
        pct = 0

        if grand_total > 0:
            pct = (
                float(row.total) / grand_total
            ) * 100

        result.append({
            "category": row.name or "Uncategorized",
            "total": float(row.total),
            "pct": round(pct, 2),
        })

    return result


@router.get(
    "/daily-spend",
    response_model=list[DailySpendItem],
)
def get_daily_spend(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)

    rows = (
        db.query(
            Transaction.date,
            func.sum(Transaction.amount).label("total"),
        )
        .filter(
            Transaction.user_id == current_user.id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .group_by(Transaction.date)
        .order_by(Transaction.date.asc())
        .all()
    )

    return [
        {
            "date": row.date.isoformat(),
            "amount": float(row.total),
        }
        for row in rows
    ]