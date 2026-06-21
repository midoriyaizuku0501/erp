import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { formatCurrency, formatNumber } from "../format.js";

const today = () => new Date().toISOString().slice(0, 10);

export default function Sales() {
  const [items, setItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState({
    sale_date: today(),
    customer_name: "",
    item_id: "",
    qty: "",
    sale_rate: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => {
    api.getItems().then(setItems).catch((err) => setError(err.message));
    api.getSales().then(setSales).catch((err) => setError(err.message));
  };

  useEffect(refresh, []);

  const amount = useMemo(() => {
    const qty = Number(form.qty);
    const rate = Number(form.sale_rate);
    return qty > 0 && rate > 0 ? qty * rate : 0;
  }, [form.qty, form.sale_rate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      await api.createSale({
        sale_date: form.sale_date,
        customer_name: form.customer_name || null,
        item_id: Number(form.item_id),
        qty: Number(form.qty),
        sale_rate: Number(form.sale_rate),
      });
      setSuccess("Sale recorded. Stock consumed using FIFO.");
      setForm({ sale_date: today(), customer_name: "", item_id: "", qty: "", sale_rate: "" });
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
          <h2>Sales</h2>
          <p>Record outgoing stock. Cost, profit and holding days are computed via FIFO.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}
      {success && <div className="banner success">{success}</div>}

      <div className="panel">
        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label>Sale Date</label>
            <input
              type="date"
              value={form.sale_date}
              onChange={(e) => setForm({ ...form, sale_date: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Customer Name</label>
            <input
              type="text"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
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
            <label>Sale Rate (₹/Kg)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={form.sale_rate}
              onChange={(e) => setForm({ ...form, sale_rate: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label>Amount</label>
            <input type="text" value={formatCurrency(amount)} disabled />
          </div>
          <div className="field">
            <button className="primary" type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Add Sale"}
            </button>
          </div>
        </form>
      </div>

      <div className="section-title">Sales History</div>
      <div className="panel">
        {sales.length === 0 ? (
          <div className="empty-state">No sales recorded yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Item</th>
                <th className="text-right">Qty (Kg)</th>
                <th className="text-right">Rate</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.sale_id}>
                  <td>{s.sale_date}</td>
                  <td>{s.customer_name || "—"}</td>
                  <td>{s.item_name}</td>
                  <td className="text-right">{formatNumber(s.qty)}</td>
                  <td className="text-right">{formatCurrency(s.sale_rate)}</td>
                  <td className="text-right">{formatCurrency(s.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
