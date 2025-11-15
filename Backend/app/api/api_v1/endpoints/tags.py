from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.tag import Tag
from app.schemas.tag import TagList, TagResponse

router = APIRouter()

@router.get("/", response_model=TagList)
def get_tags(db: Session = Depends(get_db)):
    """Get all tags."""
    tags = db.query(Tag).order_by(Tag.name).all()
    
    return TagList(
        items=[
            TagResponse(
                id=tag.id,
                name=tag.name
            ) for tag in tags
        ]
    )