const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  getItems: () => request("/items"),
  createItem: (data) => request("/items", { method: "POST", body: JSON.stringify(data) }),

  getPurchases: () => request("/purchases"),
  createPurchase: (data) => request("/purchases", { method: "POST", body: JSON.stringify(data) }),

  getSales: () => request("/sales"),
  createSale: (data) => request("/sales", { method: "POST", body: JSON.stringify(data) }),

  getCapital: () => request("/capital"),
  setCapital: (data) => request("/capital", { method: "PUT", body: JSON.stringify(data) }),

  getDashboard: () => request("/dashboard"),

  getStockReport: () => request("/reports/stock"),
  getItemWiseProfitReport: () => request("/reports/item-wise-profit"),
  getMonthlyProfitReport: () => request("/reports/monthly-profit"),
};
