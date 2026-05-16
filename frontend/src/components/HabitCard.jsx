import { useState } from 'react';
import { useHabits } from '../context/HabitsContext';
import toast from 'react-hot-toast';

export default function HabitCard({ habit, showControls = false, onEdit, onDelete }) {
  const { toggleHabit, isCompletedToday } = useHabits();
  const [toggling, setToggling] = useState(false);
  const completed = isCompletedToday(habit._id);

  const handleToggle = async () => {
    if (toggling) return;
    setToggling(true);
    try {
      const result = await toggleHabit(habit._id);
      toast.success(result.completed ? `${habit.title} completed!` : `${habit.title} unchecked`, {
        icon: result.completed ? '✨' : '↩️',
      });
    } catch {
      toast.error('Failed to update habit');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div
      className={`card group relative overflow-hidden transition-all duration-300 animate-fade-in flex items-center gap-6
        ${completed ? 'bg-slate-50/50' : 'hover:bg-slate-50/30'}`}
    >
      {/* Category Indicator */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-1.5 opacity-40 group-hover:opacity-100 transition-opacity"
        style={{ backgroundColor: habit.color }}
      />

      {/* Checkbox wrapper */}
      <div className="relative flex-shrink-0">
        <button
          onClick={handleToggle}
          disabled={toggling}
          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-500
            ${completed 
              ? 'bg-success border-success text-white scale-110 shadow-lg shadow-success/20 animate-pop' 
              : 'border-slate-200 hover:border-brand/40 bg-white'}`}
        >
          {completed && (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-1">
          <h3 className={`heading-serif text-lg transition-all duration-300 ${completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
            {habit.title}
          </h3>
          {habit.currentStreak > 0 && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning/10 text-warning text-[10px] font-bold uppercase tracking-wider">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.99 7.99 0 01-2.343 5.657z" />
              </svg>
              {habit.currentStreak}
            </div>
          )}
        </div>
        {habit.description && (
          <p className="text-slate-400 text-xs font-medium line-clamp-1">{habit.description}</p>
        )}
      </div>

      {/* Right side stats/controls */}
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest">{habit.frequency}</div>
        </div>

        {showControls && (
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
            <button
              onClick={() => onEdit(habit)}
              className="p-2 rounded-md text-slate-400 hover:text-brand hover:bg-brand/5 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              onClick={() => onDelete(habit._id)}
              className="p-2 rounded-md text-slate-400 hover:text-danger hover:bg-danger/5 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
