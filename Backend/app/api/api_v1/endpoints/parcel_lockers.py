from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.models.parcel_locker import ParcelLocker
from app.schemas.parcel_locker import ParcelLockerList, ParcelLockerResponse

router = APIRouter()

@router.get("/", response_model=ParcelLockerList)
def get_parcel_lockers(
    provider: Optional[str] = None,
    city: Optional[str] = None,
    postal_code: Optional[str] = Query(None, alias="postalCode"),
    active: Optional[bool] = True,
    db: Session = Depends(get_db)
):
    """Get parcel lockers with filtering."""
    query = db.query(ParcelLocker)
    
    if provider:
        query = query.filter(ParcelLocker.provider == provider.upper())
    
    if city:
        query = query.filter(ParcelLocker.city.ilike(f"%{city}%"))
    
    if postal_code:
        query = query.filter(ParcelLocker.postal_code == postal_code)
    
    if active is not None:
        query = query.filter(ParcelLocker.active == active)
    
    lockers = query.order_by(ParcelLocker.name).all()
    
    return ParcelLockerList(
        items=[
            ParcelLockerResponse(
                id=locker.id,
                provider=locker.provider,
                lockerCode=locker.locker_code,
                name=locker.name,
                street=locker.street,
                postalCode=locker.postal_code,
                city=locker.city,
                lat=locker.lat,
                lng=locker.lng,
                active=locker.active
            ) for locker in lockers
        ]
    )