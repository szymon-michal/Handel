from pydantic import BaseModel, Field
from typing import Optional

class AddressCreate(BaseModel):
    label: Optional[str] = Field(None, max_length=100)
    firstName: str = Field(..., max_length=100)
    lastName: str = Field(..., max_length=100)
    street: str = Field(..., max_length=255)
    postalCode: str = Field(..., max_length=20)
    city: str = Field(..., max_length=100)
    country: Optional[str] = Field("Polska", max_length=100)
    floor: Optional[str] = Field(None, max_length=20)
    companyName: Optional[str] = Field(None, max_length=255)
    isDefaultShipping: Optional[bool] = False
    isDefaultBilling: Optional[bool] = False

class AddressUpdate(AddressCreate):
    pass

class AddressResponse(BaseModel):
    id: int
    label: Optional[str]
    firstName: str
    lastName: str
    street: str
    postalCode: str
    city: str
    country: str
    floor: Optional[str]
    companyName: Optional[str]
    isDefaultShipping: bool
    isDefaultBilling: bool

    class Config:
        from_attributes = True

class AddressList(BaseModel):
    items: list[AddressResponse]