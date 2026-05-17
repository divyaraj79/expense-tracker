from fastapi import FastAPI

from app.database import engine
from app.database import SessionLocal
from app.models.base import Base
from app.models.category import Category
from app.routers.auth import router as auth_router
from app.routers.transactions import router as transactions_router
from app.routers.categories import router as categories_router
from app.routers.budgets import router as budgets_router
from app.routers.analytics import router as analytics_router
from app.routers.insights import router as insights_router
from app.seed.categories import DEFAULT_CATEGORIES

import app.models

def seed_categories():
    db = SessionLocal()

    existing_categories = db.query(Category).first()

    if existing_categories:
        db.close()
        return

    for category_data in DEFAULT_CATEGORIES:
        category = Category(
            name=category_data["name"],
            icon=category_data["icon"],
            color=category_data["color"],
            is_default=True,
        )

        db.add(category)

    db.commit()
    db.close()

app = FastAPI()

@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)
    seed_categories()


app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(categories_router)
app.include_router(budgets_router)
app.include_router(analytics_router)
app.include_router(insights_router)


@app.get("/")
def root():
    return {"message": "Expense Tracker API running"}