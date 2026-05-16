const HabitLog = require('../models/HabitLog');
const Habit = require('../models/Habit');

// Helper: compute streak
const computeStreak = (logs) => {
  if (!logs.length) return 0;
  const sorted = [...logs].sort((a, b) => new Date(b.date) - new Date(a.date));
  let streak = 0;
  let current = new Date();
  current.setHours(0, 0, 0, 0);

  for (const log of sorted) {
    const logDate = new Date(log.date);
    logDate.setHours(0, 0, 0, 0);
    const diff = Math.round((current - logDate) / (1000 * 60 * 60 * 24));
    if (diff === 0 || diff === 1) {
      streak++;
      current = logDate;
    } else break;
  }
  return streak;
};

// @desc    Toggle habit completion for a date
// @route   POST /api/logs/toggle
const toggleLog = async (req, res) => {
  try {
    const { habitId, date } = req.body;

    const habit = await Habit.findOne({ _id: habitId, user: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    const existing = await HabitLog.findOne({ habit: habitId, user: req.user._id, date });

    if (existing) {
      await HabitLog.findByIdAndDelete(existing._id);
      habit.totalCompletions = Math.max(0, habit.totalCompletions - 1);
    } else {
      await HabitLog.create({ habit: habitId, user: req.user._id, date, completed: true });
      habit.totalCompletions += 1;
    }

    // Recompute streak
    const allLogs = await HabitLog.find({ habit: habitId, user: req.user._id });
    const streak = computeStreak(allLogs);
    habit.currentStreak = streak;
    if (streak > habit.longestStreak) habit.longestStreak = streak;
    await habit.save();

    res.json({ success: true, completed: !existing, habit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get logs for a date range
// @route   GET /api/logs?startDate=&endDate=
const getLogs = async (req, res) => {
  try {
    const { startDate, endDate, habitId } = req.query;
    const query = { user: req.user._id };

    if (habitId) query.habit = habitId;
    if (startDate && endDate) {
      query.date = { $gte: startDate, $lte: endDate };
    }

    const logs = await HabitLog.find(query);
    res.json({ success: true, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get today's completion summary
// @route   GET /api/logs/today
const getTodaySummary = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const logs = await HabitLog.find({ user: req.user._id, date: today });
    const habitIds = logs.map((l) => l.habit.toString());
    res.json({ success: true, completedHabitIds: habitIds, date: today });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { toggleLog, getLogs, getTodaySummary };
