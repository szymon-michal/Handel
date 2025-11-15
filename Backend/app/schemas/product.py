from pydantic import BaseModel, Field
from typing import Optional, List
from decimal import Decimal
from datetime import datetime

class ProductVariantResponse(BaseModel):
    id: int
    sku: str
    widthMm: int
    heightMm: int
    orientation: Optional[str]
    material: Optional[str]
    price: Decimal
    stockQty: int
    maxPrintResolutionDpi: Optional[int]
    active: bool

    class Config:
        from_attributes = True

class ProductImageResponse(BaseModel):
    id: int
    url: str
    altText: Optional[str]
    isMain: bool
    sortOrder: int
    imageType: Optional[str]

    class Config:
        from_attributes = True

class ProductCategoryResponse(BaseModel):
    id: int
    name: str
    slug: str

    class Config:
        from_attributes = True

class ProductListResponse(BaseModel):
    id: int
    sku: str
    name: str
    slug: str
    descShort: Optional[str]
    basePrice: Decimal
    productType: str
    isPersonalizable: bool
    active: bool
    mainImageUrl: Optional[str]
    categories: List[ProductCategoryResponse]
    tags: List[str]

    class Config:
        from_attributes = True

class ProductDetailResponse(BaseModel):
    id: int
    sku: str
    name: str
    slug: str
    description: Optional[str]
    descShort: Optional[str]
    descLong: Optional[str]
    url: Optional[str]
    productType: str
    isPersonalizable: bool
    basePrice: Decimal
    active: bool
    createdAt: datetime
    images: List[ProductImageResponse]
    variants: List[ProductVariantResponse]
    categories: List[ProductCategoryResponse]
    tags: List[str]
    averageRating: Optional[float]
    reviewsCount: int

    class Config:
        from_attributes = True

class ProductListPaginated(BaseModel):
    page: int
    size: int
    totalItems: int
    totalPages: int
    items: List[ProductListResponse]

class VariantList(BaseModel):
    items: List[ProductVariantResponse]