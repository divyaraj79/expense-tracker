# Backend API Smoke Test Script
import requests
from pprint import pprint

BASE_URL = "http://127.0.0.1:8000"

EMAIL = "testuser@example.com"
PASSWORD = "password123"


def print_section(title):
    print("\n" + "=" * 60)
    print(title)
    print("=" * 60)


# ---------------- REGISTER ----------------
print_section("REGISTER")

register_response = requests.post(
    f"{BASE_URL}/auth/register",
    json={
        "email": EMAIL,
        "password": PASSWORD,
        "full_name": "Test User",
    },
)

print(register_response.status_code)
pprint(register_response.json())


# ---------------- LOGIN ----------------
print_section("LOGIN")

login_response = requests.post(
    f"{BASE_URL}/auth/login",
    data={
        "username": EMAIL,
        "password": PASSWORD,
    },
)

print(login_response.status_code)
pprint(login_response.json())


token = login_response.json()["access_token"]

headers = {
    "Authorization": f"Bearer {token}"
}


# ---------------- ME ----------------
print_section("CURRENT USER")

me_response = requests.get(
    f"{BASE_URL}/auth/me",
    headers=headers,
)

print(me_response.status_code)
pprint(me_response.json())


# ---------------- CATEGORIES ----------------
print_section("GET CATEGORIES")

categories_response = requests.get(
    f"{BASE_URL}/categories/",
    headers=headers,
)

print(categories_response.status_code)
pprint(categories_response.json())

categories = categories_response.json()
category_id = categories[0]["id"]


# ---------------- CREATE CUSTOM CATEGORY ----------------
print_section("CREATE CATEGORY")

custom_category_response = requests.post(
    f"{BASE_URL}/categories/",
    headers=headers,
    json={
        "name": "Gym",
        "icon": "💪",
        "color": "#000000",
    },
)

print(custom_category_response.status_code)
pprint(custom_category_response.json())


# ---------------- CREATE TRANSACTION ----------------
print_section("CREATE TRANSACTION")

transaction_response = requests.post(
    f"{BASE_URL}/transactions/",
    headers=headers,
    json={
        "title": "Dinner",
        "amount": 500,
        "type": "expense",
        "note": "Testing transaction",
        "date": "2025-05-17",
        "category_id": category_id,
    },
)

print(transaction_response.status_code)
pprint(transaction_response.json())

transaction_id = transaction_response.json()["id"]


# ---------------- GET ALL TRANSACTIONS ----------------
print_section("GET TRANSACTIONS")

transactions_response = requests.get(
    f"{BASE_URL}/transactions/",
    headers=headers,
)

print(transactions_response.status_code)
pprint(transactions_response.json())


# ---------------- GET SINGLE TRANSACTION ----------------
print_section("GET SINGLE TRANSACTION")

single_transaction_response = requests.get(
    f"{BASE_URL}/transactions/{transaction_id}",
    headers=headers,
)

print(single_transaction_response.status_code)
pprint(single_transaction_response.json())


# ---------------- UPDATE TRANSACTION ----------------
print_section("UPDATE TRANSACTION")

update_transaction_response = requests.put(
    f"{BASE_URL}/transactions/{transaction_id}",
    headers=headers,
    json={
        "amount": 700,
        "note": "Updated note",
    },
)

print(update_transaction_response.status_code)
pprint(update_transaction_response.json())


# ---------------- FILTER TRANSACTIONS ----------------
print_section("FILTER TRANSACTIONS")

filter_response = requests.get(
    f"{BASE_URL}/transactions/?type=expense",
    headers=headers,
)

print(filter_response.status_code)
pprint(filter_response.json())


# ---------------- CREATE BUDGET ----------------
print_section("CREATE BUDGET")

budget_response = requests.post(
    f"{BASE_URL}/budgets/",
    headers=headers,
    json={
        "category_id": category_id,
        "monthly_limit": 5000,
    },
)

print(budget_response.status_code)
pprint(budget_response.json())

budget_id = budget_response.json()["id"]


# ---------------- GET BUDGETS ----------------
print_section("GET BUDGETS")

get_budgets_response = requests.get(
    f"{BASE_URL}/budgets/",
    headers=headers,
)

print(get_budgets_response.status_code)
pprint(get_budgets_response.json())


# ---------------- UPDATE BUDGET ----------------
print_section("UPDATE BUDGET")

update_budget_response = requests.put(
    f"{BASE_URL}/budgets/{budget_id}",
    headers=headers,
    json={
        "monthly_limit": 8000,
    },
)

print(update_budget_response.status_code)
pprint(update_budget_response.json())


# ---------------- ANALYTICS SUMMARY ----------------
print_section("ANALYTICS SUMMARY")

summary_response = requests.get(
    f"{BASE_URL}/analytics/summary",
    headers=headers,
)

print(summary_response.status_code)
pprint(summary_response.json())


# ---------------- MONTHLY TREND ----------------
print_section("MONTHLY TREND")

monthly_response = requests.get(
    f"{BASE_URL}/analytics/monthly-trend",
    headers=headers,
)

print(monthly_response.status_code)
pprint(monthly_response.json())


# ---------------- CATEGORY BREAKDOWN ----------------
print_section("CATEGORY BREAKDOWN")

category_breakdown_response = requests.get(
    f"{BASE_URL}/analytics/by-category",
    headers=headers,
)

print(category_breakdown_response.status_code)
pprint(category_breakdown_response.json())


# ---------------- DAILY SPEND ----------------
print_section("DAILY SPEND")

daily_spend_response = requests.get(
    f"{BASE_URL}/analytics/daily-spend",
    headers=headers,
)

print(daily_spend_response.status_code)
pprint(daily_spend_response.json())


# ---------------- INSIGHTS ----------------
print_section("INSIGHTS")

insights_response = requests.get(
    f"{BASE_URL}/insights/",
    headers=headers,
)

print(insights_response.status_code)
pprint(insights_response.json())


# ---------------- DELETE TRANSACTION ----------------
print_section("DELETE TRANSACTION")

delete_transaction_response = requests.delete(
    f"{BASE_URL}/transactions/{transaction_id}",
    headers=headers,
)

print(delete_transaction_response.status_code)


# ---------------- DELETE BUDGET ----------------
print_section("DELETE BUDGET")

delete_budget_response = requests.delete(
    f"{BASE_URL}/budgets/{budget_id}",
    headers=headers,
)

print(delete_budget_response.status_code)


print_section("ALL TESTS FINISHED")
