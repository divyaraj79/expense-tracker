"""
test_api.py
-----------
Comprehensive API smoke test for the Expense Tracker backend.

Run from inside the backend/ directory with the server running:

    python test_api.py

Or against a different host:

    BASE_URL=http://localhost:8000 python test_api.py

Covers:
  - Auth: register, login, /me, duplicate registration
  - Categories: list defaults, create custom
  - Transactions: create, list, filter, update, delete, field validation
  - Budgets: create category budget, create overall budget (null category),
             duplicate prevention, update, delete
  - Analytics: summary, monthly-trend, by-category, daily-spend
  - Insights: rule-based insight generation
"""

import sys
import os
import requests
from datetime import date, timedelta

BASE_URL = os.getenv("BASE_URL", "http://localhost:8000")

# ── colour helpers ────────────────────────────────────────────────────────────
GREEN  = "\033[92m"
RED    = "\033[91m"
YELLOW = "\033[93m"
CYAN   = "\033[96m"
RESET  = "\033[0m"
BOLD   = "\033[1m"

passed = 0
failed = 0


def ok(label: str):
    global passed
    passed += 1
    print(f"  {GREEN}✓{RESET}  {label}")


def fail(label: str, reason: str = ""):
    global failed
    failed += 1
    msg = f"  {RED}✗{RESET}  {label}"
    if reason:
        msg += f"\n       {RED}→ {reason}{RESET}"
    print(msg)


def section(title: str):
    print(f"\n{BOLD}{CYAN}── {title} {'─' * (50 - len(title))}{RESET}")


def check(label: str, condition: bool, reason: str = ""):
    if condition:
        ok(label)
    else:
        fail(label, reason)


def expect_status(label: str, resp: requests.Response, expected: int):
    check(
        label,
        resp.status_code == expected,
        f"Expected {expected}, got {resp.status_code}. Body: {resp.text[:200]}",
    )


def today() -> str:
    return date.today().isoformat()


def days_ago(n: int) -> str:
    return (date.today() - timedelta(days=n)).isoformat()


def current_month() -> str:
    d = date.today()
    return f"{d.year}-{d.month:02d}"


# ── Auth helpers ──────────────────────────────────────────────────────────────

def login(email: str, password: str) -> str | None:
    resp = requests.post(
        f"{BASE_URL}/auth/login",
        data={"username": email, "password": password},
    )
    if resp.status_code == 200:
        return resp.json()["access_token"]
    return None


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


# ═════════════════════════════════════════════════════════════════════════════
# TESTS
# ═════════════════════════════════════════════════════════════════════════════

def test_auth():
    section("Authentication")

    # Register new user
    resp = requests.post(f"{BASE_URL}/auth/register", json={
        "full_name": "Test User",
        "email":     "testuser_api@example.com",
        "password":  "password123",
    })
    expect_status("Register new user → 200", resp, 200)
    if resp.status_code == 200:
        check("Register returns email", "email" in resp.json())
        check("Register returns full_name", "full_name" in resp.json())

    # Duplicate registration
    resp2 = requests.post(f"{BASE_URL}/auth/register", json={
        "full_name": "Test User",
        "email":     "testuser_api@example.com",
        "password":  "password123",
    })
    expect_status("Duplicate registration → 400", resp2, 400)

    # Login with correct credentials
    token = login("testuser_api@example.com", "password123")
    check("Login with correct credentials → token returned", token is not None)

    # Login with wrong password
    resp3 = requests.post(f"{BASE_URL}/auth/login",
        data={"username": "testuser_api@example.com", "password": "wrongpass"})
    expect_status("Login wrong password → 401", resp3, 401)

    # /me endpoint
    if token:
        resp4 = requests.get(f"{BASE_URL}/auth/me", headers=auth_headers(token))
        expect_status("GET /auth/me → 200", resp4, 200)
        check("/me returns correct email",
              resp4.json().get("email") == "testuser_api@example.com")

    # Unauthenticated request
    resp5 = requests.get(f"{BASE_URL}/auth/me")
    expect_status("Unauthenticated /me → 401", resp5, 401)

    return token


def test_categories(token: str):
    section("Categories")
    h = auth_headers(token)

    # List — should include seeded defaults
    resp = requests.get(f"{BASE_URL}/categories/", headers=h)
    expect_status("GET /categories/ → 200", resp, 200)
    cats = resp.json()
    check("Default categories seeded (≥ 1)", len(cats) >= 1,
          f"Got {len(cats)} categories")

    default_names = [c["name"] for c in cats if c.get("is_default")]
    check("Default categories present",
          len(default_names) >= 1, f"defaults: {default_names}")

    # Create custom category
    resp2 = requests.post(f"{BASE_URL}/categories/", headers=h, json={
        "name":  "Test Custom Cat",
        "icon":  "🧪",
        "color": "#AABBCC",
    })
    expect_status("POST /categories/ → 201", resp2, 201)
    if resp2.status_code == 201:
        check("Custom category in response", resp2.json().get("name") == "Test Custom Cat")

    # List again — should include custom
    resp3 = requests.get(f"{BASE_URL}/categories/", headers=h)
    all_names = [c["name"] for c in resp3.json()]
    check("Custom category visible in list", "Test Custom Cat" in all_names)

    # Return first default category id for use in transaction tests
    defaults = [c for c in cats if c.get("is_default")]
    return defaults[0]["id"] if defaults else None


def test_transactions(token: str, category_id: int | None):
    section("Transactions")
    h = auth_headers(token)
    created_id = None

    # Create income transaction
    resp = requests.post(f"{BASE_URL}/transactions/", headers=h, json={
        "title":       "Test Salary",
        "amount":      50000,
        "type":        "income",
        "date":        today(),
        "category_id": category_id,
        "note":        "Test income entry",
    })
    expect_status("POST /transactions/ income → 201", resp, 201)
    if resp.status_code == 201:
        data = resp.json()
        check("Response has title",       data.get("title") == "Test Salary")
        check("Response has amount",      float(data.get("amount", 0)) == 50000)
        check("Response has type=income", data.get("type") == "income")
        check("Response has note",        data.get("note") == "Test income entry")
        check("Response has category obj",data.get("category") is not None or category_id is None)
        created_income_id = data["id"]

    # Create expense transaction
    resp2 = requests.post(f"{BASE_URL}/transactions/", headers=h, json={
        "title":       "Test Food Expense",
        "amount":      450.50,
        "type":        "expense",
        "date":        today(),
        "category_id": category_id,
        "note":        None,
    })
    expect_status("POST /transactions/ expense → 201", resp2, 201)
    if resp2.status_code == 201:
        created_id = resp2.json()["id"]
        check("Expense title correct", resp2.json().get("title") == "Test Food Expense")

    # Create transaction without category
    resp3 = requests.post(f"{BASE_URL}/transactions/", headers=h, json={
        "title":  "Uncategorized Expense",
        "amount": 100,
        "type":   "expense",
        "date":   today(),
    })
    expect_status("POST /transactions/ no category → 201", resp3, 201)
    if resp3.status_code == 201:
        check("Uncategorized transaction has category=null",
              resp3.json().get("category") is None)

    # Validation: amount ≤ 0 rejected
    resp4 = requests.post(f"{BASE_URL}/transactions/", headers=h, json={
        "title": "Bad Amount", "amount": -100, "type": "expense", "date": today(),
    })
    check("Negative amount rejected → 422",
          resp4.status_code == 422,
          f"Got {resp4.status_code}")

    # Validation: invalid type rejected
    resp5 = requests.post(f"{BASE_URL}/transactions/", headers=h, json={
        "title": "Bad Type", "amount": 100, "type": "transfer", "date": today(),
    })
    check("Invalid type rejected → 422",
          resp5.status_code == 422,
          f"Got {resp5.status_code}")

    # List all
    resp6 = requests.get(f"{BASE_URL}/transactions/", headers=h)
    expect_status("GET /transactions/ → 200", resp6, 200)
    check("List returns ≥ 2 transactions",
          len(resp6.json()) >= 2, f"Got {len(resp6.json())}")

    # Filter by type=income
    resp7 = requests.get(f"{BASE_URL}/transactions/", headers=h,
                         params={"type": "income"})
    expect_status("GET /transactions/?type=income → 200", resp7, 200)
    types = [t["type"] for t in resp7.json()]
    check("Filter type=income returns only income",
          all(t == "income" for t in types),
          f"Types found: {set(types)}")

    # Filter by month
    resp8 = requests.get(f"{BASE_URL}/transactions/", headers=h,
                         params={"month": current_month()})
    expect_status(f"GET /transactions/?month={current_month()} → 200", resp8, 200)
    check("Month filter returns results", len(resp8.json()) >= 1)

    # Invalid month format
    resp9 = requests.get(f"{BASE_URL}/transactions/", headers=h,
                         params={"month": "05-2025"})
    check("Invalid month format → 400",
          resp9.status_code == 400,
          f"Got {resp9.status_code}")

    # Update transaction
    if created_id:
        resp10 = requests.put(f"{BASE_URL}/transactions/{created_id}", headers=h, json={
            "title":  "Updated Food Expense",
            "amount": 500,
        })
        expect_status("PUT /transactions/{id} → 200", resp10, 200)
        if resp10.status_code == 200:
            check("Update title correct",  resp10.json().get("title") == "Updated Food Expense")
            check("Update amount correct", float(resp10.json().get("amount", 0)) == 500)

    # Get by ID
    if created_id:
        resp11 = requests.get(f"{BASE_URL}/transactions/{created_id}", headers=h)
        expect_status("GET /transactions/{id} → 200", resp11, 200)

    # 404 on wrong user's transaction (use ID 999999)
    resp12 = requests.get(f"{BASE_URL}/transactions/999999", headers=h)
    expect_status("GET nonexistent transaction → 404", resp12, 404)

    # Delete
    if created_id:
        resp13 = requests.delete(f"{BASE_URL}/transactions/{created_id}", headers=h)
        expect_status("DELETE /transactions/{id} → 204", resp13, 204)
        # Confirm gone
        resp14 = requests.get(f"{BASE_URL}/transactions/{created_id}", headers=h)
        expect_status("Deleted transaction → 404", resp14, 404)

    return None


def test_budgets(token: str, category_id: int | None):
    section("Budgets")
    h = auth_headers(token)
    created_id = None

    # Create category budget
    if category_id:
        resp = requests.post(f"{BASE_URL}/budgets/", headers=h, json={
            "monthly_limit": 5000,
            "category_id":   category_id,
        })
        expect_status("POST /budgets/ category budget → 201", resp, 201)
        if resp.status_code == 201:
            data = resp.json()
            created_id = data["id"]
            check("Budget has monthly_limit",   float(data.get("monthly_limit", 0)) == 5000)
            check("Budget has spent field",     "spent" in data)
            check("Budget has utilization_pct", "utilization_pct" in data)
            check("Budget has category object", data.get("category") is not None)

        # Duplicate budget same category → 400
        resp2 = requests.post(f"{BASE_URL}/budgets/", headers=h, json={
            "monthly_limit": 3000,
            "category_id":   category_id,
        })
        expect_status("Duplicate category budget → 400", resp2, 400)

    # Create overall budget (null category)
    resp3 = requests.post(f"{BASE_URL}/budgets/", headers=h, json={
        "monthly_limit": 20000,
        "category_id":   None,
    })
    expect_status("POST /budgets/ overall (null category) → 201", resp3, 201)
    if resp3.status_code == 201:
        data3 = resp3.json()
        overall_id = data3["id"]
        check("Overall budget category is null",  data3.get("category") is None)
        check("Overall budget has spent",         "spent" in data3)
        check("Overall budget category_id null",  data3.get("category_id") is None)

        # Duplicate overall budget → 400
        resp4 = requests.post(f"{BASE_URL}/budgets/", headers=h, json={
            "monthly_limit": 15000,
            "category_id":   None,
        })
        expect_status("Duplicate overall budget → 400", resp4, 400)

        # Delete overall budget
        requests.delete(f"{BASE_URL}/budgets/{overall_id}", headers=h)

    # List budgets
    resp5 = requests.get(f"{BASE_URL}/budgets/", headers=h)
    expect_status("GET /budgets/ → 200", resp5, 200)
    check("Budget list is array", isinstance(resp5.json(), list))

    # Update budget
    if created_id:
        resp6 = requests.put(f"{BASE_URL}/budgets/{created_id}", headers=h, json={
            "monthly_limit": 7500,
        })
        expect_status("PUT /budgets/{id} → 200", resp6, 200)
        if resp6.status_code == 200:
            check("Updated limit correct",
                  float(resp6.json().get("monthly_limit", 0)) == 7500)

    # Validation: limit ≤ 0 rejected
    resp7 = requests.post(f"{BASE_URL}/budgets/", headers=h, json={
        "monthly_limit": 0,
        "category_id":   None,
    })
    check("Zero monthly_limit rejected → 422",
          resp7.status_code == 422,
          f"Got {resp7.status_code}")

    # Delete category budget
    if created_id:
        resp8 = requests.delete(f"{BASE_URL}/budgets/{created_id}", headers=h)
        expect_status("DELETE /budgets/{id} → 204", resp8, 204)


def test_analytics(token: str):
    section("Analytics")
    h = auth_headers(token)

    # Summary
    resp = requests.get(f"{BASE_URL}/analytics/summary", headers=h)
    expect_status("GET /analytics/summary → 200", resp, 200)
    if resp.status_code == 200:
        data = resp.json()
        check("Summary has total_income",          "total_income"   in data)
        check("Summary has total_expense",         "total_expense"  in data)
        check("Summary has balance",               "balance"        in data)
        check("Summary has savings_rate",          "savings_rate"   in data)
        check("Summary has top_expense_category",  "top_expense_category" in data)
        check("Balance = income - expense",
              abs(float(data["balance"]) -
                  (float(data["total_income"]) - float(data["total_expense"]))) < 0.01)

    # Monthly trend
    resp2 = requests.get(f"{BASE_URL}/analytics/monthly-trend", headers=h)
    expect_status("GET /analytics/monthly-trend → 200", resp2, 200)
    if resp2.status_code == 200:
        trend = resp2.json()
        check("Monthly trend is array", isinstance(trend, list))
        if trend:
            item = trend[0]
            check("Trend item has month",   "month"   in item)
            check("Trend item has income",  "income"  in item)
            check("Trend item has expense", "expense" in item)
            check("Trend item has net",     "net"     in item)

    # By category
    resp3 = requests.get(f"{BASE_URL}/analytics/by-category", headers=h)
    expect_status("GET /analytics/by-category → 200", resp3, 200)
    if resp3.status_code == 200:
        breakdown = resp3.json()
        check("Category breakdown is array", isinstance(breakdown, list))
        if breakdown:
            item = breakdown[0]
            check("Breakdown item has category", "category" in item)
            check("Breakdown item has total",    "total"    in item)
            check("Breakdown item has pct",      "pct"      in item)
            check("pct is 0-100",
                  0 <= float(item["pct"]) <= 100,
                  f"pct={item['pct']}")

    # Daily spend
    resp4 = requests.get(f"{BASE_URL}/analytics/daily-spend", headers=h)
    expect_status("GET /analytics/daily-spend → 200", resp4, 200)
    if resp4.status_code == 200:
        daily = resp4.json()
        check("Daily spend is array", isinstance(daily, list))
        if daily:
            item = daily[0]
            check("Daily item has date",   "date"   in item)
            check("Daily item has amount", "amount" in item)


def test_insights(token: str):
    section("Insights")
    h = auth_headers(token)

    resp = requests.get(f"{BASE_URL}/insights/", headers=h)
    expect_status("GET /insights/ → 200", resp, 200)
    if resp.status_code == 200:
        insights = resp.json()
        check("Insights is array", isinstance(insights, list))
        if insights:
            item = insights[0]
            check("Insight has type",     "type"     in item)
            check("Insight has severity", "severity" in item)
            check("Insight has title",    "title"    in item)
            check("Insight has detail",   "detail"   in item)
            check("detail is not empty",  bool(item.get("detail", "").strip()))
            valid_severities = {"info", "warning", "critical"}
            sevs = {i.get("severity") for i in insights}
            check("All severities are valid",
                  sevs.issubset(valid_severities),
                  f"Found: {sevs}")


def test_isolation(token_a: str, token_b: str):
    """Verify user A cannot access user B's transactions."""
    section("Ownership Isolation")
    ha = auth_headers(token_a)
    hb = auth_headers(token_b)

    # Create a transaction as user A
    resp = requests.post(f"{BASE_URL}/transactions/", headers=ha, json={
        "title": "Private Transaction",
        "amount": 999,
        "type": "expense",
        "date": today(),
    })
    if resp.status_code != 201:
        fail("Could not create transaction for isolation test")
        return

    txn_id = resp.json()["id"]

    # User B tries to access it
    resp2 = requests.get(f"{BASE_URL}/transactions/{txn_id}", headers=hb)
    check("User B cannot read user A's transaction → 404",
          resp2.status_code == 404,
          f"Got {resp2.status_code}")

    # User B tries to delete it
    resp3 = requests.delete(f"{BASE_URL}/transactions/{txn_id}", headers=hb)
    check("User B cannot delete user A's transaction → 404",
          resp3.status_code == 404,
          f"Got {resp3.status_code}")

    # Cleanup
    requests.delete(f"{BASE_URL}/transactions/{txn_id}", headers=ha)


def test_demo_user_insights():
    """Test insights are actually triggering for alice@demo.com (seeded data)."""
    section("Demo User Insights (alice@demo.com)")

    token = login("alice@demo.com", "demo1234")
    if not token:
        fail("alice@demo.com not found — run seed_demo_data.py first")
        return

    h = auth_headers(token)

    resp = requests.get(f"{BASE_URL}/insights/", headers=h)
    expect_status("GET /insights/ for alice → 200", resp, 200)
    if resp.status_code == 200:
        insights = resp.json()
        check("Alice has ≥ 1 insight", len(insights) >= 1, f"Got {len(insights)}")

        types = [i["type"] for i in insights]
        sevs  = [i["severity"] for i in insights]

        print(f"\n     Active insights for alice ({len(insights)} total):")
        for ins in insights:
            sev_color = RED if ins["severity"] == "critical" else YELLOW if ins["severity"] == "warning" else CYAN
            print(f"     {sev_color}[{ins['severity']:8}]{RESET} {ins['title']}")
            print(f"              {ins['detail']}")

        check("Has budget-type insight",
              "budget" in types,
              f"Types found: {types}")

    # Analytics check
    resp2 = requests.get(f"{BASE_URL}/analytics/summary", headers=h)
    if resp2.status_code == 200:
        s = resp2.json()
        check("Alice has income > 0",  float(s["total_income"])  > 0)
        check("Alice has expense > 0", float(s["total_expense"]) > 0)

    # Budget utilization
    resp3 = requests.get(f"{BASE_URL}/budgets/", headers=h)
    if resp3.status_code == 200:
        budgets = resp3.json()
        check("Alice has ≥ 1 budget", len(budgets) >= 1)
        for b in budgets:
            cat_name = b.get("category", {}).get("name") if b.get("category") else "Overall"
            pct = float(b.get("utilization_pct", 0))
            bar = "█" * int(pct / 10) + "░" * (10 - int(pct / 10))
            color = RED if pct >= 100 else YELLOW if pct >= 80 else GREEN
            print(f"     Budget [{bar}] {color}{pct:.0f}%{RESET}  {cat_name}  "
                  f"(spent ₹{float(b['spent']):.0f} / limit ₹{float(b['monthly_limit']):.0f})")


# ═════════════════════════════════════════════════════════════════════════════
# MAIN
# ═════════════════════════════════════════════════════════════════════════════

def main():
    print(f"\n{BOLD}Expense Tracker API Test Suite{RESET}")
    print(f"Target: {CYAN}{BASE_URL}{RESET}\n")

    # Connectivity check
    try:
        requests.get(f"{BASE_URL}/docs", timeout=3)
    except requests.exceptions.ConnectionError:
        print(f"{RED}ERROR: Cannot connect to {BASE_URL}{RESET}")
        print("Make sure the backend is running:  uvicorn app.main:app --reload")
        sys.exit(1)

    # --- Core test user ---
    token_a = test_auth()
    if not token_a:
        print(f"\n{RED}Auth failed — cannot continue.{RESET}")
        sys.exit(1)

    # Register a second user for isolation tests
    requests.post(f"{BASE_URL}/auth/register", json={
        "full_name": "User B",
        "email":     "userb_isolation@example.com",
        "password":  "password123",
    })
    token_b = login("userb_isolation@example.com", "password123")

    cat_id = test_categories(token_a)
    test_transactions(token_a, cat_id)
    test_budgets(token_a, cat_id)
    test_analytics(token_a)
    test_insights(token_a)

    if token_b:
        test_isolation(token_a, token_b)

    # Demo data checks
    test_demo_user_insights()

    # ── Summary ───────────────────────────────────────────────────────────────
    total = passed + failed
    print(f"\n{'═' * 52}")
    print(f"  Results: {GREEN}{passed} passed{RESET}  "
          f"{RED if failed else ''}{failed} failed{RESET}  "
          f"({total} total)")
    print(f"{'═' * 52}\n")

    sys.exit(0 if failed == 0 else 1)


if __name__ == "__main__":
    main()