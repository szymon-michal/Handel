from pydantic import BaseModel, Field
from typing import Optional, List
from decimal import Decimal
from datetime import datetime

class OrderAddressCreate(BaseModel):
    firstName: str = Field(..., max_length=100)
    lastName: str = Field(..., max_length=100)
    street: str = Field(..., max_length=255)
    postalCode: str = Field(..., max_length=20)
    city: str = Field(..., max_length=100)
    country: str = Field("Polska", max_length=100)

class CheckoutSummaryRequest(BaseModel):
    cartId: int
    shippingMethod: str
    paymentMethod: str
    shippingAddressId: Optional[int] = None
    billingAddressId: Optional[int] = None
    parcelLockerId: Optional[int] = None

class CheckoutSummaryResponse(BaseModel):
    itemsAmount: Decimal
    shippingCost: Decimal
    totalAmount: Decimal
    currency: str = "PLN"
    estimatedDeliveryDate: Optional[str]

class OrderCreate(BaseModel):
    cartId: int
    shippingMethod: str
    paymentMethod: str
    shippingAddress: OrderAddressCreate
    billingAddress: OrderAddressCreate
    parcelLockerId: Optional[int] = None

class OrderItemResponse(BaseModel):
    id: int
    productId: int
    variantId: int
    productName: str
    variantDescription: Optional[str]
    quantity: int
    unitPrice: Decimal
    totalPrice: Decimal
    customDesignId: Optional[int]

    class Config:
        from_attributes = True

class OrderAddressResponse(BaseModel):
    firstName: str
    lastName: str
    street: str
    postalCode: str
    city: str
    country: str

    class Config:
        from_attributes = True

class OrderResponse(BaseModel):
    id: int
    orderNumber: str
    status: str
    userId: Optional[int]
    itemsAmount: Decimal
    shippingCost: Decimal
    totalAmount: Decimal
    paymentMethod: str
    shippingMethod: str
    createdAt: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True

class OrderDetailResponse(OrderResponse):
    shippingAddress: Optional[OrderAddressResponse]
    billingAddress: Optional[OrderAddressResponse]

class OrderListResponse(BaseModel):
    id: int
    orderNumber: str
    status: str
    totalAmount: Decimal
    createdAt: datetime

    class Config:
        from_attributes = True

class OrderListPaginated(BaseModel):
    page: int
    size: int
    totalItems: int
    totalPages: int
    items: List[OrderListResponse]