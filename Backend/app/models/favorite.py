from sqlalchemy import Column, BigInteger, ForeignKey
from sqlalchemy.orm import relationship
from app.core.database import Base

class UserFavorite(Base):
    __tablename__ = "user_favorites"

    user_id = Column(BigInteger, ForeignKey("users.id"), primary_key=True)
    product_id = Column(BigInteger, ForeignKey("products.id"), primary_key=True)

    # Relationships
    user = relationship("User", back_populates="favorites")
    product = relationship("Product", back_populates="favorites")