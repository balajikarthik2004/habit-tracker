import { useState, useEffect } from 'react';
import { useHabits } from '../context/HabitsContext';
import toast from 'react-hot-toast';

const ICONS = [
  { id: 'check', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> },
  { id: 'star', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.382-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg> },
  { id: 'heart', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg> },
  { id: 'lightning', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg> },
  { id: 'book', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg> },
  { id: 'water', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg> },
  { id: 'fire', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.99 7.99 0 01-2.343 5.657z" /></svg> },
  { id: 'moon', svg: <svg fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" /></svg> },
];

const COLORS = ['#6C63E0', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#EF4444', '#0F1117', '#6B7280'];

export default function HabitModal({ habit, onClose }) {
  const { createHabit, updateHabit } = useHabits();
  const [form, setForm] = useState({
    title: '',
    description: '',
    color: '#6C63E0',
    icon: 'star',
    frequency: 'daily',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (habit) {
      setForm({
        title: habit.title,
        description: habit.description,
        color: habit.color,
        icon: habit.icon || 'star',
        frequency: habit.frequency,
      });
    }
  }, [habit]);

  const handleSubmit = async () => {
    if (!form.title.trim()) return toast.error('Title is required');
    setSaving(true);
    try {
      if (habit) {
        await updateHabit(habit._id, form);
        toast.success('Habit updated!');
      } else {
        await createHabit(form);
        toast.success('Habit created!');
      }
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg animate-slide-up shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="p-10 pb-6 border-b border-slate-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="heading-serif text-3xl text-slate-900 tracking-tight">
                {habit ? 'Refine your goal' : 'New commitment'}
              </h2>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Set your intentions for today</p>
            </div>
            <button 
              onClick={onClose} 
              className="w-10 h-10 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 transition-all"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="p-10 space-y-8 max-h-[60vh] overflow-y-auto">
          {/* Title */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Goal Title</label>
            <input
              className="input text-lg"
              placeholder="e.g. 20m Morning Yoga"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Icon Picker */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Choose Icon</label>
              <div className="grid grid-cols-4 gap-3">
                {ICONS.map((icon) => (
                  <button
                    key={icon.id}
                    onClick={() => setForm({ ...form, icon: icon.id })}
                    className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all
                      ${form.icon === icon.id 
                        ? 'bg-brand text-white shadow-sm' 
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                  >
                    <div className="w-5 h-5">{icon.svg}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Color */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Accent Color</label>
              <div className="grid grid-cols-4 gap-4">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setForm({ ...form, color })}
                    className={`w-9 h-9 rounded-full transition-all relative ${form.color === color ? 'scale-110 ring-4 ring-slate-100' : 'hover:scale-105'}`}
                    style={{ backgroundColor: color }}
                  >
                    {form.color === color && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white shadow-sm" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Frequency */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Frequency</label>
            <div className="flex flex-wrap gap-2">
              {['daily', 'weekly', 'monthly', 'yearly'].map((freq) => (
                <button
                  key={freq}
                  onClick={() => setForm({ ...form, frequency: freq })}
                  className={`flex-1 py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all
                    ${form.frequency === freq
                      ? 'bg-brand text-white shadow-sm shadow-brand/20'
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                    }`}
                >
                  {freq}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-10 bg-slate-50/50 flex gap-4 border-t border-slate-50">
          <button onClick={onClose} className="btn-secondary flex-1">Discard</button>
          <button 
            onClick={handleSubmit} 
            disabled={saving} 
            className="btn-primary flex-[2] shadow-premium"
          >
            {saving ? 'Saving...' : habit ? 'Update Habit' : 'Create Habit'}
          </button>
        </div>
      </div>
    </div>
  );
}
