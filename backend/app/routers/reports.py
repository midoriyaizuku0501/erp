from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Purchase, Sale, SaleAllocation, Item

router = APIRouter(prefix="/api/reports", tags=["reports"])

ZERO = Decimal("0")


@router.get("/stock")
def stock_report(db: Session = Depends(get_db)):
    items = db.query(Item).order_by(Item.item_name.asc()).all()
    results = []
    for item in items:
        purchased_qty = (
            db.query(func.coalesce(func.sum(Purchase.qty), ZERO))
            .filter(Purchase.item_id == item.item_id)
            .scalar()
        )
        if purchased_qty == 0:
            continue

        sold_qty = (
            db.query(func.coalesce(func.sum(Sale.qty), ZERO))
            .filter(Sale.item_id == item.item_id)
            .scalar()
        )
        balance_qty = purchased_qty - sold_qty

        remaining_lots = (
            db.query(Purchase.remaining_qty, Purchase.rate)
            .filter(Purchase.item_id == item.item_id, Purchase.remaining_qty > 0)
            .all()
        )
        stock_value = sum((q * r for q, r in remaining_lots), ZERO)
        avg_cost = (stock_value / balance_qty) if balance_qty > 0 else ZERO

        results.append(
            {
                "item_name": item.item_name,
                "purchased_qty": purchased_qty,
                "sold_qty": sold_qty,
                "balance_qty": balance_qty,
                "avg_cost": round(avg_cost, 2),
                "current_stock_value": round(stock_value, 2),
                "status": "In Stock" if balance_qty > 0 else "Sold Out",
            }
        )
    return results


@router.get("/item-wise-profit")
def item_wise_profit_report(db: Session = Depends(get_db)):
    rows = (
        db.query(
            Item.item_name,
            func.sum(SaleAllocation.profit).label("total_profit"),
            func.sum(SaleAllocation.cost_amount).label("total_cost"),
            func.avg(SaleAllocation.holding_days).label("avg_holding_days"),
        )
        .join(Sale, Sale.sale_id == SaleAllocation.sale_id)
        .join(Item, Item.item_id == Sale.item_id)
        .group_by(Item.item_name)
        .order_by(func.sum(SaleAllocation.profit).desc())
        .all()
    )

    results = []
    for item_name, total_profit, total_cost, avg_holding_days in rows:
        profit_pct = (total_profit / total_cost * 100) if total_cost > 0 else ZERO
        monthly_return = (
            (profit_pct * 30 / Decimal(avg_holding_days)) if avg_holding_days else ZERO
        )
        results.append(
            {
                "item_name": item_name,
                "total_profit": round(total_profit, 2),
                "profit_pct": round(profit_pct, 2),
                "avg_holding_days": round(float(avg_holding_days or 0), 1),
                "monthly_return_pct": round(monthly_return, 2),
            }
        )
    return results


@router.get("/monthly-profit")
def monthly_profit_report(db: Session = Depends(get_db)):
    purchase_rows = (
        db.query(
            func.to_char(Purchase.purchase_date, "YYYY-MM").label("month"),
            func.sum(Purchase.amount).label("purchase_amount"),
        )
        .group_by("month")
        .all()
    )
    sales_rows = (
        db.query(
            func.to_char(Sale.sale_date, "YYYY-MM").label("month"),
            func.sum(Sale.amount).label("sales_amount"),
        )
        .group_by("month")
        .all()
    )
    profit_rows = (
        db.query(
            func.to_char(SaleAllocation.sale_date, "YYYY-MM").label("month"),
            func.sum(SaleAllocation.profit).label("profit"),
        )
        .group_by("month")
        .all()
    )

    months = {}
    for month, amount in purchase_rows:
        months.setdefault(month, {"purchase": ZERO, "sales": ZERO, "profit": ZERO})
        months[month]["purchase"] = amount
    for month, amount in sales_rows:
        months.setdefault(month, {"purchase": ZERO, "sales": ZERO, "profit": ZERO})
        months[month]["sales"] = amount
    for month, profit in profit_rows:
        months.setdefault(month, {"purchase": ZERO, "sales": ZERO, "profit": ZERO})
        months[month]["profit"] = profit

    return [
        {"month": month, **values}
        for month, values in sorted(months.items())
    ]
