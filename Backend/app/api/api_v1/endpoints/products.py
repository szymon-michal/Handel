from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_, func
from typing import Optional, List
import math

from app.core.database import get_db
from app.models.product import Product, ProductVariant, ProductImage, ProductCategory, ProductTag
from app.models.category import Category
from app.models.tag import Tag
from app.models.review import ProductReview
from app.schemas.product import (
    ProductListPaginated, ProductDetailResponse, VariantList,
    ProductListResponse, ProductVariantResponse, ProductImageResponse,
    ProductCategoryResponse
)
from app.schemas.review import ReviewListPaginated, ReviewResponse, ReviewCreate, ReviewUserResponse
from app.api.deps import get_current_user_optional, get_current_user
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=ProductListPaginated)
def get_products(
    page: int = Query(0, ge=0),
    size: int = Query(20, ge=1, le=100),
    category_slug: Optional[str] = Query(None, alias="categorySlug"),
    tag: Optional[str] = None,
    personalizable: Optional[bool] = None,
    min_price: Optional[float] = Query(None, alias="minPrice"),
    max_price: Optional[float] = Query(None, alias="maxPrice"),
    sort: Optional[str] = "createdAt,desc",
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get products with filtering and pagination."""
    
    query = db.query(Product).filter(Product.active == True)
    
    # Apply filters
    if category_slug:
        query = query.join(ProductCategory).join(Category).filter(
            Category.slug == category_slug
        )
    
    if tag:
        query = query.join(ProductTag).join(Tag).filter(
            Tag.name == tag
        )
    
    if personalizable is not None:
        query = query.filter(Product.is_personalizable == personalizable)
    
    if min_price is not None:
        query = query.filter(Product.base_price >= min_price)
    
    if max_price is not None:
        query = query.filter(Product.base_price <= max_price)
    
    if search:
        search_filter = or_(
            Product.name.ilike(f"%{search}%"),
            Product.description.ilike(f"%{search}%"),
            Product.desc_short.ilike(f"%{search}%")
        )
        query = query.filter(search_filter)
    
    # Apply sorting
    if sort:
        sort_field, sort_order = sort.split(",")
        if sort_field == "price":
            if sort_order == "asc":
                query = query.order_by(Product.base_price.asc())
            else:
                query = query.order_by(Product.base_price.desc())
        elif sort_field == "createdAt":
            if sort_order == "asc":
                query = query.order_by(Product.created_at.asc())
            else:
                query = query.order_by(Product.created_at.desc())
    
    # Get total count
    total_items = query.count()
    total_pages = math.ceil(total_items / size)
    
    # Apply pagination
    products = query.offset(page * size).limit(size).all()
    
    # Build response
    items = []
    for product in products:
        # Get main image
        main_image = db.query(ProductImage).filter(
            ProductImage.product_id == product.id,
            ProductImage.is_main == True
        ).first()
        
        # Get categories
        categories = db.query(Category).join(ProductCategory).filter(
            ProductCategory.product_id == product.id
        ).all()
        
        # Get tags
        tags = db.query(Tag).join(ProductTag).filter(
            ProductTag.product_id == product.id
        ).all()
        
        items.append(ProductListResponse(
            id=product.id,
            sku=product.sku,
            name=product.name,
            slug=product.slug,
            descShort=product.desc_short,
            basePrice=product.base_price,
            productType=product.product_type,
            isPersonalizable=product.is_personalizable,
            active=product.active,
            mainImageUrl=main_image.url if main_image else None,
            categories=[
                ProductCategoryResponse(
                    id=cat.id,
                    name=cat.name,
                    slug=cat.slug
                ) for cat in categories
            ],
            tags=[tag.name for tag in tags]
        ))
    
    return ProductListPaginated(
        page=page,
        size=size,
        totalItems=total_items,
        totalPages=total_pages,
        items=items
    )

@router.get("/{slug}", response_model=ProductDetailResponse)
def get_product_by_slug(slug: str, db: Session = Depends(get_db)):
    """Get product details by slug."""
    product = db.query(Product).filter(
        Product.slug == slug,
        Product.active == True
    ).first()
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Get images
    images = db.query(ProductImage).filter(
        ProductImage.product_id == product.id
    ).order_by(ProductImage.sort_order).all()
    
    # Get variants
    variants = db.query(ProductVariant).filter(
        ProductVariant.product_id == product.id,
        ProductVariant.active == True
    ).all()
    
    # Get categories
    categories = db.query(Category).join(ProductCategory).filter(
        ProductCategory.product_id == product.id
    ).all()
    
    # Get tags
    tags = db.query(Tag).join(ProductTag).filter(
        ProductTag.product_id == product.id
    ).all()
    
    # Get review stats
    review_stats = db.query(
        func.avg(ProductReview.rating).label('avg_rating'),
        func.count(ProductReview.id).label('review_count')
    ).filter(ProductReview.product_id == product.id).first()
    
    return ProductDetailResponse(
        id=product.id,
        sku=product.sku,
        name=product.name,
        slug=product.slug,
        description=product.description,
        descShort=product.desc_short,
        descLong=product.desc_long,
        url=product.url,
        productType=product.product_type,
        isPersonalizable=product.is_personalizable,
        basePrice=product.base_price,
        active=product.active,
        createdAt=product.created_at,
        images=[
            ProductImageResponse(
                id=img.id,
                url=img.url,
                altText=img.alt_text,
                isMain=img.is_main,
                sortOrder=img.sort_order,
                imageType=img.image_type
            ) for img in images
        ],
        variants=[
            ProductVariantResponse(
                id=var.id,
                sku=var.sku,
                widthMm=var.width_mm,
                heightMm=var.height_mm,
                orientation=var.orientation,
                material=var.material,
                price=var.price,
                stockQty=var.stock_qty,
                maxPrintResolutionDpi=var.max_print_resolution_dpi,
                active=var.active
            ) for var in variants
        ],
        categories=[
            ProductCategoryResponse(
                id=cat.id,
                name=cat.name,
                slug=cat.slug
            ) for cat in categories
        ],
        tags=[tag.name for tag in tags],
        averageRating=float(review_stats.avg_rating) if review_stats.avg_rating else None,
        reviewsCount=review_stats.review_count or 0
    )

@router.get("/{product_id}/variants", response_model=VariantList)
def get_product_variants(product_id: int, db: Session = Depends(get_db)):
    """Get product variants."""
    # Check if product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    variants = db.query(ProductVariant).filter(
        ProductVariant.product_id == product_id,
        ProductVariant.active == True
    ).all()
    
    return VariantList(
        items=[
            ProductVariantResponse(
                id=var.id,
                sku=var.sku,
                widthMm=var.width_mm,
                heightMm=var.height_mm,
                orientation=var.orientation,
                material=var.material,
                price=var.price,
                stockQty=var.stock_qty,
                maxPrintResolutionDpi=var.max_print_resolution_dpi,
                active=var.active
            ) for var in variants
        ]
    )

# Product reviews endpoints
@router.get("/{product_id}/reviews", response_model=ReviewListPaginated)
def get_product_reviews(
    product_id: int,
    page: int = Query(0, ge=0),
    size: int = Query(10, ge=1, le=50),
    sort: str = Query("createdAt,desc"),
    db: Session = Depends(get_db)
):
    """Get product reviews."""
    # Check if product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    query = db.query(ProductReview).filter(ProductReview.product_id == product_id)
    
    # Apply sorting
    if sort == "createdAt,desc":
        query = query.order_by(ProductReview.created_at.desc())
    elif sort == "createdAt,asc":
        query = query.order_by(ProductReview.created_at.asc())
    elif sort == "rating,desc":
        query = query.order_by(ProductReview.rating.desc())
    elif sort == "rating,asc":
        query = query.order_by(ProductReview.rating.asc())
    
    total_items = query.count()
    total_pages = math.ceil(total_items / size)
    
    reviews = query.offset(page * size).limit(size).all()
    
    items = []
    for review in reviews:
        user = db.query(User).filter(User.id == review.user_id).first()
        items.append(ReviewResponse(
            id=review.id,
            user=ReviewUserResponse(
                id=user.id,
                firstName=user.first_name,
                lastName=user.last_name[0] + "." if user.last_name else ""
            ),
            rating=review.rating,
            content=review.content,
            createdAt=review.created_at,
            isVerifiedPurchase=review.is_verified_purchase
        ))
    
    return ReviewListPaginated(
        page=page,
        size=size,
        totalItems=total_items,
        totalPages=total_pages,
        items=items
    )

@router.post("/{product_id}/reviews", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_product_review(
    product_id: int,
    review_data: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a product review."""
    # Check if product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Check if user already reviewed this product
    existing_review = db.query(ProductReview).filter(
        ProductReview.product_id == product_id,
        ProductReview.user_id == current_user.id
    ).first()
    
    if existing_review:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already reviewed this product"
        )
    
    # Create review
    db_review = ProductReview(
        product_id=product_id,
        user_id=current_user.id,
        rating=review_data.rating,
        content=review_data.content,
        is_verified_purchase=False  # TODO: Check if user actually bought this product
    )
    
    db.add(db_review)
    db.commit()
    db.refresh(db_review)
    
    return ReviewResponse(
        id=db_review.id,
        user=ReviewUserResponse(
            id=current_user.id,
            firstName=current_user.first_name,
            lastName=current_user.last_name[0] + "." if current_user.last_name else ""
        ),
        rating=db_review.rating,
        content=db_review.content,
        createdAt=db_review.created_at,
        isVerifiedPurchase=db_review.is_verified_purchase
    )