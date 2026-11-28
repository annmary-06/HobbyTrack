import Goal, { computeGoalStatus } from '../models/Goal.js';
import Hobby from '../models/Hobby.js';

export const getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user._id })
      .populate('hobby', 'name category')
      .sort({ deadline: 1, createdAt: -1 })
      .lean();

    const synced = goals.map((g) => ({
      ...g,
      status: computeGoalStatus(g.currentProgress, g.targetValue, g.deadline),
    }));

    return res.json({ goals: synced });
  } catch (err) {
    return next(err);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const { title, hobby, description, targetValue, currentProgress, targetType, deadline } =
      req.body;

    const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
    if (!ownedHobby) {
      return res.status(404).json({ message: 'Related hobby was not found.' });
    }

    const goal = await Goal.create({
      user: req.user._id,
      hobby: ownedHobby._id,
      title,
      description: description || '',
      targetValue: Number(targetValue),
      currentProgress: Number(currentProgress) || 0,
      targetType: targetType || 'hours',
      deadline,
    });

    const populated = await goal.populate('hobby', 'name category');
    return res.status(201).json({ goal: populated });
  } catch (err) {
    return next(err);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) {
      return res.status(404).json({ message: 'Goal not found.' });
    }

    const { title, hobby, description, targetValue, currentProgress, targetType, deadline } =
      req.body;

    if (hobby !== undefined) {
      const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
      if (!ownedHobby) {
        return res.status(404).json({ message: 'Related hobby was not found.' });
      }
      goal.hobby = ownedHobby._id;
    }

    if (title !== undefined) goal.title = title;
    if (description !== undefined) goal.description = description;
    if (targetValue !== undefined) goal.targetValue = Number(targetValue);
    if (currentProgress !== undefined) goal.currentProgress = Number(currentProgress);
    if (targetType !== undefined) goal.targetType = targetType;
    if (deadline !== undefined) goal.deadline = deadline;

    await goal.save();
    const populated = await goal.populate('hobby', 'name category');
    return res.json({ goal: populated });
  } catch (err) {
    return next(err);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const deleted = await Goal.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Goal not found.' });
    }
    return res.json({ message: 'Goal deleted.' });
  } catch (err) {
    return next(err);
  }
};
