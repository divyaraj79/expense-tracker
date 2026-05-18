from decimal import Decimal
from datetime import datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session
from sqlalchemy import func, extract, or_
from sqlalchemy.orm import joinedload

from app.core.dependencies import (
    get_db,
    get_current_user,
)

from app.models.user import User
from app.models.budget import Budget
from app.models.category import Category
from app.models.transaction import Transaction

from app.schemas.budget import (
    BudgetCreate,
    BudgetUpdate,
    BudgetResponse,
)


router = APIRouter(
    prefix="/budgets",
    tags=["Budgets"],
)


def calculate_budget_details(
    db: Session,
    budget: Budget,
):
    now = datetime.now(timezone.utc)

    q = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0))
        .filter(
            Transaction.user_id == budget.user_id,
            Transaction.type == "expense",
            extract("month", Transaction.date) == now.month,
            extract("year", Transaction.date) == now.year,
        )
    )
    # If budget is category-specific, filter to that category only
    if budget.category_id is not None:
        q = q.filter(Transaction.category_id == budget.category_id)

    spent = Decimal(q.scalar())

    spent = Decimal(spent)

    utilization_pct = 0

    if budget.monthly_limit > 0:
        utilization_pct = float(
            (spent / budget.monthly_limit) * 100
        )

    return {
        "id": budget.id,
        "category_id": budget.category_id,
        "category": budget.category,
        "monthly_limit": budget.monthly_limit,
        "user_id": budget.user_id,
        "created_at": budget.created_at,
        "spent": spent,
        "utilization_pct": round(utilization_pct, 2),
    }


@router.get(
    "/",
    response_model=list[BudgetResponse],
)
def get_budgets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budgets = (
        db.query(Budget)
        .options(joinedload(Budget.category))
        .filter(Budget.user_id == current_user.id)
        .all()
    )

    return [
        calculate_budget_details(db, budget)
        for budget in budgets
    ]


@router.post(
    "/",
    response_model=BudgetResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_budget(
    budget_data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if budget_data.category_id is not None:
        category = (
            db.query(Category)
            .filter(
                Category.id == budget_data.category_id,
                or_(
                    Category.user_id == current_user.id,
                    Category.user_id.is_(None),
                ),
            )
            .first()
        )
        if category is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid category",
            )

    existing_budget = (
        db.query(Budget)
        .filter(
            Budget.user_id == current_user.id,
            Budget.category_id == budget_data.category_id
            if budget_data.category_id is not None
            else Budget.category_id.is_(None),
        )
        .first()
    )

    if existing_budget:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Budget already exists for this category",
        )

    budget = Budget(
        monthly_limit=budget_data.monthly_limit,
        category_id=budget_data.category_id,
        user_id=current_user.id,
    )

    db.add(budget)

    db.commit()

    db.refresh(budget)

    return calculate_budget_details(db, budget)


@router.put(
    "/{budget_id}",
    response_model=BudgetResponse,
)
def update_budget(
    budget_id: int,
    budget_data: BudgetUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = (
        db.query(Budget)
        .filter(
            Budget.id == budget_id,
            Budget.user_id == current_user.id,
        )
        .first()
    )

    if budget is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found",
        )

    if budget_data.monthly_limit is not None:
        budget.monthly_limit = budget_data.monthly_limit

    db.commit()

    db.refresh(budget)

    return calculate_budget_details(db, budget)


@router.delete(
    "/{budget_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    budget = (
        db.query(Budget)
        .filter(
            Budget.id == budget_id,
            Budget.user_id == current_user.id,
        )
        .first()
    )

    if budget is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Budget not found",
        )

    db.delete(budget)

    db.commit()