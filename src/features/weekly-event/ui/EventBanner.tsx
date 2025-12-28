import { getCurrentEvent, getDaysUntilNextEvent } from '../../../entities/player/lib/weeklyEvent';

export const EventBanner = () => {
  const event = getCurrentEvent();
  const daysLeft = getDaysUntilNextEvent();

  return (
    <div className={`${event.color} border ${event.borderColor} p-4 rounded-2xl mb-6 relative overflow-hidden`}>
      <div className="absolute top-0 right-0 p-3 text-4xl opacity-15 pointer-events-none select-none">
        {event.icon}
      </div>
      <div className="flex items-center justify-between gap-3 relative z-10">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-lg">{event.icon}</span>
            <span className={`text-[10px] font-black uppercase tracking-widest ${event.textColor}`}>
              Weekly Event
            </span>
          </div>
          <h3 className="text-sm font-bold text-slate-900 mb-0.5">{event.name}</h3>
          <p className="text-[10px] text-slate-500 leading-relaxed">{event.description}</p>
        </div>
        <div className="text-right shrink-0">
          <div className={`text-xs font-black ${event.textColor} mb-0.5`}>{event.effect}</div>
          <div className="text-[9px] text-slate-400 font-bold">
            Ends in {daysLeft}d
          </div>
        </div>
      </div>
    </div>
  );
};
