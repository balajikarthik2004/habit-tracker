import { getLast7Days, getDayLabel, isToday } from '../utils/dateUtils';

export default function WeekStrip({ logs, habitId }) {
  const days = getLast7Days();
  const completedDates = new Set(
    logs.filter((l) => l.habit === habitId || l.habit?._id === habitId).map((l) => l.date)
  );

  return (
    <div className="flex gap-2 justify-between">
      {days.map((day) => {
        const done = completedDates.has(day);
        const today = isToday(day);
        return (
          <div key={day} className="flex flex-col items-center gap-2 group/day">
            <span className={`text-[10px] font-bold uppercase tracking-widest ${today ? 'text-brand' : 'text-slate-400'}`}>
              {getDayLabel(day)}
            </span>
            <div
              className={`w-8 h-8 rounded-xl transition-all duration-500 flex items-center justify-center shadow-sm
                ${done 
                  ? 'bg-brand text-white shadow-brand/20' 
                  : today 
                    ? 'bg-white border-2 border-brand text-brand' 
                    : 'bg-slate-50 text-slate-300'}`}
            >
              {done ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <div className={`w-1.5 h-1.5 rounded-full ${today ? 'bg-brand animate-pulse' : 'bg-slate-200'}`} />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
