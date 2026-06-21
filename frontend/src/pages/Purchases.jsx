import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { formatCurrency, formatNumber } from "../format.js";

const today = () => new Date().toISOString().slice(0, 10);

export default function Purchases() {
  const [items, setItems] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [form, setForm] = useState({
    purchase_date: today(),
    supplier_name: "",
    item_id: "",
    qty: "",
    rate: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => {
    api.getItems().then(setItems).catch((err) => setError(err.message));
    api.getPurchases().then(setPurchases).catch((err) => setError(err.message));
  };

  useEffect(refresh, []);

  const amount = useMemo(() => {
    const qty = Number(form.qty);
    const rate = Number(form.rate);
    return qty > 0 && rate > 0 ? qty * rate : 0;
  }, [form.qty, form.rate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await api.createPurchase({
        purchase_date: form.purchase_date,
        supplier_name: form.supplier_name || null,
        item_id: Number(form.item_id),
        qty: Number(form.qty),
        rate: Number(form.rate),
      });
      setSuccess("Purchase recorded.");
      setForm({ purchase_date: today(), supplier_name: "", item_id: "", qty: "", rate: "" });
      refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Purchases</h2>
          <p>Record incoming stock. Amount and FIFO lots are calculated automatically.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}
      {success && <div className="banner success">{success}</div>}

      <div className="panel">
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Purchase Date</label>
            <input
              type="date"
              value={form.purchase_date}
              onChange={(e) => setForm({ ...form, purchase_date: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Supplier Name</label>
            <input
              type="text"
              value={form.supplier_name}
              onChange={(e) => setForm({ ...form, supplier_name: e.target.value })}
              placeholder="Optional"
            />
          </div>
          <div className="field">
            <label>Item</label>
            <select
              value={form.item_id}
              onChange={(e) => setForm({ ...form, item_id: e.target.value })}
              required
            >
              <option value="" disabled>
                Select item
              </option>
              {items.map((item) => (
                <option key={item.item_id} value={item.item_id}>
                  {item.item_name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Quantity (Kg)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.qty}
              onChange={(e) => setForm({ ...form, qty: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Purchase Rate (₹/Kg)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.rate}
              onChange={(e) => setForm({ ...form, rate: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Amount</label>
            <input type="text" value={formatCurrency(amount)} disabled />
          </div>
          <div className="field">
            <button className="primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Add Purchase"}
            </button>
          </div>
        </form>
      </div>

      <div className="section-title">Purchase History</div>
      <div className="panel">
        {purchases.length === 0 ? (
          <div className="empty-state">No purchases recorded yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Supplier</th>
                <th>Item</th>
                <th className="text-right">Qty (Kg)</th>
                <th className="text-right">Rate</th>
                <th className="text-right">Amount</th>
                <th className="text-right">Remaining (Kg)</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr key={p.purchase_id}>
                  <td>{p.purchase_date}</td>
                  <td>{p.supplier_name || "—"}</td>
                  <td>{p.item_name}</td>
                  <td className="text-right">{formatNumber(p.qty)}</td>
                  <td className="text-right">{formatCurrency(p.rate)}</td>
                  <td className="text-right">{formatCurrency(p.amount)}</td>
                  <td className="text-right">{formatNumber(p.remaining_qty)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
