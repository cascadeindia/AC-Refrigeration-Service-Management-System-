-- 1. Create Roles Table
CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

-- 2. Create Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role_id INTEGER REFERENCES roles(id) DEFAULT 2, -- Default to 'User'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Create Pages/Modules Table (To track restricted pages)
CREATE TABLE pages (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(100) UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL
);

-- 4. Create Role-based Page Access (Permissions)
CREATE TABLE role_page_access (
    role_id INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    page_id INTEGER REFERENCES pages(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, page_id)
);

-- 5. Seed Initial Data
INSERT INTO roles (name) VALUES ('Admin'), ('User');

-- Default pages
INSERT INTO pages (slug, display_name) VALUES 
('admin-dashboard', 'Admin Dashboard'),
('user-profile', 'User Profile'),
('settings', 'System Settings');

-- Assign Permissions
-- Admin gets access to all pages
INSERT INTO role_page_access (role_id, page_id) 
SELECT (SELECT id FROM roles WHERE name = 'Admin'), id FROM pages;

-- User only gets access to profile
INSERT INTO role_page_access (role_id, page_id) 
SELECT (SELECT id FROM roles WHERE name = 'User'), id FROM pages WHERE slug = 'user-profile';
