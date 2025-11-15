## 1. Użytkownicy i adresy

### `users`

* `id` BIGSERIAL PK
* `email` VARCHAR(255) UNIQUE NOT NULL
* `password_hash` VARCHAR(255) NULL
  * NULL dla kont założonych wyłącznie przez social login
* `first_name` VARCHAR(100)
* `last_name` VARCHAR(100)
* `phone` VARCHAR(30)
* `role` VARCHAR(30) NOT NULL DEFAULT 'CUSTOMER'
  * `CUSTOMER`, `ADMIN`, `CUSTOMER_SOC` (konto zalozone przez social media)
* `auth_type` VARCHAR(20) NOT NULL DEFAULT 'LOCAL'
  * `MAIL`, `GOOGLE`, `FACEBOOK`
* `oauth_provider` VARCHAR(30) NULL
  *  `GOOGLE`, `FACEBOOK` (dla wygody, jeśli `auth_type != LOCAL`)
* `oauth_provider_user_id` VARCHAR(255) NULL
  * ID użytkownika z Google / FB
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
---
### `user_addresses`

* `id` BIGSERIAL PK
* `user_id` BIGINT FK → `users(id)`
* `label` VARCHAR(100)  — „Dom”, „Praca” itd.
* `first_name` VARCHAR(100)
* `last_name` VARCHAR(100)
* `street` VARCHAR(255)
* `postal_code` VARCHAR(20)
* `city` VARCHAR(100)
* `country` VARCHAR(100) DEFAULT 'Polska'
* `floor` VARCHAR(20) NULL
  * piętro, opcjonalne
* `company_name` VARCHAR(255) NULL
  * nazwa firmy, opcjonalne
* `is_default_shipping` BOOLEAN DEFAULT FALSE
* `is_default_billing` BOOLEAN DEFAULT FALSE
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `user_favorites`

* `user_id` BIGINT FK → `users(id)`
* `product_id` BIGINT FK → `products(id)`
* PK: (`user_id`, `product_id`)

---

## 2. Produkty, warianty, kategorie, tagi

### `products`

* `id` BIGSERIAL PK
* `sku` VARCHAR(100) UNIQUE NOT NULL
* `name` VARCHAR(255) NOT NULL
* `slug` VARCHAR(255) UNIQUE NOT NULL
* `description` TEXT  — ogólny opis
* `desc_short` TEXT  — krótki opis (tekst)
* `desc_long` TEXT  — długi opis w HTML
* `url` TEXT  — np. docelowy URL strony produktu (kanoniczny)
* `product_type` VARCHAR(50) NOT NULL

  * `POSTER`, `STICKER`, `FRAME`, `ACCESSORY` itd.
* `is_personalizable` BOOLEAN NOT NULL DEFAULT FALSE
* `base_price` NUMERIC(10,2) NOT NULL
* `active` BOOLEAN NOT NULL DEFAULT TRUE
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `product_variants`

* `id` BIGSERIAL PK
* `product_id` BIGINT FK → `products(id)`
* `sku` VARCHAR(100) UNIQUE NOT NULL
* `width_mm` INT NOT NULL
* `height_mm` INT NOT NULL
* `orientation` VARCHAR(20)

  * `PORTRAIT`, `LANDSCAPE`, `SQUARE`
* `material` VARCHAR(50)

  * np. `PAPER_MATTE`, `FOIL_GLOSSY`
* `price` NUMERIC(10,2) NOT NULL
* `stock_qty` INT NOT NULL DEFAULT 0
* `max_print_resolution_dpi` INT
* `active` BOOLEAN NOT NULL DEFAULT TRUE

> pole `finish` zostało usunięte zgodnie z Twoją prośbą

---

### `product_images`

* `id` BIGSERIAL PK
* `product_id` BIGINT FK → `products(id)`
* `url` TEXT NOT NULL
* `alt_text` VARCHAR(255)
* `is_main` BOOLEAN NOT NULL DEFAULT FALSE
* `sort_order` INT NOT NULL DEFAULT 0
* `image_type` VARCHAR(50) NULL

  * np. `PNG`, `JPG`, `GIF`, `SVG` itd.

---

### `categories`

* `id` BIGSERIAL PK
* `name` VARCHAR(100) NOT NULL
* `slug` VARCHAR(100) UNIQUE NOT NULL
* `parent_id` BIGINT FK → `categories(id)` NULL
* `sort_order` INT DEFAULT 0

---

### `product_categories`

* `product_id` BIGINT FK → `products(id)`
* `category_id` BIGINT FK → `categories(id)`
* PK: (`product_id`, `category_id`)

---

### `tags`

* `id` BIGSERIAL PK
* `name` VARCHAR(100) UNIQUE NOT NULL

---

### `product_tags`

* `product_id` BIGINT FK → `products(id)`
* `tag_id` BIGINT FK → `tags(id)`
* PK: (`product_id`, `tag_id`)

---

## 3. Personalizacje (własne projekty)

### `custom_designs`

* `id` BIGSERIAL PK
* `user_id` BIGINT FK → `users(id)`
* `base_product_id` BIGINT FK → `products(id)` NULL
* `variant_id` BIGINT FK → `product_variants(id)` NULL
* `title` VARCHAR(255)
* `description` TEXT
* `file_url` TEXT  — upload od klienta
* `preview_url` TEXT  — wygenerowany podgląd
* `extra_price` NUMERIC(10,2) NOT NULL DEFAULT 0
* `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING'

  * np. `PENDING`, `IN_REVIEW`, `ACCEPTED`, `REJECTED`, `IN_PRODUCTION`, `SENT`, `DELIVERED`
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `order_item_custom_design`

* `order_item_id` BIGINT PK FK → `order_items(id)`
* `custom_design_id` BIGINT FK → `custom_designs(id)`

---

## 4. Koszyk i zamówienia

### `carts`

* `id` BIGSERIAL PK
* `user_id` BIGINT FK → `users(id)` NULL
* `session_id` VARCHAR(255) NULL
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `cart_items`

* `id` BIGSERIAL PK
* `cart_id` BIGINT FK → `carts(id)`
* `product_id` BIGINT FK → `products(id)`
* `variant_id` BIGINT FK → `product_variants(id)`
* `quantity` INT NOT NULL
* `unit_price` NUMERIC(10,2) NOT NULL
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `orders`

* `id` BIGSERIAL PK
* `order_number` VARCHAR(50) UNIQUE NOT NULL
* `user_id` BIGINT FK → `users(id)` NULL
* `status` VARCHAR(30) NOT NULL DEFAULT 'NEW'

  * `NEW`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED`, `REFUNDED`
* `total_amount` NUMERIC(10,2) NOT NULL
* `items_amount` NUMERIC(10,2) NOT NULL
* `shipping_cost` NUMERIC(10,2) NOT NULL DEFAULT 0
* `payment_method` VARCHAR(30) NOT NULL

  * np. `BLIK`, `CARD`, `PAYPAL`
* `shipping_method` VARCHAR(30) NOT NULL

  * `COURIER`, `PARCEL_LOCKER` itd.
* `parcel_locker_id` BIGINT FK → `parcel_lockers(id)` NULL
* `shipping_address_id` BIGINT FK → `order_addresses(id)`
* `billing_address_id` BIGINT FK → `order_addresses(id)`
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `order_addresses`

* `id` BIGSERIAL PK
* `order_id` BIGINT FK → `orders(id)`
* `type` VARCHAR(20) NOT NULL  — `SHIPPING`, `BILLING`
* `first_name` VARCHAR(100)
* `last_name` VARCHAR(100)
* `street` VARCHAR(255)
* `postal_code` VARCHAR(20)
* `city` VARCHAR(100)
* `country` VARCHAR(100)

---

### `order_items`

* `id` BIGSERIAL PK
* `order_id` BIGINT FK → `orders(id)`
* `product_id` BIGINT FK → `products(id)`
* `variant_id` BIGINT FK → `product_variants(id)`
* `product_name` VARCHAR(255) NOT NULL
* `variant_description` VARCHAR(255)
* `quantity` INT NOT NULL
* `unit_price` NUMERIC(10,2) NOT NULL
* `total_price` NUMERIC(10,2) NOT NULL

---

## 5. Płatności, paczkomaty

### `payments`

* `id` BIGSERIAL PK
* `order_id` BIGINT FK → `orders(id)` UNIQUE
* `payment_method` VARCHAR(30) NOT NULL  — np. `BLIK`
* `provider` VARCHAR(50)  — np. `PRZELEWY24`, `PAYU`
* `status` VARCHAR(30) NOT NULL

  * `PENDING`, `AUTHORIZED`, `CONFIRMED`, `FAILED`, `CANCELLED`
* `amount` NUMERIC(10,2) NOT NULL
* `currency` VARCHAR(3) NOT NULL DEFAULT 'PLN'
* `provider_payment_id` VARCHAR(255)
* `blik_code` VARCHAR(6) NULL
* `raw_response` JSONB
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `updated_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()

---

### `parcel_lockers`

* `id` BIGSERIAL PK
* `provider` VARCHAR(50) NOT NULL  — np. `INPOST`
* `locker_code` VARCHAR(50) NOT NULL
* `name` VARCHAR(255) NOT NULL
* `street` VARCHAR(255)
* `postal_code` VARCHAR(20)
* `city` VARCHAR(100)
* `lat` NUMERIC(9,6)
* `lng` NUMERIC(9,6)
* `active` BOOLEAN NOT NULL DEFAULT TRUE

---

## 6. Opinie i ustawienia

### `product_reviews`

* `id` BIGSERIAL PK
* `product_id` BIGINT FK → `products(id)`
* `user_id` BIGINT FK → `users(id)`
* `rating` INT NOT NULL CHECK (rating BETWEEN 1 AND 5)
* `content` TEXT
* `created_at` TIMESTAMPTZ NOT NULL DEFAULT NOW()
* `is_verified_purchase` BOOLEAN NOT NULL DEFAULT FALSE

> pole `title` zostało usunięte, zgodnie z Twoją prośbą

---

### `settings`

* `key` VARCHAR(100) PK
* `value` TEXT NOT NULL

---

## Relacje – blok markdown do skopiowania

```markdown
- users
  - 1:N user_addresses (user_addresses.user_id → users.id)
  - 1:N user_favorites (user_favorites.user_id → users.id)
  - 1:N custom_designs (custom_designs.user_id → users.id)
  - 1:N carts (carts.user_id → users.id)
  - 1:N orders (orders.user_id → users.id)
  - 1:N product_reviews (product_reviews.user_id → users.id)

- user_addresses
  - N:1 users

- user_favorites
  - N:1 users
  - N:1 products

- products
  - 1:N product_variants (product_variants.product_id → products.id)
  - 1:N product_images (product_images.product_id → products.id)
  - N:M categories (product_categories)
  - N:M tags (product_tags)
  - 1:N product_reviews (product_reviews.product_id → products.id)
  - 1:N custom_designs (custom_designs.base_product_id → products.id)
  - 1:N cart_items (cart_items.product_id → products.id)
  - 1:N order_items (order_items.product_id → products.id)

- product_variants
  - N:1 products
  - 1:N cart_items (cart_items.variant_id → product_variants.id)
  - 1:N order_items (order_items.variant_id → product_variants.id)
  - 1:N custom_designs (custom_designs.variant_id → product_variants.id)

- product_images
  - N:1 products

- categories
  - N:M products (product_categories)
  - 1:N categories (self, parent_id → categories.id)

- product_categories
  - N:1 products
  - N:1 categories

- tags
  - N:M products (product_tags)

- product_tags
  - N:1 products
  - N:1 tags

- custom_designs
  - N:1 users
  - N:1 products (base_product_id)
  - N:1 product_variants (variant_id)
  - 1:1 order_item_custom_design (order_item_custom_design.custom_design_id → custom_designs.id)

- order_item_custom_design
  - 1:1 order_items (order_item_custom_design.order_item_id → order_items.id)
  - 1:1 custom_designs

- carts
  - N:1 users (opcjonalnie, może być NULL)
  - 1:N cart_items (cart_items.cart_id → carts.id)

- cart_items
  - N:1 carts
  - N:1 products
  - N:1 product_variants

- orders
  - N:1 users (opcjonalnie, może być NULL dla gości)
  - 1:N order_items (order_items.order_id → orders.id)
  - 1:N order_addresses (order_addresses.order_id → orders.id)
  - 1:1 payments (payments.order_id → orders.id)
  - N:1 parcel_lockers (orders.parcel_locker_id → parcel_lockers.id)
  - N:1 order_addresses (orders.shipping_address_id → order_addresses.id)
  - N:1 order_addresses (orders.billing_address_id → order_addresses.id)

- order_addresses
  - N:1 orders

- order_items
  - N:1 orders
  - N:1 products
  - N:1 product_variants
  - 1:1 order_item_custom_design (opcjonalnie)

- payments
  - 1:1 orders

- parcel_lockers
  - 1:N orders

- product_reviews
  - N:1 products
  - N:1 users

- settings
  - brak bezpośrednich FK (globalne ustawienia)
```

Jak będziesz chciał, mogę z tego od razu zrobić konkretne `CREATE TABLE` pod PostgreSQL, gotowe do wrzucenia w migrację.
