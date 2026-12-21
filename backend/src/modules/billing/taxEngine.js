export function calculateGst({ amount, sellerState = "KA", buyerState = "KA", rate = 18 }) {
  const base = Math.max(0, Number(amount) || 0);
  const taxTotal = Math.round(base * (rate / 100) * 100) / 100;
  const intraState = String(sellerState).toUpperCase() === String(buyerState).toUpperCase();
  const half = Math.round((taxTotal / 2) * 100) / 100;
  return {
    base,
    rate,
    mode: intraState ? "INTRA_STATE" : "INTER_STATE",
    cgst: intraState ? half : 0,
    sgst: intraState ? Math.round((taxTotal - half) * 100) / 100 : 0,
    igst: intraState ? 0 : taxTotal,
    taxTotal,
    grandTotal: Math.round((base + taxTotal) * 100) / 100,
  };
}
