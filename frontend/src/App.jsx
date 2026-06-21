import { BrowserRouter, NavLink, Route, Routes } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import Purchases from "./pages/Purchases.jsx";
import Sales from "./pages/Sales.jsx";
import StockReport from "./pages/StockReport.jsx";
import ItemProfitReport from "./pages/ItemProfitReport.jsx";
import MonthlyReport from "./pages/MonthlyReport.jsx";
import Settings from "./pages/Settings.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Dashboard" },
  { to: "/purchases", label: "Purchases" },
  { to: "/sales", label: "Sales" },
  { to: "/stock-report", label: "Stock Report" },
  { to: "/item-profit-report", label: "Item Profit Report" },
  { to: "/monthly-report", label: "Monthly Report" },
  { to: "/settings", label: "Settings" },
];

function Sidebar() {
  return (
    <div className="sidebar">
      <div className="sidebar-brand">
        <h1>Grains & Spices</h1>
        <span>Trading ERP</span>
      </div>
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) => "nav-link" + (isActive ? " active" : "")}
        >
          {item.label}
        </NavLink>
      ))}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <div className="main">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/purchases" element={<Purchases />} />
            <Route path="/sales" element={<Sales />} />
            <Route path="/stock-report" element={<StockReport />} />
            <Route path="/item-profit-report" element={<ItemProfitReport />} />
            <Route path="/monthly-report" element={<MonthlyReport />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
