-- MOLLA normalized schema and starter catalog.
-- Contains catalog/reference data only; no customer, cart, address, or order data.
CREATE DATABASE IF NOT EXISTS `molla_app` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `molla_app`;
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `users` (
  `user_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `full_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(254) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Store a server-generated password hash; never a plain password',
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `categories` (
  `category_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `parent_category_id` bigint unsigned DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `display_order` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`category_id`),
  UNIQUE KEY `uq_categories_slug` (`slug`),
  KEY `ix_categories_parent` (`parent_category_id`),
  CONSTRAINT `fk_categories_parent` FOREIGN KEY (`parent_category_id`) REFERENCES `categories` (`category_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `colors` (
  `color_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `hex_code` char(7) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`color_id`),
  UNIQUE KEY `uq_colors_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sizes` (
  `size_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  `display_order` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`size_id`),
  UNIQUE KEY `uq_sizes_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `collections` (
  `collection_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(140) COLLATE utf8mb4_unicode_ci NOT NULL,
  `eyebrow` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`collection_id`),
  UNIQUE KEY `uq_collections_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `products` (
  `product_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `category_id` bigint unsigned NOT NULL,
  `audience` enum('Women','Men','Unisex') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `price` decimal(10,2) NOT NULL,
  `compare_at_price` decimal(10,2) DEFAULT NULL COMMENT 'Original/reference price shown crossed out',
  `currency` char(3) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USD',
  `badge` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'NEW, BESTSELLER, ESSENTIAL, EXCLUSIVE',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  `is_featured` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_id`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `ix_products_category_active` (`category_id`,`is_active`),
  KEY `ix_products_featured` (`is_featured`,`is_active`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`category_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_products_compare` CHECK (((`compare_at_price` is null) or (`compare_at_price` >= `price`))),
  CONSTRAINT `chk_products_price` CHECK ((`price` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_images` (
  `image_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `image_url` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL,
  `alt_text` varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `display_order` smallint unsigned NOT NULL DEFAULT '0',
  `is_primary` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`image_id`),
  KEY `ix_product_images_product` (`product_id`,`display_order`),
  CONSTRAINT `fk_product_images_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `product_variants` (
  `variant_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `product_id` bigint unsigned NOT NULL,
  `size_id` bigint unsigned DEFAULT NULL,
  `color_id` bigint unsigned DEFAULT NULL,
  `sku` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `stock_qty` int unsigned NOT NULL DEFAULT '0',
  `is_active` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`variant_id`),
  UNIQUE KEY `uq_variants_sku` (`sku`),
  UNIQUE KEY `uq_variant_product_options` (`product_id`,`size_id`,`color_id`),
  KEY `ix_variants_product_stock` (`product_id`,`is_active`,`stock_qty`),
  KEY `fk_variants_size` (`size_id`),
  KEY `fk_variants_color` (`color_id`),
  CONSTRAINT `fk_variants_color` FOREIGN KEY (`color_id`) REFERENCES `colors` (`color_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_variants_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_variants_size` FOREIGN KEY (`size_id`) REFERENCES `sizes` (`size_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `collection_products` (
  `collection_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `display_order` smallint unsigned NOT NULL DEFAULT '0',
  PRIMARY KEY (`collection_id`,`product_id`),
  KEY `fk_collection_products_product` (`product_id`),
  CONSTRAINT `fk_collection_products_collection` FOREIGN KEY (`collection_id`) REFERENCES `collections` (`collection_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_collection_products_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `addresses` (
  `address_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `label` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Home',
  `recipient_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address_line1` varchar(180) COLLATE utf8mb4_unicode_ci NOT NULL,
  `address_line2` varchar(180) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `city` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `region` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `postal_code` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `country_code` char(2) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`address_id`),
  KEY `ix_addresses_user` (`user_id`),
  CONSTRAINT `fk_addresses_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `carts` (
  `cart_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned DEFAULT NULL,
  `guest_token` char(36) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `status` enum('active','converted','abandoned') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`cart_id`),
  UNIQUE KEY `uq_carts_guest_token` (`guest_token`),
  KEY `ix_carts_user_status` (`user_id`,`status`),
  CONSTRAINT `fk_carts_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `wishlists` (
  `wishlist_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `product_id` bigint unsigned NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`wishlist_id`),
  UNIQUE KEY `uq_wishlist_user_product` (`user_id`,`product_id`),
  KEY `fk_wishlists_product` (`product_id`),
  CONSTRAINT `fk_wishlists_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`product_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_wishlists_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `cart_items` (
  `cart_item_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `cart_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned NOT NULL,
  `quantity` int unsigned NOT NULL DEFAULT '1',
  `added_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`cart_item_id`),
  UNIQUE KEY `uq_cart_variant` (`cart_id`,`variant_id`),
  KEY `fk_cart_items_variant` (`variant_id`),
  CONSTRAINT `fk_cart_items_cart` FOREIGN KEY (`cart_id`) REFERENCES `carts` (`cart_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_cart_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`variant_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `chk_cart_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `orders` (
  `order_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `address_id` bigint unsigned DEFAULT NULL,
  `order_number` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('pending','paid','processing','shipped','delivered','cancelled','refunded') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `subtotal` decimal(10,2) NOT NULL,
  `shipping_fee` decimal(10,2) NOT NULL DEFAULT '0.00',
  `discount_amount` decimal(10,2) NOT NULL DEFAULT '0.00',
  `total` decimal(10,2) NOT NULL,
  `currency` char(3) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USD',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`order_id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `ix_orders_user_created` (`user_id`,`created_at`),
  KEY `fk_orders_address` (`address_id`),
  CONSTRAINT `fk_orders_address` FOREIGN KEY (`address_id`) REFERENCES `addresses` (`address_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payments` (
  `payment_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `method` enum('cash_on_delivery','card','bank_transfer','other') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'cash_on_delivery',
  `status` enum('pending','authorized','paid','failed','refunded') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pending',
  `amount` decimal(10,2) NOT NULL,
  `transaction_reference` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `paid_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`payment_id`),
  KEY `ix_payments_order` (`order_id`),
  CONSTRAINT `fk_payments_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order_items` (
  `order_item_id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `order_id` bigint unsigned NOT NULL,
  `variant_id` bigint unsigned DEFAULT NULL,
  `product_name` varchar(160) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT 'Snapshot preserves order history if catalog changes',
  `sku` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `size_name` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `color_name` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unit_price` decimal(10,2) NOT NULL,
  `quantity` int unsigned NOT NULL,
  `line_total` decimal(10,2) NOT NULL,
  PRIMARY KEY (`order_item_id`),
  KEY `ix_order_items_order` (`order_id`),
  KEY `fk_order_items_variant` (`variant_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_order_items_variant` FOREIGN KEY (`variant_id`) REFERENCES `product_variants` (`variant_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_order_item_quantity` CHECK ((`quantity` > 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;

-- Catalog/reference data; safe to import more than once.
INSERT IGNORE INTO `categories` (`category_id`,`parent_category_id`,`name`,`slug`,`image_url`,`is_active`,`display_order`) VALUES
  (1,NULL,'Women\'s Clothing','womens-clothing',NULL,1,1),
  (2,NULL,'Men\'s Clothing','mens-clothing',NULL,1,2),
  (3,NULL,'Accessories','accessories',NULL,1,3),
  (4,NULL,'Jackets','jackets',NULL,1,4),
  (5,NULL,'T-Shirts','t-shirts',NULL,1,5),
  (6,NULL,'Shirts','shirts',NULL,1,6),
  (7,NULL,'Trousers','trousers',NULL,1,7),
  (8,NULL,'Jeans','jeans',NULL,1,8),
  (9,NULL,'Hoodies','hoodies',NULL,1,9),
  (10,NULL,'Dresses','dresses',NULL,1,10);

INSERT IGNORE INTO `colors` (`color_id`,`name`,`hex_code`) VALUES
  (1,'Black','#111111'),
  (2,'White','#F5F5F0'),
  (3,'Beige','#C9B89A'),
  (4,'Blue','#526E87');

INSERT IGNORE INTO `sizes` (`size_id`,`name`,`display_order`) VALUES
  (1,'XS',1),
  (2,'S',2),
  (3,'M',3),
  (4,'L',4),
  (5,'XL',5),
  (6,'One Size',6);

INSERT IGNORE INTO `collections` (`collection_id`,`name`,`slug`,`eyebrow`,`description`,`image_url`,`is_active`) VALUES
  (1,'After hours.','after-hours','MOLLA EDITION 01','The MOLLA Edit: considered styles for after hours.',NULL,1);

INSERT IGNORE INTO `products` (`product_id`,`category_id`,`audience`,`name`,`slug`,`description`,`price`,`compare_at_price`,`currency`,`badge`,`is_active`,`is_featured`,`created_at`,`updated_at`) VALUES
  (1,4,'Men','The Everyday Trench','everyday-trench','A considered everyday trench coat.','129.00','159.00','USD','NEW',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (2,6,'Women','Relaxed Poplin Shirt','relaxed-poplin-shirt','A relaxed fit poplin shirt for everyday layering.','54.00','68.00','USD',NULL,1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (3,4,'Women','Studio Denim Jacket','studio-denim-jacket','A structured denim jacket with an easy fit.','89.00','110.00','USD','BESTSELLER',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (4,9,'Men','Oversized City Hoodie','oversized-city-hoodie','An oversized city layer in soft cotton blend.','72.00','90.00','USD','NEW',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (5,3,'Women','The Minimal Tote','minimal-tote','A clean, versatile tote for daily essentials.','65.00','80.00','USD',NULL,1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (6,5,'Men','Form T-Shirt','form-t-shirt','A refined essential tee with a relaxed silhouette.','32.00','40.00','USD','ESSENTIAL',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (7,10,'Women','After Hours Dress','after-hours-dress','An elegant black dress for evening occasions.','105.00','130.00','USD','EXCLUSIVE',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57'),
  (8,4,'Women','Soft Structure Blazer','soft-structure-blazer','A softly tailored blazer in a neutral tone.','112.00','140.00','USD','NEW',1,1,'2026-12-12 13:54:11','2026-12-12 21:08:57');

INSERT IGNORE INTO `product_images` (`image_id`,`product_id`,`image_url`,`alt_text`,`display_order`,`is_primary`) VALUES
  (1,1,'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=900&q=85','The Everyday Trench',1,1),
  (2,2,'https://images.unsplash.com/photo-1598554747436-c9293d6a588f?auto=format&fit=crop&w=900&q=85','Relaxed Poplin Shirt',1,1),
  (3,3,'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=900&q=85','Studio Denim Jacket',1,1),
  (4,4,'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85','Oversized City Hoodie',1,1),
  (5,5,'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85','The Minimal Tote',1,1),
  (6,6,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=85','Form T-Shirt',1,1),
  (7,7,'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=900&q=85','After Hours Dress',1,1),
  (8,8,'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85','Soft Structure Blazer',1,1);

INSERT IGNORE INTO `product_variants` (`variant_id`,`product_id`,`size_id`,`color_id`,`sku`,`stock_qty`,`is_active`) VALUES
  (1,1,5,1,'MOL-001-05-01',10,1),
  (2,1,5,2,'MOL-001-05-02',10,1),
  (3,1,5,3,'MOL-001-05-03',10,1),
  (4,1,5,4,'MOL-001-05-04',10,1),
  (5,1,4,1,'MOL-001-04-01',10,1),
  (6,1,4,2,'MOL-001-04-02',10,1),
  (7,1,4,3,'MOL-001-04-03',10,1),
  (8,1,4,4,'MOL-001-04-04',10,1),
  (9,1,3,1,'MOL-001-03-01',10,1),
  (10,1,3,2,'MOL-001-03-02',10,1),
  (11,1,3,3,'MOL-001-03-03',10,1),
  (12,1,3,4,'MOL-001-03-04',10,1),
  (13,1,2,1,'MOL-001-02-01',10,1),
  (14,1,2,2,'MOL-001-02-02',10,1),
  (15,1,2,3,'MOL-001-02-03',10,1),
  (16,1,2,4,'MOL-001-02-04',10,1),
  (17,1,1,1,'MOL-001-01-01',10,1),
  (18,1,1,2,'MOL-001-01-02',10,1),
  (19,1,1,3,'MOL-001-01-03',10,1),
  (20,1,1,4,'MOL-001-01-04',10,1),
  (21,2,5,1,'MOL-002-05-01',10,1),
  (22,2,5,2,'MOL-002-05-02',10,1),
  (23,2,5,3,'MOL-002-05-03',10,1),
  (24,2,5,4,'MOL-002-05-04',10,1),
  (25,2,4,1,'MOL-002-04-01',10,1),
  (26,2,4,2,'MOL-002-04-02',10,1),
  (27,2,4,3,'MOL-002-04-03',10,1),
  (28,2,4,4,'MOL-002-04-04',10,1),
  (29,2,3,1,'MOL-002-03-01',10,1),
  (30,2,3,2,'MOL-002-03-02',10,1),
  (31,2,3,3,'MOL-002-03-03',10,1),
  (32,2,3,4,'MOL-002-03-04',10,1),
  (33,2,2,1,'MOL-002-02-01',10,1),
  (34,2,2,2,'MOL-002-02-02',10,1),
  (35,2,2,3,'MOL-002-02-03',10,1),
  (36,2,2,4,'MOL-002-02-04',10,1),
  (37,2,1,1,'MOL-002-01-01',10,1),
  (38,2,1,2,'MOL-002-01-02',10,1),
  (39,2,1,3,'MOL-002-01-03',10,1),
  (40,2,1,4,'MOL-002-01-04',10,1),
  (41,3,5,1,'MOL-003-05-01',10,1),
  (42,3,5,2,'MOL-003-05-02',10,1),
  (43,3,5,3,'MOL-003-05-03',10,1),
  (44,3,5,4,'MOL-003-05-04',10,1),
  (45,3,4,1,'MOL-003-04-01',10,1),
  (46,3,4,2,'MOL-003-04-02',10,1),
  (47,3,4,3,'MOL-003-04-03',10,1),
  (48,3,4,4,'MOL-003-04-04',10,1),
  (49,3,3,1,'MOL-003-03-01',10,1),
  (50,3,3,2,'MOL-003-03-02',10,1),
  (51,3,3,3,'MOL-003-03-03',10,1),
  (52,3,3,4,'MOL-003-03-04',10,1),
  (53,3,2,1,'MOL-003-02-01',10,1),
  (54,3,2,2,'MOL-003-02-02',10,1),
  (55,3,2,3,'MOL-003-02-03',10,1),
  (56,3,2,4,'MOL-003-02-04',10,1),
  (57,3,1,1,'MOL-003-01-01',10,1),
  (58,3,1,2,'MOL-003-01-02',10,1),
  (59,3,1,3,'MOL-003-01-03',10,1),
  (60,3,1,4,'MOL-003-01-04',10,1),
  (61,4,5,1,'MOL-004-05-01',10,1),
  (62,4,5,2,'MOL-004-05-02',10,1),
  (63,4,5,3,'MOL-004-05-03',10,1),
  (64,4,5,4,'MOL-004-05-04',10,1),
  (65,4,4,1,'MOL-004-04-01',10,1),
  (66,4,4,2,'MOL-004-04-02',10,1),
  (67,4,4,3,'MOL-004-04-03',10,1),
  (68,4,4,4,'MOL-004-04-04',10,1),
  (69,4,3,1,'MOL-004-03-01',10,1),
  (70,4,3,2,'MOL-004-03-02',10,1),
  (71,4,3,3,'MOL-004-03-03',10,1),
  (72,4,3,4,'MOL-004-03-04',10,1),
  (73,4,2,1,'MOL-004-02-01',10,1),
  (74,4,2,2,'MOL-004-02-02',10,1),
  (75,4,2,3,'MOL-004-02-03',10,1),
  (76,4,2,4,'MOL-004-02-04',10,1),
  (77,4,1,1,'MOL-004-01-01',10,1),
  (78,4,1,2,'MOL-004-01-02',10,1),
  (79,4,1,3,'MOL-004-01-03',10,1),
  (80,4,1,4,'MOL-004-01-04',10,1),
  (81,6,5,1,'MOL-006-05-01',10,1),
  (82,6,5,2,'MOL-006-05-02',10,1),
  (83,6,5,3,'MOL-006-05-03',10,1),
  (84,6,5,4,'MOL-006-05-04',10,1),
  (85,6,4,1,'MOL-006-04-01',10,1),
  (86,6,4,2,'MOL-006-04-02',10,1),
  (87,6,4,3,'MOL-006-04-03',10,1),
  (88,6,4,4,'MOL-006-04-04',10,1),
  (89,6,3,1,'MOL-006-03-01',10,1),
  (90,6,3,2,'MOL-006-03-02',10,1),
  (91,6,3,3,'MOL-006-03-03',10,1),
  (92,6,3,4,'MOL-006-03-04',10,1),
  (93,6,2,1,'MOL-006-02-01',10,1),
  (94,6,2,2,'MOL-006-02-02',10,1),
  (95,6,2,3,'MOL-006-02-03',10,1),
  (96,6,2,4,'MOL-006-02-04',10,1),
  (97,6,1,1,'MOL-006-01-01',10,1),
  (98,6,1,2,'MOL-006-01-02',10,1),
  (99,6,1,3,'MOL-006-01-03',10,1),
  (100,6,1,4,'MOL-006-01-04',10,1),
  (101,7,5,1,'MOL-007-05-01',10,1),
  (102,7,5,2,'MOL-007-05-02',10,1),
  (103,7,5,3,'MOL-007-05-03',10,1),
  (104,7,5,4,'MOL-007-05-04',10,1),
  (105,7,4,1,'MOL-007-04-01',10,1),
  (106,7,4,2,'MOL-007-04-02',10,1),
  (107,7,4,3,'MOL-007-04-03',10,1),
  (108,7,4,4,'MOL-007-04-04',10,1),
  (109,7,3,1,'MOL-007-03-01',10,1),
  (110,7,3,2,'MOL-007-03-02',10,1),
  (111,7,3,3,'MOL-007-03-03',10,1),
  (112,7,3,4,'MOL-007-03-04',10,1),
  (113,7,2,1,'MOL-007-02-01',10,1),
  (114,7,2,2,'MOL-007-02-02',10,1),
  (115,7,2,3,'MOL-007-02-03',10,1),
  (116,7,2,4,'MOL-007-02-04',10,1),
  (117,7,1,1,'MOL-007-01-01',10,1),
  (118,7,1,2,'MOL-007-01-02',10,1),
  (119,7,1,3,'MOL-007-01-03',10,1),
  (120,7,1,4,'MOL-007-01-04',10,1),
  (121,8,5,1,'MOL-008-05-01',10,1),
  (122,8,5,2,'MOL-008-05-02',10,1),
  (123,8,5,3,'MOL-008-05-03',10,1),
  (124,8,5,4,'MOL-008-05-04',10,1),
  (125,8,4,1,'MOL-008-04-01',10,1),
  (126,8,4,2,'MOL-008-04-02',10,1),
  (127,8,4,3,'MOL-008-04-03',10,1),
  (128,8,4,4,'MOL-008-04-04',10,1),
  (129,8,3,1,'MOL-008-03-01',10,1),
  (130,8,3,2,'MOL-008-03-02',10,1),
  (131,8,3,3,'MOL-008-03-03',10,1),
  (132,8,3,4,'MOL-008-03-04',10,1),
  (133,8,2,1,'MOL-008-02-01',10,1),
  (134,8,2,2,'MOL-008-02-02',10,1),
  (135,8,2,3,'MOL-008-02-03',10,1),
  (136,8,2,4,'MOL-008-02-04',10,1),
  (137,8,1,1,'MOL-008-01-01',10,1),
  (138,8,1,2,'MOL-008-01-02',10,1),
  (139,8,1,3,'MOL-008-01-03',10,1),
  (140,8,1,4,'MOL-008-01-04',10,1),
  (256,5,6,1,'MOL-005-OS-01',20,1);

INSERT IGNORE INTO `collection_products` (`collection_id`,`product_id`,`display_order`) VALUES
  (1,1,3),
  (1,7,1),
  (1,8,2);
