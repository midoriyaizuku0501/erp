from decimal import Decimal

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.models import Capital
from app.schemas.schemas import CapitalSet

router = APIRouter(prefix="/api/capital", tags=["capital"])


@router.get("")
def get_capital(db: Session = Depends(get_db)):
    row = db.query(Capital).order_by(Capital.id.asc()).first()
    return {"opening_capital": row.opening_capital if row else Decimal("0")}


@router.put("")
def set_capital(payload: CapitalSet, db: Session = Depends(get_db)):
    row = db.query(Capital).order_by(Capital.id.asc()).first()
    if row:
        row.opening_capital = payload.opening_capital
    else:
        row = Capital(opening_capital=payload.opening_capital)
        db.add(row)
    db.commit()
    return {"opening_capital": row.opening_capital}
