CREATE DATABASE IF NOT EXISTS `aurum_jewels` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `aurum_jewels`;

CREATE TABLE IF NOT EXISTS `products` (
  `id` VARCHAR(10) NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `price` DECIMAL(12,2) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `purity` VARCHAR(100) NOT NULL,
  `image` TEXT NOT NULL,
  `gallery` JSON DEFAULT NULL,
  `description` TEXT NOT NULL,
  `is_new` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `collections` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT NOT NULL,
  `image` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `signature_collections` (
  `id` VARCHAR(50) NOT NULL PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `subtitle` VARCHAR(255) NOT NULL,
  `image` TEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `contact_messages` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `is_read` TINYINT(1) DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `appointments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(50) NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `date` DATE NOT NULL,
  `time` TIME NOT NULL,
  `notes` TEXT DEFAULT NULL,
  `status` VARCHAR(20) DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `is_active` TINYINT(1) DEFAULT 1,
  `subscribed_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `cart_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(255) NOT NULL,
  `product_id` VARCHAR(10) NOT NULL,
  `quantity` INT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `session_product` (`session_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `wishlist_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` VARCHAR(255) NOT NULL,
  `product_id` VARCHAR(10) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `session_product` (`session_id`, `product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `gold_rates` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `metal` VARCHAR(50) NOT NULL,
  `purity` VARCHAR(50) NOT NULL,
  `price` VARCHAR(50) NOT NULL,
  `unit` VARCHAR(20) DEFAULT 'per gram',
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed data: products
INSERT INTO `products` (`id`, `name`, `price`, `category`, `purity`, `image`, `gallery`, `description`, `is_new`) VALUES
('p1', 'Imperial Emerald Cut Necklace', 450000.00, 'Diamond', '18K White Gold', 'https://images.unsplash.com/photo-1599643478514-4a250dc3e8a7?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1599643478514-4a250dc3e8a7?q=80&w=1200&auto=format&fit=crop", "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop"]', 'A breathtaking emerald-cut diamond necklace set in 18K white gold, exuding timeless elegance and sophistication. Certified VVS-IF.', 1),
('p2', 'Royal Heritage Antique Choker', 850000.00, 'Antique', '22K Yellow Gold', 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop"]', 'An exquisite heirloom piece featuring intricate filigree work and precious gemstone drops, handcrafted by master artisans.', 0),
('p3', 'Solitaire Promise Ring', 125000.00, 'Diamond', '18K Rose Gold', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop"]', 'A classic 1-carat brilliant cut solitaire diamond set on a sleek 18K rose gold band. The perfect symbol of eternal love.', 1),
('p4', 'Temple Lakshmi Coin Haram', 320000.00, 'Temple', '22K Yellow Gold', 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop"]', 'Traditional South Indian temple jewellery haram featuring Goddess Lakshmi motifs, beautifully studded with rubies and emeralds.', 0),
('p5', 'Modernist Platinum Cuff', 180000.00, 'Platinum', '950 Platinum', 'https://images.unsplash.com/photo-1599643477874-c483a9062bb5?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1599643477874-c483a9062bb5?q=80&w=1200&auto=format&fit=crop"]', 'A sleek, contemporary platinum cuff bracelet for the modern individual. Minimalist design with maximum impact.', 0),
('p6', 'Bridal Polki Matha Patti', 210000.00, 'Bridal', '22K Gold', 'https://images.unsplash.com/photo-1582213795606-2580798efbb0?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1582213795606-2580798efbb0?q=80&w=1200&auto=format&fit=crop"]', 'Stunning bridal hair accessory crafted with uncut diamonds (polki) and pearl drops, essential for the royal bridal look.', 0),
('p7', 'Vintage Pearl Drop Earrings', 85000.00, 'Gold', '22K Yellow Gold', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop"]', 'Elegant drop earrings featuring lustrous South Sea pearls suspended from intricate 22K gold motifs.', 0),
('p8', 'Ruby & Diamond Cocktail Ring', 275000.00, 'Diamond', '18K White Gold', 'https://images.unsplash.com/photo-1574880596353-81b0a1d5a7d7?q=80&w=800&auto=format&fit=crop', '["https://images.unsplash.com/photo-1574880596353-81b0a1d5a7d7?q=80&w=1200&auto=format&fit=crop"]', 'A magnificent cocktail ring centering a vivid red Burmese ruby, surrounded by a halo of brilliant cut diamonds.', 1);

-- Seed data: collections
INSERT INTO `collections` (`id`, `title`, `description`, `image`) VALUES
('gold', 'Gold Jewellery', 'Timeless 22K pure gold masterpieces.', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?q=80&w=1200&auto=format&fit=crop'),
('diamond', 'Diamond Jewellery', 'VVS-IF certified brilliant cut diamonds.', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1200&auto=format&fit=crop'),
('platinum', 'Platinum Collection', 'Rare, pure, eternal platinum designs.', 'https://images.unsplash.com/photo-1599643477874-c483a9062bb5?q=80&w=1200&auto=format&fit=crop'),
('bridal', 'Bridal Trousseau', 'Grandeur for your most special day.', 'https://images.unsplash.com/photo-1582213795606-2580798efbb0?q=80&w=1200&auto=format&fit=crop'),
('antique', 'Antique Heritage', 'Heirlooms passed down generations.', 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?q=80&w=1200&auto=format&fit=crop'),
('temple', 'Temple Jewellery', 'Divine craftsmanship from the south.', 'https://images.unsplash.com/photo-1601121141461-9d6647bca1ed?q=80&w=1200&auto=format&fit=crop'),
('silver', 'Sterling Silver', 'Modern elegance in 92.5 silver.', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1200&auto=format&fit=crop'),
('custom', 'Bespoke Custom', 'Bring your vision to life.', 'https://images.unsplash.com/photo-1574880596353-81b0a1d5a7d7?q=80&w=1200&auto=format&fit=crop');

-- Seed data: signature collections
INSERT INTO `signature_collections` (`id`, `title`, `subtitle`, `image`) VALUES
('royal', 'The Royal Collection', 'High Jewellery', 'https://images.unsplash.com/photo-1599643478524-fb524b0445d3?q=80&w=1600&auto=format&fit=crop'),
('heritage', 'Heritage Revived', 'Antique Masterpieces', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?q=80&w=1600&auto=format&fit=crop'),
('bridal-edit', 'The Bridal Edit', 'Wedding Trousseau', 'https://images.unsplash.com/photo-1582213795606-2580798efbb0?q=80&w=1600&auto=format&fit=crop'),
('diamond-solitaire', 'Solitaire Elegance', 'Rare Diamonds', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?q=80&w=1600&auto=format&fit=crop');

-- Seed data: gold rates
INSERT INTO `gold_rates` (`metal`, `purity`, `price`, `unit`) VALUES
('Gold', '24K Gold', '₹7,150/g', 'per gram'),
('Gold', '22K Gold', '₹6,580/g', 'per gram'),
('Gold', '18K Gold', '₹5,410/g', 'per gram'),
('Silver', 'Silver', '₹92/g', 'per gram'),
('Platinum', 'Platinum', '₹2,650/g', 'per gram');
