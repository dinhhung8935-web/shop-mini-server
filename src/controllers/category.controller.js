import { products } from "../data/products.js";

export function getAll(req, res) {
  // Lấy tất cả danh mục, dùng Set để loại bỏ trùng lặp, sau đó chuyển lại thành mảng
  const categories = [...new Set(products.map((p) => p.category))];
  res.json(categories);
}