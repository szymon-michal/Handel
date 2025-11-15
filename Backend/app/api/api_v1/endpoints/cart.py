from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
import uuid

from app.core.database import get_db
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.schemas.cart import (
    CartCreate, CartResponse, CartItemCreate, CartItemUpdate, 
    CartItemResponse, CartMerge
)
from app.api.deps import get_current_user_optional, get_current_user, get_cart_token
from app.models.user import User

router = APIRouter()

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
    cart_token: Optional[str] = Depends(get_cart_token)
):
    """Get current cart."""
    if current_user:
        cart = db.query(Cart).filter(Cart.user_id == current_user.id).first()
    else:
        if not cart_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        cart = db.query(Cart).filter(Cart.session_id == cart_token).first()
    
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    # Get cart items with product details
    items = []
    items_amount = 0
    
    for cart_item in cart.items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        variant = db.query(ProductVariant).filter(ProductVariant.id == cart_item.variant_id).first()
        
        if product and variant:
            total_price = cart_item.quantity * cart_item.unit_price
            items_amount += total_price
            
            items.append(CartItemResponse(
                id=cart_item.id,
                productId=cart_item.product_id,
                variantId=cart_item.variant_id,
                productName=product.name,
                variantDescription=f"{variant.width_mm}x{variant.height_mm}mm, {variant.material}",
                quantity=cart_item.quantity,
                unitPrice=cart_item.unit_price,
                totalPrice=total_price
            ))
    
    shipping_cost = 15.00 if items_amount < 200 else 0  # Free shipping over 200 PLN
    total_amount = items_amount + shipping_cost
    
    return CartResponse(
        id=cart.id,
        items=items,
        itemsAmount=items_amount,
        shippingCostEstimate=shipping_cost,
        totalAmount=total_amount,
        updatedAt=cart.updated_at
    )

@router.post("/items", response_model=CartItemResponse, status_code=status.HTTP_201_CREATED)
def add_cart_item(
    item_data: CartItemCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token)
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
    
    # Get or create cart
    cart = get_or_create_cart(db, current_user, cart_token)
    
    # Check if item already exists in cart
    existing_item = db.query(CartItem).filter(
        CartItem.cart_id == cart.id,
        CartItem.product_id == item_data.productId,
        CartItem.variant_id == item_data.variantId
    ).first()
    
    if existing_item:
        # Update quantity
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
            unit_price=variant.price
        )
        db.add(cart_item)
        db.commit()
        db.refresh(cart_item)
    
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

@router.patch("/items/{item_id}", response_model=CartItemResponse)
def update_cart_item(
    item_id: int,
    item_update: CartItemUpdate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional),
    cart_token: Optional[str] = Depends(get_cart_token)
):
    """Update cart item quantity."""
    # Find cart item
    query = db.query(CartItem).filter(CartItem.id == item_id)
    
    if current_user:
        query = query.join(Cart).filter(Cart.user_id == current_user.id)
    else:
        if not cart_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        query = query.join(Cart).filter(Cart.session_id == cart_token)
    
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
    cart_token: Optional[str] = Depends(get_cart_token)
):
    """Remove item from cart."""
    query = db.query(CartItem).filter(CartItem.id == item_id)
    
    if current_user:
        query = query.join(Cart).filter(Cart.user_id == current_user.id)
    else:
        if not cart_token:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cart token required for guest users"
            )
        query = query.join(Cart).filter(Cart.session_id == cart_token)
    
    result = query.delete(synchronize_session=False)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart item not found"
        )
    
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