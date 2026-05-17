from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
)

from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.core.dependencies import (
    get_db,
    get_current_user,
)

from app.models.user import User
from app.models.category import Category

from app.schemas.category import (
    CategoryCreate,
    CategoryResponse,
)


router = APIRouter(
    prefix="/categories",
    tags=["Categories"],
)


@router.get(
    "/",
    response_model=list[CategoryResponse],
)
def get_categories(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    categories = (
        db.query(Category)
        .filter(
            or_(
                Category.user_id == current_user.id,
                Category.user_id.is_(None),
            )
        )
        .order_by(Category.name.asc())
        .all()
    )

    return categories


@router.post(
    "/",
    response_model=CategoryResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_category(
    category_data: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing_category = (
        db.query(Category)
        .filter(
            Category.name == category_data.name.strip(),
            or_(
                Category.user_id == current_user.id,
                Category.user_id.is_(None),
            ),
        )
        .first()
    )

    if existing_category:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Category already exists",
        )

    category = Category(
        name=category_data.name.strip(),
        icon=category_data.icon,
        color=category_data.color,
        user_id=current_user.id,
        is_default=False,
    )

    db.add(category)

    db.commit()

    db.refresh(category)

    return category