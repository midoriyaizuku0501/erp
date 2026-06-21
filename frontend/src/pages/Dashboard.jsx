import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatCurrency, formatNumber, formatPct } from "../format.js";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="banner error">{error}</div>;
  if (!data) return <div className="empty-state">Loading dashboard…</div>;

  const { capital_summary: cap, inventory_summary: inv, performance_metrics: perf, top_profitable_items: top } = data;

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Live capital, inventory and profit overview</p>
        </div>
      </div>

      <div className="section-title">Capital Summary</div>
      <div className="card-grid">
        <Card label="Opening Capital" value={formatCurrency(cap.opening_capital)} />
        <Card label="Total Purchase Value" value={formatCurrency(cap.total_purchase_value)} />
        <Card label="Total Sales Value" value={formatCurrency(cap.total_sales_value)} />
        <Card label="Available Cash Balance" value={formatCurrency(cap.available_cash_balance)} />
        <Card label="Current Stock Value" value={formatCurrency(cap.current_stock_value)} />
        <Card label="Current Capital" value={formatCurrency(cap.current_capital)} highlight />
        <Card label="Total Profit ₹" value={formatCurrency(cap.total_profit)} tone={cap.total_profit >= 0 ? "positive" : "negative"} />
        <Card label="Total Profit %" value={formatPct(cap.total_profit_pct)} tone={cap.total_profit_pct >= 0 ? "positive" : "negative"} />
      </div>

      <div className="section-title">Inventory Summary</div>
      <div className="card-grid">
        <Card label="Total Stock Qty (Kg)" value={formatNumber(inv.total_stock_qty)} />
        <Card label="Active Items" value={inv.active_items} />
        <Card label="Sold Out Items" value={inv.sold_out_items} />
      </div>

      <div className="section-title">Performance Metrics</div>
      <div className="card-grid">
        <Card label="Average Holding Days" value={`${perf.avg_holding_days} days`} />
        <Card label="Average Profit %" value={formatPct(perf.avg_profit_pct)} tone={perf.avg_profit_pct >= 0 ? "positive" : "negative"} />
        <Card label="Average Monthly Return %" value={formatPct(perf.avg_monthly_return_pct)} tone={perf.avg_monthly_return_pct >= 0 ? "positive" : "negative"} />
      </div>

      <div className="section-title">Top Profitable Items</div>
      <div className="panel">
        {top.length === 0 ? (
          <div className="empty-state">No sales recorded yet.</div>
        ) : (
          <div className="top-items-list">
            {top.map((item, idx) => (
              <div className="top-item-row" key={item.item_name}>
                <span>
                  <span className="rank">{idx + 1}.</span> {item.item_name}
                </span>
                <strong className={item.total_profit >= 0 ? "value positive" : "value negative"}>
                  {formatCurrency(item.total_profit)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

function Card({ label, value, tone, highlight }) {
  return (
    <div className="card" style={highlight ? { borderColor: "var(--accent)" } : undefined}>
      <div className="label">{label}</div>
      <div className={"value" + (tone ? ` ${tone}` : "")}>{value}</div>
    </div>
  );
}
