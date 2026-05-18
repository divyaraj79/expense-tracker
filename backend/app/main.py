from contextlib import asynccontextmanager

from fastapi import FastAPI, Request, HTTPException as FastAPIHTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, SessionLocal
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

    for category_data in DEFAULT_CATEGORIES:
        existing_category = (
            db.query(Category)
            .filter(
                Category.name == category_data["name"],
                Category.user_id.is_(None),
            )
            .first()
        )

        if not existing_category:
            category = Category(
                name=category_data["name"],
                icon=category_data["icon"],
                color=category_data["color"],
                is_default=True,
            )

            db.add(category)

    db.commit()
    db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    Base.metadata.create_all(bind=engine)
    seed_categories()
    yield
    # Shutdown (nothing to clean up for now)


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception,
):
    if isinstance(exc, FastAPIHTTPException):
        raise exc
    return JSONResponse(
        status_code=500,
        content={
            "detail": "Internal server error"
        },
    )


app.include_router(auth_router)
app.include_router(transactions_router)
app.include_router(categories_router)
app.include_router(budgets_router)
app.include_router(analytics_router)
app.include_router(insights_router)