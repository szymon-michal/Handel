from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

from app.core.database import get_db
from app.core.security import (
    verify_password, get_password_hash, create_access_token, 
    create_refresh_token, verify_token
)
from app.models.user import User
from app.schemas.auth import (
    UserRegister, UserLogin, RefreshToken, Token, 
    TokenResponse, UserResponse
)
from app.api.deps import get_current_user

router = APIRouter()

@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(user_data: UserRegister, db: Session = Depends(get_db)):
    """Register a new user."""
    # Check if user already exists
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Create new user
    hashed_password = get_password_hash(user_data.password)
    db_user = User(
        email=user_data.email,
        password_hash=hashed_password,
        first_name=user_data.firstName,
        last_name=user_data.lastName,
        phone=user_data.phone,
        role="CUSTOMER",
        auth_type="LOCAL"
    )
    
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    
    return UserResponse(
        id=db_user.id,
        email=db_user.email,
        firstName=db_user.first_name,
        lastName=db_user.last_name,
        phone=db_user.phone,
        role=db_user.role,
        authType=db_user.auth_type,
        createdAt=db_user.created_at
    )

@router.post("/login", response_model=Token)
def login_user(user_credentials: UserLogin, db: Session = Depends(get_db)):
    """Authenticate user and return tokens."""
    user = db.query(User).filter(User.email == user_credentials.email).first()
    
    if not user or not verify_password(user_credentials.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # Create tokens
    access_token = create_access_token(data={"sub": str(user.id)})
    refresh_token = create_refresh_token(data={"sub": str(user.id)})
    
    return Token(
        accessToken=access_token,
        refreshToken=refresh_token,
        user=UserResponse(
            id=user.id,
            email=user.email,
            firstName=user.first_name,
            lastName=user.last_name,
            phone=user.phone,
            role=user.role,
            authType=user.auth_type,
            createdAt=user.created_at
        )
    )

@router.post("/refresh", response_model=TokenResponse)
def refresh_access_token(refresh_data: RefreshToken):
    """Refresh access token using refresh token."""
    payload = verify_token(refresh_data.refreshToken, "refresh")
    user_id = payload.get("sub")
    
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid refresh token"
        )
    
    new_access_token = create_access_token(data={"sub": user_id})
    return TokenResponse(accessToken=new_access_token)

@router.get("/my-account", response_model=UserResponse)
def get_my_account(current_user: User = Depends(get_current_user)):
    """Get current user account information."""
    return UserResponse(
        id=current_user.id,
        email=current_user.email,
        firstName=current_user.first_name,
        lastName=current_user.last_name,
        phone=current_user.phone,
        role=current_user.role,
        authType=current_user.auth_type,
        createdAt=current_user.created_at
    )