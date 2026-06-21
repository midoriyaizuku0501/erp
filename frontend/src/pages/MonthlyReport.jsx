import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatCurrency } from "../format.js";

export default function MonthlyReport() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getMonthlyProfitReport().then(setRows).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Monthly Profit Report</h2>
          <p>Purchase, sales and profit totals grouped by calendar month.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}

      <div className="panel">
        {rows.length === 0 ? (
          <div className="empty-state">No data yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Month</th>
                <th className="text-right">Purchase</th>
                <th className="text-right">Sales</th>
                <th className="text-right">Profit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.month}>
                  <td>{r.month}</td>
                  <td className="text-right">{formatCurrency(r.purchase)}</td>
                  <td className="text-right">{formatCurrency(r.sales)}</td>
                  <td className="text-right">{formatCurrency(r.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
