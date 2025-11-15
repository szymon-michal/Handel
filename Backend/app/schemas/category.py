from pydantic import BaseModel
from typing import Optional, List

class CategoryResponse(BaseModel):
    id: int
    name: str
    slug: str
    parentId: Optional[int]
    children: Optional[List["CategoryResponse"]] = []

    class Config:
        from_attributes = True

class CategoryList(BaseModel):
    items: List[CategoryResponse]

# This is needed for the recursive reference
CategoryResponse.model_rebuild()