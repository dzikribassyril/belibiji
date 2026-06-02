-- Create materialized view for popular products
CREATE MATERIALIZED VIEW IF NOT EXISTS popular_products AS
SELECT
  p.product_id,
  p.product_name,
  p.image_url,
  p.category,
  p.price,
  COALESCE(SUM(oi.quantity), 0) AS total_bought,
  COALESCE(AVG(pr.rating), 0) AS avg_rating,
  COUNT(pr.review_id) AS review_count
FROM products p
JOIN order_items oi ON oi.product_id = p.product_id
JOIN orders o ON o.order_id = oi.order_id
JOIN payments pay ON pay.order_id = o.order_id AND pay.payment_status = 'paid'
LEFT JOIN product_reviews pr ON pr.product_id = p.product_id
GROUP BY p.product_id, p.product_name, p.image_url, p.category, p.price;

-- Unique index required for concurrent refreshes
CREATE UNIQUE INDEX IF NOT EXISTS popular_products_product_id_idx
ON popular_products (product_id);
