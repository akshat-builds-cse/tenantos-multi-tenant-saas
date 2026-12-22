import React, { useState } from "react";
export default function WhiteLabelPanel() {
  const [brandName, setBrandName] = useState("Alpha Corp");
  const [logoText, setLogoText] = useState("A");
  const [color, setColor] = useState("#10b981");
  const [domain, setDomain] = useState("app.alphacorp.io");
  const [saved, setSaved] = useState("");
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">White-Label Branding System</h3>
          <p className="text-xs text-slate-400">Configure tenant logo, brand color & custom domain</p>
        </div>
        {saved && <span className="text-[11px] text-emerald-300">{saved}</span>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2 text-xs">
          <input value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand name" className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white" />
          <div className="flex gap-2">
            <input value={logoText} maxLength={2} onChange={(e) => setLogoText(e.target.value.toUpperCase())} placeholder="Logo" className="w-20 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white text-center font-bold" />
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-12 rounded bg-transparent border border-white/15 cursor-pointer" />
            <input value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="app.yourcompany.com" className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-white font-mono" />
          </div>
          <button onClick={() => setSaved(`Saved for ${domain}`)} className="px-4 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200">Save Branding Config</button>
        </div>
        <div className="rounded-xl border border-white/15 bg-black/40 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl flex items-center justify-center font-bold text-slate-950 text-lg" style={{ backgroundColor: color }}>{logoText || "T"}</div>
            <div>
              <p className="text-sm font-semibold text-white">{brandName || "Your Brand"}</p>
              <p className="text-[11px] font-mono text-slate-400">{domain || "custom.domain.com"}</p>
            </div>
          </div>
          <span className="text-[10px] px-2.5 py-1 rounded-full font-semibold text-slate-950" style={{ backgroundColor: color }}>Live Preview</span>
        </div>
      </div>
    </div>
  );
}
