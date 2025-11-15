from pydantic import BaseModel
from typing import Optional, List
from decimal import Decimal
from datetime import datetime

class CustomDesignCreate(BaseModel):
    baseProductId: int
    variantId: int
    title: str
    description: str
    fileUrl: str

class CustomDesignUpdate(BaseModel):
    status: Optional[str] = None
    previewUrl: Optional[str] = None
    extraPrice: Optional[Decimal] = None

class CustomDesignResponse(BaseModel):
    id: int
    baseProductId: int
    variantId: int
    title: str
    description: str
    fileUrl: str
    previewUrl: Optional[str]
    extraPrice: Decimal
    status: str
    createdAt: datetime

    class Config:
        from_attributes = True

class CustomDesignList(BaseModel):
    items: List[CustomDesignResponse]