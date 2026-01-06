from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from decimal import Decimal
from app.models.custom_design import CustomDesign
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.schemas.custom_design import (
    CustomDesignCreate, CustomDesignUpdate, CustomDesignResponse, CustomDesignList
)
from app.api.deps import get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=CustomDesignList)
def get_my_custom_designs(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get current user's custom designs."""
    designs = db.query(CustomDesign).filter(
        CustomDesign.user_id == current_user.id
    ).order_by(CustomDesign.created_at.desc()).all()
    
    return CustomDesignList(
        items=[
            CustomDesignResponse(
                id=design.id,
                baseProductId=design.base_product_id,
                variantId=design.variant_id,
                title=design.title,
                description=design.description,
                fileUrl=design.file_url,
                previewUrl=design.preview_url,
                extraPrice=design.extra_price,
                status=design.status,
                createdAt=design.created_at
            ) for design in designs
        ]
    )

@router.post("/", response_model=CustomDesignResponse, status_code=status.HTTP_201_CREATED)
def create_custom_design(
    design_data: CustomDesignCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new custom design."""
    # Resolve base product / variant fallback if not provided
    base_product_id = design_data.baseProductId
    variant_id = design_data.variantId
    if base_product_id is None or variant_id is None:
        variant = db.query(ProductVariant).order_by(ProductVariant.id).first()
        if not variant:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="No product variant available for custom design")
        base_product_id = base_product_id or variant.product_id
        variant_id = variant_id or variant.id

    db_design = CustomDesign(
        user_id=current_user.id,
        base_product_id=base_product_id,
        variant_id=variant_id,
        title=design_data.title,
        description=design_data.description,
        file_url=design_data.fileUrl or "uploaded-later",
        extra_price=40.00,  # Default extra price
        status="PENDING"
    )
    
    db.add(db_design)
    db.commit()
    db.refresh(db_design)

    # Add a pending quote item to the user's cart
    # Resolve or create cart
    cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    if not cart:
        cart = Cart(user_id=current_user.id)
        db.add(cart)
        db.commit()
        db.refresh(cart)

    # Create a zero-priced pending item linked to the custom design
    cart_item = CartItem(
        cart_id=cart.id,
        product_id=base_product_id,
        variant_id=variant_id,
        quantity=1,
        unit_price=Decimal("0"),
        custom_design_id=db_design.id,
        status="PENDING_QUOTE"
    )
    db.add(cart_item)
    db.commit()
    db.refresh(cart_item)
    
    return CustomDesignResponse(
        id=db_design.id,
        baseProductId=db_design.base_product_id,
        variantId=db_design.variant_id,
        title=db_design.title,
        description=db_design.description,
        fileUrl=db_design.file_url,
        previewUrl=db_design.preview_url,
        extraPrice=db_design.extra_price,
        status=db_design.status,
        createdAt=db_design.created_at
    )

@router.get("/{design_id}", response_model=CustomDesignResponse)
def get_custom_design(
    design_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get custom design details."""
    design = db.query(CustomDesign).filter(
        CustomDesign.id == design_id,
        CustomDesign.user_id == current_user.id
    ).first()
    
    if not design:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Custom design not found"
        )
    
    return CustomDesignResponse(
        id=design.id,
        baseProductId=design.base_product_id,
        variantId=design.variant_id,
        title=design.title,
        description=design.description,
        fileUrl=design.file_url,
        previewUrl=design.preview_url,
        extraPrice=design.extra_price,
        status=design.status,
        createdAt=design.created_at
    )

@router.patch("/{design_id}", response_model=CustomDesignResponse)
def update_custom_design(
    design_id: int,
    design_update: CustomDesignUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update custom design (admin use)."""
    design = db.query(CustomDesign).filter(CustomDesign.id == design_id).first()
    
    if not design:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Custom design not found"
        )
    
    # Only allow admin to update status and preview
    if current_user.role == "ADMIN":
        if design_update.status is not None:
            design.status = design_update.status
        if design_update.previewUrl is not None:
            design.preview_url = design_update.previewUrl
        if design_update.extraPrice is not None:
            design.extra_price = design_update.extraPrice
    else:
        # Regular users can only update their own designs and limited fields
        if design.user_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Not enough permissions"
            )
    
    db.commit()
    db.refresh(design)
    
    return CustomDesignResponse(
        id=design.id,
        baseProductId=design.base_product_id,
        variantId=design.variant_id,
        title=design.title,
        description=design.description,
        fileUrl=design.file_url,
        previewUrl=design.preview_url,
        extraPrice=design.extra_price,
        status=design.status,
        createdAt=design.created_at
    )