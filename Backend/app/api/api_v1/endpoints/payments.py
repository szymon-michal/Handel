from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.payment import Payment
from app.models.order import Order
from app.schemas.payment import (
    PaymentInit, PaymentInitResponse, PaymentStatusResponse
)
from app.api.deps import get_current_user_optional
from app.models.user import User

router = APIRouter()

@router.post("/init", response_model=PaymentInitResponse, status_code=status.HTTP_201_CREATED)
def init_payment(
    payment_data: PaymentInit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Initialize payment for an order."""
    # Get order
    order = db.query(Order).filter(Order.order_number == payment_data.orderNumber).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check if payment already exists
    existing_payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if existing_payment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Payment already exists for this order"
        )
    
    # Create payment record
    db_payment = Payment(
        order_id=order.id,
        payment_method=payment_data.paymentMethod,
        provider=payment_data.provider,
        status="PENDING",
        amount=order.total_amount,
        currency="PLN",
        blik_code=payment_data.blikCode
    )
    
    db.add(db_payment)
    db.commit()
    db.refresh(db_payment)
    
    # In a real implementation, you would integrate with actual payment providers here
    # For now, we'll return a mock payment URL
    payment_url = f"https://pay.{payment_data.provider.lower()}.com/session/mock-{db_payment.id}"
    
    return PaymentInitResponse(
        id=db_payment.id,
        orderNumber=order.order_number,
        status=db_payment.status,
        amount=db_payment.amount,
        currency=db_payment.currency,
        provider=db_payment.provider,
        paymentUrl=payment_url
    )

@router.get("/{order_number}", response_model=PaymentStatusResponse)
def get_payment_status(
    order_number: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user_optional)
):
    """Get payment status for an order."""
    # Get order
    order = db.query(Order).filter(Order.order_number == order_number).first()
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Get payment
    payment = db.query(Payment).filter(Payment.order_id == order.id).first()
    if not payment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Payment not found"
        )
    
    return PaymentStatusResponse(
        orderNumber=order.order_number,
        status=payment.status,
        amount=payment.amount,
        provider=payment.provider,
        providerPaymentId=payment.provider_payment_id,
        createdAt=payment.created_at
    )

@router.post("/webhook/{provider}", status_code=status.HTTP_200_OK)
def payment_webhook(
    provider: str,
    webhook_data: dict,
    db: Session = Depends(get_db)
):
    """Handle payment webhook from provider."""
    # This would handle actual webhook processing from payment providers
    # For now, we'll just return success
    return {"status": "received"}