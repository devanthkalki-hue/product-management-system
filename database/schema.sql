-- Reference schema (Layer 4). Hibernate creates this automatically with ddl-auto=update.
CREATE DATABASE IF NOT EXISTS product_db;
USE product_db;

CREATE TABLE IF NOT EXISTS Products (
    ProductID   INT            NOT NULL AUTO_INCREMENT PRIMARY KEY,
    ProductName VARCHAR(100)   NOT NULL,
    Category    VARCHAR(50)    NOT NULL,
    Price       DECIMAL(10,2)  NOT NULL,
    Quantity    INT            NOT NULL
);

-- Optional sample data
INSERT INTO Products (ProductName, Category, Price, Quantity) VALUES
 ('Wireless Mouse',      'Electronics', 799.00,  45),
 ('Mechanical Keyboard', 'Electronics', 3499.00, 8),
 ('Notebook A5',         'Stationery',  60.00,   200),
 ('Gel Pen Pack',        'Stationery',  120.00,  5),
 ('Office Chair',        'Furniture',   6999.50, 12),
 ('Desk Lamp',           'Furniture',   899.00,  3);
