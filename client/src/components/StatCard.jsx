import React from "react";
export default function StatCard({ label, value, hint, icon: Icon, tone }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={18} /></div>
      <div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{hint}</small></div>
    </div>
  );
}
