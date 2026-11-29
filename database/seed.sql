-- ===================================================================
-- HireSmart AI — Production Initial Seed
-- Clean Database with Single Admin
-- ===================================================================

USE hiresmart_db;

INSERT IGNORE INTO users (id, email, password_hash, full_name, role, is_verified, status) VALUES
(1, 'hiresmartai22@gmail.com', '$2a$10$L2NfG3KRDLtWt5p1qcs48.dbqwWrtZ1QTbPpYop/XYSHfWdFH9jUK', 'HireSmart Admin', 'ADMIN', TRUE, 'ACTIVE');
