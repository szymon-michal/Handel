from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Optional
from decimal import Decimal

from app.core.database import get_db
from app.models.order import Order, OrderItem, OrderAddress
from app.models.cart import Cart, CartItem
from app.models.product import Product, ProductVariant
from app.schemas.order import (
    CheckoutSummaryRequest, CheckoutSummaryResponse,
    OrderCreate, OrderResponse, OrderDetailResponse,
    OrderListPaginated, OrderListResponse
)
from app.api.deps import get_current_user_optional, get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/summary", response_model=CheckoutSummaryResponse)
def checkout_summary(
    summary_data: CheckoutSummaryRequest,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """Calculate checkout summary without creating order."""
    # Get cart
    cart = db.query(Cart).filter(Cart.id == summary_data.cartId).first()
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    # Calculate items amount
    items_amount = 0
    for item in cart.items:
        items_amount += item.quantity * item.unit_price
    
    # Calculate shipping cost
    shipping_cost = 0
    if summary_data.shippingMethod == "COURIER":
        shipping_cost = 15.00 if items_amount < 200 else 0
    elif summary_data.shippingMethod == "PARCEL_LOCKER":
        shipping_cost = 10.00 if items_amount < 150 else 0
    
    total_amount = items_amount + shipping_cost
    
    return CheckoutSummaryResponse(
        itemsAmount=items_amount,
        shippingCost=shipping_cost,
        totalAmount=total_amount,
        currency="PLN",
        estimatedDeliveryDate="2025-01-20"  # Example date
    )

@router.post("/", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_current_user_optional)
):
    """Create order from cart."""
    # Get cart
    cart = db.query(Cart).filter(Cart.id == order_data.cartId).first()
    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )
    
    if not cart.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty"
        )
    
    # Calculate amounts
    items_amount = sum(item.quantity * item.unit_price for item in cart.items)
    
    shipping_cost = Decimal("0")
    if order_data.shippingMethod == "COURIER":
        shipping_cost = Decimal("15.00") if items_amount < Decimal("200") else Decimal("0")
    elif order_data.shippingMethod == "PARCEL_LOCKER":
        shipping_cost = Decimal("10.00") if items_amount < Decimal("150") else Decimal("0")

    total_amount = items_amount + shipping_cost
    
    # Generate order number
    import time
    order_number = f"DKR-{int(time.time())}"
    
    # Create order
    db_order = Order(
        order_number=order_number,
        user_id=current_user.id if current_user else None,
        status="NEW",
        total_amount=total_amount,
        items_amount=items_amount,
        shipping_cost=shipping_cost,
        payment_method=order_data.paymentMethod,
        shipping_method=order_data.shippingMethod,
        parcel_locker_id=order_data.parcelLockerId
    )
    
    db.add(db_order)
    db.flush()  # To get the order ID
    
    # Create order addresses
    shipping_addr = OrderAddress(
        order_id=db_order.id,
        type="SHIPPING",
        first_name=order_data.shippingAddress.firstName,
        last_name=order_data.shippingAddress.lastName,
        street=order_data.shippingAddress.street,
        postal_code=order_data.shippingAddress.postalCode,
        city=order_data.shippingAddress.city,
        country=order_data.shippingAddress.country
    )
    
    billing_addr = OrderAddress(
        order_id=db_order.id,
        type="BILLING",
        first_name=order_data.billingAddress.firstName,
        last_name=order_data.billingAddress.lastName,
        street=order_data.billingAddress.street,
        postal_code=order_data.billingAddress.postalCode,
        city=order_data.billingAddress.city,
        country=order_data.billingAddress.country
    )
    
    db.add(shipping_addr)
    db.add(billing_addr)
    db.flush()
    
    # Update order with address references
    db_order.shipping_address_id = shipping_addr.id
    db_order.billing_address_id = billing_addr.id
    
    # Create order items
    order_items = []
    for cart_item in cart.items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()
        if not product:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product {cart_item.product_id} not found"
            )

        variant = None
        if cart_item.variant_id:
            variant = db.query(ProductVariant).filter(ProductVariant.id == cart_item.variant_id).first()

        variant_description = None
        if variant:
            variant_description = f"{variant.width_mm}x{variant.height_mm}mm, {variant.material}"
        
        order_item = OrderItem(
            order_id=db_order.id,
            product_id=cart_item.product_id,
            variant_id=cart_item.variant_id,
            product_name=product.name,
            variant_description=variant_description,
            quantity=cart_item.quantity,
            unit_price=cart_item.unit_price,
            total_price=cart_item.quantity * cart_item.unit_price
        )
        
        db.add(order_item)
        order_items.append(order_item)
    
    # Clear cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    
    db.commit()
    db.refresh(db_order)
    
    return OrderResponse(
        id=db_order.id,
        orderNumber=db_order.order_number,
        status=db_order.status,
        userId=db_order.user_id,
        itemsAmount=db_order.items_amount,
        shippingCost=db_order.shipping_cost,
        totalAmount=db_order.total_amount,
        paymentMethod=db_order.payment_method,
        shippingMethod=db_order.shipping_method,
        createdAt=db_order.created_at,
        items=[
            {
                "id": item.id,
                "productId": item.product_id,
                "variantId": item.variant_id,
                "productName": item.product_name,
                "variantDescription": item.variant_description,
                "quantity": item.quantity,
                "unitPrice": item.unit_price,
                "totalPrice": item.total_price,
                "customDesignId": None
            } for item in order_items
        ]
    )

@router.get("/", response_model=OrderListPaginated)
def get_my_orders(
    page: int = 0,
    size: int = 10,
    status: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get current user's orders."""
    query = db.query(Order).filter(Order.user_id == current_user.id)
    
    if status:
        query = query.filter(Order.status == status)
    
    query = query.order_by(Order.created_at.desc())
    
    total_items = query.count()
    total_pages = (total_items + size - 1) // size
    
    orders = query.offset(page * size).limit(size).all()
    
    return OrderListPaginated(
        page=page,
        size=size,
        totalItems=total_items,
        totalPages=total_pages,
        items=[
            OrderListResponse(
                id=order.id,
                orderNumber=order.order_number,
                status=order.status,
                totalAmount=order.total_amount,
                createdAt=order.created_at
            ) for order in orders
        ]
    )

@router.get("/{order_number}", response_model=OrderDetailResponse)
def get_order_by_number(
    order_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get order details by order number."""
    order = db.query(Order).filter(
        Order.order_number == order_number,
        Order.user_id == current_user.id
    ).first()
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Get addresses
    shipping_addr = db.query(OrderAddress).filter(
        OrderAddress.id == order.shipping_address_id
    ).first()
    
    billing_addr = db.query(OrderAddress).filter(
        OrderAddress.id == order.billing_address_id
    ).first()
    
    return OrderDetailResponse(
        id=order.id,
        orderNumber=order.order_number,
        status=order.status,
        userId=order.user_id,
        itemsAmount=order.items_amount,
        shippingCost=order.shipping_cost,
        totalAmount=order.total_amount,
        paymentMethod=order.payment_method,
        shippingMethod=order.shipping_method,
        createdAt=order.created_at,
        items=[
            {
                "id": item.id,
                "productId": item.product_id,
                "variantId": item.variant_id,
                "productName": item.product_name,
                "variantDescription": item.variant_description,
                "quantity": item.quantity,
                "unitPrice": item.unit_price,
                "totalPrice": item.total_price,
                "customDesignId": None
            } for item in order.items
        ],
        shippingAddress={
            "firstName": shipping_addr.first_name,
            "lastName": shipping_addr.last_name,
            "street": shipping_addr.street,
            "postalCode": shipping_addr.postal_code,
            "city": shipping_addr.city,
            "country": shipping_addr.country
        } if shipping_addr else None,
        billingAddress={
            "firstName": billing_addr.first_name,
            "lastName": billing_addr.last_name,
            "street": billing_addr.street,
            "postalCode": billing_addr.postal_code,
            "city": billing_addr.city,
            "country": billing_addr.country
        } if billing_addr else None
    )