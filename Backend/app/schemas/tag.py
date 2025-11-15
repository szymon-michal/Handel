from pydantic import BaseModel
from typing import List

class TagResponse(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True

class TagList(BaseModel):
    items: List[TagResponse]