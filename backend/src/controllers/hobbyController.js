import mongoose from 'mongoose';
import Hobby from '../models/Hobby.js';
import Activity from '../models/Activity.js';
import Goal from '../models/Goal.js';
import Journal from '../models/Journal.js';

export const getHobbies = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const [hobbies, totals] = await Promise.all([
      Hobby.find({ user: userId }).sort({ createdAt: -1 }).lean(),
      Activity.aggregate([
        { $match: { user: new mongoose.Types.ObjectId(userId) } },
        { $group: { _id: '$hobby', totalMinutes: { $sum: '$durationMinutes' } } },
      ]),
    ]);

    const minutesMap = {};
    totals.forEach((t) => {
      minutesMap[String(t._id)] = t.totalMinutes;
    });

    const enriched = hobbies.map((h) => ({
      ...h,
      totalMinutes: minutesMap[String(h._id)] || 0,
    }));

    return res.json({ hobbies: enriched });
  } catch (err) {
    return next(err);
  }
};

export const getHobbyById = async (req, res, next) => {
  try {
    const hobby = await Hobby.findOne({ _id: req.params.id, user: req.user._id }).lean();
    if (!hobby) {
      return res.status(404).json({ message: 'Hobby not found.' });
    }

    const [activities, goals, journals] = await Promise.all([
      Activity.find({ user: req.user._id, hobby: hobby._id }).sort({ date: -1 }).lean(),
      Goal.find({ user: req.user._id, hobby: hobby._id }).sort({ deadline: 1 }).lean(),
      Journal.find({ user: req.user._id, hobby: hobby._id }).sort({ entryDate: -1 }).lean(),
    ]);

    const totalMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);

    return res.json({
      hobby: { ...hobby, totalMinutes },
      activities,
      goals,
      journals,
    });
  } catch (err) {
    return next(err);
  }
};

export const createHobby = async (req, res, next) => {
  try {
    const { name, category, description, coverImage, startDate, status } = req.body;
    const hobby = await Hobby.create({
      user: req.user._id,
      name,
      category,
      description,
      coverImage,
      startDate: startDate || Date.now(),
      status: status || 'Active',
    });

    return res.status(201).json({ hobby });
  } catch (err) {
    return next(err);
  }
};

export const updateHobby = async (req, res, next) => {
  try {
    const { name, category, description, coverImage, startDate, status } = req.body;
    const hobby = await Hobby.findOne({ _id: req.params.id, user: req.user._id });
    if (!hobby) {
      return res.status(404).json({ message: 'Hobby not found.' });
    }

    if (name !== undefined) hobby.name = name;
    if (category !== undefined) hobby.category = category;
    if (description !== undefined) hobby.description = description;
    if (coverImage !== undefined) hobby.coverImage = coverImage;
    if (startDate !== undefined) hobby.startDate = startDate;
    if (status !== undefined) hobby.status = status;

    await hobby.save();
    return res.json({ hobby });
  } catch (err) {
    return next(err);
  }
};

export const deleteHobby = async (req, res, next) => {
  try {
    const hobby = await Hobby.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!hobby) {
      return res.status(404).json({ message: 'Hobby not found.' });
    }

    // Clean up child records belonging to this hobby & user
    await Promise.all([
      Activity.deleteMany({ user: req.user._id, hobby: hobby._id }),
      Goal.deleteMany({ user: req.user._id, hobby: hobby._id }),
      Journal.deleteMany({ user: req.user._id, hobby: hobby._id }),
    ]);

    return res.json({ message: 'Hobby and linked records deleted.' });
  } catch (err) {
    return next(err);
  }
};
