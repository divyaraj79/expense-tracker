from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field
from app.schemas.category import CategoryResponse


class BudgetBase(BaseModel):
    monthly_limit: Decimal = Field(gt=0)
    category_id: int | None = None


class BudgetCreate(BudgetBase):
    pass


class BudgetUpdate(BaseModel):
    monthly_limit: Decimal | None = Field(
        default=None,
        gt=0,
    )


class BudgetResponse(BudgetBase):
    id: int
    user_id: int
    category: CategoryResponse | None = None
    spent: Decimal
    utilization_pct: float
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)