const COUPONS = {
  TENANT20: { code: "TENANT20", percentOff: 20, minAmount: 10, expiresAt: "2027-12-31T23:59:59Z" },
  FOUNDER50: { code: "FOUNDER50", percentOff: 50, minAmount: 29, expiresAt: "2027-06-30T23:59:59Z" },
};

export function validateCoupon({ code, amount = 0, now = new Date() }) {
  const key = String(code || "").trim().toUpperCase();
  const coupon = COUPONS[key];
  if (!coupon) return { valid: false, reason: "INVALID_COUPON" };
  if (now.getTime() > new Date(coupon.expiresAt).getTime()) return { valid: false, reason: "COUPON_EXPIRED" };
  const base = Number(amount);
  if (!Number.isFinite(base) || base < coupon.minAmount) return { valid: false, reason: "MIN_AMOUNT_NOT_MET" };

  const discount = Math.round(base * (coupon.percentOff / 100) * 100) / 100;
  const finalAmount = Math.max(0, Math.round((base - discount) * 100) / 100);
  return { valid: true, code: coupon.code, percentOff: coupon.percentOff, discount, finalAmount };
}
