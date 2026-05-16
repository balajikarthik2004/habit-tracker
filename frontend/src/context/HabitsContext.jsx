import { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';
import { todayStr } from '../utils/dateUtils';

const HabitsContext = createContext(null);

export const HabitsProvider = ({ children }) => {
  const [habits, setHabits] = useState([]);
  const [completedToday, setCompletedToday] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHabits = useCallback(async () => {
    setLoading(true);
    try {
      const [habitsRes, todayRes] = await Promise.all([
        api.get('/habits'),
        api.get('/logs/today'),
      ]);
      setHabits(habitsRes.data.habits);
      setCompletedToday(todayRes.data.completedHabitIds);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLogs = useCallback(async (startDate, endDate) => {
    const { data } = await api.get(`/logs?startDate=${startDate}&endDate=${endDate}`);
    setLogs(data.logs);
    return data.logs;
  }, []);

  const createHabit = async (habitData) => {
    const { data } = await api.post('/habits', habitData);
    setHabits((prev) => [data.habit, ...prev]);
    return data.habit;
  };

  const updateHabit = async (id, habitData) => {
    const { data } = await api.put(`/habits/${id}`, habitData);
    setHabits((prev) => prev.map((h) => (h._id === id ? data.habit : h)));
    return data.habit;
  };

  const deleteHabit = async (id) => {
    await api.delete(`/habits/${id}`);
    setHabits((prev) => prev.filter((h) => h._id !== id));
    setCompletedToday((prev) => prev.filter((hId) => hId !== id));
  };

  const toggleHabit = async (habitId, date = todayStr()) => {
    const { data } = await api.post('/logs/toggle', { habitId, date });
    if (date === todayStr()) {
      setCompletedToday((prev) =>
        data.completed ? [...prev, habitId] : prev.filter((id) => id !== habitId)
      );
    }
    setHabits((prev) => prev.map((h) => (h._id === habitId ? data.habit : h)));
    return data;
  };

  const isCompletedToday = (habitId) => completedToday.includes(habitId);

  return (
    <HabitsContext.Provider
      value={{
        habits, loading, completedToday, logs,
        fetchHabits, fetchLogs, createHabit, updateHabit, deleteHabit,
        toggleHabit, isCompletedToday,
      }}
    >
      {children}
    </HabitsContext.Provider>
  );
};

export const useHabits = () => {
  const ctx = useContext(HabitsContext);
  if (!ctx) throw new Error('useHabits must be used within HabitsProvider');
  return ctx;
};
