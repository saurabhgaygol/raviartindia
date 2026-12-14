CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NULL,
  google_id VARCHAR(100) NULL UNIQUE,
  avatar_url VARCHAR(500) NULL,
  address_line VARCHAR(255) NULL,
  city VARCHAR(100) NULL,
  state VARCHAR(100) NULL,
  pincode VARCHAR(10) NULL,
  latitude DECIMAL(10, 7) NULL,
  longitude DECIMAL(10, 7) NULL,
  role ENUM('customer','admin') NOT NULL DEFAULT 'customer',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(160) NOT NULL,
  collection VARCHAR(60) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  old_price DECIMAL(10,2) NULL,
  image VARCHAR(500) NOT NULL,
  badge VARCHAR(40) NULL,
  stock INT NOT NULL DEFAULT 100,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_user_product (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  razorpay_order_id VARCHAR(80) NOT NULL,
  razorpay_payment_id VARCHAR(80) NULL,
  razorpay_signature VARCHAR(200) NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('created','paid','failed') NOT NULL DEFAULT 'created',
  customer_name VARCHAR(120) NULL,
  customer_phone VARCHAR(20) NULL,
  address_line VARCHAR(255) NULL,
  city VARCHAR(80) NULL,
  state VARCHAR(80) NULL,
  pincode VARCHAR(10) NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  name VARCHAR(160) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  qty INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
) ENGINE=InnoDB;

INSERT INTO products (slug, name, collection, price, old_price, image, badge, stock) VALUES
('ganesha', 'Brass Lord Ganesha Idol', 'ganesha', 2499, 3499, 'assets/ganesha.jpg', 'Best Seller', 50),
('krishna', 'Lord Krishna Murti',      'krishna', 2999, 3999, 'assets/krishna.jpg', NULL, 50),
('mata',    'Mata Rani Murti',         'mata',    3499, 4499, 'assets/mata.jpg',    NULL, 50),
('shiv',    'Lord Shiva Statue',       'shiv',    2799, 3499, 'assets/shiv.jpg',    NULL, 50),
('hanuman', 'Lord Hanuman Idol',       'hanuman', 2199, 2999, 'assets/hanuman.jpg', NULL, 50)
ON DUPLICATE KEY UPDATE name = VALUES(name);