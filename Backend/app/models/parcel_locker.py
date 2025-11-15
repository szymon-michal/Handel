from sqlalchemy import Column, BigInteger, String, Numeric, Boolean
from app.core.database import Base

class ParcelLocker(Base):
    __tablename__ = "parcel_lockers"

    id = Column(BigInteger, primary_key=True, index=True)
    provider = Column(String(50), nullable=False)
    locker_code = Column(String(50), nullable=False)
    name = Column(String(255), nullable=False)
    street = Column(String(255))
    postal_code = Column(String(20))
    city = Column(String(100))
    lat = Column(Numeric(9, 6))
    lng = Column(Numeric(9, 6))
    active = Column(Boolean, nullable=False, default=True)