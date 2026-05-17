from sqlalchemy.orm import Session

from app.models.user import User
from app.schemas.auth import UserRegister
from app.core.security import (
    hash_password,
    verify_password,
)


def get_user_by_email(
    db: Session,
    email: str,
):
    email = email.strip().lower()
    return (
        db.query(User)
        .filter(User.email == email)
        .first()
    )


def create_user(
    db: Session,
    user_data: UserRegister,
):
    hashed_pw = hash_password(user_data.password)

    normalized_email = user_data.email.strip().lower()
    user = User(
        full_name=user_data.full_name,
        email=normalized_email,
        hashed_password=hashed_pw,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user


def authenticate_user(
    db: Session,
    email: str,
    password: str,
):
    email = email.strip().lower()
    user = get_user_by_email(db, email)

    if not user:
        return None

    if not verify_password(
        password,
        user.hashed_password,
    ):
        return None

    return user