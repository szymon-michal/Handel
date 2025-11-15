from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional, List

from app.core.database import get_db
from app.models.category import Category
from app.schemas.category import CategoryResponse, CategoryList

router = APIRouter()

@router.get("/", response_model=CategoryList)
def get_categories(
    parent_id: Optional[int] = Query(None, alias="parentId"),
    db: Session = Depends(get_db)
):
    """Get categories tree or categories by parent."""
    
    # Base query for categories
    if parent_id is not None:
        categories = db.query(Category).filter(
            Category.parent_id == parent_id
        ).order_by(Category.sort_order, Category.name).all()
    else:
        categories = db.query(Category).filter(
            Category.parent_id.is_(None)
        ).order_by(Category.sort_order, Category.name).all()
    
    # Build response with children
    items = []
    for category in categories:
        children = db.query(Category).filter(
            Category.parent_id == category.id
        ).order_by(Category.sort_order, Category.name).all()
        
        category_data = CategoryResponse(
            id=category.id,
            name=category.name,
            slug=category.slug,
            parentId=category.parent_id,
            children=[
                CategoryResponse(
                    id=child.id,
                    name=child.name,
                    slug=child.slug,
                    parentId=child.parent_id,
                    children=[]
                ) for child in children
            ]
        )
        items.append(category_data)
    
    return CategoryList(items=items)