export function calculateProration({ oldPrice, newPrice, totalDays = 30, daysUsed = 0 }) {
  const daysRemaining = Math.max(0, totalDays - Math.min(daysUsed, totalDays));
  const unusedCredit = Math.round((oldPrice * (daysRemaining / totalDays)) * 100) / 100;
  const newCharge = Math.round((newPrice * (daysRemaining / totalDays)) * 100) / 100;
  const netDue = Math.round((newCharge - unusedCredit) * 100) / 100;
  return {
    daysRemaining,
    unusedCredit,
    newCharge,
    amountDueNow: Math.max(0, netDue),
    creditAddedToWallet: netDue < 0 ? Math.abs(netDue) : 0,
  };
}

export function createRefundRecord({ invoiceId, amount, reason = "Customer request" }) {
  const refundAmount = Math.max(0, Number(amount) || 0);
  if (!invoiceId || refundAmount <= 0) {
    throw new Error("Valid invoiceId and positive refund amount are required");
  }
  return {
    refundId: `ref_${Date.now()}`,
    invoiceId,
    amount: refundAmount,
    reason,
    status: "requested",
    requestedAt: new Date().toISOString(),
  };
}

export function applyCreditBalance({ invoiceAmount, creditBalance = 0 }) {
  const due = Math.max(0, Number(invoiceAmount) || 0);
  const avail = Math.max(0, Number(creditBalance) || 0);
  const creditUsed = Math.round(Math.min(due, avail) * 100) / 100;
  return {
    originalAmount: due,
    creditUsed,
    payableAmount: Math.round((due - creditUsed) * 100) / 100,
    remainingCredit: Math.round((avail - creditUsed) * 100) / 100,
  };
}
