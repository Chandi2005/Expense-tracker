-- Create Database
CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

-- ===============================
-- Users Table
-- ===============================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB 
DEFAULT CHARSET=utf8mb4 
COLLATE=utf8mb4_unicode_ci;


-- ===============================
-- Expenses Table
-- ===============================
CREATE TABLE IF NOT EXISTS expenses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  category VARCHAR(100) NOT NULL,
  date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (user_id) 
  REFERENCES users(id) 
  ON DELETE CASCADE,

  INDEX idx_user_id (user_id),
  INDEX idx_category (category),
  INDEX idx_date (date)

) ENGINE=InnoDB 
DEFAULT CHARSET=utf8mb4 
COLLATE=utf8mb4_unicode_ci;


-- ===============================
-- Sample User
-- password: password123 (bcrypt example)
-- ===============================
INSERT INTO users (email, password)
VALUES ('test@example.com', '$2b$10$CwTycUXWue0Thq9StjUM0uJ8r1qjzv9GJ1x1x1x1x1x1x1x1x1x1');


-- ===============================
-- Sample Expenses
-- ===============================
INSERT INTO expenses (user_id, description, amount, category, date) VALUES
(1, 'Grocery shopping', 50.50, 'Food', '2024-03-08'),
(1, 'Gas fill up', 40.00, 'Transport', '2024-03-07'),
(1, 'Movie tickets', 25.00, 'Entertainment', '2024-03-06'),
(1, 'Electricity bill', 80.00, 'Utilities', '2024-03-05'),
(1, 'Shopping clothes', 120.00, 'Shopping', '2024-03-04');


-- ===============================
-- Views
-- ===============================

-- View: Total spending by category
CREATE OR REPLACE VIEW expense_summary AS
SELECT 
  u.id AS user_id,
  u.email,
  e.category,
  COUNT(e.id) AS expense_count,
  SUM(e.amount) AS total_amount,
  AVG(e.amount) AS average_amount
FROM users u
LEFT JOIN expenses e 
ON u.id = e.user_id
GROUP BY u.id, u.email, e.category;


-- View: Monthly spending
CREATE OR REPLACE VIEW monthly_spending AS
SELECT 
  u.id AS user_id,
  u.email,
  DATE_FORMAT(e.date, '%Y-%m') AS month,
  SUM(e.amount) AS total_amount
FROM users u
LEFT JOIN expenses e 
ON u.id = e.user_id
GROUP BY u.id, u.email, DATE_FORMAT(e.date, '%Y-%m')
ORDER BY month DESC;



-- ===============================
-- Stored Procedures
-- ===============================

-- Procedure: Get expenses by category
DROP PROCEDURE IF EXISTS get_expenses_by_category;

DELIMITER //

CREATE PROCEDURE get_expenses_by_category(
  IN p_user_id INT,
  IN p_category VARCHAR(100)
)
BEGIN
  SELECT *
  FROM expenses
  WHERE user_id = p_user_id
  AND category = p_category
  ORDER BY date DESC;
END //

DELIMITER ;



-- Procedure: Get total spending of a user
DROP PROCEDURE IF EXISTS get_user_total_spending;

DELIMITER //

CREATE PROCEDURE get_user_total_spending(
  IN p_user_id INT
)
BEGIN
  SELECT
    SUM(amount) AS total_spending,
    COUNT(*) AS total_expenses,
    AVG(amount) AS average_expense
  FROM expenses
  WHERE user_id = p_user_id;
END //

DELIMITER ;