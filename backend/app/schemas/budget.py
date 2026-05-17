from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field


class BudgetBase(BaseModel):
    monthly_limit: Decimal = Field(gt=0)
    category_id: int


class BudgetCreate(BudgetBase):
    pass


class BudgetUpdate(BaseModel):
    monthly_limit: Decimal | None = Field(
        default=None,
        gt=0,
    )
    category_id: int | None = None


class BudgetResponse(BudgetBase):
    spent: Decimal
    utilization_pct: float
    id: int
    user_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)