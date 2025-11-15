from sqlalchemy import Column, BigInteger, String, DateTime, Numeric, Integer, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Order(Base):
    __tablename__ = "orders"

    id = Column(BigInteger, primary_key=True, index=True)
    order_number = Column(String(50), unique=True, nullable=False)
    user_id = Column(BigInteger, ForeignKey("users.id"), nullable=True)
    status = Column(String(30), nullable=False, default="NEW")
    total_amount = Column(Numeric(10, 2), nullable=False)
    items_amount = Column(Numeric(10, 2), nullable=False)
    shipping_cost = Column(Numeric(10, 2), nullable=False, default=0)
    payment_method = Column(String(30), nullable=False)
    shipping_method = Column(String(30), nullable=False)
    parcel_locker_id = Column(BigInteger, ForeignKey("parcel_lockers.id"))
    shipping_address_id = Column(BigInteger, ForeignKey("order_addresses.id"))
    billing_address_id = Column(BigInteger, ForeignKey("order_addresses.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order")
    addresses = relationship(
        "OrderAddress",
        back_populates="order",
        foreign_keys="OrderAddress.order_id",
    )
    parcel_locker = relationship("ParcelLocker")
    payment = relationship("Payment", back_populates="order", uselist=False)

class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(BigInteger, primary_key=True, index=True)
    order_id = Column(BigInteger, ForeignKey("orders.id"))
    product_id = Column(BigInteger, ForeignKey("products.id"))
    variant_id = Column(BigInteger, ForeignKey("product_variants.id"))
    product_name = Column(String(255), nullable=False)
    variant_description = Column(String(255))
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Numeric(10, 2), nullable=False)
    total_price = Column(Numeric(10, 2), nullable=False)

    # Relationships
    order = relationship("Order", back_populates="items")
    product = relationship("Product")
    variant = relationship("ProductVariant")

class OrderAddress(Base):
    __tablename__ = "order_addresses"

    id = Column(BigInteger, primary_key=True, index=True)
    order_id = Column(BigInteger, ForeignKey("orders.id"))
    type = Column(String(20), nullable=False)
    first_name = Column(String(100))
    last_name = Column(String(100))
    street = Column(String(255))
    postal_code = Column(String(20))
    city = Column(String(100))
    country = Column(String(100))

    # Relationships
    order = relationship(
        "Order",
        back_populates="addresses",
        foreign_keys=[order_id],
    )