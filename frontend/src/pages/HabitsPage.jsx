import { useEffect, useState } from 'react';
import { useHabits } from '../context/HabitsContext';
import HabitCard from '../components/HabitCard';
import HabitModal from '../components/HabitModal';
import toast from 'react-hot-toast';

export default function HabitsPage() {
  const { habits, loading, fetchHabits, deleteHabit } = useHabits();
  const [showModal, setShowModal] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const filtered = habits.filter((h) =>
    h.title.toLowerCase().includes(search.toLowerCase())
  );

  const handleEdit = (habit) => {
    setEditingHabit(habit);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this habit? All progress data will be lost forever.')) return;
    try {
      await deleteHabit(id);
      toast.success('Habit deleted successfully');
    } catch {
      toast.error('Failed to delete habit');
    }
  };

  const handleClose = () => {
    setShowModal(false);
    setEditingHabit(null);
  };

  return (
    <div className="p-12 pt-8 max-w-6xl mx-auto min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12 animate-slide-up">
        <div>
          <h1 className="heading-serif text-4xl text-slate-900 tracking-tight">Management</h1>
          <p className="text-slate-400 text-xs font-medium mt-1">Configure and refine your personal commitments.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <input
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-4 focus:ring-brand/10 focus:border-brand transition-all outline-none w-64 shadow-premium"
              placeholder="Filter your goals..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2 px-6 py-2.5 shadow-premium">
            <span className="text-lg">+</span>
            New Habit
          </button>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card animate-pulse h-32" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-24 bg-white border border-dashed border-slate-200 rounded-[3rem] animate-fade-in shadow-sm">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 text-slate-200">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
          </div>
          <h2 className="heading-serif text-3xl text-slate-900 mb-2">
            {search ? 'No matches found' : 'Ready to start?'}
          </h2>
          <p className="text-slate-500 mb-8 max-w-sm mx-auto font-medium">
            {search ? `We couldn't find any habits matching "${search}". Try another term.` : 'Define your path to success by creating your first habit today.'}
          </p>
          {!search && (
            <button onClick={() => setShowModal(true)} className="btn-primary px-8">
              Launch first habit
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          {filtered.map((habit) => (
            <HabitCard
              key={habit._id}
              habit={habit}
              showControls
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {showModal && <HabitModal habit={editingHabit} onClose={handleClose} />}
    </div>
  );
}
