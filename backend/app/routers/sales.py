from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.fifo import allocate_sale_fifo, InsufficientStockError
from app.models.models import Sale, Item, Purchase
from app.schemas.schemas import SaleCreate, SaleOut

router = APIRouter(prefix="/api/sales", tags=["sales"])


@router.get("", response_model=list[SaleOut])
def list_sales(db: Session = Depends(get_db)):
    rows = (
        db.query(Sale, Item.item_name)
        .join(Item, Sale.item_id == Item.item_id)
        .order_by(Sale.sale_date.desc(), Sale.sale_id.desc())
        .all()
    )
    results = []
    for sale, item_name in rows:
        out = SaleOut.model_validate(sale)
        out.item_name = item_name
        results.append(out)
    return results


@router.post("", response_model=SaleOut)
def create_sale(payload: SaleCreate, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.item_id == payload.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if payload.qty <= 0 or payload.sale_rate <= 0:
        raise HTTPException(status_code=400, detail="Qty and rate must be positive")

    available = (
        db.query(Purchase)
        .filter(Purchase.item_id == payload.item_id, Purchase.remaining_qty > 0)
        .with_entities(Purchase.remaining_qty)
        .all()
    )
    total_available = sum((r[0] for r in available), start=0)
    if total_available < payload.qty:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient stock: only {total_available} Kg available for {item.item_name}",
        )

    amount = payload.qty * payload.sale_rate
    sale = Sale(
        sale_date=payload.sale_date,
        customer_name=payload.customer_name,
        item_id=payload.item_id,
        qty=payload.qty,
        sale_rate=payload.sale_rate,
        amount=amount,
    )
    db.add(sale)
    db.flush()  # assign sale_id before FIFO allocation

    try:
        allocate_sale_fifo(db, sale, payload.item_id, payload.qty, payload.sale_rate)
    except InsufficientStockError as exc:
        db.rollback()
        raise HTTPException(status_code=400, detail=str(exc))

    db.commit()
    db.refresh(sale)

    out = SaleOut.model_validate(sale)
    out.item_name = item.item_name
    return out
