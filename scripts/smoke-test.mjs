/** Prueba funcional de autenticación, inventario, ventas, compras y dashboard. */
const baseUrl = process.env.ERP_API_URL ?? "http://localhost:4000/api/v1";
const suffix = Date.now();

async function request(path, options = {}, token) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}), ...options.headers },
  });
  const body = await response.json();
  if (!response.ok || !body.success) throw new Error(`${options.method ?? "GET"} ${path}: ${response.status} ${JSON.stringify(body)}`);
  return body.data;
}

const login = await request("/auth/login", { method: "POST", body: JSON.stringify({ email: "admin@erp.com", password: "Admin123!" }) });
const token = login.tokens.accessToken;
const product = await request("/products", { method: "POST", body: JSON.stringify({ name: "Producto smoke", sku: `SMOKE-${suffix}`, price: 100, cost: 50, currentStock: 10 }) }, token);
const customer = await request("/customers", { method: "POST", body: JSON.stringify({ name: "Cliente smoke", email: `customer-${suffix}@example.com` }) }, token);
const supplier = await request("/suppliers", { method: "POST", body: JSON.stringify({ name: "Proveedor smoke", email: `supplier-${suffix}@example.com` }) }, token);

const invoice = await request("/invoices", { method: "POST", body: JSON.stringify({ customerId: customer.id, number: `INV-${suffix}`, subtotal: 100, total: 100, items: [{ productId: product.id, quantity: 1, unitPrice: 100, subtotal: 100 }] }) }, token);
await request(`/invoices/${invoice.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "ISSUED" }) }, token);
let currentProduct = await request(`/products/${product.id}`, {}, token);
if (currentProduct.quantity !== 9) throw new Error(`Expected stock 9 after invoice, received ${currentProduct.quantity}`);
await request(`/invoices/${invoice.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "CANCELLED" }) }, token);
currentProduct = await request(`/products/${product.id}`, {}, token);
if (currentProduct.quantity !== 10) throw new Error(`Expected stock 10 after cancellation, received ${currentProduct.quantity}`);

const purchase = await request("/purchases", { method: "POST", body: JSON.stringify({ supplierId: supplier.id, number: `PO-${suffix}`, subtotal: 100, total: 100, items: [{ productId: product.id, quantity: 2, unitPrice: 50, subtotal: 100 }] }) }, token);
await request(`/purchases/${purchase.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "APPROVED" }) }, token);
await request(`/purchases/${purchase.id}/status`, { method: "PATCH", body: JSON.stringify({ status: "RECEIVED" }) }, token);
currentProduct = await request(`/products/${product.id}`, {}, token);
if (currentProduct.quantity !== 12) throw new Error(`Expected stock 12 after purchase, received ${currentProduct.quantity}`);
await request("/dashboard/summary", {}, token);
console.log("Smoke test passed: auth, inventory, invoice, purchase and dashboard are operational.");
