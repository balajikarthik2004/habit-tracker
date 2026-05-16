const Habit = require('../models/Habit');
const HabitLog = require('../models/HabitLog');

// @desc    Get all habits for user
// @route   GET /api/habits
const getHabits = async (req, res) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isArchived: false }).sort({ createdAt: -1 });
    res.json({ success: true, habits });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create habit
// @route   POST /api/habits
const createHabit = async (req, res) => {
  try {
    const { title, description, color, icon, frequency, targetDays } = req.body;

    const habit = await Habit.create({
      user: req.user._id,
      title,
      description,
      color,
      icon,
      frequency,
      targetDays,
    });

    res.status(201).json({ success: true, habit });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update habit
// @route   PUT /api/habits/:id
const updateHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    const updated = await Habit.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, habit: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete habit
// @route   DELETE /api/habits/:id
const deleteHabit = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    await Habit.findByIdAndDelete(req.params.id);
    await HabitLog.deleteMany({ habit: req.params.id });

    res.json({ success: true, message: 'Habit deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get habit stats
// @route   GET /api/habits/:id/stats
const getHabitStats = async (req, res) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.id, user: req.user._id });
    if (!habit) return res.status(404).json({ success: false, message: 'Habit not found' });

    const logs = await HabitLog.find({ habit: req.params.id, user: req.user._id }).sort({ date: -1 });

    res.json({ success: true, habit, logs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getHabits, createHabit, updateHabit, deleteHabit, getHabitStats };
