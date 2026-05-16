import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useHabits } from '../context/HabitsContext';
import { useAuth } from '../context/AuthContext';
import HabitCard from '../components/HabitCard';
import { todayStr, formatDate } from '../utils/dateUtils';

const QUOTES = [
  "The secret of your future is hidden in your daily routine.",
  "Your habits will determine your future.",
  "Success is the sum of small efforts, repeated day in and day out.",
  "Small daily improvements are the key to long-term results.",
  "Motivation is what gets you started. Habit is what keeps you going."
];

export default function DashboardPage() {
  const { habits, completedToday, loading, fetchHabits } = useHabits();
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('daily');
  const [quote] = useState(QUOTES[Math.floor(Math.random() * QUOTES.length)]);

  useEffect(() => {
    fetchHabits();
  }, [fetchHabits]);

  const filteredHabits = habits.filter(h => h.frequency === activeTab);

  const completionRate = habits.length > 0
    ? Math.round((completedToday.length / habits.length) * 100)
    : 0;

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

const tabs = [
    { id: 'daily', label: 'Daily', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002-2z" />
      </svg>
    )},
    { id: 'weekly', label: 'Weekly', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    )},
    { id: 'monthly', label: 'Monthly', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    )},
    { id: 'yearly', label: 'Yearly', icon: (
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-7.714 2.143L11 21l-2.286-6.857L1 12l7.714-2.143L11 3z" />
      </svg>
    )},
  ];

  return (
    <div className="p-12 pt-8 max-w-5xl mx-auto min-h-screen">
      {/* Header with Progress Summary */}
      <div className="mb-12 flex items-center justify-between animate-slide-up">
        <h1 className="heading-serif text-4xl text-slate-900 tracking-tight">Your Progress</h1>
        
        <div className="flex items-center gap-6">
          <div className="relative w-12 h-12">
            <svg className="w-12 h-12 -rotate-90" viewBox="0 0 40 40">
              <circle cx="20" cy="20" r="17" fill="none" stroke="#f1f5f9" strokeWidth="4" />
              <circle
                cx="20" cy="20" r="17" fill="none" stroke="#10B981" strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 17}`}
                strokeDashoffset={`${2 * Math.PI * 17 * (1 - completionRate / 100)}`}
                style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-success">
              {completionRate}%
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">Today</div>
            <div className="text-lg font-bold text-slate-900">{completedToday.length}/{habits.length}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 border-b border-slate-200 mb-10 overflow-x-auto pb-px">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold transition-all duration-300 relative border-b-2
              ${activeTab === tab.id
                ? 'text-brand border-brand'
                : 'text-slate-400 border-transparent hover:text-slate-600'
            }`}
          >
            <span>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Habits list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card animate-pulse h-32" />
          ))}
        </div>
      ) : filteredHabits.length === 0 ? (
        <div className="text-center py-24 bg-white border border-dashed border-slate-200 rounded-2xl animate-fade-in shadow-sm">
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 text-slate-200">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <h2 className="heading-serif text-3xl text-slate-900 mb-3">Small steps every day.</h2>
          <p className="text-slate-500 mb-10 max-w-sm mx-auto font-medium leading-relaxed">
            Concentrate on the progress you want to make today. Start by adding a new {activeTab} habit.
          </p>
          <Link to="/habits" className="btn-primary inline-flex items-center gap-2 px-8">
            Add a habit
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
          {filteredHabits.map((habit) => (
            <HabitCard key={habit._id} habit={habit} />
          ))}
        </div>
      )}
    </div>
  );
}
