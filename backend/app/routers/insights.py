from fastapi import (
    APIRouter,
    Depends,
)

from sqlalchemy.orm import Session

from app.core.dependencies import (
    get_db,
    get_current_user,
)

from app.models.user import User

from app.schemas.insight import InsightResponse

from app.services.insights_service import (
    get_insights,
)


router = APIRouter(
    prefix="/insights",
    tags=["Insights"],
)


@router.get(
    "/",
    response_model=list[InsightResponse],
)
def read_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_insights(
        db=db,
        user_id=current_user.id,
    )