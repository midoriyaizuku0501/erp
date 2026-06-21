from decimal import Decimal

from sqlalchemy.orm import Session

from app.models.models import Purchase, SaleAllocation


class InsufficientStockError(Exception):
    pass


def allocate_sale_fifo(db: Session, sale, item_id: int, qty: Decimal, sale_rate: Decimal):
    """Consume oldest purchase lots first for the given item and record allocations.

    Mutates `remaining_qty` on consumed purchase lots and inserts one
    SaleAllocation row per lot touched, so profit/holding-day reports
    never need to re-walk purchase history.
    """
    lots = (
        db.query(Purchase)
        .filter(Purchase.item_id == item_id, Purchase.remaining_qty > 0)
        .order_by(Purchase.purchase_date.asc(), Purchase.purchase_id.asc())
        .all()
    )

    available = sum((lot.remaining_qty for lot in lots), Decimal("0"))
    if available < qty:
        raise InsufficientStockError(
            f"Only {available} Kg available for this item, cannot sell {qty} Kg"
        )

    remaining_to_allocate = qty
    for lot in lots:
        if remaining_to_allocate <= 0:
            break

        take_qty = min(lot.remaining_qty, remaining_to_allocate)

        holding_days = (sale.sale_date - lot.purchase_date).days
        cost_amount = take_qty * lot.rate
        sales_amount = take_qty * sale_rate
        profit = sales_amount - cost_amount
        profit_pct = (profit / cost_amount * 100) if cost_amount > 0 else Decimal("0")

        allocation = SaleAllocation(
            sale_id=sale.sale_id,
            purchase_id=lot.purchase_id,
            qty=take_qty,
            cost_rate=lot.rate,
            sale_rate=sale_rate,
            purchase_date=lot.purchase_date,
            sale_date=sale.sale_date,
            holding_days=max(holding_days, 0),
            cost_amount=cost_amount,
            sales_amount=sales_amount,
            profit=profit,
            profit_pct=profit_pct,
        )
        db.add(allocation)

        lot.remaining_qty = lot.remaining_qty - take_qty
        remaining_to_allocate -= take_qty
