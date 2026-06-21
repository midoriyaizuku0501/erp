import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatCurrency, formatNumber } from "../format.js";

export default function StockReport() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getStockReport().then(setRows).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Stock Report</h2>
          <p>Balance quantity and value updates automatically after every sale.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}

      <div className="panel">
        {rows.length === 0 ? (
          <div className="empty-state">No stock data yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th className="text-right">Purchased Qty</th>
                <th className="text-right">Sold Qty</th>
                <th className="text-right">Balance Qty</th>
                <th className="text-right">Average Cost</th>
                <th className="text-right">Current Stock Value</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.item_name}>
                  <td>{r.item_name}</td>
                  <td className="text-right">{formatNumber(r.purchased_qty)}</td>
                  <td className="text-right">{formatNumber(r.sold_qty)}</td>
                  <td className="text-right">{formatNumber(r.balance_qty)}</td>
                  <td className="text-right">{formatCurrency(r.avg_cost)}</td>
                  <td className="text-right">{formatCurrency(r.current_stock_value)}</td>
                  <td>
                    <span className={"badge " + (r.status === "In Stock" ? "in-stock" : "sold-out")}>
                      {r.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
