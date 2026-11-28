CREATE DATABASE IF NOT EXISTS campusfind;
USE campusfind;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(45) NULL,
  role ENUM('Student', 'Administrator') NOT NULL DEFAULT 'Student',
  status ENUM('Active', 'Suspended') NOT NULL DEFAULT 'Active',
  notify_matches TINYINT NOT NULL DEFAULT 1,
  notify_claims TINYINT NOT NULL DEFAULT 1,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX uq_users_email (email)
);

-- 2. Categories
CREATE TABLE IF NOT EXISTS categories (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE INDEX uq_categories_name (name)
);

INSERT IGNORE INTO categories (name) VALUES
  ('Electronics'),
  ('Accessories'),
  ('Personal Items'),
  ('Stationery'),
  ('Clothing'),
  ('Books'),
  ('Other');

-- 3. Reports (lost and found share one table, separated by type)
CREATE TABLE IF NOT EXISTS reports (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  category_id INT NOT NULL,
  type ENUM('Lost', 'Found') NOT NULL,
  title VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  location VARCHAR(150) NOT NULL,
  event_date DATE NOT NULL,
  contact VARCHAR(150) NOT NULL,
  image_path VARCHAR(255) NULL,
  status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  returned_at DATETIME NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_reports_user_id (user_id),
  INDEX idx_reports_category_id (category_id),
  CONSTRAINT fk_reports_user_id
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT fk_reports_category_id
    FOREIGN KEY (category_id) REFERENCES categories (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- 4. Claims
CREATE TABLE IF NOT EXISTS claims (
  id INT NOT NULL AUTO_INCREMENT,
  report_id INT NOT NULL,
  user_id INT NOT NULL,
  message TEXT NOT NULL,
  status ENUM('Pending', 'Approved', 'Rejected') NOT NULL DEFAULT 'Pending',
  admin_note TEXT NULL,
  reviewed_by INT NULL,
  reviewed_at DATETIME NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX uq_claims_report_user (report_id, user_id),
  INDEX idx_claims_user_id (user_id),
  INDEX idx_claims_reviewed_by (reviewed_by),
  CONSTRAINT fk_claims_report_id
    FOREIGN KEY (report_id) REFERENCES reports (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT fk_claims_user_id
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT fk_claims_reviewed_by
    FOREIGN KEY (reviewed_by) REFERENCES users (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- 5. Matches (written by the matching algorithm)
CREATE TABLE IF NOT EXISTS matches (
  id INT NOT NULL AUTO_INCREMENT,
  lost_report_id INT NOT NULL,
  found_report_id INT NOT NULL,
  score TINYINT NOT NULL,
  reasons TEXT NOT NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE INDEX uq_matches_pair (lost_report_id, found_report_id),
  INDEX idx_matches_found_report_id (found_report_id),
  CONSTRAINT fk_matches_lost_report_id
    FOREIGN KEY (lost_report_id) REFERENCES reports (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION,
  CONSTRAINT fk_matches_found_report_id
    FOREIGN KEY (found_report_id) REFERENCES reports (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);

-- 6. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  message VARCHAR(255) NOT NULL,
  link VARCHAR(100) NULL,
  is_read TINYINT NOT NULL DEFAULT 0,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_notifications_user_id (user_id),
  CONSTRAINT fk_notifications_user_id
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE NO ACTION ON UPDATE NO ACTION
);