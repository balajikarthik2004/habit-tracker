import { useEffect, useState, useMemo } from 'react';
import { useHabits } from '../context/HabitsContext';
import StatCard from '../components/StatCard';
import WeekStrip from '../components/WeekStrip';
import { getLast30Days, getLast7Days, getLast365Days, getThisMonthDays, getThisYearDaysByMonth, todayStr } from '../utils/dateUtils';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';

export default function AnalyticsPage() {
  const { habits, fetchHabits, fetchLogs, logs } = useHabits();
  const [loading, setLoading] = useState(true);
  const [chartTimeframe, setChartTimeframe] = useState('daily'); // daily, weekly, monthly, yearly
  const [heatmapTimeframe, setHeatmapTimeframe] = useState('30days'); // 30days, month, year

  useEffect(() => {
    const load = async () => {
      await fetchHabits();
      const days = getLast365Days(); // Fetch last year of logs to support all charts
      await fetchLogs(days[0], days[days.length - 1]);
      setLoading(false);
    };
    load();
  }, [fetchHabits, fetchLogs]);

  const totalCompletions = logs.length;
  const bestStreak = habits.reduce((max, h) => Math.max(max, h.longestStreak), 0);
  const activeHabits = habits.filter(h => !h.isArchived).length;

  const last30 = getLast30Days();
  const last365 = useMemo(() => getLast365Days(), []);
  const thisMonth = useMemo(() => getThisMonthDays(), []);
  const thisYearMonths = useMemo(() => getThisYearDaysByMonth(), []);

  const completionsByDate = {};
  logs.forEach((log) => {
    completionsByDate[log.date] = (completionsByDate[log.date] || 0) + 1;
  });

  const logs30DaysCount = last30.reduce((acc, day) => acc + (completionsByDate[day] || 0), 0);

  const totalActiveHabits = habits.length;
  const globalSuccessRate = totalActiveHabits > 0 
    ? Math.round((logs30DaysCount / (totalActiveHabits * 30)) * 100) 
    : 0;

  const chartData = useMemo(() => {
    const now = new Date();
    
    if (chartTimeframe === 'daily') {
      return getLast7Days().map(date => {
        const count = completionsByDate[date] || 0;
        const pct = totalActiveHabits > 0 ? Math.min(100, Math.round((count / totalActiveHabits) * 100)) : 0;
        return {
          name: new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
          value: count,
          percentage: pct
        };
      });
    }
    
    if (chartTimeframe === 'weekly') {
      const data = [];
      for (let i = 3; i >= 0; i--) {
        const start = new Date();
        start.setDate(now.getDate() - (i * 7 + 6));
        const end = new Date();
        end.setDate(now.getDate() - (i * 7));
        
        const count = logs.filter(l => {
          const d = new Date(l.date + 'T00:00:00');
          return d >= start && d <= end;
        }).length;
        
        const possible = totalActiveHabits * 7;
        const pct = possible > 0 ? Math.min(100, Math.round((count / possible) * 100)) : 0;
        
        data.push({ name: `W${4-i}`, value: count, percentage: pct });
      }
      return data;
    }

    if (chartTimeframe === 'monthly') {
      const months = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthLabel = d.toLocaleDateString('en-US', { month: 'short' });
        const monthYear = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        
        const count = logs.filter(l => l.date.startsWith(monthYear)).length;
        const daysInMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
        const possible = totalActiveHabits * daysInMonth;
        const pct = possible > 0 ? Math.min(100, Math.round((count / possible) * 100)) : 0;
        
        months.push({ name: monthLabel, value: count, percentage: pct });
      }
      return months;
    }

    const years = [];
    for (let i = 2; i >= 0; i--) {
      const year = now.getFullYear() - i;
      const count = logs.filter(l => l.date.startsWith(String(year))).length;
      const possible = totalActiveHabits * 365;
      const pct = possible > 0 ? Math.min(100, Math.round((count / possible) * 100)) : 0;
      years.push({ name: String(year), value: count, percentage: pct });
    }
    return years;
  }, [chartTimeframe, completionsByDate, logs, totalActiveHabits]);

  const getHeatColor = (count) => {
    if (!count) return 'bg-slate-100';
    if (count === 1) return 'bg-brand/10';
    if (count === 2) return 'bg-brand/30';
    if (count === 3) return 'bg-brand/60';
    return 'bg-brand';
  };

  return (
    <div className="p-12 pt-8 max-w-6xl mx-auto pb-24">
      {/* Content Starts Directly with Stats */}
      <div className="mb-12 flex items-center justify-between animate-slide-up">
        <div>
          <h1 className="heading-serif text-4xl text-slate-900 tracking-tight">Performance Summary</h1>
          <p className="text-slate-400 text-xs font-medium mt-1">
            Analyzing <span className="text-brand font-bold">{globalSuccessRate}%</span> consistency over the last 30 days.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand/5 text-brand text-[10px] font-bold uppercase tracking-widest border border-brand/10 shadow-sm">
            <div className="w-1.5 h-1.5 rounded-full bg-brand animate-pulse" />
            Live Analytics
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Efficiency Flow</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {[1, 2, 3].map((i) => <div key={i} className="card animate-pulse h-32" />)}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
            <StatCard 
              label="Total Progress" 
              value={totalCompletions} 
              icon={(
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              )} 
              color="brand" 
              description="Lifetime achievements" 
            />
            <StatCard 
              label="Master Streak" 
              value={`${bestStreak}d`} 
              icon={(
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.99 7.99 0 0120 13a7.99 7.99 0 01-2.343 5.657z" />
                </svg>
              )} 
              color="orange" 
              description="Peak consistency" 
            />
            <StatCard 
              label="Active Goals" 
              value={activeHabits} 
              icon={(
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              )} 
              color="blue" 
              description="Currently tracking" 
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Line Chart Section */}
            <div className="card lg:col-span-2 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                <div>
                  <h2 className="heading-serif text-2xl text-slate-900 mb-1">Consistency Trend</h2>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Dynamic data aggregation</p>
                </div>
                <div className="flex p-1 bg-slate-50 rounded-xl">
                  {['daily', 'weekly', 'monthly', 'yearly'].map((tf) => (
                    <button
                      key={tf}
                      onClick={() => setChartTimeframe(tf)}
                      className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all
                        ${chartTimeframe === tf 
                          ? 'bg-white text-brand shadow-sm' 
                          : 'text-slate-400 hover:text-slate-600'}`}
                    >
                      {tf.charAt(0)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6C63E0" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#6C63E0" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis 
                      dataKey="name" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 600 }}
                      dy={10}
                    />
                    <YAxis 
                      hide 
                      domain={['auto', 'auto']}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        borderRadius: '12px', 
                        border: 'none', 
                        boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                        fontSize: '12px',
                        fontWeight: 'bold'
                      }}
                      formatter={(value, name, props) => [
                        `${value} (${props.payload.percentage}%)`, 
                        'Efficiency Flow'
                      ]}
                      cursor={{ stroke: '#6C63E0', strokeWidth: 1, strokeDasharray: '5 5' }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="value" 
                      stroke="#6C63E0" 
                      strokeWidth={3} 
                      fillOpacity={1} 
                      fill="url(#colorValue)" 
                      animationDuration={1500}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Daily Average Sidebar */}
            <div className="card animate-fade-in bg-slate-900 text-white border-none flex flex-col justify-center text-center p-10 relative overflow-hidden group">
              <div className="relative z-10">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500 mb-4 block">Daily Average</span>
                <div className="stat-number text-7xl mb-4 group-hover:scale-110 transition-transform duration-500">{(logs30DaysCount / 30).toFixed(1)}</div>
                <p className="text-slate-400 text-xs font-medium max-w-[150px] mx-auto leading-relaxed">Habits completed per day this month.</p>
              </div>
              <div className="absolute inset-0 bg-brand/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
            {/* Heatmap */}
            <div className="card lg:col-span-3 animate-fade-in">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-6">
                <div>
                  <h2 className="heading-serif text-2xl text-slate-900 mb-1">Activity Map</h2>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    {heatmapTimeframe === '30days' ? 'Last 30 days intensity' : heatmapTimeframe === 'month' ? 'This month intensity' : 'This year intensity'}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4">
                  <div className="flex p-1 bg-slate-50 rounded-xl">
                    {['30days', 'month', 'year'].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setHeatmapTimeframe(tf)}
                        className={`px-4 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all
                          ${heatmapTimeframe === tf 
                            ? 'bg-white text-brand shadow-sm' 
                            : 'text-slate-400 hover:text-slate-600'}`}
                      >
                        {tf === '30days' ? '30 Days' : tf}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Less</span>
                    {['bg-slate-100', 'bg-brand/10', 'bg-brand/30', 'bg-brand/60', 'bg-brand'].map((c, i) => (
                      <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
                    ))}
                    <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">More</span>
                  </div>
                </div>
              </div>
              
              {heatmapTimeframe === 'year' ? (
                <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-slate-200 snap-x">
                  {thisYearMonths.map((m) => (
                    <div key={m.name} className="flex flex-col gap-2 shrink-0 snap-start">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{m.name}</span>
                      <div className="grid grid-rows-7 grid-flow-col gap-1">
                        {(() => {
                           const firstDate = new Date(m.days[0] + 'T00:00:00');
                           const emptyDays = firstDate.getDay();
                           const padded = [...Array(emptyDays).fill(null), ...m.days];
                           return padded.map((day, idx) => {
                             if (!day) return <div key={`empty-${idx}`} className="w-3 h-3 md:w-4 md:h-4" />;
                             const count = completionsByDate[day] || 0;
                             return (
                               <div
                                 key={day}
                                 title={`${day}: ${count} completion${count !== 1 ? 's' : ''}`}
                                 className={`w-3 h-3 md:w-4 md:h-4 rounded-sm md:rounded-md transition-all duration-300 cursor-pointer hover:scale-125 ${getHeatColor(count)} shadow-sm`}
                               />
                             );
                           });
                        })()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-[repeat(15,1fr)] md:grid-cols-[repeat(30,1fr)] gap-4">
                  {(heatmapTimeframe === 'month' ? thisMonth : last30).map((day) => {
                    const count = completionsByDate[day] || 0;
                    return (
                      <div
                        key={day}
                        title={`${day}: ${count} completion${count !== 1 ? 's' : ''}`}
                        className={`aspect-square rounded-sm md:rounded-md transition-all duration-300 cursor-pointer hover:scale-125 ${getHeatColor(count)} shadow-sm`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Detailed breakdown header */}
          <div className="mb-10 animate-slide-up">
            <h2 className="heading-serif text-3xl text-slate-900 tracking-tight">Goal Insights</h2>
            <p className="text-slate-400 text-xs font-medium mt-1">Deep dive into individual habit performance.</p>
          </div>

          {/* Per-habit breakdown */}
          {habits.length === 0 ? (
            <div className="card py-24 text-center animate-fade-in">
              <p className="text-slate-400 font-medium italic">No data to display yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {habits.map((habit) => {
                const habitLogs = logs.filter((l) => l.habit === habit._id || l.habit?._id === habit._id);
                const rate30 = last30.filter((d) => habitLogs.find((l) => l.date === d)).length;
                const pct = Math.round((rate30 / 30) * 100);

                return (
                  <div key={habit._id} className="card group hover:border-brand/20 transition-all duration-500 animate-fade-in p-8">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
                      {/* Left: Main Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-5 mb-6">
                          <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 shadow-sm group-hover:bg-brand group-hover:text-white transition-all duration-500 flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                          <div className="min-w-0">
                            <h3 className="heading-serif text-2xl text-slate-900 truncate group-hover:text-brand transition-colors">{habit.title}</h3>
                            <span className="text-[10px] font-bold text-brand uppercase tracking-widest">{habit.frequency}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-12">
                          <div className="flex-1 max-w-md">
                            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                              <span>30-Day Consistency</span>
                              <span>{pct}%</span>
                            </div>
                            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-1000 ease-out shadow-sm"
                                style={{ width: `${pct}%`, backgroundColor: habit.color || '#6c63e0' }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Stats & Activity */}
                      <div className="flex flex-col sm:flex-row lg:flex-row items-start sm:items-center gap-12 lg:gap-16 border-t lg:border-t-0 lg:border-l border-slate-50 pt-8 lg:pt-0 lg:pl-12 flex-shrink-0">
                        <div className="flex gap-10">
                          <div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Current</div>
                            <div className="text-2xl font-bold text-slate-900">{habit.currentStreak}d</div>
                          </div>
                          <div>
                            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Best</div>
                            <div className="text-2xl font-bold text-slate-900">{habit.longestStreak}d</div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Activity</div>
                          <WeekStrip logs={logs} habitId={habit._id} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
