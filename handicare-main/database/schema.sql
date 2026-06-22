CREATE DATABASE IF NOT EXISTS handicare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE handicare;

CREATE TABLE IF NOT EXISTS resources (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  type VARCHAR(60) NOT NULL,
  disability_keys VARCHAR(255) NOT NULL,
  description TEXT,
  address VARCHAR(255),
  latitude DOUBLE,
  longitude DOUBLE,
  phone VARCHAR(40),
  whatsapp VARCHAR(40),
  email VARCHAR(140),
  website VARCHAR(255),
  opening_hours VARCHAR(140),
  accessibility_score INT,
  accessibility_features VARCHAR(500),
  verified BOOLEAN DEFAULT FALSE,
  services VARCHAR(500),
  languages VARCHAR(255),
  contact_preference VARCHAR(80),
  event_start DATETIME NULL,
  event_end DATETIME NULL,
  organizer VARCHAR(180),
  registration_link VARCHAR(255),
  cost VARCHAR(80),
  last_updated DATE
);

CREATE TABLE IF NOT EXISTS admin_users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  role VARCHAR(80),
  principal BOOLEAN DEFAULT FALSE,
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS app_users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(140) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  preferred_need VARCHAR(80),
  password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS association_accounts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  association_name VARCHAR(180) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(40),
  address VARCHAR(255),
  latitude DOUBLE,
  longitude DOUBLE,
  disability_keys VARCHAR(255),
  services VARCHAR(500),
  description TEXT,
  contact_person VARCHAR(140),
  status VARCHAR(40),
  linked_resource_id BIGINT
);

CREATE TABLE IF NOT EXISTS reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  resource_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  user_name VARCHAR(140),
  rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_review (resource_id, user_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES app_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  resource_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  UNIQUE KEY unique_like (resource_id, user_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES app_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS community_members (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  resource_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  user_name VARCHAR(140),
  joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_member (resource_id, user_id),
  FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES app_users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  sender_account_id BIGINT NOT NULL,
  sender_account_type VARCHAR(40) NOT NULL,
  sender_name VARCHAR(180) NOT NULL,
  recipient_account_id BIGINT NOT NULL,
  recipient_account_type VARCHAR(40) NOT NULL,
  recipient_name VARCHAR(180) NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  read_by_recipient BOOLEAN DEFAULT FALSE,
  INDEX idx_chat_sender (sender_account_type, sender_account_id, created_at),
  INDEX idx_chat_recipient (recipient_account_type, recipient_account_id, created_at)
);
