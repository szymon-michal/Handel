from pydantic import BaseModel
from typing import List, Optional
from decimal import Decimal

class ParcelLockerResponse(BaseModel):
    id: int
    provider: str
    lockerCode: str
    name: str
    street: Optional[str]
    postalCode: Optional[str]
    city: Optional[str]
    lat: Optional[Decimal]
    lng: Optional[Decimal]
    active: bool

    class Config:
        from_attributes = True

class ParcelLockerList(BaseModel):
    items: List[ParcelLockerResponse]