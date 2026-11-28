import Activity from '../models/Activity.js';
import Hobby from '../models/Hobby.js';

export const getActivities = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.hobby) filter.hobby = req.query.hobby;

    const activities = await Activity.find(filter)
      .populate('hobby', 'name category')
      .sort({ date: -1, createdAt: -1 })
      .lean();

    return res.json({ activities });
  } catch (err) {
    return next(err);
  }
};

export const createActivity = async (req, res, next) => {
  try {
    const { hobby, date, hours, minutes, durationMinutes, notes } = req.body;

    const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
    if (!ownedHobby) {
      return res.status(404).json({ message: 'Selected hobby was not found.' });
    }

    const totalMinutes =
      durationMinutes !== undefined
        ? Number(durationMinutes)
        : (Number(hours) || 0) * 60 + (Number(minutes) || 0);

    if (!Number.isFinite(totalMinutes) || totalMinutes < 1) {
      return res.status(400).json({ message: 'Duration must be at least 1 minute.' });
    }

    const activity = await Activity.create({
      user: req.user._id,
      hobby: ownedHobby._id,
      date: date || Date.now(),
      durationMinutes: totalMinutes,
      notes: notes || '',
    });

    const populated = await activity.populate('hobby', 'name category');
    return res.status(201).json({ activity: populated });
  } catch (err) {
    return next(err);
  }
};

export const updateActivity = async (req, res, next) => {
  try {
    const activity = await Activity.findOne({ _id: req.params.id, user: req.user._id });
    if (!activity) {
      return res.status(404).json({ message: 'Activity record not found.' });
    }

    const { hobby, date, hours, minutes, durationMinutes, notes } = req.body;

    if (hobby !== undefined) {
      const ownedHobby = await Hobby.findOne({ _id: hobby, user: req.user._id });
      if (!ownedHobby) {
        return res.status(404).json({ message: 'Selected hobby was not found.' });
      }
      activity.hobby = ownedHobby._id;
    }

    if (date !== undefined) activity.date = date;
    if (notes !== undefined) activity.notes = notes;

    if (durationMinutes !== undefined || hours !== undefined || minutes !== undefined) {
      const totalMinutes =
        durationMinutes !== undefined
          ? Number(durationMinutes)
          : (Number(hours) || 0) * 60 + (Number(minutes) || 0);
      if (!Number.isFinite(totalMinutes) || totalMinutes < 1) {
        return res.status(400).json({ message: 'Duration must be at least 1 minute.' });
      }
      activity.durationMinutes = totalMinutes;
    }

    await activity.save();
    const populated = await activity.populate('hobby', 'name category');
    return res.json({ activity: populated });
  } catch (err) {
    return next(err);
  }
};

export const deleteActivity = async (req, res, next) => {
  try {
    const deleted = await Activity.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: 'Activity record not found.' });
    }
    return res.json({ message: 'Activity deleted.' });
  } catch (err) {
    return next(err);
  }
};
