export let products = [
  { id: 1, name: "iPhone 15 Pro Max", price: 34990000, category: "Apple", stock: 10 },
  { id: 2, name: "Samsung S24 Ultra", price: 31990000, category: "Samsung", stock: 5 },
  { id: 3, name: "Xiaomi 14 Ultra", price: 28990000, category: "Xiaomi", stock: 0 },
  { id: 4, name: "OPPO Find X7", price: 26990000, category: "OPPO", stock: 8 },
  { id: 5, name: "iPhone 14", price: 20000000, category: "Apple", stock: 5 },
  { id: 6, name: "Samsung A55", price: 9000000, category: "Samsung", stock: 15 },
];
let nextId = 7;
export const generateId = () => nextId++;