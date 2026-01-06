## 1. Autoryzacja i użytkownicy

### POST `/auth/register`

Rejestracja nowego usera (LOCAL).

**Body (JSON):**

```json
{
  "email": "user@example.com",
  "password": "SekretneHaslo123!",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "phone": "+48500100100"
}
```

**Response 201:**

```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "phone": "+48500100100",
  "role": "CUSTOMER",
  "createdAt": "2025-11-15T09:00:00Z"
}
```

---

### POST `/auth/login`

Logowanie, zwracasz JWT (lub w cookie).

**Body:**

```json
{
  "email": "user@example.com",
  "password": "SekretneHaslo123!"
}
```

**Response 200:**

```json
{
  "accessToken": "jwt-token...",
  "refreshToken": "refresh-jwt...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "Jan",
    "lastName": "Kowalski",
    "role": "CUSTOMER"
  }
}
```

---

### POST `/auth/refresh`

Odświeżenie access tokenu.

**Body:**

```json
{
  "refreshToken": "refresh-jwt..."
}
```

**Response 200:**

```json
{
  "accessToken": "new-jwt-token..."
}
```

---

### GET `/auth/my-account`

Dane zalogowanego usera (z JWT w headerze/cookie).

**Response 200:**

```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "phone": "+48500100100",
  "role": "CUSTOMER",
  "authType": "LOCAL",
  "createdAt": "2025-11-10T10:00:00Z"
}
```

---

### PATCH `/users/my-account`

Aktualizacja profilu.

**Body (pola opcjonalne):**

```json
{
  "firstName": "Jan",
  "lastName": "Kowalski",
  "phone": "+48500800800"
}
```

**Response 200:**

```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "phone": "+48500800800"
}
```

---

### POST `/users/my-account/change-password`

Zmiana hasła.

**Body:**

```json
{
  "currentPassword": "StareHaslo123",
  "newPassword": "NoweHaslo456"
}
```

**Response 204:** (brak body)

---

## 2. Adresy użytkownika (`user_addresses`)

### GET `/users/my-account/addresses`

Lista adresów usera.

**Response 200:**

```json
{
  "items": [
    {
      "id": 10,
      "label": "Dom",
      "firstName": "Jan",
      "lastName": "Kowalski",
      "street": "Ul. Kwiatowa 1/2",
      "postalCode": "90-100",
      "city": "Łódź",
      "country": "Polska",
      "floor": "3",
      "companyName": null,
      "isDefaultShipping": true,
      "isDefaultBilling": false
    }
  ]
}
```

---

### POST `/users/my-account/addresses`

Dodanie adresu.

**Body:**

```json
{
  "label": "Biuro",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "street": "Ul. Długa 5",
  "postalCode": "00-001",
  "city": "Warszawa",
  "country": "Polska",
  "floor": "2",
  "companyName": "Dekorillo Sp. z o.o.",
  "isDefaultShipping": false,
  "isDefaultBilling": true
}
```

**Response 201:**

```json
{
  "id": 11,
  "label": "Biuro",
  "firstName": "Jan",
  "lastName": "Kowalski",
  "street": "Ul. Długa 5",
  "postalCode": "00-001",
  "city": "Warszawa",
  "country": "Polska",
  "floor": "2",
  "companyName": "Dekorillo Sp. z o.o.",
  "isDefaultShipping": false,
  "isDefaultBilling": true
}
```

---

### PUT `/users/my-account/addresses/{addressId}`

Aktualizacja całego adresu.

**Body:** jak przy POST
**Response 200:** zaktualizowany adres.

### DELETE `/users/my-account/addresses/{addressId}`

**Response 204**

---

## 3. Kategorie i tagi

### GET `/categories`

Drzewo kategorii.

**Query (opcjonalnie):** `parentId` – dla pobrania dzieci.

**Response 200:**

```json
{
  "items": [
    {
      "id": 1,
      "name": "Filmy",
      "slug": "filmy",
      "parentId": null,
      "children": [
        {
          "id": 2,
          "name": "Science-fiction",
          "slug": "filmy-scifi",
          "parentId": 1
        }
      ]
    }
  ]
}
```

---

### GET `/tags`

Lista tagów.

**Response 200:**

```json
{
  "items": [
    { "id": 1, "name": "minimalistyczne" },
    { "id": 2, "name": "retro" }
  ]
}
```

---

## 4. Produkty, warianty, obrazki

### GET `/products`

Lista produktów + filtrowanie.

**Query params (przykład):**

* `page=0&size=20`
* `categorySlug=filmy-scifi`
* `tag=minimalistyczne`
* `personalizable=true`
* `minPrice=39.99&maxPrice=299.99`
* `sort=price,asc` / `sort=createdAt,desc`
* `search=star wars`

**Response 200:**

```json
{
  "page": 0,
  "size": 20,
  "totalItems": 125,
  "totalPages": 7,
  "items": [
    {
      "id": 100,
      "sku": "PLAK-FILM-STARWARS-001",
      "name": "Plakat Star Wars - Minimalistyczny",
      "slug": "plakat-star-wars-minimalistyczny",
      "descShort": "Minimalistyczny plakat inspirowany sagą Star Wars.",
      "basePrice": 59.99,
      "productType": "POSTER",
      "isPersonalizable": true,
      "active": true,
     "mainImageUrl": "/product-images/1",
      "categories": [
        { "id": 1, "name": "Filmy", "slug": "filmy" },
        { "id": 2, "name": "Science-fiction", "slug": "filmy-scifi" }
      ],
      "tags": ["minimalistyczne", "retro"]
    }
  ]
}
```

---

### GET `/products/{slug}`

Szczegóły produktu.

**Response 200:**

```json
{
  "id": 100,
  "sku": "PLAK-FILM-STARWARS-001",
  "name": "Plakat Star Wars - Minimalistyczny",
  "slug": "plakat-star-wars-minimalistyczny",
  "description": "Pełny opis...",
  "descShort": "Minimalistyczny plakat inspirowany sagą Star Wars.",
  "descLong": "<p>HTML z opisem technicznym...</p>",
  "url": "https://dekorillo.pl/produkty/plakat-star-wars-minimalistyczny",
  "productType": "POSTER",
  "isPersonalizable": true,
  "basePrice": 59.99,
  "active": true,
  "createdAt": "2025-10-01T10:00:00Z",
  "images": [
    {
      "id": 1,
      "url": "/product-images/1",
      "altText": "Główny plakat",
      "isMain": true,
      "sortOrder": 0,
      "imageType": "jpeg"
    },
    {
      "id": 2,
      "url": "/product-images/2",
      "altText": "Animacja aranżacji",
      "isMain": false,
      "sortOrder": 1,
      "imageType": "gif"
    }
  ],
  "variants": [
    {
      "id": 1000,
      "sku": "PLAK-FILM-STARWARS-001-A3-MAT",
      "widthMm": 297,
      "heightMm": 420,
      "orientation": "VERTICAL",
      "material": "MAT_PAPER",
      "price": 69.99,
      "stockQty": 12,
      "maxPrintResolutionDpi": 300,
      "active": true
    }
  ],
  "categories": [
    { "id": 1, "name": "Filmy", "slug": "filmy" }
  ],
  "tags": ["minimalistyczne", "retro"],
  "averageRating": 4.7,
  "reviewsCount": 34
}
```

---

### GET `/products/{productId}/variants`

Jeśli chcesz osobno:

**Response 200:**

```json
{
  "items": [
    {
      "id": 1000,
      "sku": "PLAK-FILM-STARWARS-001-A3-MAT",
      "widthMm": 297,
      "heightMm": 420,
      "orientation": "VERTICAL",
      "material": "MAT_PAPER",
      "price": 69.99,
      "stockQty": 12,
      "maxPrintResolutionDpi": 300,
      "active": true
    }
  ]
}
```
---
GET /product-images/{imageId}

Zwraca sam obraz jako odpowiedź HTTP (binarka), bez JSON-a.

Opis w dokumentacji:

imageId – ID rekordu w tabeli product_images.

Response 200:
body = bytes z bazy,
Content-Type = image/jpeg / image/png / image/gif itd.

Przykład (opisowy):
---

## 5. Ulubione (`user_favorites`)

### GET `/users/my-account/favorites`

Lista ulubionych produktów.

**Response 200:**

```json
{
  "items": [
    {
      "productId": 100,
      "slug": "plakat-star-wars-minimalistyczny",
      "name": "Plakat Star Wars - Minimalistyczny",
     "mainImageUrl": "/product-images/1",
      "basePrice": 59.99
    }
  ]
}
```

---

### POST `/users/my-account/favorites`

Dodanie do ulubionych.

**Body:**

```json
{
  "productId": 100
}
```

**Response 201:**

```json
{
  "productId": 100
}
```

---

### DELETE `/users/my-account/favorites/{productId}`

Usunięcie z ulubionych.
**Response 204**

---

## 6. Koszyk (`carts`, `cart_items`)

Obsługa **użytkownika zalogowanego** i **gościa**:

* dla zalogowanego – powiązanie z `user_id`,
* dla gościa – `sessionId` albo `cartToken`.

### POST `/cart`

Utworzenie koszyka dla gościa (opcjonalne, można też tworzyć przy pierwszym dodaniu).

**Body (opcjonalnie):**

```json
{
  "sessionId": "anon-session-uuid"
}
```

**Response 201:**

```json
{
  "id": 500,
  "cartToken": "random-cart-token",
  "sessionId": "anon-session-uuid",
  "createdAt": "2025-11-15T09:30:00Z"
}
```

---

### GET `/cart`

Pobranie aktualnego koszyka (na podstawie JWT lub `Cart-Token` w headerze).

**Response 200:**

```json
{
  "id": 500,
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98
    }
  ],
  "itemsAmount": 139.98,
  "shippingCostEstimate": 15.00,
  "totalAmount": 154.98,
  "updatedAt": "2025-11-15T09:31:00Z"
}
```

---

### POST `/cart/items`

Dodanie produktu do koszyka.

**Body:**

```json
{
  "productId": 100,
  "variantId": 1000,
  "quantity": 2
}
```

**Response 201:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 2,
  "unitPrice": 69.99,
  "totalPrice": 139.98
}
```

---

### PATCH `/cart/items/{itemId}`

Update ilości.

**Body:**

```json
{
  "quantity": 3
}
```

**Response 200:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 3,
  "unitPrice": 69.99,
  "totalPrice": 209.97
}
```

---

### DELETE `/cart/items/{itemId}`

**Response 204**

---

### POST `/cart/merge`

Po zalogowaniu – scalenie koszyka gościa z koszykiem użytkownika.

**Body:**

```json
{
  "guestCartToken": "random-cart-token"
}
```

**Response 200:** zwraca finalny cart:

```json
{
  "id": 501,
  "items": [ /* po merge */ ]
}
```

---

## 7. Custom designy (`custom_designs`)

Statusy możesz traktować jako enum:
`PENDING`, `IN_REVIEW`, `APPROVED`, `REJECTED`, `SENT`, `DELIVERED`.

### GET `/custom-designs`

Lista custom designów zalogowanego usera.

**Response 200:**

```json
{
  "items": [
    {
      "id": 200,
      "baseProductId": 100,
      "variantId": 1000,
      "title": "Mój plakat z kotem",
      "description": "Proszę dodać pastelowe kolory.",
      "fileUrl": "/custom-designs/files/{id}",
      "extraPrice": 40.00,
      "status": "PENDING",
      "createdAt": "2025-11-15T09:40:00Z"
    }
  ]
}
```

---

### POST `/custom-designs`

Zgłoszenie customowego projektu. (Upload pliku możesz robić osobnym endpointem lub tu jako URL.)

**Body:**

```json
{
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png"
}
```

**Response 201:**

```json
{
  "id": 200,
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png",
  "previewUrl": null,
  "extraPrice": 40.00,
  "status": "PENDING"
}
```

---

### GET `/custom-designs/{id}`

Szczegóły jednego custom designu.

---

### PATCH `/custom-designs/{id}`

Update (np. opis, status – dla admina).

**Body (przykład admin):**

```json
{
  "status": "APPROVED",
  "previewUrl": "https://cdn.dekorillo.pl/custom/200/preview.jpg",
  "extraPrice": 50.00
}
```

**Response 200:** zaktualizowany obiekt.

---

## 8. Paczkomaty (`parcel_lockers`)

### GET `/parcel-lockers`

Wyszukiwanie paczkomatów.

**Query:**

* `provider=inpost`
* `city=Łódź`
* `postalCode=90-100`
* `active=true`

**Response 200:**

```json
{
  "items": [
    {
      "id": 1,
      "provider": "INPOST",
      "lockerCode": "LOD01A",
      "name": "Łódź, ul. Kwiatowa 3",
      "street": "Kwiatowa 3",
      "postalCode": "90-100",
      "city": "Łódź",
      "lat": 51.759,
      "lng": 19.458,
      "active": true
    }
  ]
}
```

---

## 9. Zamówienia (`orders`, `order_items`, `order_addresses`)

### POST `/checkout/summary`

Wyliczenie podsumowania (bez tworzenia zamówienia – pre-checkout).

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddressId": 10,
  "billingAddressId": 11,
  "parcelLockerId": null
}
```

**Response 200:**

```json
{
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "currency": "PLN",
  "estimatedDeliveryDate": "2025-11-20"
}
```

---

### POST `/orders`

Finalne utworzenie zamówienia z koszyka.

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "parcelLockerId": null
}
```

**Response 201:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "NEW",
  "userId": 1,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

*(Relacja z `order_item_custom_design` możesz mapować w polu `customDesignId`.)*

---

### GET `/orders`

Zamówienia zalogowanego usera.

**Query:** `page`, `size`, `status` (np. `COMPLETED`, `CANCELLED`).

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 3,
  "totalPages": 1,
  "items": [
    {
      "id": 900,
      "orderNumber": "DKR-2025-000123",
      "status": "PAID",
      "totalAmount": 154.98,
      "createdAt": "2025-11-15T09:45:00Z"
    }
  ]
}
```

---

### GET `/orders/{orderNumber}`

Szczegóły zamówienia.

**Response 200:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "totalAmount": 154.98,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

---

## 10. Płatności (`payments`)

### POST `/payments/init`

Inicjacja płatności (np. przekierowanie do bramki).

**Body:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "paymentMethod": "ONLINE",
  "provider": "PRZELEWY24",
  "blikCode": null
}
```

**Response 201:**

```json
{
  "id": 1000,
  "orderNumber": "DKR-2025-000123",
  "status": "PENDING",
  "amount": 154.98,
  "currency": "PLN",
  "provider": "PRZELEWY24",
  "paymentUrl": "https://pay.example.com/session/abc123"
}
```

---

### POST `/payments/webhook/{provider}`

Webhook od operatora płatności (używany przez provider; ty tylko opisujesz).

**Body:** raw payload providera.
**Response 200/204**

---

### GET `/payments/{orderNumber}`

Status płatności.

**Response 200:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "amount": 154.98,
  "provider": "PRZELEWY24",
  "providerPaymentId": "p24-xyz",
  "createdAt": "2025-11-15T09:47:00Z"
}
```

---

## 11. Opinie o produktach (`product_reviews`)

### GET `/products/{productId}/reviews`

Lista opinii.

**Query:** `page`, `size`, `sort=createdAt,desc`

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 5,
  "totalPages": 1,
  "items": [
    {
      "id": 300,
      "user": {
        "id": 1,
        "firstName": "Jan",
        "lastName": "K."
      },
      "rating": 5,
      "content": "Świetna jakość druku i papieru!",
      "createdAt": "2025-11-10T12:00:00Z",
      "isVerifiedPurchase": true
    }
  ]
}
```

---

### POST `/products/{productId}/reviews`

Dodanie opinii (tylko jeśli user kupił, walidacja po stronie backendu).

**Body:**

```json
{
  "rating": 5,
  "content": "Świetna jakość druku!"
}
```

**Response 201:**

```json
{
  "id": 301,
  "rating": 5,
  "content": "Świetna jakość druku!",
  "createdAt": "2025-11-15T10:00:00Z",
  "isVerifiedPurchase": true
}
```

---

## 12. Ustawienia (`settings`)

### GET `/settings/public`

Publiczne ustawienia sklepu z tabeli `settings` (np. minimalny próg darmowej dostawy, info o personalizacji).

**Response 200:**

```json
{
  "freeShippingThreshold": 200.00,
  "currency": "PLN",
  "supportEmail": "support@dekorillo.pl"
}
```

---

## 13. Admin (skrótowo)

Możesz mieć osobny prefix `/admin` z rolą `ADMIN`:

* `GET /admin/products` – lista produktów (z filtrami i sort).
* `POST /admin/products` – tworzenie produktu.
* `PUT /admin/products/{id}` – update produktu.
* `POST /admin/products/{id}/images` – upload/ustawienie obrazków.
Body (form-data):

file – UploadFile (obowiązkowe)

altText – string (opcjonalne)

isMain – boolean (opcjonalne, domyślnie false)

sortOrder – int (opcjonalne, domyślnie 0)

imageType – string ("jpeg" | "png" | "gif" – możesz wyliczyć z MIME/rozszerzenia)

Response 201:
{
  "id": 1,
  "productId": 100,
  "url": "/product-images/1",
  "altText": "Główny plakat",
  "isMain": true,
  "sortOrder": 0,
  "imageType": "jpeg"
}

* `POST /admin/products/{id}/variants` – dodanie wariantu.
* `GET /admin/orders` – lista zamówień z filtrami (status, data, email).
* `PATCH /admin/orders/{orderNumber}` – zmiana statusu (np. `SENT`, `DELIVERED`).
* `GET /admin/custom-designs` – lista custom designów do review.
* `PATCH /admin/custom-designs/{id}` – zmiana statusu (APPROVED/REJECTED/SENT/DELIVERED).

---

Jeśli chcesz, w kolejnym kroku mogę Ci:

* rozpisać dokładnie **kontrakt dla jednego modułu** (np. tylko checkout) pod OpenAPI,
* albo pomóc dobrać **konwencję nazewniczą statusów** (en/PL, snake/pascal) i typów (`product_type`, `shipping_method`, `payment_method`), żeby wszystko było spójne.

## 6. Koszyk (`carts`, `cart_items`)

Obsługa **użytkownika zalogowanego** i **gościa**:

* dla zalogowanego – powiązanie z `user_id`,
* dla gościa – `sessionId` albo `cartToken`.

### POST `/cart`

Utworzenie koszyka dla gościa (opcjonalne, można też tworzyć przy pierwszym dodaniu).

**Body (opcjonalnie):**

```json
{
  "sessionId": "anon-session-uuid"
}
```

**Response 201:**

```json
{
  "id": 500,
  "cartToken": "random-cart-token",
  "sessionId": "anon-session-uuid",
  "createdAt": "2025-11-15T09:30:00Z"
}
```

---

### GET `/cart`

Pobranie aktualnego koszyka (na podstawie JWT lub `Cart-Token` w headerze).

**Response 200:**

```json
{
  "id": 500,
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98
    }
  ],
  "itemsAmount": 139.98,
  "shippingCostEstimate": 15.00,
  "totalAmount": 154.98,
  "updatedAt": "2025-11-15T09:31:00Z"
}
```

---

### POST `/cart/items`

Dodanie produktu do koszyka.

**Body:**

```json
{
  "productId": 100,
  "variantId": 1000,
  "quantity": 2
}
```

**Response 201:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 2,
  "unitPrice": 69.99,
  "totalPrice": 139.98
}
```

---

### PATCH `/cart/items/{itemId}`

Update ilości.

**Body:**

```json
{
  "quantity": 3
}
```

**Response 200:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 3,
  "unitPrice": 69.99,
  "totalPrice": 209.97
}
```

---

### DELETE `/cart/items/{itemId}`

**Response 204**

---

### POST `/cart/merge`

Po zalogowaniu – scalenie koszyka gościa z koszykiem użytkownika.

**Body:**

```json
{
  "guestCartToken": "random-cart-token"
}
```

**Response 200:** zwraca finalny cart:

```json
{
  "id": 501,
  "items": [ /* po merge */ ]
}
```

---

## 7. Custom designy (`custom_designs`)

Statusy możesz traktować jako enum:
`PENDING`, `IN_REVIEW`, `APPROVED`, `REJECTED`, `SENT`, `DELIVERED`.

### GET `/custom-designs`

Lista custom designów zalogowanego usera.

**Response 200:**

```json
{
  "items": [
    {
      "id": 200,
      "baseProductId": 100,
      "variantId": 1000,
      "title": "Mój plakat z kotem",
      "description": "Proszę dodać pastelowe kolory.",
      "fileUrl": "/custom-designs/files/{id}",
      "extraPrice": 40.00,
      "status": "PENDING",
      "createdAt": "2025-11-15T09:40:00Z"
    }
  ]
}
```

---

### POST `/custom-designs`

Zgłoszenie customowego projektu. (Upload pliku możesz robić osobnym endpointem lub tu jako URL.)

**Body:**

```json
{
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png"
}
```

**Response 201:**

```json
{
  "id": 200,
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png",
  "previewUrl": null,
  "extraPrice": 40.00,
  "status": "PENDING"
}
```

---

### GET `/custom-designs/{id}`

Szczegóły jednego custom designu.

---

### PATCH `/custom-designs/{id}`

Update (np. opis, status – dla admina).

**Body (przykład admin):**

```json
{
  "status": "APPROVED",
  "previewUrl": "https://cdn.dekorillo.pl/custom/200/preview.jpg",
  "extraPrice": 50.00
}
```

**Response 200:** zaktualizowany obiekt.

---

## 8. Paczkomaty (`parcel_lockers`)

### GET `/parcel-lockers`

Wyszukiwanie paczkomatów.

**Query:**

* `provider=inpost`
* `city=Łódź`
* `postalCode=90-100`
* `active=true`

**Response 200:**

```json
{
  "items": [
    {
      "id": 1,
      "provider": "INPOST",
      "lockerCode": "LOD01A",
      "name": "Łódź, ul. Kwiatowa 3",
      "street": "Kwiatowa 3",
      "postalCode": "90-100",
      "city": "Łódź",
      "lat": 51.759,
      "lng": 19.458,
      "active": true
    }
  ]
}
```

---

## 9. Zamówienia (`orders`, `order_items`, `order_addresses`)

### POST `/checkout/summary`

Wyliczenie podsumowania (bez tworzenia zamówienia – pre-checkout).

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddressId": 10,
  "billingAddressId": 11,
  "parcelLockerId": null
}
```

**Response 200:**

```json
{
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "currency": "PLN",
  "estimatedDeliveryDate": "2025-11-20"
}
```

---

### POST `/orders`

Finalne utworzenie zamówienia z koszyka.

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "parcelLockerId": null
}
```

**Response 201:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "NEW",
  "userId": 1,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

*(Relacja z `order_item_custom_design` możesz mapować w polu `customDesignId`.)*

---

### GET `/orders`

Zamówienia zalogowanego usera.

**Query:** `page`, `size`, `status` (np. `COMPLETED`, `CANCELLED`).

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 3,
  "totalPages": 1,
  "items": [
    {
      "id": 900,
      "orderNumber": "DKR-2025-000123",
      "status": "PAID",
      "totalAmount": 154.98,
      "createdAt": "2025-11-15T09:45:00Z"
    }
  ]
}
```

---

### GET `/orders/{orderNumber}`

Szczegóły zamówienia.

**Response 200:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "totalAmount": 154.98,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

---

## 10. Płatności (`payments`)

### POST `/payments/init`

Inicjacja płatności (np. przekierowanie do bramki).

**Body:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "paymentMethod": "ONLINE",
  "provider": "PRZELEWY24",
  "blikCode": null
}
```

**Response 201:**

```json
{
  "id": 1000,
  "orderNumber": "DKR-2025-000123",
  "status": "PENDING",
  "amount": 154.98,
  "currency": "PLN",
  "provider": "PRZELEWY24",
  "paymentUrl": "https://pay.example.com/session/abc123"
}
```

---

### POST `/payments/webhook/{provider}`

Webhook od operatora płatności (używany przez provider; ty tylko opisujesz).

**Body:** raw payload providera.
**Response 200/204**

---

### GET `/payments/{orderNumber}`

Status płatności.

**Response 200:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "amount": 154.98,
  "provider": "PRZELEWY24",
  "providerPaymentId": "p24-xyz",
  "createdAt": "2025-11-15T09:47:00Z"
}
```

---

## 11. Opinie o produktach (`product_reviews`)

### GET `/products/{productId}/reviews`

Lista opinii.

**Query:** `page`, `size`, `sort=createdAt,desc`

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 5,
  "totalPages": 1,
  "items": [
    {
      "id": 300,
      "user": {
        "id": 1,
        "firstName": "Jan",
        "lastName": "K."
      },
      "rating": 5,
      "content": "Świetna jakość druku i papieru!",
      "createdAt": "2025-11-10T12:00:00Z",
      "isVerifiedPurchase": true
    }
  ]
}
```

---

### POST `/products/{productId}/reviews`

Dodanie opinii (tylko jeśli user kupił, walidacja po stronie backendu).

**Body:**

```json
{
  "rating": 5,
  "content": "Świetna jakość druku!"
}
```

**Response 201:**

```json
{
  "id": 301,
  "rating": 5,
  "content": "Świetna jakość druku!",
  "createdAt": "2025-11-15T10:00:00Z",
  "isVerifiedPurchase": true
}
```

---

## 12. Ustawienia (`settings`)

### GET `/settings/public`

Publiczne ustawienia sklepu z tabeli `settings` (np. minimalny próg darmowej dostawy, info o personalizacji).

**Response 200:**

```json
{
  "freeShippingThreshold": 200.00,
  "currency": "PLN",
  "supportEmail": "support@dekorillo.pl"
}
```

---

## 13. Admin (skrótowo)

Możesz mieć osobny prefix `/admin` z rolą `ADMIN`:

* `GET /admin/products` – lista produktów (z filtrami i sort).
* `POST /admin/products` – tworzenie produktu.
* `PUT /admin/products/{id}` – update produktu.
* `POST /admin/products/{id}/images` – upload/ustawienie obrazków.
Body (form-data):

file – UploadFile (obowiązkowe)

altText – string (opcjonalne)

isMain – boolean (opcjonalne, domyślnie false)

sortOrder – int (opcjonalne, domyślnie 0)

imageType – string ("jpeg" | "png" | "gif" – możesz wyliczyć z MIME/rozszerzenia)

Response 201:
{
  "id": 1,
  "productId": 100,
  "url": "/product-images/1",
  "altText": "Główny plakat",
  "isMain": true,
  "sortOrder": 0,
  "imageType": "jpeg"
}

* `POST /admin/products/{id}/variants` – dodanie wariantu.
* `GET /admin/orders` – lista zamówień z filtrami (status, data, email).
* `PATCH /admin/orders/{orderNumber}` – zmiana statusu (np. `SENT`, `DELIVERED`).
* `GET /admin/custom-designs` – lista custom designów do review.
* `PATCH /admin/custom-designs/{id}` – zmiana statusu (APPROVED/REJECTED/SENT/DELIVERED).

---

Jeśli chcesz, w kolejnym kroku mogę Ci:

* rozpisać dokładnie **kontrakt dla jednego modułu** (np. tylko checkout) pod OpenAPI,
* albo pomóc dobrać **konwencję nazewniczą statusów** (en/PL, snake/pascal) i typów (`product_type`, `shipping_method`, `payment_method`), żeby wszystko było spójne.

## 6. Koszyk (`carts`, `cart_items`)

Obsługa **użytkownika zalogowanego** i **gościa**:

* dla zalogowanego – powiązanie z `user_id`,
* dla gościa – `sessionId` albo `cartToken`.

### POST `/cart`

Utworzenie koszyka dla gościa (opcjonalne, można też tworzyć przy pierwszym dodaniu).

**Body (opcjonalnie):**

```json
{
  "sessionId": "anon-session-uuid"
}
```

**Response 201:**

```json
{
  "id": 500,
  "cartToken": "random-cart-token",
  "sessionId": "anon-session-uuid",
  "createdAt": "2025-11-15T09:30:00Z"
}
```

---

### GET `/cart`

Pobranie aktualnego koszyka (na podstawie JWT lub `Cart-Token` w headerze).

**Response 200:**

```json
{
  "id": 500,
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98
    }
  ],
  "itemsAmount": 139.98,
  "shippingCostEstimate": 15.00,
  "totalAmount": 154.98,
  "updatedAt": "2025-11-15T09:31:00Z"
}
```

---

### POST `/cart/items`

Dodanie produktu do koszyka.

**Body:**

```json
{
  "productId": 100,
  "variantId": 1000,
  "quantity": 2
}
```

**Response 201:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 2,
  "unitPrice": 69.99,
  "totalPrice": 139.98
}
```

---

### PATCH `/cart/items/{itemId}`

Update ilości.

**Body:**

```json
{
  "quantity": 3
}
```

**Response 200:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 3,
  "unitPrice": 69.99,
  "totalPrice": 209.97
}
```

---

### DELETE `/cart/items/{itemId}`

**Response 204**

---

### POST `/cart/merge`

Po zalogowaniu – scalenie koszyka gościa z koszykiem użytkownika.

**Body:**

```json
{
  "guestCartToken": "random-cart-token"
}
```

**Response 200:** zwraca finalny cart:

```json
{
  "id": 501,
  "items": [ /* po merge */ ]
}
```

---

## 7. Custom designy (`custom_designs`)

Statusy możesz traktować jako enum:
`PENDING`, `IN_REVIEW`, `APPROVED`, `REJECTED`, `SENT`, `DELIVERED`.

### GET `/custom-designs`

Lista custom designów zalogowanego usera.

**Response 200:**

```json
{
  "items": [
    {
      "id": 200,
      "baseProductId": 100,
      "variantId": 1000,
      "title": "Mój plakat z kotem",
      "description": "Proszę dodać pastelowe kolory.",
      "fileUrl": "/custom-designs/files/{id}",
      "extraPrice": 40.00,
      "status": "PENDING",
      "createdAt": "2025-11-15T09:40:00Z"
    }
  ]
}
```

---

### POST `/custom-designs`

Zgłoszenie customowego projektu. (Upload pliku możesz robić osobnym endpointem lub tu jako URL.)

**Body:**

```json
{
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png"
}
```

**Response 201:**

```json
{
  "id": 200,
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png",
  "previewUrl": null,
  "extraPrice": 40.00,
  "status": "PENDING"
}
```

---

### GET `/custom-designs/{id}`

Szczegóły jednego custom designu.

---

### PATCH `/custom-designs/{id}`

Update (np. opis, status – dla admina).

**Body (przykład admin):**

```json
{
  "status": "APPROVED",
  "previewUrl": "https://cdn.dekorillo.pl/custom/200/preview.jpg",
  "extraPrice": 50.00
}
```

**Response 200:** zaktualizowany obiekt.

---

## 8. Paczkomaty (`parcel_lockers`)

### GET `/parcel-lockers`

Wyszukiwanie paczkomatów.

**Query:**

* `provider=inpost`
* `city=Łódź`
* `postalCode=90-100`
* `active=true`

**Response 200:**

```json
{
  "items": [
    {
      "id": 1,
      "provider": "INPOST",
      "lockerCode": "LOD01A",
      "name": "Łódź, ul. Kwiatowa 3",
      "street": "Kwiatowa 3",
      "postalCode": "90-100",
      "city": "Łódź",
      "lat": 51.759,
      "lng": 19.458,
      "active": true
    }
  ]
}
```

---

## 9. Zamówienia (`orders`, `order_items`, `order_addresses`)

### POST `/checkout/summary`

Wyliczenie podsumowania (bez tworzenia zamówienia – pre-checkout).

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddressId": 10,
  "billingAddressId": 11,
  "parcelLockerId": null
}
```

**Response 200:**

```json
{
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "currency": "PLN",
  "estimatedDeliveryDate": "2025-11-20"
}
```

---

### POST `/orders`

Finalne utworzenie zamówienia z koszyka.

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "parcelLockerId": null
}
```

**Response 201:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "NEW",
  "userId": 1,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

*(Relacja z `order_item_custom_design` możesz mapować w polu `customDesignId`.)*

---

### GET `/orders`

Zamówienia zalogowanego usera.

**Query:** `page`, `size`, `status` (np. `COMPLETED`, `CANCELLED`).

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 3,
  "totalPages": 1,
  "items": [
    {
      "id": 900,
      "orderNumber": "DKR-2025-000123",
      "status": "PAID",
      "totalAmount": 154.98,
      "createdAt": "2025-11-15T09:45:00Z"
    }
  ]
}
```

---

### GET `/orders/{orderNumber}`

Szczegóły zamówienia.

**Response 200:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "totalAmount": 154.98,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

---

## 10. Płatności (`payments`)

### POST `/payments/init`

Inicjacja płatności (np. przekierowanie do bramki).

**Body:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "paymentMethod": "ONLINE",
  "provider": "PRZELEWY24",
  "blikCode": null
}
```

**Response 201:**

```json
{
  "id": 1000,
  "orderNumber": "DKR-2025-000123",
  "status": "PENDING",
  "amount": 154.98,
  "currency": "PLN",
  "provider": "PRZELEWY24",
  "paymentUrl": "https://pay.example.com/session/abc123"
}
```

---

### POST `/payments/webhook/{provider}`

Webhook od operatora płatności (używany przez provider; ty tylko opisujesz).

**Body:** raw payload providera.
**Response 200/204**

---

### GET `/payments/{orderNumber}`

Status płatności.

**Response 200:**

```json
{
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "amount": 154.98,
  "provider": "PRZELEWY24",
  "providerPaymentId": "p24-xyz",
  "createdAt": "2025-11-15T09:47:00Z"
}
```

---

## 11. Opinie o produktach (`product_reviews`)

### GET `/products/{productId}/reviews`

Lista opinii.

**Query:** `page`, `size`, `sort=createdAt,desc`

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 5,
  "totalPages": 1,
  "items": [
    {
      "id": 300,
      "user": {
        "id": 1,
        "firstName": "Jan",
        "lastName": "K."
      },
      "rating": 5,
      "content": "Świetna jakość druku i papieru!",
      "createdAt": "2025-11-10T12:00:00Z",
      "isVerifiedPurchase": true
    }
  ]
}
```

---

### POST `/products/{productId}/reviews`

Dodanie opinii (tylko jeśli user kupił, walidacja po stronie backendu).

**Body:**

```json
{
  "rating": 5,
  "content": "Świetna jakość druku!"
}
```

**Response 201:**

```json
{
  "id": 301,
  "rating": 5,
  "content": "Świetna jakość druku!",
  "createdAt": "2025-11-15T10:00:00Z",
  "isVerifiedPurchase": true
}
```

---

## 12. Ustawienia (`settings`)

### GET `/settings/public`

Publiczne ustawienia sklepu z tabeli `settings` (np. minimalny próg darmowej dostawy, info o personalizacji).

**Response 200:**

```json
{
  "freeShippingThreshold": 200.00,
  "currency": "PLN",
  "supportEmail": "support@dekorillo.pl"
}
```

---

## 13. Admin (skrótowo)

Możesz mieć osobny prefix `/admin` z rolą `ADMIN`:

* `GET /admin/products` – lista produktów (z filtrami i sort).
* `POST /admin/products` – tworzenie produktu.
* `PUT /admin/products/{id}` – update produktu.
* `POST /admin/products/{id}/images` – upload/ustawienie obrazków.
Body (form-data):

file – UploadFile (obowiązkowe)

altText – string (opcjonalne)

isMain – boolean (opcjonalne, domyślnie false)

sortOrder – int (opcjonalne, domyślnie 0)

imageType – string ("jpeg" | "png" | "gif" – możesz wyliczyć z MIME/rozszerzenia)

Response 201:
{
  "id": 1,
  "productId": 100,
  "url": "/product-images/1",
  "altText": "Główny plakat",
  "isMain": true,
  "sortOrder": 0,
  "imageType": "jpeg"
}

* `POST /admin/products/{id}/variants` – dodanie wariantu.
* `GET /admin/orders` – lista zamówień z filtrami (status, data, email).
* `PATCH /admin/orders/{orderNumber}` – zmiana statusu (np. `SENT`, `DELIVERED`).
* `GET /admin/custom-designs` – lista custom designów do review.
* `PATCH /admin/custom-designs/{id}` – zmiana statusu (APPROVED/REJECTED/SENT/DELIVERED).

---

Jeśli chcesz, w kolejnym kroku mogę Ci:

* rozpisać dokładnie **kontrakt dla jednego modułu** (np. tylko checkout) pod OpenAPI,
* albo pomóc dobrać **konwencję nazewniczą statusów** (en/PL, snake/pascal) i typów (`product_type`, `shipping_method`, `payment_method`), żeby wszystko było spójne.

## 6. Koszyk (`carts`, `cart_items`)

Obsługa **użytkownika zalogowanego** i **gościa**:

* dla zalogowanego – powiązanie z `user_id`,
* dla gościa – `sessionId` albo `cartToken`.

### POST `/cart`

Utworzenie koszyka dla gościa (opcjonalne, można też tworzyć przy pierwszym dodaniu).

**Body (opcjonalnie):**

```json
{
  "sessionId": "anon-session-uuid"
}
```

**Response 201:**

```json
{
  "id": 500,
  "cartToken": "random-cart-token",
  "sessionId": "anon-session-uuid",
  "createdAt": "2025-11-15T09:30:00Z"
}
```

---

### GET `/cart`

Pobranie aktualnego koszyka (na podstawie JWT lub `Cart-Token` w headerze).

**Response 200:**

```json
{
  "id": 500,
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98
    }
  ],
  "itemsAmount": 139.98,
  "shippingCostEstimate": 15.00,
  "totalAmount": 154.98,
  "updatedAt": "2025-11-15T09:31:00Z"
}
```

---

### POST `/cart/items`

Dodanie produktu do koszyka.

**Body:**

```json
{
  "productId": 100,
  "variantId": 1000,
  "quantity": 2
}
```

**Response 201:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 2,
  "unitPrice": 69.99,
  "totalPrice": 139.98
}
```

---

### PATCH `/cart/items/{itemId}`

Update ilości.

**Body:**

```json
{
  "quantity": 3
}
```

**Response 200:**

```json
{
  "id": 1,
  "productId": 100,
  "variantId": 1000,
  "quantity": 3,
  "unitPrice": 69.99,
  "totalPrice": 209.97
}
```

---

### DELETE `/cart/items/{itemId}`

**Response 204**

---

### POST `/cart/merge`

Po zalogowaniu – scalenie koszyka gościa z koszykiem użytkownika.

**Body:**

```json
{
  "guestCartToken": "random-cart-token"
}
```

**Response 200:** zwraca finalny cart:

```json
{
  "id": 501,
  "items": [ /* po merge */ ]
}
```

---

## 7. Custom designy (`custom_designs`)

Statusy możesz traktować jako enum:
`PENDING`, `IN_REVIEW`, `APPROVED`, `REJECTED`, `SENT`, `DELIVERED`.

### GET `/custom-designs`

Lista custom designów zalogowanego usera.

**Response 200:**

```json
{
  "items": [
    {
      "id": 200,
      "baseProductId": 100,
      "variantId": 1000,
      "title": "Mój plakat z kotem",
      "description": "Proszę dodać pastelowe kolory.",
      "fileUrl": "/custom-designs/files/{id}",
      "extraPrice": 40.00,
      "status": "PENDING",
      "createdAt": "2025-11-15T09:40:00Z"
    }
  ]
}
```

---

### POST `/custom-designs`

Zgłoszenie customowego projektu. (Upload pliku możesz robić osobnym endpointem lub tu jako URL.)

**Body:**

```json
{
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png"
}
```

**Response 201:**

```json
{
  "id": 200,
  "baseProductId": 100,
  "variantId": 1000,
  "title": "Mój plakat z kotem",
  "description": "Pastelowe kolory, kameleon dekorator w rogu.",
  "fileUrl": "https://cdn.dekorillo.pl/uploads/tmp/abc123.png",
  "previewUrl": null,
  "extraPrice": 40.00,
  "status": "PENDING"
}
```

---

### GET `/custom-designs/{id}`

Szczegóły jednego custom designu.

---

### PATCH `/custom-designs/{id}`

Update (np. opis, status – dla admina).

**Body (przykład admin):**

```json
{
  "status": "APPROVED",
  "previewUrl": "https://cdn.dekorillo.pl/custom/200/preview.jpg",
  "extraPrice": 50.00
}
```

**Response 200:** zaktualizowany obiekt.

---

## 8. Paczkomaty (`parcel_lockers`)

### GET `/parcel-lockers`

Wyszukiwanie paczkomatów.

**Query:**

* `provider=inpost`
* `city=Łódź`
* `postalCode=90-100`
* `active=true`

**Response 200:**

```json
{
  "items": [
    {
      "id": 1,
      "provider": "INPOST",
      "lockerCode": "LOD01A",
      "name": "Łódź, ul. Kwiatowa 3",
      "street": "Kwiatowa 3",
      "postalCode": "90-100",
      "city": "Łódź",
      "lat": 51.759,
      "lng": 19.458,
      "active": true
    }
  ]
}
```

---

## 9. Zamówienia (`orders`, `order_items`, `order_addresses`)

### POST `/checkout/summary`

Wyliczenie podsumowania (bez tworzenia zamówienia – pre-checkout).

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddressId": 10,
  "billingAddressId": 11,
  "parcelLockerId": null
}
```

**Response 200:**

```json
{
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "currency": "PLN",
  "estimatedDeliveryDate": "2025-11-20"
}
```

---

### POST `/orders`

Finalne utworzenie zamówienia z koszyka.

**Body:**

```json
{
  "cartId": 500,
  "shippingMethod": "COURIER",
  "paymentMethod": "ONLINE",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "postalCode": "90-100",
    "city": "Łódź",
    "country": "Polska"
  },
  "billingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Długa 5",
    "postalCode": "00-001",
    "city": "Warszawa",
    "country": "Polska"
  },
  "parcelLockerId": null
}
```

**Response 201:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "NEW",
  "userId": 1,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "totalAmount": 154.98,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "items": [
    {
      "id": 1,
      "productId": 100,
      "variantId": 1000,
      "productName": "Plakat Star Wars - Minimalistyczny",
      "variantDescription": "A3, papier matowy",
      "quantity": 2,
      "unitPrice": 69.99,
      "totalPrice": 139.98,
      "customDesignId": 200
    }
  ]
}
```

*(Relacja z `order_item_custom_design` możesz mapować w polu `customDesignId`.)*

---

### GET `/orders`

Zamówienia zalogowanego usera.

**Query:** `page`, `size`, `status` (np. `COMPLETED`, `CANCELLED`).

**Response 200:**

```json
{
  "page": 0,
  "size": 10,
  "totalItems": 3,
  "totalPages": 1,
  "items": [
    {
      "id": 900,
      "orderNumber": "DKR-2025-000123",
      "status": "PAID",
      "totalAmount": 154.98,
      "createdAt": "2025-11-15T09:45:00Z"
    }
  ]
}
```

---

### GET `/orders/{orderNumber}`

Szczegóły zamówienia.

**Response 200:**

```json
{
  "id": 900,
  "orderNumber": "DKR-2025-000123",
  "status": "PAID",
  "totalAmount": 154.98,
  "itemsAmount": 139.98,
  "shippingCost": 15.00,
  "paymentMethod": "ONLINE",
  "shippingMethod": "COURIER",
  "createdAt": "2025-11-15T09:45:00Z",
  "shippingAddress": {
    "firstName": "Jan",
    "lastName": "Kowalski",
    "street": "Kwiatowa 1/2",
    "