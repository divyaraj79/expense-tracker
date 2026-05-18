from datetime import datetime, timezone
from calendar import monthrange

from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.category import Category


def get_insights(
    db: Session,
    user_id: int,
):
    now = datetime.now(timezone.utc)

    current_month_expense = (
        db.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .scalar()
    )

    previous_month = now.month - 1
    previous_year = now.year

    if previous_month == 0:
        previous_month = 12
        previous_year -= 1

    previous_month_expense = (
        db.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == previous_month,
            extract("year", Transaction.date) == previous_year,
        )
        .scalar()
    )

    current_month_income = (
        db.query(
            func.coalesce(func.sum(Transaction.amount), 0)
        )
        .filter(
            Transaction.user_id == user_id,
            Transaction.type == "income",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .scalar()
    )

    category_spending = (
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
            Transaction.user_id == user_id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
        .group_by(
            Category.id,
            Category.name,
        )
        .all()
    )

    budgets = (
        db.query(
            Budget,
            Category.name,
        )
        .outerjoin(Category, Budget.category_id == Category.id)
        .filter(Budget.user_id == user_id)
        .all()
    )

    insights = []

    # RULE 1 — Budget alerts
    for budget, category_name in budgets:
        if budget.category_id is None:
            # Overall budget — compare against total monthly expense
            spent = current_month_expense
            category_name = "Overall"
        else:
            spent = next(
                (
                    row.total
                    for row in category_spending
                    if row.id == budget.category_id
                ),
                0,
            )

        utilization = (float(spent) / float(budget.monthly_limit)) * 100 if budget.monthly_limit > 0 else 0

        if utilization >= 80:
            severity = (
                "critical"
                if utilization >= 100
                else "warning"
            )

            insights.append({
                "type": "budget",
                "severity": severity,
                "title": f"{category_name} budget at {int(utilization)}%",
                "detail": (
                    f"You have spent ₹{float(spent):.0f} "
                    f"out of ₹{float(budget.monthly_limit):.0f}"
                ),
            })

    # RULE 2 — Month over month
    if previous_month_expense > 0:
        pct_change = (
            (
                current_month_expense
                - previous_month_expense
            )
            / previous_month_expense
        ) * 100

        if abs(pct_change) >= 10:
            direction = (
                "up"
                if pct_change > 0
                else "down"
            )

            insights.append({
                "type": "trend",
                "severity": "info",
                "title": (
                    f"Spending {direction} "
                    f"{abs(int(pct_change))}% vs last month"
                ),
                "detail": (
                    "Your spending pattern changed noticeably "
                    "compared to the previous month"
                ),
            })

    # RULE 3 — Projected overspend
    current_day = now.day

    days_in_month = monthrange(
        now.year,
        now.month,
    )[1]

    if current_day > 0:
        daily_avg = (
            current_month_expense
            / current_day
        )

        projected = (
            daily_avg * days_in_month
        )

        if (
            current_month_income > 0
            and projected > current_month_income
        ):
            insights.append({
                "type": "projection",
                "severity": "warning",
                "title": "Projected overspending this month",
                "detail": (
                    f"At the current pace, "
                    f"you may spend around ₹{float(projected):.0f}"
                ),
            })

    # RULE 4 — Top category concentration
    total_spend = float(current_month_expense)

    for row in category_spending:
        pct = (
            float(row.total)
            / total_spend
        ) * 100 if total_spend > 0 else 0

        if pct >= 40:
            insights.append({
                "type": "category",
                "severity": "info",
                "title": (
                    f"{row.name or 'Uncategorized'} makes up {int(pct)}% of spending"
                ),
                "detail": (
                    "A large portion of your expenses "
                    "comes from a single category"
                ),
            })

            break

    # RULE 5 — Negative balance
    if current_month_expense > current_month_income:
        insights.append({
            "type": "cashflow",
            "severity": "critical",
            "title": "Expenses exceed income",
            "detail": (
                "Your current month spending "
                "is higher than your income"
            ),
        })

    # RULE 6 — Savings rate
    if current_month_income > 0:
        savings_rate = (
            (
                current_month_income
                - current_month_expense
            )
            / current_month_income
        ) * 100

        if savings_rate < 10:
            insights.append({
                "type": "savings",
                "severity": "warning",
                "title": "Low savings rate",
                "detail": (
                    f"You are saving only "
                    f"{int(savings_rate)}% this month"
                ),
            })

        elif savings_rate > 30:
            insights.append({
                "type": "savings",
                "severity": "info",
                "title": "Strong savings rate",
                "detail": (
                    f"You saved {int(savings_rate)}% this month"
                ),
            })

    return insights