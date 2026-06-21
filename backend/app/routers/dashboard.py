from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Purchase, Sale, SaleAllocation, Capital, Item

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])

ZERO = Decimal("0")


@router.get("")
def get_dashboard(db: Session = Depends(get_db)):
    opening_capital = (
        db.query(Capital.opening_capital).order_by(Capital.id.asc()).first()
    )
    opening_capital = opening_capital[0] if opening_capital else ZERO

    total_purchase = db.query(func.coalesce(func.sum(Purchase.amount), ZERO)).scalar()
    total_sales = db.query(func.coalesce(func.sum(Sale.amount), ZERO)).scalar()

    current_stock_value = db.query(
        func.coalesce(func.sum(Purchase.remaining_qty * Purchase.rate), ZERO)
    ).scalar()

    total_profit = db.query(
        func.coalesce(func.sum(SaleAllocation.profit), ZERO)
    ).scalar()
    total_cost = db.query(
        func.coalesce(func.sum(SaleAllocation.cost_amount), ZERO)
    ).scalar()

    cash_balance = opening_capital + total_sales - total_purchase
    current_capital = cash_balance + current_stock_value
    total_profit_pct = (total_profit / total_cost * 100) if total_cost > 0 else ZERO

    total_stock_qty = db.query(
        func.coalesce(func.sum(Purchase.remaining_qty), ZERO)
    ).scalar()

    active_items = (
        db.query(Purchase.item_id)
        .group_by(Purchase.item_id)
        .having(func.sum(Purchase.remaining_qty) > 0)
        .count()
    )
    items_with_purchases = (
        db.query(Purchase.item_id).distinct().count()
    )
    sold_out_items = items_with_purchases - active_items

    avg_holding_days = db.query(func.avg(SaleAllocation.holding_days)).scalar() or ZERO
    avg_profit_pct = db.query(func.avg(SaleAllocation.profit_pct)).scalar() or ZERO

    monthly_returns = db.query(SaleAllocation.profit_pct, SaleAllocation.holding_days).all()
    if monthly_returns:
        monthly_vals = [
            (pct * 30 / Decimal(max(days, 1))) for pct, days in monthly_returns
        ]
        avg_monthly_return = sum(monthly_vals, ZERO) / len(monthly_vals)
    else:
        avg_monthly_return = ZERO

    top_items = (
        db.query(Item.item_name, func.sum(SaleAllocation.profit).label("total_profit"))
        .join(Sale, Sale.sale_id == SaleAllocation.sale_id)
        .join(Item, Item.item_id == Sale.item_id)
        .group_by(Item.item_name)
        .order_by(func.sum(SaleAllocation.profit).desc())
        .limit(10)
        .all()
    )

    return {
        "capital_summary": {
            "opening_capital": opening_capital,
            "total_purchase_value": total_purchase,
            "total_sales_value": total_sales,
            "available_cash_balance": cash_balance,
            "current_stock_value": current_stock_value,
            "current_capital": current_capital,
            "total_profit": total_profit,
            "total_profit_pct": total_profit_pct,
        },
        "inventory_summary": {
            "total_stock_qty": total_stock_qty,
            "active_items": active_items,
            "sold_out_items": sold_out_items,
        },
        "performance_metrics": {
            "avg_holding_days": round(float(avg_holding_days), 1),
            "avg_profit_pct": round(float(avg_profit_pct), 2),
            "avg_monthly_return_pct": round(float(avg_monthly_return), 2),
        },
        "top_profitable_items": [
            {"item_name": name, "total_profit": profit} for name, profit in top_items
        ],
    }
