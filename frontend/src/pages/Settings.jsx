import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Settings() {
  const [openingCapital, setOpeningCapital] = useState("");
  const [items, setItems] = useState([]);
  const [newItemName, setNewItemName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const refresh = () => {
    api.getCapital().then((d) => setOpeningCapital(d.opening_capital ?? "")).catch((err) => setError(err.message));
    api.getItems().then(setItems).catch((err) => setError(err.message));
  };

  useEffect(refresh, []);

  const saveCapital = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.setCapital({ opening_capital: Number(openingCapital) });
      setSuccess("Opening capital updated.");
    } catch (err) {
      setError(err.message);
    }
  };

  const addItem = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.createItem({ item_name: newItemName.trim() });
      setNewItemName("");
      setSuccess("Item added.");
      refresh();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Settings</h2>
          <p>Opening capital and item master.</p>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}
      {success && <div className="banner success">{success}</div>}

      <div className="section-title">Opening Capital</div>
      <div className="panel">
        <form className="form-grid" onSubmit={saveCapital}>
          <div className="field">
            <label>Opening Capital (₹)</label>
            <input
              type="number"
              step="0.01"
              value={openingCapital}
              onChange={(e) => setOpeningCapital(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <button className="primary" type="submit">
              Save
            </button>
          </div>
        </form>
      </div>

      <div className="section-title">Items</div>
      <div className="panel">
        <form className="form-grid" onSubmit={addItem} style={{ marginBottom: 18 }}>
          <div className="field">
            <label>New Item Name</label>
            <input
              type="text"
              value={newItemName}
              onChange={(e) => setNewItemName(e.target.value)}
              placeholder="e.g. Mustard"
              required
            />
          </div>
          <div className="field">
            <button className="primary" type="submit">
              Add Item
            </button>
          </div>
        </form>

        {items.length === 0 ? (
          <div className="empty-state">No items yet.</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.item_id}>
                  <td>{item.item_name}</td>
                  <td>{item.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
