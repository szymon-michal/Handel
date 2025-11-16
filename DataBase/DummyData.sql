-- DummyData.sql – Dekorillo test data seed

-- Insert users (8 records)
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, auth_type, oauth_provider, oauth_provider_user_id) VALUES
('admin@dekorillo.pl', '$2a$10$abcdef123456', 'Anna', 'Kowalska', '+48123456789', 'ADMIN', 'MAIL', NULL, NULL),
('jan.nowak@gmail.com', '$2a$10$ghijkl789012', 'Jan', 'Nowak', '+48987654321', 'CUSTOMER', 'MAIL', NULL, NULL),
('maria.social@fb.com', NULL, 'Maria', 'Wiśniewska', '+48555666777', 'CUSTOMER_SOC', 'FACEBOOK', 'FACEBOOK', 'fb_123456789'),
('piotr.google@gmail.com', NULL, 'Piotr', 'Zieliński', '+48444333222', 'CUSTOMER_SOC', 'GOOGLE', 'GOOGLE', 'google_987654321'),
('katarzyna@test.pl', '$2a$10$mnopqr345678', 'Katarzyna', 'Dąbrowska', '+48111222333', 'CUSTOMER', 'MAIL', NULL, NULL),
('tomasz.fb@facebook.com', NULL, 'Tomasz', 'Lewandowski', '+48888999000', 'CUSTOMER_SOC', 'FACEBOOK', 'FACEBOOK', 'fb_111222333'),
('agnieszka@example.com', '$2a$10$stuvwx901234', 'Agnieszka', 'Wójcik', '+48777888999', 'CUSTOMER', 'MAIL', NULL, NULL),
('moderator@dekorillo.pl', '$2a$10$yzabcd567890', 'Michał', 'Kaczmarek', '+48666777888', 'ADMIN', 'MAIL', NULL, NULL);

-- Insert categories (8 records)
INSERT INTO categories (name, slug, parent_id, sort_order) VALUES
('Filmy', 'filmy', NULL, 1),
('Książki', 'ksiazki', NULL, 2),
('Gry', 'gry', NULL, 3),
('Cytaty', 'cytaty', NULL, 4),
('Akcja', 'akcja', 1, 1),
('Komedia', 'komedia', 1, 2),
('Fantastyka', 'fantastyka', 2, 1),
('Historia', 'historia', NULL, 5);

-- Insert tags (8 records)  
INSERT INTO tags (name) VALUES
('vintage'),
('minimalistyczny'),
('kolorowy'),
('czarno-biały'),
('retro'),
('nowoczesny'),
('klasyczny'),
('abstrakcyjny');

-- Insert parcel_lockers (8 records)
INSERT INTO parcel_lockers (provider, locker_code, name, street, postal_code, city, lat, lng, active) VALUES
('INPOST', 'KRA01', 'Paczkomat KRA01 - Galeria Krakowska', 'ul. Pawia 5', '31-154', 'Kraków', 50.067947, 19.945850, true),
('INPOST', 'WAW02', 'Paczkomat WAW02 - Centrum Handlowe', 'ul. Marszałkowska 104', '00-017', 'Warszawa', 52.229676, 21.012229, true),
('INPOST', 'GDN03', 'Paczkomat GDN03 - Forum Gdańsk', 'ul. Targ Węglowy 11', '80-836', 'Gdańsk', 54.349630, 18.659780, true),
('INPOST', 'WRO04', 'Paczkomat WRO04 - Magnolia Park', 'ul. Legnicka 58', '54-204', 'Wrocław', 51.127380, 17.007170, true),
('INPOST', 'POZ05', 'Paczkomat POZ05 - Stary Browar', 'ul. Półwiejska 42', '61-888', 'Poznań', 52.403710, 16.925940, true),
('INPOST', 'LOD06', 'Paczkomat LOD06 - Manufaktura', 'ul. Karskiego 5', '91-071', 'Łódź', 51.781700, 19.447900, true),
('DPD', 'DPD007', 'DPD Pickup Point - Żabka', 'ul. Floriańska 12', '31-021', 'Kraków', 50.062740, 19.937780, true),
('UPS', 'UPS008', 'UPS Access Point - Shell', 'ul. Grunwaldzka 409', '80-309', 'Gdańsk', 54.372710, 18.612320, true);

-- Insert products (8 records)
INSERT INTO products (sku, name, slug, description, desc_short, desc_long, url, product_type, is_personalizable, base_price) VALUES
('POSTER-001', 'Plakat Filmowy Pulp Fiction', 'plakat-pulp-fiction', 'Kultowy plakat z filmu Pulp Fiction', 'Ikoniczny plakat Tarantino', '<h1>Plakat Pulp Fiction</h1><p>Wysokiej jakości druk kultowego plakatu.</p>', '/produkty/plakat-pulp-fiction', 'POSTER', false, 29.99),
('STICKER-002', 'Naklejka Gwiezdne Wojny Logo', 'naklejka-star-wars', 'Naklejka z logo Gwiezdnych Wojen', 'Logo Imperium w wersji premium', '<h1>Naklejka Star Wars</h1><p>Trwała naklejka winylowa.</p>', '/produkty/naklejka-star-wars', 'STICKER', false, 9.99),
('FRAME-003', 'Rama Drewniana Dąb 30x40cm', 'rama-dab-30x40', 'Elegancka rama z drewna dębowego', 'Naturalne drewno dębowe', '<h1>Rama Dębowa</h1><p>Solidna konstrukcja, naturalny dąb.</p>', '/produkty/rama-dab-30x40', 'FRAME', false, 79.99),
('POSTER-004', 'Plakat Motywacyjny Cel', 'plakat-cel-motywacyjny', 'Inspirujący plakat motywacyjny', 'Motywacja każdego dnia', '<h1>Plakat Motywacyjny</h1><p>Inspiruje do działania.</p>', '/produkty/plakat-cel-motywacyjny', 'POSTER', true, 24.99),
('STICKER-005', 'Zestaw Naklejek Podróżnicze', 'naklejki-podroze', 'Kolekcja naklejek z różnych krajów', '15 naklejek podróżniczych', '<h1>Naklejki Podróżnicze</h1><p>Zestaw 15 naklejek.</p>', '/produkty/naklejki-podroze', 'STICKER', false, 19.99),
('ACCESSORY-006', 'Podkładka Pod Mysz Gaming', 'podkladka-gaming', 'Podkładka dla graczy z motywem cyberpunk', 'Gaming w stylu cyberpunk', '<h1>Podkładka Gaming</h1><p>Antypoślizgowa powierzchnia.</p>', '/produkty/podkładka-gaming', 'ACCESSORY', true, 34.99),
('POSTER-007', 'Plakat Vintage Car', 'plakat-vintage-car', 'Retro plakat z klasycznym samochodem', 'Vintage w najlepszym wydaniu', '<h1>Plakat Vintage</h1><p>Klasyczne samochody lat 60.</p>', '/produkty/plakat-vintage-car', 'POSTER', false, 27.99),
('FRAME-008', 'Rama Metalowa Czarna 50x70cm', 'rama-metalowa-50x70', 'Minimalistyczna czarna rama', 'Nowoczesny design', '<h1>Rama Metalowa</h1><p>Elegancka czerń, solidny metal.</p>', '/produkty/rama-metalowa-50x70', 'FRAME', false, 89.99);

-- Insert settings (8 records)
INSERT INTO settings (key, value) VALUES
('site_title', 'Dekorillo - Sklep z plakatami i dekoracjami'),
('shipping_cost_courier', '15.99'),
('shipping_cost_parcel_locker', '9.99'),
('free_shipping_threshold', '149.00'),
('max_cart_items', '50'),
('default_currency', 'PLN'),
('contact_email', 'kontakt@dekorillo.pl'),
('return_policy_days', '14');

-- Insert user_addresses (8 records)
INSERT INTO user_addresses (user_id, label, first_name, last_name, street, postal_code, city, country, floor, company_name, is_default_shipping, is_default_billing) VALUES
(1, 'Dom', 'Anna', 'Kowalska', 'ul. Floriańska 15/3', '31-021', 'Kraków', 'Polska', '2', NULL, true, true),
(2, 'Praca', 'Jan', 'Nowak', 'ul. Marszałkowska 100', '00-017', 'Warszawa', 'Polska', '5', 'IT Solutions Sp. z o.o.', false, false),
(2, 'Dom', 'Jan', 'Nowak', 'ul. Nowa 45', '02-123', 'Warszawa', 'Polska', NULL, NULL, true, true),
(3, 'Mieszkanie', 'Maria', 'Wiśniewska', 'ul. Długa 22/8', '80-827', 'Gdańsk', 'Polska', '4', NULL, true, true),
(4, 'Dom', 'Piotr', 'Zieliński', 'ul. Szewska 67', '50-139', 'Wrocław', 'Polska', NULL, NULL, true, false),
(5, 'Rodzice', 'Katarzyna', 'Dąbrowska', 'ul. Główna 12', '61-701', 'Poznań', 'Polska', NULL, NULL, false, false),
(5, 'Praca', 'Katarzyna', 'Dąbrowska', 'ul. Święty Marcin 78', '61-110', 'Poznań', 'Polska', '3', 'Design Studio', true, true),
(7, 'Dom', 'Agnieszka', 'Wójcik', 'ul. Piotrkowska 155', '90-236', 'Łódź', 'Polska', '1', NULL, true, true);

-- Insert product_variants (8 records)
INSERT INTO product_variants (product_id, sku, width_mm, height_mm, orientation, material, price, stock_qty, max_print_resolution_dpi) VALUES
(1, 'POSTER-001-A3', 297, 420, 'PORTRAIT', 'PAPER_MATTE', 29.99, 50, 300),
(1, 'POSTER-001-A2', 420, 594, 'PORTRAIT', 'PAPER_MATTE', 39.99, 30, 300),
(2, 'STICKER-002-S', 50, 50, 'SQUARE', 'FOIL_GLOSSY', 9.99, 200, 600),
(3, 'FRAME-003-NATURAL', 300, 400, 'PORTRAIT', 'WOOD_OAK', 79.99, 15, NULL),
(4, 'POSTER-004-A4', 210, 297, 'PORTRAIT', 'PAPER_MATTE', 24.99, 40, 300),
(5, 'STICKER-005-SET', 100, 150, 'LANDSCAPE', 'FOIL_GLOSSY', 19.99, 80, 600),
(6, 'ACCESSORY-006-L', 350, 250, 'LANDSCAPE', 'RUBBER_BASE', 34.99, 25, 150),
(7, 'POSTER-007-A3', 297, 420, 'PORTRAIT', 'PAPER_VINTAGE', 27.99, 35, 300);

-- Insert product_images (8 records)
INSERT INTO product_images (product_id, url, alt_text, is_main, sort_order, image_type) VALUES
-- Produkt 1 – plakat Pulp Fiction
(1, 'https://images.pexels.com/photos/7991579/pexels-photo-7991579.jpeg', 'Plakat Pulp Fiction – ujęcie główne na ścianie', true, 1, 'JPG'),
(1, 'https://images.pexels.com/photos/7991569/pexels-photo-7991569.jpeg', 'Plakat Pulp Fiction – zbliżenie na teksturę papieru', false, 2, 'JPG'),
(1, 'https://images.pexels.com/photos/7991572/pexels-photo-7991572.jpeg', 'Plakat Pulp Fiction – aranżacja nad sofą', false, 3, 'JPG'),

-- Produkt 2 – naklejki Star Wars
(2, 'https://images.pexels.com/photos/8148617/pexels-photo-8148617.jpeg', 'Naklejki Star Wars – arkusz z bohaterami', true, 1, 'PNG'),
(2, 'https://images.pexels.com/photos/8148619/pexels-photo-8148619.jpeg', 'Naklejki Star Wars – naklejone na laptopie', false, 2, 'PNG'),
(2, 'https://images.pexels.com/photos/8148620/pexels-photo-8148620.jpeg', 'Naklejki Star Wars – detal wyciętych kształtów', false, 3, 'PNG'),

-- Produkt 3 – rama dębowa
(3, 'https://images.pexels.com/photos/6476808/pexels-photo-6476808.jpeg', 'Rama dębowa – widok frontowy', true, 1, 'JPG'),
(3, 'https://images.pexels.com/photos/6476583/pexels-photo-6476583.jpeg', 'Rama dębowa – zbliżenie na strukturę drewna', false, 2, 'JPG'),
(3, 'https://images.pexels.com/photos/6476580/pexels-photo-6476580.jpeg', 'Rama dębowa – aranżacja na ścianie galerii', false, 3, 'JPG'),

-- Produkt 4 – plakat motywacyjny
(4, 'https://images.pexels.com/photos/6077447/pexels-photo-6077447.jpeg', 'Plakat motywacyjny – ujęcie główne', true, 1, 'JPG'),
(4, 'https://images.pexels.com/photos/6077445/pexels-photo-6077445.jpeg', 'Plakat motywacyjny – detal typografii', false, 2, 'JPG'),

-- Produkt 5 – naklejki podróżnicze
(5, 'https://images.pexels.com/photos/8148588/pexels-photo-8148588.jpeg', 'Naklejki podróżnicze – zestaw na biurku', true, 1, 'JPG'),
(5, 'https://images.pexels.com/photos/8148584/pexels-photo-8148584.jpeg', 'Naklejki podróżnicze – przyklejone na walizce', false, 2, 'JPG'),

-- Produkt 6 – podkładka gamingowa
(6, 'https://images.pexels.com/photos/2047905/pexels-photo-2047905.jpeg', 'Podkładka gamingowa – motyw cyberpunk, ujęcie główne', true, 1, 'JPG'),
(6, 'https://images.pexels.com/photos/2047909/pexels-photo-2047909.jpeg', 'Podkładka gamingowa – biurko gracza z podświetleniem', false, 2, 'JPG'),

-- Produkt 7 – plakat vintage car
(7, 'https://images.pexels.com/photos/3609855/pexels-photo-3609855.jpeg', 'Plakat Vintage Car – klasyczny samochód, ujęcie główne', true, 1, 'JPG'),
(7, 'https://images.pexels.com/photos/210019/pexels-photo-210019.jpeg', 'Plakat Vintage Car – detal karoserii', false, 2, 'JPG'),

-- Produkt 8 – rama metalowa
(8, 'https://images.pexels.com/photos/6186518/pexels-photo-6186518.jpeg', 'Rama metalowa – minimalistyczna, ujęcie główne', true, 1, 'GIF'),
(8, 'https://images.pexels.com/photos/6186519/pexels-photo-6186519.jpeg', 'Rama metalowa – widok z boku na profil', false, 2, 'GIF');

-- Produkt 1 – mały czerwony PNG jako BLOB
INSERT INTO product_images (product_id, url, img_data, alt_text, is_main, sort_order, image_type)
VALUES (
    1,
    'https://images.pexels.com/photos/7991573/pexels-photo-7991573.jpeg',
    '\x89504e470d0a1a0a0000000d494844520000000200000002080600000072b60d240000001449444154789c63fccfc0f09f8181818189010a001f1702024f94cebe0000000049454e44ae426082',
    'Plakat Pulp Fiction – miniatura zapisana jako BLOB (czerwony placeholder)',
    false,
    99,
    'PNG'
);

-- Produkt 2 – mały zielony PNG jako BLOB
INSERT INTO product_images (product_id, url, img_data, alt_text, is_main, sort_order, image_type)
VALUES (
    2,
    'https://images.pexels.com/photos/8148621/pexels-photo-8148621.jpeg',
    '\x89504e470d0a1a0a0000000d494844520000000200000002080600000072b60d240000001449444154789c6364f8cff09f8181818189010a001e180202efd08de60000000049454e44ae426082',
    'Naklejki Star Wars – miniatura zapisana jako BLOB (zielony placeholder)',
    false,
    99,
    'PNG'
);

-- Produkt 3 – mały niebieski PNG jako BLOB
INSERT INTO product_images (product_id, url, img_data, alt_text, is_main, sort_order, image_type)
VALUES (
    3,
    'https://images.pexels.com/photos/6476581/pexels-photo-6476581.jpeg',
    '\x89504e470d0a1a0a0000000d494844520000000200000002080600000072b60d240000001449444154789c636460f8ff9f8181818189010a001d190202345c1e270000000049454e44ae426082',
    'Rama dębowa – miniatura zapisana jako BLOB (niebieski placeholder)',
    false,
    99,
    'PNG'
);

-- Insert carts (8 records)
INSERT INTO carts (user_id, session_id) VALUES
(1, NULL),
(2, NULL),
(3, NULL),
(NULL, 'sess_anonymous_001'),
(4, NULL),
(5, NULL),
(NULL, 'sess_anonymous_002'),
(7, NULL);

-- Insert user_favorites (8 records)
INSERT INTO user_favorites (user_id, product_id) VALUES
(1, 1),
(1, 3),
(2, 2),
(2, 4),
(3, 5),
(4, 6),
(5, 7),
(7, 8);

-- Insert product_categories (8 records)
INSERT INTO product_categories (product_id, category_id) VALUES
(1, 1),
(1, 5),
(2, 1),
(4, 4),
(5, 1),
(6, 3),
(7, 8),
(8, 4);

-- Insert product_tags (8 records)
INSERT INTO product_tags (product_id, tag_id) VALUES
(1, 1),
(2, 2),
(3, 7),
(4, 6),
(5, 3),
(6, 6),
(7, 5),
(8, 2);

-- Insert custom_designs (8 records)
INSERT INTO custom_designs (user_id, base_product_id, variant_id, title, description, file_url, preview_url, extra_price, status) VALUES
(1, 1, 1, 'Mój Własny Plakat Filmowy', 'Personalizowany plakat z ulubionymi cytatami', '/uploads/custom/design_001.png', '/uploads/previews/preview_001.jpg', 15.00, 'ACCEPTED'),
(2, 4, 5, 'Motywacja Dla Zespołu', 'Plakat motywacyjny z logo firmy', '/uploads/custom/design_002.pdf', '/uploads/previews/preview_002.jpg', 10.00, 'IN_REVIEW'),
(3, 6, 7, 'Gaming Setup Cyberpunk', 'Podkładka z własnym avatarem gracza', '/uploads/custom/design_003.png', '/uploads/previews/preview_003.jpg', 20.00, 'PENDING'),
(4, 1, 2, 'Plakat Na Urodziny', 'Spersonalizowany plakat urodzinowy', '/uploads/custom/design_004.jpg', '/uploads/previews/preview_004.jpg', 12.00, 'ACCEPTED'),
(5, 2, 3, 'Logo Firmy Na Naklejce', 'Naklejka z logo własnej firmy', '/uploads/custom/design_005.svg', '/uploads/previews/preview_005.jpg', 5.00, 'IN_PRODUCTION'),
(1, 7, 8, 'Vintage Z Datą Ślubu', 'Plakat vintage z datą pamiątkową', '/uploads/custom/design_006.png', '/uploads/previews/preview_006.jpg', 18.00, 'SENT'),
(7, 4, 5, 'Cytat Dnia Dla Biura', 'Motywacyjny cytat dla zespołu', '/uploads/custom/design_007.pdf', '/uploads/previews/preview_007.jpg', 8.00, 'DELIVERED'),
(2, 3, 4, 'Rama Ze Zdjęciem Rodzinnym', 'Drewniana rama z grawerem', '/uploads/custom/design_008.jpg', '/uploads/previews/preview_008.jpg', 25.00, 'REJECTED');

-- Insert cart_items (8 records)
INSERT INTO cart_items (cart_id, product_id, variant_id, quantity, unit_price) VALUES
(1, 1, 1, 2, 29.99),
(1, 3, 4, 1, 79.99),
(2, 2, 3, 3, 9.99),
(3, 5, 6, 1, 19.99),
(4, 6, 7, 1, 34.99),
(5, 7, 8, 2, 27.99),
(6, 4, 5, 1, 24.99),
(8, 8, 4, 1, 89.99);

-- Insert orders (without address references first) (8 records)
INSERT INTO orders (order_number, user_id, status, total_amount, items_amount, shipping_cost, payment_method, shipping_method, parcel_locker_id) VALUES
('DK2024001', 1, 'DELIVERED', 155.97, 139.98, 15.99, 'BLIK', 'COURIER', NULL),
('DK2024002', 2, 'SHIPPED', 45.96, 29.97, 15.99, 'CARD', 'COURIER', NULL),
('DK2024003', 3, 'PAID', 29.98, 19.99, 9.99, 'PAYPAL', 'PARCEL_LOCKER', 1),
('DK2024004', NULL, 'CANCELLED', 44.98, 34.99, 9.99, 'BLIK', 'PARCEL_LOCKER', 2),
('DK2024005', 4, 'PROCESSING', 71.97, 55.98, 15.99, 'CARD', 'COURIER', NULL),
('DK2024006', 5, 'NEW', 34.98, 24.99, 9.99, 'BLIK', 'PARCEL_LOCKER', 3),
('DK2024007', 1, 'REFUNDED', 105.98, 89.99, 15.99, 'PAYPAL', 'COURIER', NULL),
('DK2024008', 7, 'DELIVERED', 149.00, 149.00, 0.00, 'CARD', 'COURIER', NULL);

-- Insert order_addresses (8 records)
INSERT INTO order_addresses (order_id, type, first_name, last_name, street, postal_code, city, country) VALUES
(1, 'SHIPPING', 'Anna', 'Kowalska', 'ul. Floriańska 15/3', '31-021', 'Kraków', 'Polska'),
(1, 'BILLING', 'Anna', 'Kowalska', 'ul. Floriańska 15/3', '31-021', 'Kraków', 'Polska'),
(2, 'SHIPPING', 'Jan', 'Nowak', 'ul. Nowa 45', '02-123', 'Warszawa', 'Polska'),
(2, 'BILLING', 'Jan', 'Nowak', 'ul. Marszałkowska 100', '00-017', 'Warszawa', 'Polska'),
(3, 'SHIPPING', 'Maria', 'Wiśniewska', 'ul. Długa 22/8', '80-827', 'Gdańsk', 'Polska'),
(4, 'SHIPPING', 'Anonim', 'Gość', 'ul. Testowa 1', '00-001', 'Warszawa', 'Polska'),
(5, 'SHIPPING', 'Piotr', 'Zieliński', 'ul. Szewska 67', '50-139', 'Wrocław', 'Polska'),
(6, 'BILLING', 'Katarzyna', 'Dąbrowska', 'ul. Święty Marcin 78', '61-110', 'Poznań', 'Polska');

-- Update orders with address references
UPDATE orders SET shipping_address_id = 1, billing_address_id = 2 WHERE id = 1;
UPDATE orders SET shipping_address_id = 3, billing_address_id = 4 WHERE id = 2;
UPDATE orders SET shipping_address_id = 5, billing_address_id = 5 WHERE id = 3;
UPDATE orders SET shipping_address_id = 6, billing_address_id = 6 WHERE id = 4;
UPDATE orders SET shipping_address_id = 7, billing_address_id = 7 WHERE id = 5;
UPDATE orders SET shipping_address_id = 8, billing_address_id = 8 WHERE id = 6;
UPDATE orders SET shipping_address_id = 1, billing_address_id = 2 WHERE id = 7;
UPDATE orders SET shipping_address_id = 1, billing_address_id = 2 WHERE id = 8;

-- Insert order_items (8 records)
INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_description, quantity, unit_price, total_price) VALUES
(1, 1, 1, 'Plakat Filmowy Pulp Fiction', 'A3, Papier matowy', 2, 29.99, 59.98),
(1, 3, 4, 'Rama Drewniana Dąb 30x40cm', 'Naturalne drewno', 1, 79.99, 79.99),
(2, 2, 3, 'Naklejka Gwiezdne Wojny Logo', 'Mała, Folia błyszcząca', 3, 9.99, 29.97),
(3, 5, 6, 'Zestaw Naklejek Podróżnicze', 'Zestaw 15 sztuk', 1, 19.99, 19.99),
(4, 6, 7, 'Podkładka Pod Mysz Gaming', 'Rozmiar L, Gumowa podstawa', 1, 34.99, 34.99),
(5, 7, 8, 'Plakat Vintage Car', 'A3, Papier vintage', 2, 27.99, 55.98),
(6, 4, 5, 'Plakat Motywacyjny Cel', 'A4, Papier matowy', 1, 24.99, 24.99),
(8, 8, 4, 'Rama Metalowa Czarna 50x70cm', 'Czarny metal', 1, 89.99, 89.99);

-- Insert order_item_custom_design (8 records) 
INSERT INTO order_item_custom_design (order_item_id, custom_design_id) VALUES
(1, 1),
(2, 8),
(3, 2),
(4, 5),
(5, 6),
(6, 7),
(7, 4),
(8, 3);

-- Insert payments (8 records)
INSERT INTO payments (order_id, payment_method, provider, status, amount, currency, provider_payment_id, blik_code, raw_response) VALUES
(1, 'BLIK', 'PRZELEWY24', 'CONFIRMED', 155.97, 'PLN', 'p24_tx_12345', '123456', '{"status": "success", "transaction_id": "p24_tx_12345"}'),
(2, 'CARD', 'PAYU', 'CONFIRMED', 45.96, 'PLN', 'payu_67890', NULL, '{"status": "completed", "order_id": "payu_67890"}'),
(3, 'PAYPAL', 'PAYPAL', 'CONFIRMED', 29.98, 'PLN', 'pp_abc123', NULL, '{"id": "pp_abc123", "state": "approved"}'),
(4, 'BLIK', 'PRZELEWY24', 'CANCELLED', 44.98, 'PLN', 'p24_tx_54321', '654321', '{"status": "cancelled", "reason": "user_cancelled"}'),
(5, 'CARD', 'PAYU', 'CONFIRMED', 71.97, 'PLN', 'payu_11111', NULL, '{"status": "completed", "card_type": "VISA"}'),
(6, 'BLIK', 'PRZELEWY24', 'PENDING', 34.98, 'PLN', 'p24_tx_99999', '789012', '{"status": "pending", "waiting_for_confirmation": true}'),
(7, 'PAYPAL', 'PAYPAL', 'CONFIRMED', 105.98, 'PLN', 'pp_refund1', NULL, '{"id": "pp_refund1", "state": "refunded"}'),
(8, 'CARD', 'PAYU', 'CONFIRMED', 149.00, 'PLN', 'payu_final8', NULL, '{"status": "completed", "free_shipping": true}');

-- Insert product_reviews (8 records)
INSERT INTO product_reviews (product_id, user_id, rating, content, is_verified_purchase) VALUES
(1, 2, 5, 'Świetny plakat, bardzo dobra jakość druku. Polecam!', true),
(2, 3, 4, 'Naklejka zgodna z opisem, szybka dostawa.', true),
(3, 4, 5, 'Piękna rama, solidne wykonanie. Idealna do mojego salonu.', true),
(4, 5, 3, 'Plakat OK, ale jakość druku mogłaby być lepsza.', false),
(5, 1, 5, 'Super zestaw naklejek, córka bardzo zadowolona!', true),
(6, 7, 4, 'Podkładka jak najbardziej OK, dobra do gamingu.', true),
(7, 2, 5, 'Bardzo klimatyczny plakat vintage, dokładnie to czego szukałem.', false),
(8, 1, 4, 'Rama metalowa bardzo elegancka, ale cena trochę wysoka.', true);