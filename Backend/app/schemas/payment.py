from pydantic import BaseModel
from typing import Optional
from decimal import Decimal
from datetime import datetime

class PaymentInit(BaseModel):
    orderNumber: str
    paymentMethod: str
    provider: str
    blikCode: Optional[str] = None

class PaymentInitResponse(BaseModel):
    id: int
    orderNumber: str
    status: str
    amount: Decimal
    currency: str
    provider: str
    paymentUrl: Optional[str]

class PaymentStatusResponse(BaseModel):
    orderNumber: str
    status: str
    amount: Decimal
    provider: str
    providerPaymentId: Optional[str]
    createdAt: datetime

    class Config:
        from_attributes = True