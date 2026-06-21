from sqlalchemy import Column, Integer, String, Numeric, Date, ForeignKey
from sqlalchemy.orm import relationship

from app.core.database import Base


class Item(Base):
    __tablename__ = "items"

    item_id = Column(Integer, primary_key=True)
    item_name = Column(String(100), unique=True, nullable=False)
    unit = Column(String(20), default="Kg")

    purchases = relationship("Purchase", back_populates="item")
    sales = relationship("Sale", back_populates="item")


class Purchase(Base):
    __tablename__ = "purchases"

    purchase_id = Column(Integer, primary_key=True)
    purchase_date = Column(Date, nullable=False)
    supplier_name = Column(String(150))
    item_id = Column(Integer, ForeignKey("items.item_id"), nullable=False)
    qty = Column(Numeric(12, 2), nullable=False)
    rate = Column(Numeric(12, 2), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)
    remaining_qty = Column(Numeric(12, 2), nullable=False)

    item = relationship("Item", back_populates="purchases")


class Sale(Base):
    __tablename__ = "sales"

    sale_id = Column(Integer, primary_key=True)
    sale_date = Column(Date, nullable=False)
    customer_name = Column(String(150))
    item_id = Column(Integer, ForeignKey("items.item_id"), nullable=False)
    qty = Column(Numeric(12, 2), nullable=False)
    sale_rate = Column(Numeric(12, 2), nullable=False)
    amount = Column(Numeric(12, 2), nullable=False)

    item = relationship("Item", back_populates="sales")
    allocations = relationship("SaleAllocation", back_populates="sale")


class SaleAllocation(Base):
    """Records which purchase lot(s) a sale was matched against under FIFO."""

    __tablename__ = "sale_allocations"

    id = Column(Integer, primary_key=True)
    sale_id = Column(Integer, ForeignKey("sales.sale_id"), nullable=False)
    purchase_id = Column(Integer, ForeignKey("purchases.purchase_id"), nullable=False)
    qty = Column(Numeric(12, 2), nullable=False)
    cost_rate = Column(Numeric(12, 2), nullable=False)
    sale_rate = Column(Numeric(12, 2), nullable=False)
    purchase_date = Column(Date, nullable=False)
    sale_date = Column(Date, nullable=False)
    holding_days = Column(Integer, nullable=False)
    cost_amount = Column(Numeric(14, 2), nullable=False)
    sales_amount = Column(Numeric(14, 2), nullable=False)
    profit = Column(Numeric(14, 2), nullable=False)
    profit_pct = Column(Numeric(8, 2), nullable=False)

    sale = relationship("Sale", back_populates="allocations")
    purchase = relationship("Purchase")


class Capital(Base):
    __tablename__ = "capital"

    id = Column(Integer, primary_key=True)
    opening_capital = Column(Numeric(15, 2), nullable=False)
