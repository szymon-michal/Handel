from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security import verify_password, get_password_hash
from app.models.user import User
from app.models.address import UserAddress
from app.models.favorite import UserFavorite
from app.models.product import Product, ProductImage
from app.schemas.user import UserUpdate, ChangePassword, UserResponse
from app.schemas.address import (
    AddressCreate, AddressUpdate, AddressResponse, AddressList
)
from app.api.deps import get_current_user

router = APIRouter()

@router.patch("/my-account", response_model=UserResponse)
def update_my_account(
    user_update: UserUpdate, 
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update current user's account information."""
    if user_update.firstName is not None:
        current_user.first_name = user_update.firstName
    if user_update.lastName is not None:
        current_user.last_name = user_update.lastName
    if user_update.phone is not None:
        current_user.phone = user_update.phone
    
    db.commit()
    db.refresh(current_user)
    
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        firstName=current_user.first_name,
        lastName=current_user.last_name,
        phone=current_user.phone
    )

@router.post("/my-account/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(
    password_data: ChangePassword,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Change current user's password."""
    if not verify_password(password_data.currentPassword, current_user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Current password is incorrect"
        )
    
    current_user.password_hash = get_password_hash(password_data.newPassword)
    db.commit()

# Address endpoints
@router.get("/my-account/addresses", response_model=AddressList)
def get_my_addresses(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get current user's addresses."""
    addresses = db.query(UserAddress).filter(
        UserAddress.user_id == current_user.id
    ).order_by(UserAddress.created_at.desc()).all()
    
    return AddressList(
        items=[
            AddressResponse(
                id=addr.id,
                label=addr.label,
                firstName=addr.first_name,
                lastName=addr.last_name,
                street=addr.street,
                postalCode=addr.postal_code,
                city=addr.city,
                country=addr.country,
                floor=addr.floor,
                companyName=addr.company_name,
                isDefaultShipping=addr.is_default_shipping,
                isDefaultBilling=addr.is_default_billing
            ) for addr in addresses
        ]
    )

@router.post("/my-account/addresses", response_model=AddressResponse, status_code=status.HTTP_201_CREATED)
def create_address(
    address_data: AddressCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new address for current user."""
    # If setting as default, unset other defaults
    if address_data.isDefaultShipping:
        db.query(UserAddress).filter(
            UserAddress.user_id == current_user.id
        ).update({"is_default_shipping": False})
    
    if address_data.isDefaultBilling:
        db.query(UserAddress).filter(
            UserAddress.user_id == current_user.id
        ).update({"is_default_billing": False})
    
    db_address = UserAddress(
        user_id=current_user.id,
        label=address_data.label,
        first_name=address_data.firstName,
        last_name=address_data.lastName,
        street=address_data.street,
        postal_code=address_data.postalCode,
        city=address_data.city,
        country=address_data.country or "Polska",
        floor=address_data.floor,
        company_name=address_data.companyName,
        is_default_shipping=address_data.isDefaultShipping or False,
        is_default_billing=address_data.isDefaultBilling or False
    )
    
    db.add(db_address)
    db.commit()
    db.refresh(db_address)
    
    return AddressResponse(
        id=db_address.id,
        label=db_address.label,
        firstName=db_address.first_name,
        lastName=db_address.last_name,
        street=db_address.street,
        postalCode=db_address.postal_code,
        city=db_address.city,
        country=db_address.country,
        floor=db_address.floor,
        companyName=db_address.company_name,
        isDefaultShipping=db_address.is_default_shipping,
        isDefaultBilling=db_address.is_default_billing
    )

@router.put("/my-account/addresses/{address_id}", response_model=AddressResponse)
def update_address(
    address_id: int,
    address_data: AddressUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an address."""
    address = db.query(UserAddress).filter(
        UserAddress.id == address_id,
        UserAddress.user_id == current_user.id
    ).first()
    
    if not address:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    # If setting as default, unset other defaults
    if address_data.isDefaultShipping:
        db.query(UserAddress).filter(
            UserAddress.user_id == current_user.id,
            UserAddress.id != address_id
        ).update({"is_default_shipping": False})
    
    if address_data.isDefaultBilling:
        db.query(UserAddress).filter(
            UserAddress.user_id == current_user.id,
            UserAddress.id != address_id
        ).update({"is_default_billing": False})
    
    # Update address fields
    address.label = address_data.label
    address.first_name = address_data.firstName
    address.last_name = address_data.lastName
    address.street = address_data.street
    address.postal_code = address_data.postalCode
    address.city = address_data.city
    address.country = address_data.country or "Polska"
    address.floor = address_data.floor
    address.company_name = address_data.companyName
    address.is_default_shipping = address_data.isDefaultShipping or False
    address.is_default_billing = address_data.isDefaultBilling or False
    
    db.commit()
    db.refresh(address)
    
    return AddressResponse(
        id=address.id,
        label=address.label,
        firstName=address.first_name,
        lastName=address.last_name,
        street=address.street,
        postalCode=address.postal_code,
        city=address.city,
        country=address.country,
        floor=address.floor,
        companyName=address.company_name,
        isDefaultShipping=address.is_default_shipping,
        isDefaultBilling=address.is_default_billing
    )

@router.delete("/my-account/addresses/{address_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_address(
    address_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an address."""
    result = db.query(UserAddress).filter(
        UserAddress.id == address_id,
        UserAddress.user_id == current_user.id
    ).delete()
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Address not found"
        )
    
    db.commit()

# Favorites endpoints
@router.get("/my-account/favorites")
def get_my_favorites(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get current user's favorite products."""
    favorites = db.query(UserFavorite).join(Product).join(ProductImage).filter(
        UserFavorite.user_id == current_user.id,
        ProductImage.is_main == True
    ).all()
    
    items = []
    for fav in favorites:
        main_image = db.query(ProductImage).filter(
            ProductImage.product_id == fav.product_id,
            ProductImage.is_main == True
        ).first()
        
        items.append({
            "productId": fav.product.id,
            "slug": fav.product.slug,
            "name": fav.product.name,
            "mainImageUrl": main_image.url if main_image else None,
            "basePrice": float(fav.product.base_price)
        })
    
    return {"items": items}

@router.post("/my-account/favorites", status_code=status.HTTP_201_CREATED)
def add_favorite(
    favorite_data: dict,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Add product to favorites."""
    product_id = favorite_data.get("productId")
    
    # Check if product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Add to favorites (ignore if already exists)
    existing = db.query(UserFavorite).filter(
        UserFavorite.user_id == current_user.id,
        UserFavorite.product_id == product_id
    ).first()
    
    if not existing:
        db_favorite = UserFavorite(
            user_id=current_user.id,
            product_id=product_id
        )
        db.add(db_favorite)
        db.commit()
    
    return {"productId": product_id}

@router.delete("/my-account/favorites/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_favorite(
    product_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Remove product from favorites."""
    db.query(UserFavorite).filter(
        UserFavorite.user_id == current_user.id,
        UserFavorite.product_id == product_id
    ).delete()
    
    db.commit()