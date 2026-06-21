export function formatCurrency(value) {
  const num = Number(value || 0);
  return "₹" + num.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export function formatNumber(value, decimals = 2) {
  const num = Number(value || 0);
  return num.toLocaleString("en-IN", { maximumFractionDigits: decimals });
}

export function formatPct(value) {
  return Number(value || 0).toFixed(2) + "%";
}
