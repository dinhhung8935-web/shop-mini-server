import pool from "../config/db.js";
import { HttpError } from "../utils/HttpError.js";

export async function create({ customerName, phone, address, items, userId = null }) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    let total = 0;
    const lines = [];

    for (const { productId, quantity } of items) {
      const [rows] = await conn.query(
        "SELECT id, name, price, stock FROM products WHERE id = ? FOR UPDATE",
        [productId]
      );
      const product = rows[0];
      if (!product) throw new HttpError(400, `Sản phẩm #${productId} không tồn tại`);
      if (product.stock < quantity) {
        throw new HttpError(409, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);
      }
      total += product.price * quantity;
      lines.push({ ...product, quantity });
    }

    const [result] = await conn.query(
      `INSERT INTO orders (user_id, customer_name, phone, address, total)
       VALUES (?, ?, ?, ?, ?)`,
      [userId, customerName, phone, address, total]
    );
    const orderId = result.insertId;

    for (const line of lines) {
      await conn.query(
        "INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES (?, ?, ?, ?)",
        [orderId, line.id, line.quantity, line.price]
      );
      await conn.query("UPDATE products SET stock = stock - ? WHERE id = ?", [line.quantity, line.id]);
    }

    await conn.commit();
    return findById(orderId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function findById(id) {
  const [orders] = await pool.query(
    `SELECT id, user_id AS userId, customer_name AS customerName, phone, address,
            total, status, created_at AS createdAt
     FROM orders WHERE id = ?`,
    [id]
  );
  const order = orders[0];
  if (!order) return undefined;

  const [items] = await pool.query(
    `SELECT oi.product_id AS productId, p.name, oi.quantity, oi.unit_price AS unitPrice
     FROM order_items oi JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id]
  );
  return { ...order, items };
}

// BTVN 1: Lấy danh sách đơn hàng (có thể lọc theo trạng thái)
export async function findAll({ status }) {
  const where = [];
  const params = [];
  if (status) {
    where.push("status = ?");
    params.push(status);
  }
  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  
  // Lấy thông tin cơ bản của đơn (chưa lấy chi tiết sản phẩm để nhẹ)
  const [orders] = await pool.query(
    `SELECT id, customer_name AS customerName, phone, address, total, status, created_at AS createdAt
     FROM orders ${whereSql} ORDER BY id DESC`,
    params
  );
  return orders;
}

// BTVN 2 & 3: Cập nhật trạng thái và Hoàn kho nếu Hủy đơn
export async function updateStatus(id, newStatus) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1. Lấy thông tin đơn hàng hiện tại và khóa dòng
    const [orders] = await conn.query("SELECT status FROM orders WHERE id = ? FOR UPDATE", [id]);
    const order = orders[0];
    if (!order) throw new HttpError(404, "Không tìm thấy đơn hàng");

    // 2. Nếu trạng thái cũ đã là cancelled, hoặc trạng thái mới giống cũ -> không làm gì cả
    if (order.status === newStatus) {
      await conn.commit();
      return findById(id);
    }

    // 3. Nếu chuyển sang cancelled -> Phải cộng lại tồn kho
    if (newStatus === "cancelled") {
      const [items] = await conn.query("SELECT product_id, quantity FROM order_items WHERE order_id = ?", [id]);
      for (const item of items) {
        await conn.query("UPDATE products SET stock = stock + ? WHERE id = ?", [item.quantity, item.product_id]);
      }
    }

    // 4. Cập nhật trạng thái mới
    await conn.query("UPDATE orders SET status = ? WHERE id = ?", [newStatus, id]);

    await conn.commit();
    return findById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}