import { products, generateId } from "../data/products.js";

export function getAll(req, res) {
  const { keyword = "", category } = req.query;
  const kw = keyword.toLowerCase();
  const result = products.filter(
    (p) => p.name.toLowerCase().includes(kw) && (!category || p.category === category)
  );
  res.json(result);
}

export function getById(req, res) {
  const product = products.find((p) => p.id === Number(req.params.id));
  if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  res.json(product);
}

export function create(req, res) {
  const { name, price, category, stock = 0 } = req.body;
  if (!name || typeof price !== "number" || price < 0 || !category) {
    return res.status(400).json({ message: "Thiếu name, category hoặc price không hợp lệ" });
  }
  const product = { id: generateId(), name, price, category, stock };
  products.push(product);
  res.status(201).json(product);
}

export function update(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  products[index] = { ...products[index], ...req.body, id: products[index].id };
  res.json(products[index]);
}

export function remove(req, res) {
  const index = products.findIndex((p) => p.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
  products.splice(index, 1);
  res.status(204).end();
}