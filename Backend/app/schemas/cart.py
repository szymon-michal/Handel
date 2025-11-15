from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime

class CartItemCreate(BaseModel):
    productId: int
    variantId: int
    quantity: int

class CartItemUpdate(BaseModel):
    quantity: int

class CartItemResponse(BaseModel):
    id: int
    productId: int
    variantId: int
    productName: str
    variantDescription: str
    quantity: int
    unitPrice: Decimal
    totalPrice: Decimal

    class Config:
        from_attributes = True

class CartCreate(BaseModel):
    sessionId: Optional[str] = None

class CartResponse(BaseModel):
    id: int
    items: List[CartItemResponse]
    itemsAmount: Decimal
    shippingCostEstimate: Decimal
    totalAmount: Decimal
    updatedAt: datetime

    class Config:
        from_attributes = True

class CartMerge(BaseModel):
    guestCartToken: str