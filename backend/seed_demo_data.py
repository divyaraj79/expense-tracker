"""
seed_demo_data.py
-----------------
Run from inside the backend/ directory:

    python seed_demo_data.py

What it does:
  - Wipes and recreates the DB (fresh start)
  - Seeds default categories
  - Creates 3 demo users
  - Adds 30+ transactions spread across 3 months
  - Creates budgets for user 1
  - Designed so every feature is visibly exercised:
      analytics charts, insights rules, budget progress bars

Demo credentials:
  alice@demo.com   /  demo1234
  bob@demo.com     /  demo1234
  carol@demo.com   /  demo1234
"""

import sys
import os
from datetime import date, datetime

# ── make sure backend/app is importable ─────────────────────────────────────
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, SessionLocal
from app.models.base import Base
from app.models.user import User
from app.models.category import Category
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.enums import TransactionType
from app.core.security import hash_password
from app.seed.categories import DEFAULT_CATEGORIES


# ── helpers ──────────────────────────────────────────────────────────────────

def d(year: int, month: int, day: int) -> date:
    return date(year, month, day)


def get_category(db, name: str) -> Category | None:
    return db.query(Category).filter(Category.name == name).first()


# ── main ─────────────────────────────────────────────────────────────────────

def seed():
    print("Dropping and recreating all tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    # ── 1. Seed default categories ────────────────────────────────────────────
    print("Seeding categories...")
    for cat_data in DEFAULT_CATEGORIES:
        db.add(Category(
            name=cat_data["name"],
            icon=cat_data["icon"],
            color=cat_data["color"],
            is_default=True,
            user_id=None,
        ))
    db.commit()

    food        = get_category(db, "Food")
    transport   = get_category(db, "Transport")
    shopping    = get_category(db, "Shopping")
    bills       = get_category(db, "Bills")
    entertain   = get_category(db, "Entertainment")
    salary_cat  = get_category(db, "Salary")

    # ── 2. Create users ───────────────────────────────────────────────────────
    print("Creating users...")

    alice = User(
        full_name="Alice Sharma",
        email="alice@demo.com",
        hashed_password=hash_password("demo1234"),
        is_active=True,
    )
    bob = User(
        full_name="Bob Mehta",
        email="bob@demo.com",
        hashed_password=hash_password("demo1234"),
        is_active=True,
    )
    carol = User(
        full_name="Carol Nair",
        email="carol@demo.com",
        hashed_password=hash_password("demo1234"),
        is_active=True,
    )

    db.add_all([alice, bob, carol])
    db.commit()
    db.refresh(alice)
    db.refresh(bob)
    db.refresh(carol)

    # ── 3. Alice transactions ─────────────────────────────────────────────────
    # Alice has good income, moderate spend — triggers savings rate insight.
    # Transactions span 3 months so monthly trend chart shows real bars.
    # Food budget will be ~80% used — triggers warning insight.
    # Bills budget will be exceeded — triggers critical insight.

    now = datetime.utcnow()
    cur_month = now.month
    cur_year  = now.year

    def prev_month(offset: int):
        """Return (year, month) going back `offset` months."""
        m = cur_month - offset
        y = cur_year
        while m <= 0:
            m += 12
            y -= 1
        return y, m

    y1, m1 = prev_month(0)   # current month
    y2, m2 = prev_month(1)   # 1 month ago
    y3, m3 = prev_month(2)   # 2 months ago

    print(f"Using months: {y3}-{m3:02d}, {y2}-{m2:02d}, {y1}-{m1:02d}")

    alice_txns = [
        # ── current month ──────────────────────────────────────────────────
        # Income
        Transaction(user_id=alice.id, title="Monthly Salary",       amount=75000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y1, m1, 1),  note="Main job salary"),
        Transaction(user_id=alice.id, title="Freelance Project",    amount=12000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y1, m1, 10), note="Web dev project"),
        # Expenses — Food (budget ₹8000, will spend ₹6800 = 85% → warning)
        Transaction(user_id=alice.id, title="Swiggy Order",         amount=680,   type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 2),  note="Late night order"),
        Transaction(user_id=alice.id, title="Big Basket Groceries", amount=2400,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 5),  note="Weekly groceries"),
        Transaction(user_id=alice.id, title="Zomato Lunch",         amount=420,   type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 8),  note=None),
        Transaction(user_id=alice.id, title="Restaurant Dinner",    amount=1850,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 12), note="Anniversary dinner"),
        Transaction(user_id=alice.id, title="Cafe Coffee",          amount=340,   type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 15), note=None),
        Transaction(user_id=alice.id, title="Grocery Store",        amount=1110,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 18), note="Weekly top-up"),
        # Transport
        Transaction(user_id=alice.id, title="Uber Ride",            amount=380,   type=TransactionType.expense, category_id=transport.id,  date=d(y1, m1, 3),  note=None),
        Transaction(user_id=alice.id, title="Metro Card Recharge",  amount=500,   type=TransactionType.expense, category_id=transport.id,  date=d(y1, m1, 6),  note=None),
        Transaction(user_id=alice.id, title="Ola Cab",              amount=290,   type=TransactionType.expense, category_id=transport.id,  date=d(y1, m1, 14), note=None),
        # Bills (budget ₹5000, will spend ₹5800 = 116% → critical)
        Transaction(user_id=alice.id, title="Electricity Bill",     amount=2200,  type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 4),  note="Higher this month"),
        Transaction(user_id=alice.id, title="Internet Bill",        amount=999,   type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 7),  note="Fiber broadband"),
        Transaction(user_id=alice.id, title="Mobile Recharge",      amount=599,   type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 9),  note=None),
        Transaction(user_id=alice.id, title="OTT Subscriptions",    amount=649,   type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 11), note="Netflix + Spotify"),
        Transaction(user_id=alice.id, title="Gym Membership",       amount=1350,  type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 13), note=None),
        # Shopping
        Transaction(user_id=alice.id, title="Amazon Order",         amount=1899,  type=TransactionType.expense, category_id=shopping.id,   date=d(y1, m1, 16), note="USB hub"),
        # Entertainment
        Transaction(user_id=alice.id, title="Movie Tickets",        amount=750,   type=TransactionType.expense, category_id=entertain.id,  date=d(y1, m1, 17), note="IMAX show"),

        # ── 1 month ago ────────────────────────────────────────────────────
        Transaction(user_id=alice.id, title="Monthly Salary",       amount=75000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y2, m2, 1),  note=None),
        Transaction(user_id=alice.id, title="Food Expenses",        amount=5200,  type=TransactionType.expense, category_id=food.id,       date=d(y2, m2, 15), note="Various"),
        Transaction(user_id=alice.id, title="Transport",            amount=1100,  type=TransactionType.expense, category_id=transport.id,  date=d(y2, m2, 20), note=None),
        Transaction(user_id=alice.id, title="Bills Payment",        amount=4100,  type=TransactionType.expense, category_id=bills.id,      date=d(y2, m2, 5),  note=None),
        Transaction(user_id=alice.id, title="Shopping",             amount=3200,  type=TransactionType.expense, category_id=shopping.id,   date=d(y2, m2, 22), note=None),

        # ── 2 months ago ───────────────────────────────────────────────────
        Transaction(user_id=alice.id, title="Monthly Salary",       amount=75000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y3, m3, 1),  note=None),
        Transaction(user_id=alice.id, title="Food Expenses",        amount=4800,  type=TransactionType.expense, category_id=food.id,       date=d(y3, m3, 14), note=None),
        Transaction(user_id=alice.id, title="Transport",            amount=900,   type=TransactionType.expense, category_id=transport.id,  date=d(y3, m3, 18), note=None),
        Transaction(user_id=alice.id, title="Bills Payment",        amount=3800,  type=TransactionType.expense, category_id=bills.id,      date=d(y3, m3, 6),  note=None),
        Transaction(user_id=alice.id, title="Entertainment",        amount=1500,  type=TransactionType.expense, category_id=entertain.id,  date=d(y3, m3, 25), note=None),
    ]

    # ── 4. Bob transactions (fewer, simple) ───────────────────────────────────
    bob_txns = [
        Transaction(user_id=bob.id, title="Salary",            amount=45000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y1, m1, 1),  note=None),
        Transaction(user_id=bob.id, title="Swiggy",            amount=1200,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 3),  note=None),
        Transaction(user_id=bob.id, title="Groceries",         amount=2800,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 8),  note=None),
        Transaction(user_id=bob.id, title="Uber",              amount=650,   type=TransactionType.expense, category_id=transport.id,  date=d(y1, m1, 5),  note=None),
        Transaction(user_id=bob.id, title="Electricity",       amount=1800,  type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 7),  note=None),
        Transaction(user_id=bob.id, title="Netflix",           amount=649,   type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 10), note=None),
        Transaction(user_id=bob.id, title="Salary",            amount=45000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y2, m2, 1),  note=None),
        Transaction(user_id=bob.id, title="Food",              amount=4100,  type=TransactionType.expense, category_id=food.id,       date=d(y2, m2, 15), note=None),
        Transaction(user_id=bob.id, title="Bills",             amount=2500,  type=TransactionType.expense, category_id=bills.id,      date=d(y2, m2, 8),  note=None),
    ]

    # ── 5. Carol transactions (overspending — triggers Rule 5) ────────────────
    carol_txns = [
        Transaction(user_id=carol.id, title="Part-time Income",  amount=15000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y1, m1, 1),  note=None),
        Transaction(user_id=carol.id, title="Rent",              amount=8000,  type=TransactionType.expense, category_id=bills.id,      date=d(y1, m1, 2),  note=None),
        Transaction(user_id=carol.id, title="Food",              amount=4500,  type=TransactionType.expense, category_id=food.id,       date=d(y1, m1, 10), note=None),
        Transaction(user_id=carol.id, title="Shopping Spree",    amount=6200,  type=TransactionType.expense, category_id=shopping.id,   date=d(y1, m1, 14), note="Clothes"),
        Transaction(user_id=carol.id, title="Salary",            amount=15000, type=TransactionType.income,  category_id=salary_cat.id, date=d(y2, m2, 1),  note=None),
        Transaction(user_id=carol.id, title="Food",              amount=3800,  type=TransactionType.expense, category_id=food.id,       date=d(y2, m2, 12), note=None),
        Transaction(user_id=carol.id, title="Bills",             amount=9200,  type=TransactionType.expense, category_id=bills.id,      date=d(y2, m2, 5),  note=None),
    ]

    print("Inserting transactions...")
    db.add_all(alice_txns + bob_txns + carol_txns)
    db.commit()

    # ── 6. Budgets for Alice ───────────────────────────────────────────────────
    # Food: ₹8000 limit, ~₹6800 spent → 85% → warning insight
    # Bills: ₹5000 limit, ~₹5800 spent → 116% → critical insight
    # Overall: ₹30000 limit → tracks all expenses
    print("Creating budgets for Alice...")

    alice_budgets = [
        Budget(user_id=alice.id, category_id=food.id,      monthly_limit=8000),
        Budget(user_id=alice.id, category_id=bills.id,     monthly_limit=5000),
        Budget(user_id=alice.id, category_id=transport.id, monthly_limit=2000),
        Budget(user_id=alice.id, category_id=None,         monthly_limit=30000),
    ]
    db.add_all(alice_budgets)
    db.commit()

    db.close()

    print()
    print("=" * 52)
    print("  Seed complete!")
    print("=" * 52)
    print()
    print("  Demo accounts:")
    print("  alice@demo.com  /  demo1234  (main demo user)")
    print("  bob@demo.com    /  demo1234")
    print("  carol@demo.com  /  demo1234")
    print()
    print("  Alice's dashboard will show:")
    print("  - 3-month bar chart with real income/expense bars")
    print("  - Category pie chart (Food, Bills, Transport, etc.)")
    print("  - Daily spend area chart for current month")
    print("  - Budget cards: Food ~85% (warning), Bills >100% (critical)")
    print("  - Overall budget card (all expenses vs ₹30,000)")
    print("  - 4-5 active insights")
    print()


if __name__ == "__main__":
    seed()