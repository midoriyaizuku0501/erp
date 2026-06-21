import { useEffect, useState } from "react";
import { api } from "../api.js";
import { formatCurrency, formatPct } from "../format.js";

export default function ItemProfitReport() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getItemWiseProfitReport().then(setRows).catch((err) => setError(err.message));
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Item Wise Profit Report</h2>
          <p>FIFO profit, holding days and monthly equivalent return per item.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}

      <div className="panel">
        {rows.length === 0 ? (
          <div className="empty-state">No sales recorded yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th className="text-right">Total Profit</th>
                <th className="text-right">Profit %</th>
                <th className="text-right">Avg Holding Days</th>
                <th className="text-right">Monthly Return %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.item_name}>
                  <td>{r.item_name}</td>
                  <td className={"text-right " + (r.total_profit >= 0 ? "" : "")}>
                    {formatCurrency(r.total_profit)}
                  </td>
                  <td className="text-right">{formatPct(r.profit_pct)}</td>
                  <td className="text-right">{r.avg_holding_days} days</td>
                  <td className="text-right">{formatPct(r.monthly_return_pct)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
