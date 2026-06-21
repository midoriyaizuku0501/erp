from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Purchase, Item
from app.schemas.schemas import PurchaseCreate, PurchaseOut

router = APIRouter(prefix="/api/purchases", tags=["purchases"])


@router.get("", response_model=list[PurchaseOut])
def list_purchases(db: Session = Depends(get_db)):
    rows = (
        db.query(Purchase, Item.item_name)
        .join(Item, Purchase.item_id == Item.item_id)
        .order_by(Purchase.purchase_date.desc(), Purchase.purchase_id.desc())
        .all()
    )
    results = []
    for purchase, item_name in rows:
        out = PurchaseOut.model_validate(purchase)
        out.item_name = item_name
        results.append(out)
    return results


@router.post("", response_model=PurchaseOut)
def create_purchase(payload: PurchaseCreate, db: Session = Depends(get_db)):
    item = db.query(Item).filter(Item.item_id == payload.item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    if payload.qty <= 0 or payload.rate <= 0:
        raise HTTPException(status_code=400, detail="Qty and rate must be positive")

    amount = payload.qty * payload.rate
    purchase = Purchase(
        purchase_date=payload.purchase_date,
        supplier_name=payload.supplier_name,
        item_id=payload.item_id,
        qty=payload.qty,
        rate=payload.rate,
        amount=amount,
        remaining_qty=payload.qty,
    )
    db.add(purchase)
    db.commit()
    db.refresh(purchase)

    out = PurchaseOut.model_validate(purchase)
    out.item_name = item.item_name
    return out
