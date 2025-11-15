
TRUNCATE TABLE 
    order_item_custom_design,
    payments,
    order_items,
    order_addresses,
    orders,
    cart_items,
    carts,
    custom_designs,
    product_tags,
    product_categories,
    product_reviews,
    product_images,
    product_variants,
    products,
    user_favorites,
    user_addresses,
    users,
    tags,
    categories,
    parcel_lockers,
    settings
RESTART IDENTITY CASCADE;