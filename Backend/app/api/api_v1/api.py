from fastapi import APIRouter
from app.api.api_v1.endpoints import (
    auth, users, categories, tags, products, cart, 
    orders, payments, custom_designs, parcel_lockers, settings
)

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(categories.router, prefix="/categories", tags=["categories"])
api_router.include_router(tags.router, prefix="/tags", tags=["tags"])
api_router.include_router(products.router, prefix="/products", tags=["products"])
api_router.include_router(cart.router, prefix="/cart", tags=["cart"])
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])
api_router.include_router(orders.router, prefix="/checkout", tags=["checkout"])
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])
api_router.include_router(custom_designs.router, prefix="/custom-designs", tags=["custom-designs"])
api_router.include_router(parcel_lockers.router, prefix="/parcel-lockers", tags=["parcel-lockers"])
api_router.include_router(settings.router, prefix="/settings", tags=["settings"])