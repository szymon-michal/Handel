from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional
import uuid

from decimal import Decimal
from app.core.database import get_db
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.models.custom_design import CustomDesign
from app.schemas.cart import (
    CartCreate, CartResponse, CartItemCreate, CartItemUpdate, 
    CartItemResponse, CartMerge
)
from app.api.deps import get_current_user_optional, get_current_user, get_cart_token
from app.models.user import User

router = APIRouter()

def resolve_cart_token(header_token: Optional[str], session_id: Optional[str]) -> Optional[str]:
    return header_token or session_id

def get_or_create_cart(db: Session, user: Optional[User] = None, session_id: Optional[str] = None) -> Cart:
    """Get or create cart for user or guest."""
    if user:
        cart = db.query(Cart).filter(Cart.user_id == user.id).first()
        if not cart:
            cart = Cart(user_id=user.id)
            db.add(cart)
            db.commit()
            db.refresh(cart)
    else:
        if not session_id:
            session_id = str(uuid.uuid4())
        cart = db.query(Cart).filter(Cart.session_id == session_id).first()
        if not cart:
            cart = Cart(session_id=session_id)
            db.add(cart)
            db.commit()
            db.refresh(cart)
    
    return cart

@router.post("/", status_code=status.HTTP_201_CREATED)
def create_cart(
    cart_data: CartCreate,
    db: Session = Depends(get_db)
):
    """Create cart for guest user."""
    session_id = cart_data.sessionId or str(uuid.uuid4())
    
    cart = Cart(session_id=session_id)
    db.add(cart)
    db.commit()
    db.refresh(cart)
    
    return {
        "id": cart.id,
        "cartToken": session_id,
        "sessionId": session_id,
        "createdAt": cart.created_at
    }

@router.get("/", response_model=CartResponse)
def get_cart(
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token),
    session_id: Optional[str] = Query(default=None, alias="sessionId")
):
    """Get current cart."""
    token = resolve_cart_token(cart_token, session_id)
    if current_user:
        cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    else:
        if not token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        cart = db.query(Cart).filter(Cart.session_id == token).first()
    
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    # Get cart items with product details
    items = []
    items_amount = Decimal("0")
    has_pending_custom = False
    
    for cart_item in cart.items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        variant = db.query(ProductVariant).filter(ProductVariant.id == cart_item.variant_id).first()
        design = None
        if cart_item.custom_design_id:
            design = db.query(CustomDesign).filter(CustomDesign.id == cart_item.custom_design_id).first()
        
        if product and variant:
            total_price = cart_item.quantity * cart_item.unit_price
            items_amount += total_price
            is_pending = (cart_item.status or "").upper() == "PENDING_QUOTE"
            has_pending_custom = has_pending_custom or is_pending
            
            items.append(CartItemResponse(
                id=cart_item.id,
                productId=cart_item.product_id,
                variantId=cart_item.variant_id,
                productName=product.name,
                variantDescription=f"{variant.width_mm}x{variant.height_mm}mm, {variant.material}",
                quantity=cart_item.quantity,
                unitPrice=cart_item.unit_price,
                totalPrice=total_price,
                customDesignId=design.id if design else None,
                status=cart_item.status,
                isPendingQuote=is_pending
            ))
    
    shipping_cost = Decimal("15") if items_amount < Decimal("200") else Decimal("0")  # Free shipping over 200 PLN
    total_amount = items_amount + shipping_cost
    
    return CartResponse(
        id=cart.id,
        items=items,
        itemsAmount=items_amount,
        shippingCostEstimate=shipping_cost,
        totalAmount=total_amount,
        updatedAt=cart.updated_at,
        hasPendingCustomDesign=has_pending_custom
    )

@router.post("/items", response_model=CartItemResponse, status_code=status.HTTP_201_CREATED)
def add_cart_item(
    item_data: CartItemCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token),
    session_id: Optional[str] = Query(default=None, alias="sessionId")
):
    """Add item to cart."""
    # Verify product and variant exist
    product = db.query(Product).filter(Product.id == item_data.productId).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    variant = db.query(ProductVariant).filter(ProductVariant.id == item_data.variantId).first()
    if not variant or variant.product_id != product.id:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product variant not found"
        )
    
    resolved_token = resolve_cart_token(cart_token, session_id)
    # Get or create cart
    cart = get_or_create_cart(db, current_user, resolved_token)
    
    # Check if item already exists in cart
    existing_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == item_data.productId,
        CartItem.variant_id == item_data.variantId
    ).first()
    
    if existing_item and not item_data.customDesignId:
        # Update quantity only for regular items
        existing_item.quantity += item_data.quantity
        db.commit()
        db.refresh(existing_item)
        cart_item = existing_item
    else:
        # Create new cart item
        cart_item = CartItem(
            cart_id=cart.id,
            product_id=item_data.productId,
            variant_id=item_data.variantId,
            quantity=item_data.quantity,
            unit_price=Decimal("0") if item_data.customDesignId else variant.price,
            custom_design_id=item_data.customDesignId,
            status=item_data.status or ("PENDING_QUOTE" if item_data.customDesignId else None)
        )
        db.add(cart_item)
        db.commit()
        db.refresh(cart_item)
    
    total_price = cart_item.quantity * cart_item.unit_price
    is_pending = (cart_item.status or "").upper() == "PENDING_QUOTE"
    
    return CartItemResponse(
        id=cart_item.id,
        productId=cart_item.product_id,
        variantId=cart_item.variant_id,
        productName=product.name,
        variantDescription=f"{variant.width_mm}x{variant.height_mm}mm, {variant.material}",
        quantity=cart_item.quantity,
        unitPrice=cart_item.unit_price,
        totalPrice=total_price,
        customDesignId=cart_item.custom_design_id,
        status=cart_item.status,
        isPendingQuote=is_pending
    )

@router.patch("/items/{item_id}", response_model=CartItemResponse)
def update_cart_item(
    item_id: int,
    item_update: CartItemUpdate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token),
    session_id: Optional[str] = Query(default=None, alias="sessionId")
):
    """Update cart item quantity."""
    resolved_token = resolve_cart_token(cart_token, session_id)
    # Find cart item
    query = db.query(CartItem).filter(CartItem.id == item_id)
    
    if current_user:
        query = query.join(Cart).filter(Cart.user_id == current_user.id)
    else:
        if not resolved_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        query = query.join(Cart).filter(Cart.session_id == resolved_token)
    
    cart_item = query.first()
    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )
    
    cart_item.quantity = item_update.quantity
    db.commit()
    db.refresh(cart_item)
    
    # Get product and variant for response
    product = db.query(Product).filter(Product.id == cart_item.product_id).first()
    variant = db.query(ProductVariant).filter(ProductVariant.id == cart_item.variant_id).first()
    
    total_price = cart_item.quantity * cart_item.unit_price
    
    return CartItemResponse(
        id=cart_item.id,
        productId=cart_item.product_id,
        variantId=cart_item.variant_id,
        productName=product.name,
        variantDescription=f"{variant.width_mm}x{variant.height_mm}mm, {variant.material}",
        quantity=cart_item.quantity,
        unitPrice=cart_item.unit_price,
        totalPrice=total_price
    )

@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_cart_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token),
    session_id: Optional[str] = Query(default=None, alias="sessionId")
):
    """Remove item from cart."""
    resolved_token = resolve_cart_token(cart_token, session_id)
    query = db.query(CartItem).filter(CartItem.id == item_id)

    if current_user:
        query = query.join(Cart).filter(Cart.user_id == current_user.id)
    else:
        if not resolved_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        query = query.join(Cart).filter(Cart.session_id == resolved_token)

    cart_item = query.first()

    if not cart_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )

    # Use ORM delete on the loaded entity to avoid SQLAlchemy bulk delete restrictions with joins
    db.delete(cart_item)
    db.commit()

@router.post("/merge", response_model=CartResponse)
def merge_carts(
    merge_data: CartMerge,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Merge guest cart with user cart after login."""
    # Get guest cart
    guest_cart = db.query(Cart).filter(Cart.session_id == merge_data.guestCartToken).first()
    if not guest_cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Guest cart not found"
        )
    
    # Get or create user cart
    user_cart = get_or_create_cart(db, current_user)
    
    # Merge items from guest cart to user cart
    for guest_item in guest_cart.items:
        # Check if item already exists in user cart
        existing_item = db.query(CartItem).filter(
            CartItem.cart_id == user_cart.id,
            CartItem.product_id == guest_item.product_id,
            CartItem.variant_id == guest_item.variant_id
        ).first()
        
        if existing_item:
            existing_item.quantity += guest_item.quantity
        else:
            new_item = CartItem(
                cart_id=user_cart.id,
                product_id=guest_item.product_id,
                variant_id=guest_item.variant_id,
                quantity=guest_item.quantity,
                unit_price=guest_item.unit_price
            )
            db.add(new_item)
    
    # Delete guest cart
    db.delete(guest_cart)
    db.commit()
    
    # Return merged cart
    return get_cart(db=db, current_user=current_user)