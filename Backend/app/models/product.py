from sqlalchemy import Column, BigInteger, String, Text, Numeric, Boolean, DateTime, Integer, ForeignKey, LargeBinary
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.core.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(BigInteger, primary_key=True, index=True)
    sku = Column(String(100), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    slug = Column(String(255), unique=True, nullable=False, index=True)
    description = Column(Text)
    desc_short = Column(Text)
    desc_long = Column(Text)
    url = Column(Text)
    product_type = Column(String(50), nullable=False)
    is_personalizable = Column(Boolean, nullable=False, default=False)
    base_price = Column(Numeric(10, 2), nullable=False)
    active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    # Relationships
    variants = relationship("ProductVariant", back_populates="product")
    images = relationship("ProductImage", back_populates="product")
    categories = relationship("ProductCategory", back_populates="product")
    tags = relationship("ProductTag", back_populates="product")
    reviews = relationship("ProductReview", back_populates="product")
    favorites = relationship("UserFavorite", back_populates="product")

class ProductVariant(Base):
    __tablename__ = "product_variants"

    id = Column(BigInteger, primary_key=True, index=True)
    product_id = Column(BigInteger, ForeignKey("products.id"))
    sku = Column(String(100), unique=True, nullable=False)
    width_mm = Column(Integer, nullable=False)
    height_mm = Column(Integer, nullable=False)
    orientation = Column(String(20))
    material = Column(String(50))
    price = Column(Numeric(10, 2), nullable=False)
    stock_qty = Column(Integer, nullable=False, default=0)
    max_print_resolution_dpi = Column(Integer)
    active = Column(Boolean, nullable=False, default=True)

    # Relationships
    product = relationship("Product", back_populates="variants")

class ProductImage(Base):
    __tablename__ = "product_images"

    id = Column(BigInteger, primary_key=True, index=True)
    product_id = Column(BigInteger, ForeignKey("products.id"))
    url = Column(Text, nullable=False)
    img_data = Column(LargeBinary)
    alt_text = Column(String(255))
    is_main = Column(Boolean, nullable=False, default=False)
    sort_order = Column(Integer, nullable=False, default=0)
    image_type = Column(String(50))

    # Relationships
    product = relationship("Product", back_populates="images")

class ProductCategory(Base):
    __tablename__ = "product_categories"

    product_id = Column(BigInteger, ForeignKey("products.id"), primary_key=True)
    category_id = Column(BigInteger, ForeignKey("categories.id"), primary_key=True)

    # Relationships
    product = relationship("Product", back_populates="categories")
    category = relationship("Category", back_populates="products")

class ProductTag(Base):
    __tablename__ = "product_tags"

    product_id = Column(BigInteger, ForeignKey("products.id"), primary_key=True)
    tag_id = Column(BigInteger, ForeignKey("tags.id"), primary_key=True)

    # Relationships
    product = relationship("Product", back_populates="tags")
    tag = relationship("Tag", back_populates="products")