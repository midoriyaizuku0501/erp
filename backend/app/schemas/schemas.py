from datetime import date
from decimal import Decimal
from typing import Optional

from pydantic import BaseModel


class ItemCreate(BaseModel):
    item_name: str
    unit: str = "Kg"


class ItemOut(BaseModel):
    item_id: int
    item_name: str
    unit: str

    class Config:
        from_attributes = True


class PurchaseCreate(BaseModel):
    purchase_date: date
    supplier_name: Optional[str] = None
    item_id: int
    qty: Decimal
    rate: Decimal


class PurchaseOut(BaseModel):
    purchase_id: int
    purchase_date: date
    supplier_name: Optional[str]
    item_id: int
    item_name: Optional[str] = None
    qty: Decimal
    rate: Decimal
    amount: Decimal
    remaining_qty: Decimal

    class Config:
        from_attributes = True


class SaleCreate(BaseModel):
    sale_date: date
    customer_name: Optional[str] = None
    item_id: int
    qty: Decimal
    sale_rate: Decimal


class SaleOut(BaseModel):
    sale_id: int
    sale_date: date
    customer_name: Optional[str]
    item_id: int
    item_name: Optional[str] = None
    qty: Decimal
    sale_rate: Decimal
    amount: Decimal

    class Config:
        from_attributes = True


class CapitalSet(BaseModel):
    opening_capital: Decimal
