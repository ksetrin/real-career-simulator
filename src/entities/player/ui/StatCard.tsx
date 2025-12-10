interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: string;
}

export const StatCard = ({ label, value, icon, color }: StatCardProps) => (
  <div className="bg-white border border-slate-200 p-4 rounded-2xl flex flex-col justify-center shadow-sm">
    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block mb-1">{label}</span>
    <div className="flex items-center gap-2">
      <span className="text-lg">{icon}</span>
      <span className={`text-sm font-black ${color}`}>{value}</span>
    </div>
  </div>
);
