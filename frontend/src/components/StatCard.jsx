export default function StatCard({ label, value, icon, color = 'brand', description }) {
  const colorMap = {
    brand: 'text-brand',
    orange: 'text-warning',
    blue: 'text-info',
    success: 'text-success',
  };

  return (
    <div className="card flex flex-col justify-between min-h-[140px] group">
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</span>
          <span className={`w-5 h-5 transition-all duration-500 opacity-20 group-hover:opacity-100 ${colorMap[color]}`}>
            {icon}
          </span>
        </div>
        <div className={`stat-number ${colorMap[color] || colorMap.brand}`}>{value}</div>
      </div>
      {description && (
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-4 border-t border-slate-50 pt-3">
          {description}
        </p>
      )}
    </div>
  );
}
