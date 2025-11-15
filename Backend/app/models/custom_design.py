from sqlalchemy import Column, BigInteger, String, Text, DateTime, Numeric, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class CustomDesign(Base):
    __tablename__ = "custom_designs"

    id = Column(BigInteger, primary_key=True, index=True)
    user_id = Column(BigInteger, ForeignKey("users.id"))
    base_product_id = Column(BigInteger, ForeignKey("products.id"))
    variant_id = Column(BigInteger, ForeignKey("product_variants.id"))
    title = Column(String(255))
    description = Column(Text)
    file_url = Column(Text)
    preview_url = Column(Text)
    extra_price = Column(Numeric(10, 2), nullable=False, default=0)
    status = Column(String(30), nullable=False, default="PENDING")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    user = relationship("User", back_populates="custom_designs")
    base_product = relationship("Product")
    variant = relationship("ProductVariant")