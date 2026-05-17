from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session
from sqlalchemy.orm import joinedload
from app.models.user import User
from app.models.transaction import Transaction
from app.models.enums import TransactionType
from app.schemas.transaction import (
    TransactionCreate,
    TransactionUpdate,
    TransactionResponse,
)
from app.core.dependencies import (
    get_db,
    get_current_user,
)
from app.models.category import Category
from sqlalchemy import or_, extract

router = APIRouter(
    prefix="/transactions",
    tags=["Transactions"],
)


@router.post(
    "/",
    response_model=TransactionResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_transaction(
    transaction_data: TransactionCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if transaction_data.category_id is not None:
        category = (
            db.query(Category)
            .filter(
                Category.id == transaction_data.category_id,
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
    
    transaction = Transaction(
        title=transaction_data.title,
        amount=transaction_data.amount,
        type=transaction_data.type,
        note=transaction_data.note,
        date=transaction_data.date,
        category_id=transaction_data.category_id,
        user_id=current_user.id,
    )

    db.add(transaction)
    db.commit()

    db.refresh(transaction)
    return (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == transaction.id)
        .first()
    )



@router.get(
    "/",
    response_model=list[TransactionResponse],
)
def list_transactions(
    month: str | None = None,
    type: TransactionType | None = None,
    category_id: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.user_id == current_user.id)
    )

    if month:
        try:
            year, month_num = month.split("-")

            month_num = int(month_num)

            if month_num < 1 or month_num > 12:
                raise ValueError

            query = query.filter(
                extract("year", Transaction.date) == int(year),
                extract("month", Transaction.date) == int(month_num),
            )

        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid month format. Use YYYY-MM",
            )

    if type:
        query = query.filter(
            Transaction.type == type
        )

    if category_id:
        query = query.filter(
            Transaction.category_id == category_id
        )

    transactions = (
        query
        .order_by(Transaction.created_at.desc())
        .all()
    )

    return transactions


@router.get(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def get_transaction_by_id(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transaction = (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
        .first()
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found",
        )

    return transaction


@router.put(
    "/{transaction_id}",
    response_model=TransactionResponse,
)
def update_transaction(
    transaction_id: int,
    transaction_data: TransactionUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transaction = (
        db.query(Transaction)
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
        .first()
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found",
        )

    if transaction_data.category_id is not None:
        category = (
            db.query(Category)
            .filter(
                Category.id == transaction_data.category_id,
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

    update_data = transaction_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(transaction, key, value)

    db.commit()

    db.refresh(transaction)
    return (
        db.query(Transaction)
        .options(joinedload(Transaction.category))
        .filter(Transaction.id == transaction.id)
        .first()
    )


@router.delete(
    "/{transaction_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_transaction(
    transaction_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    transaction = (
        db.query(Transaction)
        .filter(
            Transaction.id == transaction_id,
            Transaction.user_id == current_user.id,
        )
        .first()
    )

    if transaction is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Transaction not found",
        )

    db.delete(transaction)

    db.commit()


