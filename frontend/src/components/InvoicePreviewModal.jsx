import React from "react";
export default function InvoicePreviewModal({ invoice, onClose }) {
  if (!invoice) return null;
  const sub = Number(invoice.amount || 0);
  const tax = Math.round(sub * 0.18 * 100) / 100;
  const tot = (sub + tax).toFixed(2);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" onClick={onClose}>
      <div className="w-full max-w-lg rounded-2xl bg-white text-slate-900 shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between border-b pb-3">
          <div><p className="text-lg font-bold">TenantOS</p><p className="text-xs text-slate-500">Tax Invoice</p></div>
          <span className="px-2.5 py-1 h-fit rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">{invoice.status}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 py-4 text-sm border-b">
          <div><p className="text-xs text-slate-500">Billed To</p><p className="font-semibold">{invoice.customer}</p></div>
          <div className="text-right"><p className="text-xs text-slate-500">Invoice #</p><p className="font-mono">{invoice.id}</p></div>
          <div><p className="text-xs text-slate-500">Issued</p><p>{invoice.date}</p></div>
          <div className="text-right"><p className="text-xs text-slate-500">Due</p><p>{invoice.dueDate}</p></div>
        </div>
        <div className="py-4 space-y-1.5 text-sm border-b">
          <div className="flex justify-between"><span>Subscription Plan</span><span>${sub.toFixed(2)} {invoice.currency}</span></div>
          <div className="flex justify-between"><span>GST (18%)</span><span>${tax.toFixed(2)} {invoice.currency}</span></div>
          <div className="flex justify-between pt-2 font-bold text-base"><span>Total</span><span>${tot} {invoice.currency}</span></div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button onClick={onClose} className="px-4 py-1.5 rounded-lg text-sm border">Close</button>
          <button onClick={() => window.print()} className="px-4 py-1.5 rounded-lg text-sm bg-slate-900 text-white">Print / PDF</button>
        </div>
      </div>
    </div>
  );
}
