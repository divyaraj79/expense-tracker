from datetime import date as dt_date, datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field

from app.models.enums import TransactionType
from app.schemas.category import CategoryResponse


class TransactionBase(BaseModel):
    title: str
    amount: Decimal = Field(gt=0)
    type: TransactionType
    note: str | None = None
    date: dt_date
    category_id: int | None = None


class TransactionCreate(TransactionBase):
    pass


class TransactionUpdate(BaseModel):
    title: str | None = None
    amount: Decimal | None = Field(default=None, gt=0)
    type: TransactionType | None = None
    note: str | None = None
    date: dt_date | None = None
    category_id: int | None = None


class TransactionResponse(TransactionBase):
    id: int
    category: CategoryResponse | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)