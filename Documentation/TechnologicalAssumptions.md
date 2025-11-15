Jasne, skrót zasad – gotowe do wklejenia w prompt.

---

### 1) Obrazy produktów

* Obrazy **trzymamy w bazie PostgreSQL** jako BLOB (`BYTEA` / `LargeBinary`), **nie na dysku kontenera**.
* Tabela `product_images` zawiera m.in.: `id`, `product_id`, `content_type`, `image_type`, `image_data`, `alt_text`, `is_main`, `sort_order`.
* Upload obrazów:

  * `POST /admin/products/{productId}/images` (`multipart/form-data`, pole `file`).
  * Backend zapisuje bajty pliku w `image_data`, MIME w `content_type`.
  * W odpowiedzi zwracany jest URL w formie `/product-images/{imageId}`.
* Serwowanie obrazów:

  * `GET /product-images/{imageId}` zwraca binarkę z `image_data` z odpowiednim `Content-Type`.
* Wszystkie pola typu `mainImageUrl` / `images[].url` w API produktów zwracają **ścieżkę do backendu** (`/product-images/{id}`), a nie zewnętrzny CDN.

---

### 2) Autoryzacja – JWT w `HttpOnly` cookie (FastAPI)

* Używamy **JWT** z polami co najmniej: `sub` (id użytkownika), `role`, `exp`.
* Token **nie** jest trzymany w `localStorage`.
  Zamiast tego jest w ciasteczku:

  * nazwa np. `access_token`
  * flagi: `HttpOnly`, `Secure`, `Path=/`, `SameSite=Lax`.
* `POST /auth/login`:

  * po poprawnym logowaniu generuje JWT i ustawia `Set-Cookie: access_token=<JWT>; ...`.
* Dependency `get_current_user`:

  * czyta cookie `access_token`, dekoduje JWT, pobiera usera z bazy,
  * rzuca `401`, jeśli brak/niepoprawny.
* Dependency `require_admin`:

  * używa `get_current_user`, sprawdza `role == "ADMIN"`, inaczej `403`.
* `GET /auth/me` korzysta z `get_current_user` i zwraca dane zalogowanego usera.
* `POST /auth/logout` czyści ciasteczko `access_token` (`Max-Age=0`).
