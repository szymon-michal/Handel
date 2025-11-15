from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from decimal import Decimal

from app.core.database import get_db
from app.models.setting import Setting

router = APIRouter()

@router.get("/public")
def get_public_settings(db: Session = Depends(get_db)):
    """Get public settings."""
    # In a real implementation, you would fetch from database
    # For now, return hardcoded values
    settings = db.query(Setting).all()
    settings_dict = {s.key: s.value for s in settings}
    
    return {
        "freeShippingThreshold": float(settings_dict.get("free_shipping_threshold", "200.00")),
        "currency": settings_dict.get("currency", "PLN"),
        "supportEmail": settings_dict.get("support_email", "support@dekorillo.pl")
    }