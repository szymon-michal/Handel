Poniżej masz porządną, „ludzką” dokumentację całego **Cart API**, wyciągniętą z tego Swaggera. Możesz ją wkleić do README / Confluence.

---

# Cart API – dokumentacja

Base URL (przykład):
`/api/v1/cart`

Koszyk obsługuje **gościa** i **zalogowanego użytkownika**:

* `sessionId` – identyfikator sesji gościa (query string).
* `Cart-Token` – token koszyka (nagłówek). Zwracany przy tworzeniu koszyka, potem wymagany przy operacjach na koszyku.
* `authorization` – nagłówek autoryzacji (np. `Bearer <JWT>`), używany gdy user jest zalogowany.

Wszystkie odpowiedzi są w `application/json`.

---

## 1. Model odpowiedzi

### 1.1. CartItem

```json
{
  "id": 0,
  "productId": 0,
  "variantId": 0,
  "productName": "string",
  "variantDescription": "string",
  "quantity": 0,
  "unitPrice": "0.0000000000",
  "totalPrice": "0.0000000000"
}
```

**Pola:**

* `id` *(integer)* – ID pozycji koszyka.
* `productId` *(integer)* – ID produktu.
* `variantId` *(integer)* – ID wariantu (np. rozmiar/kolor).
* `productName` *(string)* – nazwa produktu.
* `variantDescription` *(string)* – opis wariantu.
* `quantity` *(integer)* – ilość sztuk w koszyku.
* `unitPrice` *(string)* – cena jednostkowa (jako string, zazwyczaj decimal z dużą precyzją).
* `totalPrice` *(string)* – wartość pozycji = `quantity * unitPrice`.

---

### 1.2. Cart

```json
{
  "id": 0,
  "items": [
    {
      "id": 0,
      "productId": 0,
      "variantId": 0,
      "productName": "string",
      "variantDescription": "string",
      "quantity": 0,
      "unitPrice": "0.0000000000",
      "totalPrice": "0.0000000000"
    }
  ],
  "itemsAmount": "0.0000000000",
  "shippingCostEstimate": "0.0000000000",
  "totalAmount": "0.0000000000",
  "updatedAt": "2025-11-29T21:23:38.040Z"
}
```

**Pola:**

* `id` *(integer)* – ID koszyka.
* `items` *(CartItem[])* – lista pozycji koszyka.
* `itemsAmount` *(string)* – łączna wartość wszystkich pozycji (bez dostawy).
* `shippingCostEstimate` *(string)* – szacowany koszt dostawy.
* `totalAmount` *(string)* – suma całkowita = `itemsAmount + shippingCostEstimate`.
* `updatedAt` *(string, ISO date-time)* – ostatnia aktualizacja koszyka.

---

### 1.3. ValidationError (422)

Przykład:

```json
{
  "detail": [
    {
      "loc": ["string", 0],
      "msg": "string",
      "type": "string"
    }
  ]
}
```

**Pola:**

* `detail` – lista błędów walidacji:

  * `loc` – ścieżka do błędnego pola (np. `["body", "quantity"]`).
  * `msg` – opis błędu.
  * `type` – techniczny typ błędu (np. `type_error.integer`).

---

## 2. POST `/api/v1/cart/` – Create Cart

**Opis:**
Tworzy koszyk dla użytkownika gościa i zwraca token koszyka.

### Request

* **Method:** `POST`
* **URL:** `/api/v1/cart/`
* **Headers:**

  * `Content-Type: application/json`
* **Query params:** brak
* **Body (required):**

```json
{
  "sessionId": "string"
}
```

**Pola body:**

* `sessionId` *(string)* – identyfikator sesji po stronie frontu.
  Zazwyczaj losowy UUID zapisany w cookie/localStorage.

### Responses

#### 201 – Successful Response

Body:

```json
"string"
```

Interpretacja:
Ta wartość to **Cart-Token** – token koszyka, który trzeba potem przekazywać w nagłówku `Cart-Token` przy kolejnych wywołaniach (GET/POST/PATCH/DELETE).

#### 422 – Validation Error

Body: jak w sekcji *ValidationError*.

---

## 3. GET `/api/v1/cart/` – Get Cart

**Opis:**
Zwraca aktualny stan koszyka (pozycje, sumy, koszt dostawy).

### Request

* **Method:** `GET`
* **URL:** `/api/v1/cart/`

#### Query params

* `sessionId` *(string | null, optional)*
  Identyfikator sesji gościa. Jeśli używasz samego tokena koszyka i logowania – może być null, zależy od backendu.

#### Headers

* `authorization` *(string | null, optional)*
  Token autoryzacyjny zalogowanego użytkownika (np. `Bearer <JWT>`).

* `Cart-Token` *(string | null, optional)*
  Token koszyka zwrócony przez `POST /api/v1/cart/`.
  W praktyce – **wymagany**, żeby backend wiedział, który koszyk pobrać.

### Responses

#### 200 – Successful Response

Body: obiekt `Cart`, np.:

```json
{
  "id": 1,
  "items": [
    {
      "id": 10,
      "productId": 123,
      "variantId": 456,
      "productName": "Przykładowy produkt",
      "variantDescription": "Rozmiar M / kolor czarny",
      "quantity": 2,
      "unitPrice": "129.9900000000",
      "totalPrice": "259.9800000000"
    }
  ],
  "itemsAmount": "259.9800000000",
  "shippingCostEstimate": "15.0000000000",
  "totalAmount": "274.9800000000",
  "updatedAt": "2025-11-29T21:23:38.040Z"
}
```

#### 422 – Validation Error

Body: jak w sekcji *ValidationError*.

---

## 4. POST `/api/v1/cart/items` – Add Cart Item

**Opis:**
Dodaje nową pozycję do koszyka.

### Request

* **Method:** `POST`
* **URL:** `/api/v1/cart/items`

#### Query params

* `sessionId` *(string | null, optional)* – jak wyżej.

#### Headers

* `authorization` *(string | null, optional)* – jak wyżej.
* `Cart-Token` *(string | null, optional)* – token koszyka.

#### Body (required)

```json
{
  "productId": 0,
  "variantId": 0,
  "quantity": 0
}
```

**Pola body:**

* `productId` *(integer, required)* – ID produktu, który dodajesz.
* `variantId` *(integer, required)* – ID wariantu (jeśli produkt ma warianty).
* `quantity` *(integer, required)* – ilość dodawana do koszyka.
  Zazwyczaj > 0.

### Responses

#### 201 – Successful Response

Zwraca dodaną pozycję w formacie `CartItem`:

```json
{
  "id": 10,
  "productId": 123,
  "variantId": 456,
  "productName": "Przykładowy produkt",
  "variantDescription": "Rozmiar M / kolor czarny",
  "quantity": 2,
  "unitPrice": "129.9900000000",
  "totalPrice": "259.9800000000"
}
```

#### 422 – Validation Error

Body: jak w sekcji *ValidationError*.

---

## 5. PATCH `/api/v1/cart/items/{item_id}` – Update Cart Item

**Opis:**
Aktualizuje istniejącą pozycję w koszyku (np. ilość).
Swagger na screenach pokazuje tylko odpowiedzi, więc **schemat body trzeba zweryfikować w kodzie**. Poniżej zakładam typowy scenariusz: zmiana samej ilości.

### Request

* **Method:** `PATCH`
* **URL:** `/api/v1/cart/items/{item_id}`

#### Path params

* `item_id` *(integer, required)* – ID pozycji koszyka (pole `id` z `CartItem`).

#### Query params

* `sessionId` *(string | null, optional)*

#### Headers

* `authorization` *(string | null, optional)*
* `Cart-Token` *(string | null, optional)*

#### Body (przykładowe – do potwierdzenia)

```json
{
  "quantity": 3
}
```

**Pola body (przy założeniu, że tylko ilość):**

* `quantity` *(integer, required)* – nowa ilość dla pozycji.

### Responses

#### 200 – Successful Response

Zwraca zaktualizowaną pozycję `CartItem`:

```json
{
  "id": 10,
  "productId": 123,
  "variantId": 456,
  "productName": "Przykładowy produkt",
  "variantDescription": "Rozmiar M / kolor czarny",
  "quantity": 3,
  "unitPrice": "129.9900000000",
  "totalPrice": "389.9700000000"
}
```

#### 422 – Validation Error

Body: jak w sekcji *ValidationError*.

---

## 6. DELETE `/api/v1/cart/items/{item_id}` – Delete Cart Item

**Opis:**
Usuwa pozycję z koszyka.

### Request

* **Method:** `DELETE`
* **URL:** `/api/v1/cart/items/{item_id}`

#### Path params

* `item_id` *(integer, required)* – ID pozycji koszyka.

#### Query params

* `sessionId` *(string | null, optional)*

#### Headers

* `authorization` *(string | null, optional)*
* `Cart-Token` *(string | null, optional)*

### Responses

#### 204 – Successful Response

Brak body (pusta odpowiedź). Pozycja została usunięta.

#### 422 – Validation Error

Body: jak w sekcji *ValidationError*.

---

## 7. POST `/api/v1/cart/merge` – Merge Carts (tylko zarys)

W Swaggerze widać endpoint `POST /api/v1/cart/merge` z ikoną kłódki, ale na screenach nie ma jego szczegółów. Można założyć, że:

* Łączy koszyk gościa (z `sessionId` / `Cart-Token`) z koszykiem zalogowanego usera (`authorization`).
* Wymaga autoryzacji.

Szczegóły (body, odpowiedzi) musisz podejrzeć bezpośrednio w Swaggerze lub w kodzie backendu.

---

## 8. Typowy flow użycia na froncie

1. **Gość wchodzi na sklep:**

   * Generujesz `sessionId` (np. UUID) i zapisujesz w cookie/localStorage.
   * Wywołujesz `POST /api/v1/cart/` z `{ "sessionId": "<twój_sessionId>" }`.
   * Z odpowiedzi zapisujesz zwrócony string jako `cartToken`.

2. **Dodawanie produktu:**

   * `POST /api/v1/cart/items?sessionId=<sessionId>`
     Nagłówek: `Cart-Token: <cartToken>`
     Body: `{ "productId": ..., "variantId": ..., "quantity": ... }`.

3. **Pobranie koszyka (np. przy odświeżeniu strony):**

   * `GET /api/v1/cart/?sessionId=<sessionId>`
     Nagłówek: `Cart-Token: <cartToken>`.

4. **Zmiana ilości / usunięcie pozycji:**

   * PATCH/DELETE `/api/v1/cart/items/{item_id}` z tym samym `sessionId` i `Cart-Token`.

5. **Użytkownik się loguje:**

   * Front zaczyna wysyłać dodatkowo `authorization: Bearer <token>` przy wywołaniach koszyka.
   * Opcjonalnie wywołujesz `POST /api/v1/cart/merge`, żeby połączyć koszyk gościa z koszykiem usera.

---

## 9. Kontrakt dla frontendu (ważne pod Vite / Docker)

Poniżej doprecyzowanie pod Twoją aktualną konfigurację (Docker + Vite):

1. **Base URL**

   * W docker-compose frontend ma:
     * `VITE_API_BASE_URL = "http://dekorillo-backend:8000/api/v1"`
   * Oznacza to, że wszystkie wywołania koszyka powinny być robione względem:
     * `POST   ${VITE_API_BASE_URL}/cart/`
     * `GET    ${VITE_API_BASE_URL}/cart/`
     * `POST   ${VITE_API_BASE_URL}/cart/items`
     * `PATCH  ${VITE_API_BASE_URL}/cart/items/{item_id}`
     * `DELETE ${VITE_API_BASE_URL}/cart/items/{item_id}`

2. **Inicjalizacja koszyka (uniknięcie „Failed to fetch” przed logowaniem)**

   Front powinien robić to w takiej kolejności:

   1. Odczytaj `sessionId` i `cartToken` z `localStorage` (lub podobnego storage).
   2. Jeśli **brak** `sessionId`:
      * Wygeneruj np. `crypto.randomUUID()` i zapisz jako `sessionId`.
   3. Jeśli **brak** `cartToken`:
      * Wywołaj `POST ${VITE_API_BASE_URL}/cart/`
        * Body: `{ "sessionId": "<twój_sessionId>" }`
        * Bez nagłówka `Cart-Token` (to pierwszy krok).
      * Odpowiedź 201 to string – zapisz go jako `cartToken`.
   4. Dopiero po posiadaniu **obu** (`sessionId` i `cartToken`) wywołuj:
      * `GET ${VITE_API_BASE_URL}/cart/?sessionId=<sessionId>`
      * Nagłówek: `Cart-Token: <cartToken>`

   Dzięki temu `getCart()` **nie powinno być wywoływane**, gdy brakuje `cartToken` – zamiast tego trzeba najpierw utworzyć koszyk.

3. **Add to cart (po zalogowaniu i jako gość)**

   Niezależnie od tego, czy user jest zalogowany:

   * Endpoint: `POST ${VITE_API_BASE_URL}/cart/items?sessionId=<sessionId>`
   * Nagłówki:
     * `Cart-Token: <cartToken>`
     * (opcjonalnie, gdy zalogowany) `authorization: Bearer <JWT>`
   * Body:
     ```json
     {
       "productId": 100,
       "variantId": 1000,
       "quantity": 1
     }
     ```

   Jeśli frontend wywoła `POST /cart/items` lub `GET /cart` **bez** `Cart-Token` lub na złym `baseURL`, skończy się to błędem `TypeError: Failed to fetch` (brak odpowiedzi z backendu albo 4xx/5xx).

4. **Rekomendacja implementacyjna**

   W serwisie frontowym (`cartApi`):

   * `initCart()`:
     * sprawdza `sessionId` i `cartToken`;
     * jeżeli `cartToken` brak – robi `POST /cart/` i zapisuje token;
     * nie loguje błędów jako „Failed to refresh cart”, dopóki nie przejdzie tej inicjalizacji.
   * `getCart()`:
     * jeśli nie ma `cartToken`, najpierw `await initCart()`;
     * dopiero potem `GET /cart/?sessionId=...` z nagłówkiem `Cart-Token`.

   Taka sekwencja eliminuje sytuację, w której tuż po załadowaniu strony widzisz w konsoli:
   `Failed to refresh cart: TypeError: Failed to fetch`
   mimo że użytkownik nic jeszcze nie zrobił.
